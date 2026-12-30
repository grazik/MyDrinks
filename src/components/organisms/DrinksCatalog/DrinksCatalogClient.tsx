"use client";

import { useDrinkFilters } from "@/src/hooks/useDrinkFilters";
import { DrinkWithIngredients } from "@/src/components/organisms/DrinksGrid/DrinkGrid";
import { DrinksFilter } from "@/src/components/organisms/DrinksFilter/DrinksFilter";
import { DrinksGrid } from "@/src/components/organisms/DrinksGrid/DrinksGrid";
import { NoDrinksMatch } from "@/src/components/organisms/NoDrinksMatch/NoDrinksMatch";
import { filterDrinks } from "@/src/components/organisms/DrinksCatalog/DrinksCatalog.utils";
import { IngredientFilterOption } from "@/src/utils/ingredients/ingredients";

type DrinksCatalogClientProps = {
  drinks: DrinkWithIngredients[];
  favoriteDrinkIds: ReadonlySet<string> | null;
  spirits: IngredientFilterOption[];
  additional: IngredientFilterOption[];
};

export const DrinksCatalogClient = ({
  drinks,
  favoriteDrinkIds,
  spirits,
  additional,
}: DrinksCatalogClientProps) => {
  const { activeFilters, activeFilterNames, drinkType, clearFilters } =
    useDrinkFilters();
  const filteredDrinks = filterDrinks(drinks, activeFilters, drinkType);
  const isFilteredOut =
    filteredDrinks.length === 0 && activeFilterNames.length > 0;

  return (
    <>
      <DrinksFilter
        spirits={spirits}
        additional={additional}
        resultCount={filteredDrinks.length}
      />
      {isFilteredOut ? (
        <NoDrinksMatch onClearFilters={clearFilters} />
      ) : (
        <DrinksGrid
          drinks={filteredDrinks}
          favoriteDrinkIds={favoriteDrinkIds}
        />
      )}
    </>
  );
};
