import { getMyPastOrders } from "@/dal/orders";
import { getActiveEvent } from "@/db/getEvent";
import { ActiveOrdersSection } from "@/src/app/orders/ActiveOrdersSection";
import { PastOrdersSection } from "@/src/app/orders/PastOrdersSection";

export default async function OrdersPage() {
  const [activeEvent, pastEvents] = await Promise.all([
    getActiveEvent(),
    getMyPastOrders(),
  ]);
  const hasPastOrders = pastEvents.length > 0;

  return (
    <main className="wrapper page">
      <h1 className="main-heading">Orders</h1>
      <ActiveOrdersSection event={activeEvent} hasPastOrders={hasPastOrders} />
      {hasPastOrders && (
        <PastOrdersSection
          events={pastEvents}
          isBarOpen={activeEvent !== null}
        />
      )}
    </main>
  );
}
