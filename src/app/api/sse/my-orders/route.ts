import { getUserDto } from "@/lib/auth/getUserDto";
import { ORDERS_CUSTOMER_CHANNEL } from "@/lib/realtime/channels";
import { subscribeToBarUpdates } from "@/lib/sse/emitter";
import { ensurePgListener } from "@/lib/sse/pgListener";
import { getActiveEventWithDrinkIdsFresh, getEventMenu } from "@/db/getEvent";
import { getUserOrdersForEvent } from "@/db/getOrders";
import { encodeSseEvent, safeEnqueue, startHeartbeat } from "@/src/utils/sse";
import { BarEvent, BarUpdate, NotifyEvent, toEventView } from "@/lib/sse/types";
import {
  OrderWithDrinkWithIngredients,
  OrderWithDrinkWithIngredientsAndUser,
} from "@/src/types/order.types";
import { ActiveEventWithDrinkIds } from "@/src/types/event.types";

const toCustomerOrder = ({
  user,
  ...order
}: OrderWithDrinkWithIngredientsAndUser): OrderWithDrinkWithIngredients =>
  order;

export async function GET() {
  const user = await getUserDto();

  if (!user) {
    console.log(
      `[SSE MyOrders] ${new Date().toISOString()} Connection refused | user not logged in`,
    );
    return new Response("Unauthorized", {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  await ensurePgListener();
  let teardown = () => {};

  let activeEvent: ActiveEventWithDrinkIds | null = null;

  const stream = new ReadableStream({
    async start(controller) {
      const { enqueue, markClosed } = safeEnqueue(controller);

      const stopHeartbeat = startHeartbeat(enqueue, () => teardown());

      // Erroring the stream is the recovery path: EventSource reconnects on
      // its own and the reconnect GET re-sends a full snapshot, so a failed
      // update must fail the stream rather than leave the client out of sync.
      const fail = (err: unknown) => {
        console.error(
          `[SSE MyOrders] ${new Date().toISOString()} stream failed; client will reconnect | id: ${user.sub}`,
          err,
        );
        teardown();
        controller.error(err);
      };

      // The event is re-read from the DB, never taken from the closure: a
      // resync means any NOTIFY — including bar open/close — may have been lost.
      const sendSnapshot = async () => {
        const event = await getActiveEventWithDrinkIdsFresh();
        activeEvent = event;

        if (!event) {
          console.log(
            `[SSE MyOrders] ${new Date().toISOString()} No active event | id: ${user.sub}.`,
          );
          enqueue(encodeSseEvent(BarEvent.BAR_CLOSED, null));
          return;
        }

        const [allOrders, menu] = await Promise.all([
          getUserOrdersForEvent(user.sub, event.id),
          getEventMenu(event.id),
        ]);

        console.log(
          `[SSE MyOrders] ${new Date().toISOString()} Active event present | id: ${user.sub}.`,
        );
        enqueue(encodeSseEvent(BarEvent.BAR_OPENED, toEventView(event)));
        enqueue(encodeSseEvent(BarEvent.MENU, menu));
        enqueue(encodeSseEvent(BarEvent.USER_ALL_ORDERS, allOrders));
      };

      const unsubscribeOrderEmitter = subscribeToBarUpdates(
        ORDERS_CUSTOMER_CHANNEL,
        async (update: BarUpdate) => {
          if (update.type === NotifyEvent.BAR_OPENED) {
            console.log(
              `[SSE MyOrders] ${new Date().toISOString()} BAR OPENED | new active event id: ${update.event.id} title: ${update.event.title}`,
            );
            await sendSnapshot();
            return;
          }

          if (update.type === NotifyEvent.RESYNC) {
            console.log(
              `[SSE MyOrders] ${new Date().toISOString()} RESYNC | id: ${user.sub}.`,
            );
            await sendSnapshot();
            return;
          }

          if (update.type === NotifyEvent.BAR_CLOSED) {
            console.log(
              `[SSE MyOrders] ${new Date().toISOString()} BAR CLOSED | active event -> null`,
            );
            activeEvent = null;
            enqueue(encodeSseEvent(BarEvent.BAR_CLOSED, null));
            return;
          }

          if (update.type === NotifyEvent.SOLD_OUT_CHANGED) {
            if (update.change.eventId !== activeEvent?.id) return;
            enqueue(encodeSseEvent(BarEvent.SOLD_OUT_CHANGED, update.change));
            return;
          }

          const { order } = update;

          // The customer channel is a broadcast: every connection receives every
          // customer's orders, so without this guard a customer sees others'.
          if (order.userId !== user.sub) return;

          console.log(
            `[SSE MyOrders] ${new Date().toISOString()} incoming new event | id: ${user.sub}, order: ${order.id}.`,
          );

          if (
            activeEvent?.eventDrink.find(
              ({ drinkId }) => drinkId === order.drinkId,
            )
          ) {
            console.log(
              `[SSE MyOrders] ${new Date().toISOString()} Order found | id: ${user.sub}, order: ${order.id}, eventId: ${activeEvent?.id}.`,
            );
            enqueue(
              encodeSseEvent(
                BarEvent.USER_ORDER_UPDATED,
                toCustomerOrder(order),
              ),
            );
          } else {
            console.log(
              `[SSE MyOrders] ${new Date().toISOString()} Order not part of active event | id: ${user.sub}, order: ${order.id}, eventId: ${activeEvent?.id}.`,
            );
          }
        },
        fail,
      );

      // Single idempotent teardown both paths converge on: the stream's
      // `cancel` (graceful disconnect) and a failed heartbeat (half-open).
      teardown = () => {
        stopHeartbeat();
        unsubscribeOrderEmitter();
        markClosed();
      };

      // A rejection escaping start() would error the stream without running
      // teardown, leaking the heartbeat interval and emitter subscription.
      try {
        await sendSnapshot();
      } catch (err) {
        fail(err);
      }
    },
    cancel() {
      teardown();
    },
  });

  console.log(
    `[SSE MyOrders] ${new Date().toISOString()} Connection established | id: ${user.sub}.`,
  );

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
