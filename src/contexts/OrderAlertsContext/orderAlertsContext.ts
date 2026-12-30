import { createContext } from "react";
import type { SseHandlers } from "@/src/hooks/useSse";
import type { OrderWithDrinkWithIngredients } from "@/src/types/order.types";

type OrderAlertsContext = {
  readyOrders: OrderWithDrinkWithIngredients[];
  cancelledOrders: OrderWithDrinkWithIngredients[];
  dismiss: (orders: OrderWithDrinkWithIngredients[]) => void;
  /** Guests who cancel their own order don't need to be told about it. */
  muteOwnCancellation: (orderId: string) => void;
  unmuteOwnCancellation: (orderId: string) => void;
  isChimeOn: boolean;
  setIsChimeOn: (isChimeOn: boolean) => void;
  /** Returns the unsubscribe function. */
  subscribe: (getHandlers: () => SseHandlers) => () => void;
};

export const orderAlertsContext = createContext<OrderAlertsContext>({
  readyOrders: [],
  cancelledOrders: [],
  dismiss: () => {},
  muteOwnCancellation: () => {},
  unmuteOwnCancellation: () => {},
  isChimeOn: true,
  setIsChimeOn: () => {},
  subscribe: () => () => {},
});
