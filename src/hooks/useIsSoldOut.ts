import { use } from "react";
import { soldOutContext } from "@/src/contexts/SoldOutContext/soldOutContext";

export const useIsSoldOut = (drinkId: string, initialIsSoldOut: boolean) => {
  const soldOutDrinkIds = use(soldOutContext);

  return soldOutDrinkIds ? soldOutDrinkIds.has(drinkId) : initialIsSoldOut;
};
