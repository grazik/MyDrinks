import { useCallback, useRef, useState } from "react";
import type { Order } from "@prisma/client";
import { useRecentlyUpdated } from "@/src/hooks/useRecentlyUpdated";
import { findNewPendingOrders } from "@/src/utils/orders/orderAlerts";

type TrackedOrder = Pick<Order, "id" | "status">;

/** Spots orders the bartender hasn't seen yet among the ones the server sends. */
export const useNewOrders = (
  initialOrders: TrackedOrder[],
  onNewOrders: () => void,
) => {
  const knownIdsRef = useRef<ReadonlySet<string>>(
    new Set(initialOrders.map(({ id }) => id)),
  );
  const [unseenIds, setUnseenIds] = useState<ReadonlySet<string>>(new Set());
  const { markUpdated, isRecentlyUpdated } = useRecentlyUpdated();

  const trackOrders = (orders: TrackedOrder[]) => {
    const newIds = findNewPendingOrders(knownIdsRef.current, orders).map(
      ({ id }) => id,
    );

    knownIdsRef.current = new Set([
      ...knownIdsRef.current,
      ...orders.map(({ id }) => id),
    ]);

    if (newIds.length === 0) return;

    newIds.forEach(markUpdated);
    setUnseenIds((prev) => new Set([...prev, ...newIds]));
    onNewOrders();
  };

  const highlightUnseen = () => unseenIds.forEach(markUpdated);

  const clearUnseen = useCallback(() => setUnseenIds(new Set()), []);

  return {
    trackOrders,
    unseenIds,
    highlightUnseen,
    clearUnseen,
    isHighlighted: isRecentlyUpdated,
  };
};
