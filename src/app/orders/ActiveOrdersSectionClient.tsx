"use client";

import { useState, useMemo, useRef, startTransition, ReactNode } from "react";
import { useRouter } from "next/navigation";
import { type OrderWithDrinkWithIngredients } from "@/src/types/order.types";
import { type Event } from "@prisma/client";

import { STATUS_ORDERING } from "@/src/constants/order";
import { OrderCard } from "@/src/components/molecules/OrderCard/OrderCard";
import { SseHandlers, useSse } from "@/src/hooks/useSse";
import { BarEvent } from "@/lib/sse/types";
import { H2SectionHeading } from "@/src/components/atoms/SectionHeading/SectionHeading";
import { OrdersGrid } from "@/src/components/organisms/OrdersGrid/OrdersGrid";
import { useRecentlyUpdated } from "@/src/hooks/useRecentlyUpdated";
import { NoOrdersYet } from "@/src/app/orders/NoOrdersYet";
import { withViewTransition } from "@/src/utils/viewTransition";

import "./active-orders-section.scss";

// Outlasts the glow's own delay + duration so the card keeps the class until
// the animation has finished.
const HIGHLIGHT_DURATION_MS = 2000;

interface ActiveOrdersSectionClientProps {
  initialOrders: OrderWithDrinkWithIngredients[] | null;
  initialEvent: Event | null;
  noEventSection: ReactNode;
}

export const ActiveOrdersSectionClient = ({
  initialOrders,
  initialEvent,
  noEventSection,
}: ActiveOrdersSectionClientProps) => {
  const [activeEvent, setActiveEvent] = useState(initialEvent);
  const [userOrders, setUserOrders] = useState(initialOrders || []);

  const router = useRouter();
  const isBarOpenRef = useRef(initialEvent !== null);

  const { markUpdated, isRecentlyUpdated } =
    useRecentlyUpdated(HIGHLIGHT_DURATION_MS);

  const sortedOrders = useMemo(
    () =>
      userOrders.toSorted(
        (a, b) => STATUS_ORDERING[a.status] - STATUS_ORDERING[b.status],
      ),
    [userOrders],
  );

  const sseHandlers = useMemo<SseHandlers>(
    () => ({
      [BarEvent.USER_ALL_ORDERS]: (payload) => setUserOrders(payload),
      [BarEvent.USER_ORDER_UPDATED]: (payload) => {
        markUpdated(payload.id);

        // Deliberately not on USER_ALL_ORDERS: a resync reorders the whole
        // list, and animating every card at once reads as noise.
        withViewTransition(() =>
          setUserOrders((prevOrders) =>
            prevOrders.filter((o) => o.id !== payload.id).concat(payload),
          ),
        );
      },
      [BarEvent.BAR_CLOSED]: () => {
        // Also sent on every connection made while the bar is closed.
        if (!isBarOpenRef.current) return;
        isBarOpenRef.current = false;

        // One transition, so the live orders stay on screen until the server
        // has rendered them as past orders.
        startTransition(() => {
          router.refresh();
          setActiveEvent(null);
          setUserOrders([]);
        });
      },
      [BarEvent.BAR_OPENED]: (payload) => {
        isBarOpenRef.current = true;
        setActiveEvent(payload);
      },
    }),
    [markUpdated, router],
  );

  useSse("/api/sse/my-orders/", sseHandlers);

  if (!activeEvent) {
    return noEventSection;
  }

  return (
    <section className="active-orders-section">
      <div className="active-orders-section__header">
        <p className="eyebrow-text">Bar is open</p>
        <H2SectionHeading>{activeEvent.title}</H2SectionHeading>
      </div>
      {sortedOrders.length === 0 ? (
        <NoOrdersYet eventSlug={activeEvent.slug} />
      ) : (
        <OrdersGrid>
          {sortedOrders.map((order) => (
            <OrderCard
              order={order}
              key={order.id}
              isRecentlyUpdated={isRecentlyUpdated(order.id)}
            />
          ))}
        </OrdersGrid>
      )}
    </section>
  );
};
