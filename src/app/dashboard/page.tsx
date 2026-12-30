import type { Metadata } from "next";
import { getActiveEvent } from "@/db/getEvent";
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

  const orders = activeEvent && (await getAllOrdersForEvent(activeEvent.id));

  return (
    <main className="dashboard">
      <div className="dashboard__content">
        <SelectedOrderProvider>
          <ToastProvider>
            <DashboardClient
              initialOrders={orders}
              initialEvent={activeEvent}
              noEventSection={<NoActiveEvent />}
            />
          </ToastProvider>
        </SelectedOrderProvider>
      </div>
    </main>
  );
}
