-- At most one event can be ACTIVE. Every "active event" query takes the first
-- match, so a second one would make the app pick between them arbitrarily.
--
-- Prisma can't express partial indexes, so this one is absent from
-- schema.prisma on purpose.
--
-- Fails if two events are already ACTIVE. That is deliberate: completing one
-- cancels its open orders, so a person has to choose which.
CREATE UNIQUE INDEX "Event_single_active_key" ON "Event" ("status") WHERE "status" = 'ACTIVE';
