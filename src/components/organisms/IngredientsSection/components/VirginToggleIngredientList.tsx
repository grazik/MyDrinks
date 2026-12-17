"use client";

import { ComponentProps, use } from "react";
import { virginOrderContext } from "@/src/contexts/VirginOrderContext/virginOrderContext";
import { IngredientList } from "@/src/components/molecules/IngredientList/IngredientList";

type VirginToggleIngredientListProps = Omit<
  ComponentProps<typeof IngredientList>,
  "isVirgin"
>;

export const VirginToggleIngredientList = ({
  lines,
}: VirginToggleIngredientListProps) => {
  const { isVirgin } = use(virginOrderContext);

  return <IngredientList lines={lines} isVirgin={isVirgin} />;
};
