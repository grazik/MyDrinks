"use client";

import { ReactNode, useState } from "react";
import { BarEvent } from "@/lib/sse/types";
import { soldOutContext } from "@/src/contexts/SoldOutContext/soldOutContext";
import { useMyOrdersFeed } from "@/src/hooks/useMyOrdersFeed";

type SoldOutProviderProps = {
  children: ReactNode;
};

/** MUST stay mounted in the root layout: the feed doesn't replay the menu to later subscribers. */
export const SoldOutProvider = ({ children }: SoldOutProviderProps) => {
  const [soldOutDrinkIds, setSoldOutDrinkIds] =
    useState<ReadonlySet<string> | null>(null);

  useMyOrdersFeed({
    [BarEvent.MENU]: (menu) =>
      setSoldOutDrinkIds(
        new Set(
          menu
            .filter(({ isSoldOut }) => isSoldOut)
            .map(({ drinkId }) => drinkId),
        ),
      ),
    [BarEvent.SOLD_OUT_CHANGED]: ({ drinkId, isSoldOut }) =>
      setSoldOutDrinkIds((prev) => {
        const next = new Set(prev);

        if (isSoldOut) next.add(drinkId);
        else next.delete(drinkId);

        return next;
      }),
    [BarEvent.BAR_CLOSED]: () => setSoldOutDrinkIds(null),
  });

  return (
    <soldOutContext.Provider value={soldOutDrinkIds}>
      {children}
    </soldOutContext.Provider>
  );
};
