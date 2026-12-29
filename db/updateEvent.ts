import { EventStatus, Prisma } from "@prisma/client";
import { prisma } from "@/db/db";
import { OPENABLE_EVENT_STATUSES } from "@/src/constants/event";

type OpenEventResult = "opened" | "notOpenable" | "anotherEventOpen";

export const openEvent = async (eventId: string): Promise<OpenEventResult> => {
  try {
    const { count } = await prisma.event.updateMany({
      where: { id: eventId, status: { in: OPENABLE_EVENT_STATUSES } },
      data: { status: EventStatus.ACTIVE },
    });

    return count > 0 ? "opened" : "notOpenable";
  } catch (error) {
    // The Event_single_active_key index is the only guard against two staff
    // members opening different events at the same moment.
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return "anotherEventOpen";
    }

    throw error;
  }
};

/** Database triggers settle the event's unfinished orders and broadcast that the bar closed. */
export const closeEvent = async (eventId: string): Promise<boolean> => {
  const { count } = await prisma.event.updateMany({
    where: { id: eventId, status: EventStatus.ACTIVE },
    data: { status: EventStatus.COMPLETED },
  });

  return count > 0;
};
