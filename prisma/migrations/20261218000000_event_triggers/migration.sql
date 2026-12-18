-- Prisma does not track functions or triggers, so editing one means a NEW
-- migration with CREATE OR REPLACE / DROP IF EXISTS, never editing this file.

-- Bar open/close NOTIFY trigger
-- -----------------------------------------------------------------------------
-- Prisma-managed schema uses APP-LEVEL pg_notify (see db/notify.ts), which only
-- fires when the mutation runs through our code. Event activation is done via
-- Prisma Studio, which writes straight to the DB and bypasses that path — so a
-- database-level trigger is the only way to broadcast bar open/close on those
-- out-of-band edits.
--
-- Payload shape matches NotifyPayload in lib/sse/types.ts: { notifyType, data }.
-- The `notifyType` strings below must stay in sync with the NotifyEvent enum
-- (add BAR_OPENED = "bar_opened" and BAR_CLOSED = "bar_closed" there). Payloads
-- stay lean (just eventId) — the pg listener re-fetches the active event, so we
-- never risk the ~8KB pg_notify limit.
-- -----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION notify_bar_status() RETURNS trigger AS $$
DECLARE
  opened boolean := false;
  closed boolean := false;
BEGIN
  IF TG_OP = 'INSERT' THEN
    -- A brand-new event created directly in the ACTIVE state opens the bar.
    opened := NEW.status = 'ACTIVE';
  ELSIF TG_OP = 'UPDATE' THEN
    opened := NEW.status = 'ACTIVE' AND OLD.status IS DISTINCT FROM 'ACTIVE';
    closed := OLD.status = 'ACTIVE' AND NEW.status IS DISTINCT FROM 'ACTIVE';
  END IF;

  IF opened THEN
    PERFORM pg_notify(
      'orders_customer',
      json_build_object('notifyType', 'bar_opened',
                        'data', json_build_object('eventId', NEW.id))::text
    );
    PERFORM pg_notify(
      'orders_bartender',
      json_build_object('notifyType', 'bar_opened',
                        'data', json_build_object('eventId', NEW.id))::text
    );
  ELSIF closed THEN
    PERFORM pg_notify(
      'orders_customer',
      json_build_object('notifyType', 'bar_closed',
                        'data', json_build_object('eventId', NEW.id))::text
    );
    PERFORM pg_notify(
      'orders_bartender',
      json_build_object('notifyType', 'bar_closed',
                        'data', json_build_object('eventId', NEW.id))::text
    );
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- `UPDATE OF status` narrows the trigger to writes that touch the status column;
-- the INSERT arm covers events created directly in an ACTIVE state.
DROP TRIGGER IF EXISTS event_status_notify ON "Event";
CREATE TRIGGER event_status_notify
  AFTER INSERT OR UPDATE OF status ON "Event"
  FOR EACH ROW EXECUTE FUNCTION notify_bar_status();

-- Resolve open orders when an event is completed
-- -----------------------------------------------------------------------------
-- The bartender dashboard and /orders only show the ACTIVE event, so once an
-- event closes, its unfinished orders would sit in PENDING/MIXING/READY forever
-- with no UI able to move them. Events are switched via Prisma Studio and seed
-- scripts, which bypass app code, so this has to live in the database.
--
--   PENDING, MIXING → CANCELLED  (the guest won't get it once the bar is closed)
--   READY           → COMPLETED  (the drink was made and is at the pass)
--
-- Only a transition INTO 'COMPLETED' fires this. Moving an event back to
-- UPCOMING/DRAFT (e.g. an accidental deactivation) leaves its orders untouched,
-- because cancellation can't be undone.
--
-- No per-order pg_notify is sent: event_status_notify above already broadcasts
-- bar_closed for the same UPDATE, which clears active orders on every client.
--
-- "updatedAt" is set explicitly because @updatedAt is maintained by Prisma
-- Client, not the database.
-- -----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION resolve_orders_on_event_complete() RETURNS trigger AS $$
BEGIN
  UPDATE "Order"
     SET status = CASE status
                    WHEN 'READY' THEN 'COMPLETED'::"OrderStatus"
                    ELSE 'CANCELLED'::"OrderStatus"
                  END,
         "updatedAt" = now()
   WHERE "eventId" = NEW.id
     AND status IN ('PENDING', 'MIXING', 'READY');

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS event_complete_resolve_orders ON "Event";
CREATE TRIGGER event_complete_resolve_orders
  AFTER UPDATE OF status ON "Event"
  FOR EACH ROW
  WHEN (NEW.status = 'COMPLETED' AND OLD.status IS DISTINCT FROM 'COMPLETED')
  EXECUTE FUNCTION resolve_orders_on_event_complete();
