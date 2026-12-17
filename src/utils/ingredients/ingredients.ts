import { IngredientType } from "@prisma/client";
import { IngredientCategory } from "@/src/constants/IngredientCategory";

export type IngredientFilterOption = {
  name: string;
  type: IngredientType;
  drinkCount: number;
};

export type ActiveDrinkFilters = Record<IngredientCategory, string[] | undefined>;

type DrinkWithIngredientNames = {
  ingredients: { ingredient: { name: string; type: IngredientType } }[];
};

export const groupIngredientsByCategory = <T extends { type: IngredientType }>(
  ingredients: T[],
) => {
  return Object.groupBy(ingredients, ({ type }) =>
    type === IngredientType.spirit
      ? IngredientCategory.SPIRITS
      : IngredientCategory.ADDITIONAL,
  );
};

export type DrinkIngredientRow = {
  id: string;
  amount: number;
  unit: string;
  ingredient: { name: string; type: IngredientType; isAlcoholic: boolean };
};

export type RecipeLine = {
  id: string;
  name: string;
  type: IngredientType;
  isAlcoholic: boolean;
  amount: number;
  unit: string;
};

const MILLILITRES = "ml";

const isSpirit = ({ type }: RecipeLine) => type === IngredientType.spirit;

const isMillilitres = ({ unit }: RecipeLine) => unit === MILLILITRES;

const trueFirst = (a: boolean, b: boolean) => Number(b) - Number(a);

// Amounts are only comparable within ml; other units fall back to name order.
const largerMillilitresFirst = (a: RecipeLine, b: RecipeLine) =>
  isMillilitres(a) && isMillilitres(b) ? b.amount - a.amount : 0;

// Alcoholic lines lead so the ones a virgin order skips sit together.
const compareRecipeLines = (a: RecipeLine, b: RecipeLine) =>
  trueFirst(a.isAlcoholic, b.isAlcoholic) ||
  trueFirst(isSpirit(a), isSpirit(b)) ||
  trueFirst(isMillilitres(a), isMillilitres(b)) ||
  largerMillilitresFirst(a, b) ||
  a.name.localeCompare(b.name);

const toRecipeLine = ({
  id,
  amount,
  unit,
  ingredient,
}: DrinkIngredientRow): RecipeLine => ({
  id,
  amount,
  unit,
  name: ingredient.name,
  type: ingredient.type,
  isAlcoholic: ingredient.isAlcoholic,
});

export const toSortedRecipeLines = (drinkIngredients: DrinkIngredientRow[]) =>
  drinkIngredients.map(toRecipeLine).sort(compareRecipeLines);

export const getDrinkIngredientNames = (drink: DrinkWithIngredientNames) =>
  drink.ingredients.map(({ ingredient }) => ingredient.name);

// Options are derived from the drinks rather than the ingredients table so
// that only ingredients which can actually produce results are offered.
export const buildIngredientFilterOptions = (
  drinks: DrinkWithIngredientNames[],
): IngredientFilterOption[] => {
  const uniqueIngredients = new Map(
    drinks.flatMap((drink) =>
      drink.ingredients.map(({ ingredient }) => [ingredient.name, ingredient]),
    ),
  );

  const countDrinksWith = (name: string) =>
    drinks.filter((drink) => getDrinkIngredientNames(drink).includes(name))
      .length;

  return [...uniqueIngredients.values()]
    .map(({ name, type }) => ({ name, type, drinkCount: countDrinksWith(name) }))
    .sort((a, b) => b.drinkCount - a.drinkCount || a.name.localeCompare(b.name));
};

const hasAnyOf = (ingredientNames: string[], selected: string[] = []) =>
  selected.length === 0 ||
  selected.some((name) => ingredientNames.includes(name));

// OR inside a category, AND between categories.
export const matchesDrinkFilters = (
  ingredientNames: string[],
  filters: ActiveDrinkFilters,
) =>
  hasAnyOf(ingredientNames, filters[IngredientCategory.SPIRITS]) &&
  hasAnyOf(ingredientNames, filters[IngredientCategory.ADDITIONAL]);
