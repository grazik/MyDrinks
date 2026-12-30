import { use, useEffect, useRef } from "react";
import { orderAlertsContext } from "@/src/contexts/OrderAlertsContext/orderAlertsContext";
import type { SseHandlers } from "@/src/hooks/useSse";

/** The guest's live orders, over the one connection the whole app shares. */
export const useMyOrdersFeed = (handlers: SseHandlers) => {
  const { subscribe } = use(orderAlertsContext);
  const handlersRef = useRef(handlers);
  handlersRef.current = handlers;

  useEffect(() => subscribe(() => handlersRef.current), [subscribe]);
};
