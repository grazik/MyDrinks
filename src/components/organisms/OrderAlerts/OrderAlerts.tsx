"use client";

import { use } from "react";
import { usePathname } from "next/navigation";
import { OrderStatus } from "@prisma/client";
import { OrderAlertBanner } from "@/src/components/molecules/OrderAlertBanner/OrderAlertBanner";
import { orderAlertsContext } from "@/src/contexts/OrderAlertsContext/orderAlertsContext";
import "./order-alerts.scss";

export const OrderAlerts = () => {
  const pathname = usePathname();
  const { readyOrders, cancelledOrders, dismiss } = use(orderAlertsContext);

  // The orders page shows the same news on the cards themselves.
  const isHidden = pathname.startsWith("/orders");

  // Rendered even when empty: screen readers only announce changes inside a
  // live region that was already on the page.
  return (
    <div className="order-alerts" aria-live="polite">
      {!isHidden && (
        <>
          {readyOrders.length > 0 && (
            <OrderAlertBanner
              status={OrderStatus.READY}
              orders={readyOrders}
              onDismiss={() => dismiss(readyOrders)}
            />
          )}
          {cancelledOrders.length > 0 && (
            <OrderAlertBanner
              status={OrderStatus.CANCELLED}
              orders={cancelledOrders}
              onDismiss={() => dismiss(cancelledOrders)}
            />
          )}
        </>
      )}
    </div>
  );
};
