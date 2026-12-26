import { type Event } from "@prisma/client";
import { getMyOrdersForEvent } from "@/dal/orders";
import { ActiveOrdersSectionClient } from "@/src/app/orders/ActiveOrdersSectionClient";
import { BarClosed } from "@/src/components/organisms/BarClosed/BarClosed";

type ActiveOrdersSectionProps = {
  event: Event | null;
};

export const ActiveOrdersSection = async ({
  event,
}: ActiveOrdersSectionProps) => {
  const userOrders = event && (await getMyOrdersForEvent(event.id));

  return (
    <ActiveOrdersSectionClient
      initialOrders={userOrders}
      initialEvent={event}
      noEventSection={<BarClosed />}
    />
  );
};
