"use client";

import {
  ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { usePathname } from "next/navigation";
import { type Event, OrderStatus } from "@prisma/client";
import { BarEvent, BarEventPayloads } from "@/lib/sse/types";
import { orderAlertsContext } from "@/src/contexts/OrderAlertsContext/orderAlertsContext";
import { useAudioUnlock } from "@/src/hooks/useAudioUnlock";
import { SseHandlers, useSse } from "@/src/hooks/useSse";
import type { OrderWithDrinkWithIngredients } from "@/src/types/order.types";
import { readLocal, writeLocal } from "@/src/utils/localStore";
import {
  findNewAlerts,
  getAlertKey,
  getOpenAlerts,
} from "@/src/utils/orders/orderAlerts";
import { playChime } from "@/src/utils/sound/chimes";

const DISMISSED_STORAGE_KEY = "order-alerts-dismissed";
const CHIME_STORAGE_KEY = "order-alerts-chime";

type Feed = {
  event: Event | null;
  /** `null` until the first full list, which has nothing to be compared with. */
  orders: OrderWithDrinkWithIngredients[] | null;
  isConnected: boolean;
};

const EMPTY_FEED: Feed = { event: null, orders: null, isConnected: false };

const getCancellationKey = (orderId: string) =>
  getAlertKey({ id: orderId, status: OrderStatus.CANCELLED });

type OrderAlertsProviderProps = {
  userId: string | null;
  children: ReactNode;
};

export const OrderAlertsProvider = ({
  userId,
  children,
}: OrderAlertsProviderProps) => {
  const pathname = usePathname();
  const isOnOrdersPage = pathname.startsWith("/orders");
  // The dashboard has its own stream, and a bartender marking their own drink
  // ready doesn't need to be told.
  const isEnabled = userId !== null && !pathname.startsWith("/dashboard");

  const feedRef = useRef<Feed>(EMPTY_FEED);
  const subscribersRef = useRef(new Set<() => SseHandlers>());
  const dismissedKeysRef = useRef<ReadonlySet<string>>(new Set());

  const [orders, setOrders] = useState<OrderWithDrinkWithIngredients[]>([]);
  const [isBarOpen, setIsBarOpen] = useState(false);
  const [dismissedKeys, setDismissedKeys] = useState(dismissedKeysRef.current);
  const [isChimeOn, setIsChimeOnState] = useState(true);

  const updateDismissedKeys = useCallback((keys: Iterable<string>) => {
    dismissedKeysRef.current = new Set(keys);
    setDismissedKeys(dismissedKeysRef.current);
    writeLocal(DISMISSED_STORAGE_KEY, [...dismissedKeysRef.current]);
  }, []);

  useEffect(() => {
    dismissedKeysRef.current = new Set(
      readLocal<string[]>(DISMISSED_STORAGE_KEY, []),
    );
    setDismissedKeys(dismissedKeysRef.current);
    setIsChimeOnState(readLocal(CHIME_STORAGE_KEY, true));
  }, []);

  useEffect(
    () => () => {
      feedRef.current = EMPTY_FEED;
      setOrders([]);
      setIsBarOpen(false);
    },
    [userId, isEnabled],
  );

  const announce = (newAlerts: OrderWithDrinkWithIngredients[]) => {
    if (!isChimeOn) return;

    const statuses = newAlerts
      .filter((order) => !dismissedKeysRef.current.has(getAlertKey(order)))
      .map(({ status }) => status);

    if (statuses.includes(OrderStatus.READY)) {
      playChime("orderReady");
    } else if (statuses.includes(OrderStatus.CANCELLED)) {
      playChime("orderCancelled");
    }
  };

  const updateFeedOrders = (nextOrders: OrderWithDrinkWithIngredients[]) => {
    const { orders: previousOrders } = feedRef.current;

    feedRef.current = {
      ...feedRef.current,
      orders: nextOrders,
      isConnected: true,
    };
    setOrders(nextOrders);

    if (previousOrders) announce(findNewAlerts(previousOrders, nextOrders));
  };

  const publish = <E extends BarEvent>(name: E, data: BarEventPayloads[E]) =>
    subscribersRef.current.forEach((getHandlers) =>
      getHandlers()[name]?.(data),
    );

  useSse(
    isEnabled ? "/api/sse/my-orders/" : null,
    {
      [BarEvent.BAR_OPENED]: (event) => {
        const isSameEvent = feedRef.current.event?.id === event.id;
        feedRef.current = isSameEvent
          ? feedRef.current
          : { ...EMPTY_FEED, event };
        setIsBarOpen(true);
        publish(BarEvent.BAR_OPENED, event);
      },
      [BarEvent.BAR_CLOSED]: () => {
        feedRef.current = { ...EMPTY_FEED, isConnected: true };
        setOrders([]);
        setIsBarOpen(false);
        publish(BarEvent.BAR_CLOSED, null);
      },
      [BarEvent.USER_ALL_ORDERS]: (allOrders) => {
        updateFeedOrders(allOrders);
        publish(BarEvent.USER_ALL_ORDERS, allOrders);
      },
      [BarEvent.USER_ORDER_UPDATED]: (order) => {
        const otherOrders = (feedRef.current.orders ?? []).filter(
          ({ id }) => id !== order.id,
        );
        updateFeedOrders([...otherOrders, order]);
        publish(BarEvent.USER_ORDER_UPDATED, order);
      },
      [BarEvent.MENU]: (menu) => publish(BarEvent.MENU, menu),
      [BarEvent.SOLD_OUT_CHANGED]: (change) =>
        publish(BarEvent.SOLD_OUT_CHANGED, change),
    },
    () => {
      feedRef.current = { ...feedRef.current, isConnected: false };
    },
  );

  // Later subscribers missed the snapshot sent on connecting, so they get the
  // current state instead. Not while disconnected: it could be older than what
  // their page was rendered with, and the reconnect sends a fresh one.
  const subscribe = useCallback((getHandlers: () => SseHandlers) => {
    subscribersRef.current.add(getHandlers);

    const { event, orders: currentOrders, isConnected } = feedRef.current;

    if (isConnected) {
      const handlers = getHandlers();

      if (event) {
        handlers[BarEvent.BAR_OPENED]?.(event);
        handlers[BarEvent.USER_ALL_ORDERS]?.(currentOrders ?? []);
      } else {
        handlers[BarEvent.BAR_CLOSED]?.(null);
      }
    }

    return () => {
      subscribersRef.current.delete(getHandlers);
    };
  }, []);

  const dismiss = useCallback(
    (dismissedOrders: OrderWithDrinkWithIngredients[]) => {
      // Keys of orders that are gone from the list can never match again.
      const currentIds = new Set(
        (feedRef.current.orders ?? []).map(({ id }) => id),
      );
      const keptKeys = [...dismissedKeysRef.current].filter((key) =>
        currentIds.has(key.split(":")[0]),
      );

      updateDismissedKeys([...keptKeys, ...dismissedOrders.map(getAlertKey)]);
    },
    [updateDismissedKeys],
  );

  const muteOwnCancellation = useCallback(
    (orderId: string) =>
      updateDismissedKeys([
        ...dismissedKeysRef.current,
        getCancellationKey(orderId),
      ]),
    [updateDismissedKeys],
  );

  const unmuteOwnCancellation = useCallback(
    (orderId: string) =>
      updateDismissedKeys(
        [...dismissedKeysRef.current].filter(
          (key) => key !== getCancellationKey(orderId),
        ),
      ),
    [updateDismissedKeys],
  );

  const setIsChimeOn = useCallback((isOn: boolean) => {
    setIsChimeOnState(isOn);
    writeLocal(CHIME_STORAGE_KEY, isOn);
  }, []);

  const readyOrders = useMemo(
    () => getOpenAlerts(orders, OrderStatus.READY, dismissedKeys),
    [orders, dismissedKeys],
  );
  const cancelledOrders = useMemo(
    () => getOpenAlerts(orders, OrderStatus.CANCELLED, dismissedKeys),
    [orders, dismissedKeys],
  );

  // The orders page shows the cancelled card itself.
  useEffect(() => {
    if (isOnOrdersPage && cancelledOrders.length > 0) dismiss(cancelledOrders);
  }, [isOnOrdersPage, cancelledOrders, dismiss]);

  useAudioUnlock(isBarOpen && isChimeOn);

  const value = useMemo(
    () => ({
      readyOrders,
      cancelledOrders,
      dismiss,
      muteOwnCancellation,
      unmuteOwnCancellation,
      isChimeOn,
      setIsChimeOn,
      subscribe,
    }),
    [
      readyOrders,
      cancelledOrders,
      dismiss,
      muteOwnCancellation,
      unmuteOwnCancellation,
      isChimeOn,
      setIsChimeOn,
      subscribe,
    ],
  );

  return (
    <orderAlertsContext.Provider value={value}>
      {children}
    </orderAlertsContext.Provider>
  );
};
