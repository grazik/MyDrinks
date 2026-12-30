import type { Metadata } from "next";
import { getActiveEvent, getEventMenu } from "@/db/getEvent";
import { NoActiveEvent } from "@/src/app/dashboard/NoActiveEvent";
import { getAllOrdersForEvent } from "@/dal/orders";

import "./page.scss";
import { SelectedOrderProvider } from "@/src/contexts/SelectedOrderContext/SelectedOrderProvider";
import { ToastProvider } from "@/src/contexts/ToastContext/ToastProvider";
import { DashboardClient } from "@/src/app/dashboard/DashboardClient";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default async function DashboardPage() {
  const activeEvent = await getActiveEvent();

  const [orders, menu] = activeEvent
    ? await Promise.all([
        getAllOrdersForEvent(activeEvent.id),
        getEventMenu(activeEvent.id),
      ])
    : [null, []];

  return (
    <main className="dashboard">
      <div className="dashboard__content">
        <SelectedOrderProvider>
          <ToastProvider>
            <DashboardClient
              initialOrders={orders}
              initialEvent={activeEvent}
              initialMenu={menu}
              noEventSection={<NoActiveEvent />}
            />
          </ToastProvider>
        </SelectedOrderProvider>
      </div>
    </main>
  );
}
