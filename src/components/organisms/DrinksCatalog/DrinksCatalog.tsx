import { Suspense } from "react";
import { getMyFavoriteDrinkIds } from "@/dal/favorites";
import { getDrinksWithIngredients } from "@/db/getDrinks";
import { DrinksCatalogClient } from "@/src/components/organisms/DrinksCatalog/DrinksCatalogClient";
import { ToastProvider } from "@/src/contexts/ToastContext/ToastProvider";
import {
  buildIngredientFilterOptions,
  groupIngredientsByCategory,
} from "@/src/utils/ingredients/ingredients";

export const DrinksCatalog = async () => {
  const [drinks, favoriteDrinkIds] = await Promise.all([
    getDrinksWithIngredients(),
    getMyFavoriteDrinkIds(),
  ]);

  const { spirits = [], additional = [] } = groupIngredientsByCategory(
    buildIngredientFilterOptions(drinks),
  );

  return (
    <Suspense>
      <ToastProvider>
        <DrinksCatalogClient
          drinks={drinks}
          favoriteDrinkIds={favoriteDrinkIds}
          spirits={spirits}
          additional={additional}
        />
      </ToastProvider>
    </Suspense>
  );
};
