import { OrderWithDrinkWithIngredients } from "@/src/types/order.types";
import {
  formatIngredientNames,
  getAlcoholicIngredientNames,
  IngredientListStyle,
} from "@/src/utils/drinks/drinks";

type VirginBannerProps = {
  drink: Pick<
    OrderWithDrinkWithIngredients["drink"],
    "ingredients" | "virginNote"
  >;
};

export const VirginBanner = ({ drink }: VirginBannerProps) => (
  <div className="recipe-panel__virgin-banner">
    <p className="recipe-panel__virgin-banner-title">Virgin order</p>
    <p className="recipe-panel__virgin-banner-text">
      Leave out{" "}
      {formatIngredientNames(
        getAlcoholicIngredientNames(drink),
        IngredientListStyle.LABEL,
      )}
      .
    </p>
    {drink.virginNote && <p>{drink.virginNote}</p>}
  </div>
);
