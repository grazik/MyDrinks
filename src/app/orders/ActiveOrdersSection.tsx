import { type Event } from "@prisma/client";
import { getMyOrdersForEvent } from "@/dal/orders";
import { ActiveOrdersSectionClient } from "@/src/app/orders/ActiveOrdersSectionClient";
import { NoEventSection } from "@/src/app/orders/NoEventSection";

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
      noEventSection={<NoEventSection hasPastOrders={hasPastOrders} />}
    />
  );
};
