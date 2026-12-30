"use client";
import { ReactNode, useMemo, useState } from "react";
import { type Event } from "@prisma/client";
import { groupOrdersByTab, OrderTab } from "@/src/utils/orders/orders";
import { OrderWithDrinkWithIngredientsAndUser } from "@/src/types/order.types";
import { MenuDrink } from "@/src/types/event.types";
import { DashboardTabs } from "@/src/components/organisms/DashboardTabs/DashboardTabs";
import { EventMenu } from "@/src/components/organisms/EventMenu/EventMenu";
import { RecipePanel } from "@/src/components/organisms/RecipePanel/RecipePanel";
import { SseHandlers, useSse } from "@/src/hooks/useSse";
import { BarEvent } from "@/lib/sse/types";
import { useBarSound } from "@/src/hooks/useBarSound";
import { useNewOrders } from "@/src/hooks/useNewOrders";
import { usePendingCountTitle } from "@/src/hooks/usePendingCountTitle";
import { SoundButton } from "@/src/components/atoms/SoundButton/SoundButton";
import { SoundPrompt } from "@/src/components/molecules/SoundPrompt/SoundPrompt";
import { withViewTransition } from "@/src/utils/viewTransition";

interface DashboardClientProps {
  initialOrders: OrderWithDrinkWithIngredientsAndUser[] | null;
  initialEvent: Event | null;
  initialMenu: MenuDrink[];
  noEventSection: ReactNode;
}

export const DashboardClient = ({
  initialOrders,
  initialEvent,
  initialMenu,
  noEventSection,
}: DashboardClientProps) => {
  const [orders, setOrders] = useState(initialOrders || []);
  const [activeEvent, setActiveEvent] = useState(initialEvent);
  const [menu, setMenu] = useState(initialMenu);
  const [activeTab, setActiveTab] = useState<OrderTab>("pending");
  const [isSoundPromptOpen, setIsSoundPromptOpen] = useState(true);

  const sound = useBarSound();
  const {
    trackOrders,
    unseenIds,
    highlightUnseen,
    clearUnseen,
    isHighlighted,
  } = useNewOrders(initialOrders ?? [], sound.ring);

  const updateSoldOut = (drinkId: string, isSoldOut: boolean) =>
    setMenu((prev) =>
      prev.map((menuDrink) =>
        menuDrink.drinkId === drinkId ? { ...menuDrink, isSoldOut } : menuDrink,
      ),
    );

  const sseHandlers: SseHandlers = {
    [BarEvent.ALL_ORDERS]: (allOrders) => {
      trackOrders(allOrders);
      setOrders(allOrders);
    },
    [BarEvent.ORDER_UPDATED]: (order) => {
      trackOrders([order]);

      // Deliberately not on ALL_ORDERS: a resync reshuffles the whole board,
      // and animating every card at once reads as noise.
      withViewTransition(() =>
        setOrders((prev) =>
          prev.some(({ id }) => id === order.id)
            ? prev.map((existing) =>
                existing.id === order.id ? order : existing,
              )
            : [...prev, order],
        ),
      );
    },
    [BarEvent.BAR_CLOSED]: () => {
      setActiveEvent(null);
      setOrders([]);
      setMenu([]);
    },
    [BarEvent.BAR_OPENED]: (event) => setActiveEvent(event),
    [BarEvent.MENU]: (nextMenu) => setMenu(nextMenu),
    [BarEvent.SOLD_OUT_CHANGED]: ({ drinkId, isSoldOut }) =>
      updateSoldOut(drinkId, isSoldOut),
  };

  const groupedOrders = useMemo(() => groupOrdersByTab(orders), [orders]);

  useSse("/api/sse/dashboard/", sseHandlers);

  const pendingOrders = groupedOrders.pending ?? [];

  usePendingCountTitle(pendingOrders.length);

  const handleTabChange = (nextTab: OrderTab) => {
    if (nextTab === "pending") highlightUnseen();
    if (nextTab === "pending" || activeTab === "pending") clearUnseen();
    setActiveTab(nextTab);
  };

  const turnSoundOn = () => {
    sound.turnOn();
    setIsSoundPromptOpen(false);
  };

  if (!activeEvent) {
    return noEventSection;
  }

  return (
    <>
      <div>
        {isSoundPromptOpen && (
          <SoundPrompt
            onTurnOn={turnSoundOn}
            onDismiss={() => setIsSoundPromptOpen(false)}
          />
        )}
        <DashboardTabs
          groupedOrders={groupedOrders}
          activeTab={activeTab}
          onTabChange={handleTabChange}
          hasUnseenOrders={
            activeTab !== "pending" &&
            pendingOrders.some(({ id }) => unseenIds.has(id))
          }
          isHighlighted={isHighlighted}
          actions={
            <>
              {!isSoundPromptOpen && (
                <SoundButton
                  isOn={sound.isOn}
                  onClick={sound.isOn ? sound.turnOff : turnSoundOn}
                />
              )}
              <EventMenu
                menu={menu}
                orders={orders}
                onSoldOutChange={updateSoldOut}
              />
            </>
          }
        />
      </div>
      <RecipePanel />
    </>
  );
};
