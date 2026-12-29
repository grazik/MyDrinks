import { describe, expect, it } from "vitest";
import { getOrderKind, OrderKind } from "@/src/utils/orders/orders";

const cocktail = { ingredients: [{ ingredient: { isAlcoholic: true } }] };
const mocktail = { ingredients: [{ ingredient: { isAlcoholic: false } }] };

describe("getOrderKind", () => {
  it.each([
    ["a cocktail", cocktail, false, OrderKind.REGULAR],
    ["a cocktail ordered virgin", cocktail, true, OrderKind.VIRGIN],
    ["a mocktail", mocktail, false, OrderKind.MOCKTAIL],
    [
      "a virgin order of what is now a mocktail",
      mocktail,
      true,
      OrderKind.MOCKTAIL,
    ],
  ])("labels %s", (_, drink, isVirgin, expected) => {
    expect(getOrderKind({ drink, isVirgin })).toBe(expected);
  });
});
