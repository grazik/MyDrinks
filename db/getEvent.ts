import { cache } from "react";
import { prisma } from "@/db/db";

export const getEventBySlug = async (slug: string) => {
  const event = await prisma.event.findFirst({
    where: {
      slug,
      status: { not: "DRAFT" },
    },
  });

  return event;
};

const findActiveEventWithDrinkIds = () =>
  prisma.event.findFirst({
    where: {
      status: "ACTIVE",
    },
    include: {
      eventDrink: {
        select: {
          drinkId: true,
          isSoldOut: true,
        },
      },
    },
  });

export const getActiveEventWithDrinkIds = cache(findActiveEventWithDrinkIds);

// The pg listener is long-lived and runs outside a request scope; wrapping this
// in cache() would pin the first result and serve a stale event thereafter.
export const getActiveEventWithDrinkIdsFresh = findActiveEventWithDrinkIds;

export const getEventMenu = (eventId: string) =>
  prisma.eventDrink.findMany({
    where: { eventId },
    select: {
      drinkId: true,
      isSoldOut: true,
      drink: { select: { name: true, image: true } },
    },
    orderBy: { drink: { name: "asc" } },
  });

export const getActiveEvent = cache(async () => {
  const event = await prisma.event.findFirst({
    where: {
      status: "ACTIVE",
    },
  });

  return event;
});

export const getUpcomingEvents = () =>
  prisma.event.findMany({
    where: {
      status: "UPCOMING",
    },
    orderBy: {
      eventDate: "asc",
    },
  });

export const getPastEvents = () =>
  prisma.event.findMany({
    where: {
      status: "COMPLETED",
    },
    orderBy: {
      eventDate: "desc",
    },
  });

export const getEventWithDrinksBySlug = async (slug: string) => {
  const event = await prisma.event.findUnique({
    where: {
      slug,
      status: { not: "DRAFT" },
    },
    include: {
      eventDrink: {
        include: {
          drink: true,
        },
      },
    },
  });

  return event;
};
