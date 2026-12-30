import { DrinkWithIngredients } from "@/src/components/organisms/DrinksGrid/DrinkGrid";
import { DrinkCard } from "@/src/components/molecules/DrinkCard/DrinkCard";
import { FavoriteButton } from "@/src/components/molecules/FavoriteButton/FavoriteButton";
import { Grid } from "@/src/components/molecules/Grid/Grid";
import { isMocktail } from "@/src/utils/drinks/drinks";

import "./drinks-grid.scss";

type DrinksGridProps = {
  drinks: DrinkWithIngredients[];
  /** `null` when signed out: the cards then have no heart. */
  favoriteDrinkIds: ReadonlySet<string> | null;
};

export const DrinksGrid = ({ drinks, favoriteDrinkIds }: DrinksGridProps) => (
  <div className="drinks-grid">
    <Grid cols={{ mobile: 2, tablet: 3, tabletLandscape: 4, desktop: 5 }}>
      {drinks.map((drink) => (
        <DrinkCard
          drink={drink}
          isMocktail={isMocktail(drink)}
          action={
            favoriteDrinkIds && (
              <FavoriteButton
                drink={drink}
                isFavorite={favoriteDrinkIds.has(drink.id)}
              />
            )
          }
          key={drink.id}
        />
      ))}
    </Grid>
  </div>
);
