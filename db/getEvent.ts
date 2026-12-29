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
        },
      },
    },
  });

export const getActiveEventWithDrinkIds = cache(findActiveEventWithDrinkIds);

// The pg listener is long-lived and runs outside a request scope; wrapping this
// in cache() would pin the first result and serve a stale event thereafter.
export const getActiveEventWithDrinkIdsFresh = findActiveEventWithDrinkIds;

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

/** Includes DRAFT events, so staff only. */
export const getManageableEvents = () =>
  prisma.event.findMany({
    where: {
      status: { not: "COMPLETED" },
    },
    include: {
      _count: { select: { eventDrink: true } },
    },
    orderBy: {
      eventDate: "asc",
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
