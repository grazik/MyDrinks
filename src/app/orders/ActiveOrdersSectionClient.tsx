"use client";

import { use, useState, useMemo, ReactNode } from "react";
import { useRouter } from "next/navigation";
import { type OrderWithDrinkWithIngredients } from "@/src/types/order.types";
import { type Event } from "@prisma/client";

import { STATUS_ORDERING } from "@/src/constants/order";
import { OrderCard } from "@/src/components/molecules/OrderCard/OrderCard";
import { type SseHandlers } from "@/src/hooks/useSse";
import { useMyOrdersFeed } from "@/src/hooks/useMyOrdersFeed";
import { orderAlertsContext } from "@/src/contexts/OrderAlertsContext/orderAlertsContext";
import { ToggleSwitch } from "@/src/components/atoms/ToggleSwitch/ToggleSwitch";
import { BarEvent } from "@/lib/sse/types";
import { H2SectionHeading } from "@/src/components/atoms/SectionHeading/SectionHeading";
import { OrdersGrid } from "@/src/components/organisms/OrdersGrid/OrdersGrid";
import { useRecentlyUpdated } from "@/src/hooks/useRecentlyUpdated";
import { NoOrdersYet } from "@/src/app/orders/NoOrdersYet";
import { withViewTransition } from "@/src/utils/viewTransition";

import "./active-orders-section.scss";

interface ActiveOrdersSectionClientProps {
  initialOrders: OrderWithDrinkWithIngredients[] | null;
  event: Event | null;
  noEventSection: ReactNode;
}

export const ActiveOrdersSectionClient = ({
  initialOrders,
  event,
  noEventSection,
}: ActiveOrdersSectionClientProps) => {
  const [userOrders, setUserOrders] = useState(initialOrders || []);

  const router = useRouter();

  const { isChimeOn, setIsChimeOn } = use(orderAlertsContext);

  const { markUpdated, isRecentlyUpdated } = useRecentlyUpdated();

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
      // Both bar events are also sent on every connection, so refresh only when
      // they disagree with what the server rendered.
      [BarEvent.BAR_CLOSED]: () => {
        if (event) router.refresh();
      },
      [BarEvent.BAR_OPENED]: (payload) => {
        if (payload.id !== event?.id) router.refresh();
      },
    }),
    [event, markUpdated, router],
  );

  useMyOrdersFeed(sseHandlers);

  if (!event) {
    return noEventSection;
  }

  return (
    <section className="active-orders-section">
      <div className="active-orders-section__header">
        <p className="eyebrow-text">Bar is open</p>
        <H2SectionHeading>{event.title}</H2SectionHeading>
      </div>
      <ToggleSwitch
        className="active-orders-section__chime"
        label="Chime when ready"
        hint="A phone on silent may stay silent"
        isChecked={isChimeOn}
        onChange={setIsChimeOn}
      />
      {sortedOrders.length === 0 ? (
        <NoOrdersYet eventSlug={event.slug} />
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
