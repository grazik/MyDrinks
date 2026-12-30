import {
  OrderWithDrinkWithIngredients,
  OrderWithDrinkWithIngredientsAndUser,
} from "@/src/types/order.types";
import { ActiveEventWithDrinkIds, MenuDrink } from "@/src/types/event.types";
import { Exact } from "@/src/types/generic.types";
import { OrderEvent, SoldOutEvent } from "@/lib/realtime/channels";
import { type Event } from "@prisma/client";

export enum NotifyEvent {
  CREATE_ORDER = "create_order",
  UPDATE_ORDER = "update_order",
  // String values are the wire discriminant and MUST match the payload emitted
  // by the event_status_notify DB trigger (prisma/migrations/*_event_triggers).
  BAR_OPENED = "bar_opened",
  BAR_CLOSED = "bar_closed",
  SOLD_OUT_CHANGED = "sold_out_changed",
  RESYNC = "resync",
}

type CreateOrderNotifyPayload = {
  notifyType: NotifyEvent.CREATE_ORDER;
  data: OrderEvent;
};

type UpdateOrderNotifyPayload = {
  notifyType: NotifyEvent.UPDATE_ORDER;
  data: OrderEvent;
};

type BarNotifyPayload = {
  notifyType: NotifyEvent.BAR_OPENED | NotifyEvent.BAR_CLOSED;
  data: { eventId: string };
};

type SoldOutNotifyPayload = {
  notifyType: NotifyEvent.SOLD_OUT_CHANGED;
  data: SoldOutEvent;
};

export type NotifyPayload =
  | CreateOrderNotifyPayload
  | UpdateOrderNotifyPayload
  | BarNotifyPayload
  | SoldOutNotifyPayload;

// Carries the fully-enriched record so subscribers read from the bus; the
// listener fetches once per NOTIFY rather than each connection re-querying.
type OrderBarUpdate = {
  type: NotifyEvent.CREATE_ORDER | NotifyEvent.UPDATE_ORDER;
  order: OrderWithDrinkWithIngredientsAndUser;
};

type BarOpenedUpdate = {
  type: NotifyEvent.BAR_OPENED;
  event: ActiveEventWithDrinkIds;
};

type BarClosedUpdate = {
  type: NotifyEvent.BAR_CLOSED;
  event: null;
};

type SoldOutUpdate = {
  type: NotifyEvent.SOLD_OUT_CHANGED;
  change: SoldOutEvent;
};

type ResyncUpdate = {
  type: NotifyEvent.RESYNC;
};

export type BarUpdate =
  | OrderBarUpdate
  | BarOpenedUpdate
  | BarClosedUpdate
  | SoldOutUpdate
  | ResyncUpdate;

export enum BarEvent {
  ORDER_UPDATED = "order_updated",
  ALL_ORDERS = "all_orders",
  USER_ALL_ORDERS = "user_all_orders",
  USER_ORDER_UPDATED = "user_order_updated",
  BAR_CLOSED = "bar_closed",
  BAR_OPENED = "bar_opened",
  MENU = "menu",
  SOLD_OUT_CHANGED = "sold_out_changed",
}

type SatisfiesAllEvents<T extends Record<BarEvent, unknown>> = T;

export type BarEventPayloads = SatisfiesAllEvents<{
  [BarEvent.ALL_ORDERS]: OrderWithDrinkWithIngredientsAndUser[];
  [BarEvent.ORDER_UPDATED]: OrderWithDrinkWithIngredientsAndUser;
  [BarEvent.USER_ALL_ORDERS]: OrderWithDrinkWithIngredients[];
  [BarEvent.USER_ORDER_UPDATED]: OrderWithDrinkWithIngredients;
  [BarEvent.BAR_CLOSED]: null;
  [BarEvent.BAR_OPENED]: Event;
  [BarEvent.MENU]: MenuDrink[];
  [BarEvent.SOLD_OUT_CHANGED]: SoldOutEvent;
}>;

// The BAR_OPENED payload is deliberately the scalar Event row — relations must not ride along.
export const toEventView = ({
  eventDrink,
  ...event
}: ActiveEventWithDrinkIds): Event =>
  event satisfies Exact<typeof event, Event>;
