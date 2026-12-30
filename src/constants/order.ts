import { OrderStatus } from "@prisma/client";

export const ORDER_ERRORS = {
  invalidData: "Something looks off with that order. Please try again.",
  unauthorized: "Please sign in to place an order.",
  noActiveEvent: "The bar is closed right now — no event is active.",
  noDrinkInActiveEvent: "This drink isn't on tonight's menu.",
  soldOut: "Sorry, this drink just sold out.",
  virginNotAvailable: "This drink can't be made virgin.",
  notFound: "We couldn't find that order.",
  forbidden: "You don't have permission to update this order.",
  invalidTransition: "That status change isn't allowed for this order.",
};

export const MENU_ERRORS = {
  invalidData: "That didn't work. Please try again.",
  forbidden: "You don't have permission to change the menu.",
};

/** Shown to whoever's update lost to someone else's, keyed by the status the order is in now. */
export const ORDER_CONFLICT_MESSAGES: Record<OrderStatus, string> = {
  [OrderStatus.PENDING]: "This order just changed. Please try again.",
  [OrderStatus.MIXING]: "This order is already being mixed.",
  [OrderStatus.READY]: "This order is already ready.",
  [OrderStatus.COMPLETED]: "This order was already served.",
  [OrderStatus.CANCELLED]: "This order was already cancelled.",
};

/** Legal status transitions per current status — the authoritative order state machine. The server guards every status write against it; the bartender UI is the intended consumer too. Exhaustive `Record` so adding an `OrderStatus` forces an entry here. */
export const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  [OrderStatus.PENDING]: [OrderStatus.MIXING, OrderStatus.CANCELLED],
  [OrderStatus.MIXING]: [OrderStatus.READY, OrderStatus.CANCELLED],
  [OrderStatus.READY]: [OrderStatus.COMPLETED, OrderStatus.CANCELLED],
  [OrderStatus.COMPLETED]: [],
  [OrderStatus.CANCELLED]: [],
};

export const STATUS_ORDERING: Record<OrderStatus, number> = {
  [OrderStatus.READY]: 0,
  [OrderStatus.MIXING]: 1,
  [OrderStatus.PENDING]: 2,
  [OrderStatus.COMPLETED]: 3,
  [OrderStatus.CANCELLED]: 4,
};
