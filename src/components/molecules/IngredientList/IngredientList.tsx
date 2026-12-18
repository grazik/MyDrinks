import type { RecipeLine } from "@/src/utils/ingredients/ingredients";

import "./ingredient-list.scss";

type IngredientListProps = {
  lines: RecipeLine[];
  isVirgin: boolean;
};

export const IngredientList = ({ lines, isVirgin }: IngredientListProps) => (
  <ul className="ingredient-list">
    {lines.map(({ id, name, amount, unit, isAlcoholic }) => {
      const isSkipped = isVirgin && isAlcoholic;

      return (
        <li
          key={id}
          className={[
            "ingredient-list__item",
            "body-text",
            isSkipped && "ingredient-list__item--skipped",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          <p>
            {name}
            {isSkipped && (
              <span className="ingredient-list__skip-flag">skip</span>
            )}
          </p>
          <p className="body-text--dark">
            {amount} {unit}
          </p>
        </li>
      );
    })}
  </ul>
);
