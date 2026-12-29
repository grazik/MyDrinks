import { describe, expect, it } from "vitest";
import { DrinkType } from "@/src/constants/DrinkType";
import {
  isMocktail,
  isVirginAvailable,
  matchesDrinkType,
} from "@/src/utils/drinks/drinks";

const drinkWith = (...alcoholFlags: boolean[]) => ({
  ingredients: alcoholFlags.map((isAlcoholic) => ({
    ingredient: { isAlcoholic },
  })),
});

const ALCOHOL_FREE = drinkWith(false, false);
const ONE_ALCOHOLIC = drinkWith(false, true, false);
const NO_INGREDIENTS = drinkWith();

describe("isMocktail", () => {
  it("is true when no ingredient is alcoholic", () => {
    expect(isMocktail(ALCOHOL_FREE)).toBe(true);
  });

  it("is false when a single ingredient is alcoholic", () => {
    expect(isMocktail(ONE_ALCOHOLIC)).toBe(false);
  });

  it("is false for a drink with no ingredients", () => {
    expect(isMocktail(NO_INGREDIENTS)).toBe(false);
  });
});

describe("isVirginAvailable", () => {
  it("is true for a cocktail whose recipe works without alcohol", () => {
    expect(isVirginAvailable({ ...ONE_ALCOHOLIC, isVirginAllowed: true })).toBe(
      true,
    );
  });

  it.each([
    ["a cocktail that does not allow it", ONE_ALCOHOLIC, false],
    ["a mocktail", ALCOHOL_FREE, true],
    ["a drink with no ingredients", NO_INGREDIENTS, true],
  ])("is false for %s", (_, drink, isVirginAllowed) => {
    expect(isVirginAvailable({ ...drink, isVirginAllowed })).toBe(false);
  });
});

describe("matchesDrinkType", () => {
  it("keeps cocktails with a virgin version out of the mocktails filter", () => {
    const drink = { ...ONE_ALCOHOLIC, isVirginAllowed: true };

    expect(matchesDrinkType(drink, DrinkType.MOCKTAIL)).toBe(false);
    expect(matchesDrinkType(drink, DrinkType.COCKTAIL)).toBe(true);
  });

  it("treats a drink with no ingredients as a cocktail", () => {
    expect(matchesDrinkType(NO_INGREDIENTS, DrinkType.MOCKTAIL)).toBe(false);
    expect(matchesDrinkType(NO_INGREDIENTS, DrinkType.COCKTAIL)).toBe(true);
  });
});
