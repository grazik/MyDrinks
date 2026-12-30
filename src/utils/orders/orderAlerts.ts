import { type Order, OrderStatus } from "@prisma/client";
import type { OrderWithDrinkWithIngredients } from "@/src/types/order.types";
import { getOrderKind, OrderKind } from "@/src/utils/orders/orders";

type OrderState = Pick<Order, "id" | "status">;

type DescribableOrder = Pick<Order, "quantity" | "isVirgin"> & {
  drink: Pick<OrderWithDrinkWithIngredients["drink"], "name"> &
    Parameters<typeof getOrderKind>[0]["drink"];
};

export type AlertStatus = Extract<OrderStatus, "READY" | "CANCELLED">;

export type AlertText = { title: string; detail: string };

/** Keyed by status too, so dismissing "ready" doesn't silence a later cancellation. */
export const getAlertKey = ({ id, status }: OrderState) => `${id}:${status}`;

const isAlertStatus = (status: OrderStatus): status is AlertStatus =>
  status === OrderStatus.READY || status === OrderStatus.CANCELLED;

/** Orders that became ready or cancelled between two versions of the guest's list. */
export const findNewAlerts = <T extends OrderState>(
  previous: OrderState[],
  current: T[],
) => {
  const previousKeys = new Set(previous.map(getAlertKey));

  return current.filter(
    (order) =>
      isAlertStatus(order.status) && !previousKeys.has(getAlertKey(order)),
  );
};

export const getOpenAlerts = <T extends OrderState>(
  orders: T[],
  status: AlertStatus,
  dismissedKeys: ReadonlySet<string>,
) =>
  orders.filter(
    (order) =>
      order.status === status && !dismissedKeys.has(getAlertKey(order)),
  );

// "virgin" is always spelled out: a guest with both versions of a cocktail
// ready must be able to tell which one the banner means.
const describeDrink = (order: DescribableOrder) =>
  getOrderKind(order) === OrderKind.VIRGIN
    ? `virgin ${order.drink.name}`
    : order.drink.name;

const describeOrder = (order: DescribableOrder) =>
  order.quantity > 1
    ? `${order.quantity}× ${describeDrink(order)}`
    : describeDrink(order);

const ALERT_COPY: Record<
  AlertStatus,
  { singular: string; plural: string; hint: string }
> = {
  [OrderStatus.READY]: {
    singular: "is ready",
    plural: "are ready",
    hint: "Pick it up at the bar",
  },
  [OrderStatus.CANCELLED]: {
    singular: "was cancelled",
    plural: "were cancelled",
    hint: "Ask at the bar or pick another drink",
  },
};

export const getAlertText = (
  status: AlertStatus,
  orders: DescribableOrder[],
): AlertText => {
  const { singular, plural, hint } = ALERT_COPY[status];

  if (orders.length > 1) {
    return {
      title: `${orders.length} orders ${plural}`,
      detail: orders.map(describeOrder).join(", "),
    };
  }

  const [order] = orders;

  return order.quantity > 1
    ? {
        title: `Your order ${singular}`,
        detail: `${describeOrder(order)} · ${hint}`,
      }
    : { title: `Your ${describeDrink(order)} ${singular}`, detail: hint };
};

/** Pending orders the bartender's screen hasn't shown before. */
export const findNewPendingOrders = <T extends OrderState>(
  knownIds: ReadonlySet<string>,
  orders: T[],
) =>
  orders.filter(
    ({ id, status }) => status === OrderStatus.PENDING && !knownIds.has(id),
  );
