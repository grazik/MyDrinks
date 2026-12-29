import { EventStatus } from "@prisma/client";

export const EVENT_ERRORS = {
  forbidden: "You don't have permission to manage events.",
  invalidData: "Something looks off with that event. Please try again.",
  notOpenable: "This event can no longer be opened.",
  anotherEventOpen: "Another event is already open. Close it first.",
  notOpen: "This event is not open.",
};

export const OPENABLE_EVENT_STATUSES: EventStatus[] = [
  EventStatus.UPCOMING,
  EventStatus.DRAFT,
];
