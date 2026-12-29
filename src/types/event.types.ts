import { Prisma } from "@prisma/client";
import { type getManageableEvents } from "@/db/getEvent";
import { type getPastEventsWithUserOrders } from "@/db/getOrders";

export type ActiveEventWithDrinkIds = Prisma.EventGetPayload<{
  include: { eventDrink: { select: { drinkId: true } } };
}>;

export type PastEventWithOrders = Awaited<
  ReturnType<typeof getPastEventsWithUserOrders>
>[number];

export type ManageableEvent = Awaited<
  ReturnType<typeof getManageableEvents>
>[number];
