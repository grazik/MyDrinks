import { type Event } from "@prisma/client";
import { getMyOrdersForEvent } from "@/dal/orders";
import { ActiveOrdersSectionClient } from "@/src/app/orders/ActiveOrdersSectionClient";
import { BarClosedScreen } from "@/src/app/orders/BarClosedScreen";
import { BarClosedBanner } from "@/src/components/molecules/BarClosedBanner/BarClosedBanner";

import "./active-orders-section.scss";

type ActiveOrdersSectionProps = {
  event: Event | null;
  hasPastOrders: boolean;
};

export const ActiveOrdersSection = async ({
  event,
  hasPastOrders,
}: ActiveOrdersSectionProps) => {
  const userOrders = event && (await getMyOrdersForEvent(event.id));

  return (
    <ActiveOrdersSectionClient
      initialOrders={userOrders}
      initialEvent={event}
      noEventSection={
        hasPastOrders ? (
          <div className="active-orders-section__bar-closed">
            <BarClosedBanner suggestion="Your past orders are below." />
          </div>
        ) : (
          <BarClosedScreen />
        )
      }
    />
  );
};
