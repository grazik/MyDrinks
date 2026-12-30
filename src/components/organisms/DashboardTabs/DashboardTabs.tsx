"use client";
import { ReactNode } from "react";
import { Tabs } from "@/src/components/molecules/Tabs/Tabs";
import { OrderTab, GroupedOrders } from "@/src/utils/orders/orders";
import { OrderWithDrinkWithIngredientsAndUser } from "@/src/types/order.types";
import { DashboardTabsPanel } from "@/src/components/organisms/DashboardTabsPanel/DashboardTabsPanel";
import "./dashboard-tabs.scss";

const TABS_CONFIG: { name: OrderTab; label: string }[] = [
  { name: "pending", label: "Pending" },
  { name: "mixing", label: "Mixing" },
  { name: "ready", label: "Ready" },
  { name: "history", label: "⏰ History" },
];

type DashboardTabsProps = {
  groupedOrders: GroupedOrders<OrderWithDrinkWithIngredientsAndUser>;
  activeTab: OrderTab;
  onTabChange: (tab: OrderTab) => void;
  hasUnseenOrders: boolean;
  isHighlighted: (orderId: string) => boolean;
  /** Shown at the end of the tab row, and always visible even if the tabs scroll. */
  actions?: ReactNode;
};

export const DashboardTabs = ({
  groupedOrders,
  activeTab,
  onTabChange,
  hasUnseenOrders,
  isHighlighted,
  actions,
}: DashboardTabsProps) => {
  return (
    <Tabs
      value={activeTab}
      onValueChange={(value) => onTabChange(value as OrderTab)}
    >
      <Tabs.List actions={actions}>
        {TABS_CONFIG.map(({ name, label }) => {
          const orders = groupedOrders[name] ?? [];
          return (
            <Tabs.Trigger key={name} value={name}>
              {name === "pending" && hasUnseenOrders && (
                <span
                  className="dashboard-tabs__new-dot"
                  role="img"
                  aria-label="New"
                />
              )}
              {label} ({orders.length})
            </Tabs.Trigger>
          );
        })}
      </Tabs.List>

      {TABS_CONFIG.map(({ name }) => (
        <Tabs.Panel key={name} value={name}>
          <DashboardTabsPanel
            orders={groupedOrders[name] ?? []}
            variant={name}
            isHighlighted={isHighlighted}
          />
        </Tabs.Panel>
      ))}
    </Tabs>
  );
};
