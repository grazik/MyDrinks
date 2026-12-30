import { Prisma } from "@prisma/client";
import { type getEventMenu } from "@/db/getEvent";
import { type getPastEventsWithUserOrders } from "@/db/getOrders";

export type ActiveEventWithDrinkIds = Prisma.EventGetPayload<{
  include: { eventDrink: { select: { drinkId: true; isSoldOut: true } } };
}>;

export type MenuDrink = Awaited<ReturnType<typeof getEventMenu>>[number];

export type PastEventWithOrders = Awaited<
  ReturnType<typeof getPastEventsWithUserOrders>
>[number];
