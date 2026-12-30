import { describe, expect, it } from "vitest";
import {
  countWaitingByDrink,
  getOrderKind,
  OrderKind,
} from "@/src/utils/orders/orders";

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

describe("countWaitingByDrink", () => {
  it("adds up the glasses still to be made, per drink", () => {
    expect(
      countWaitingByDrink([
        { drinkId: "margarita", quantity: 2, status: "PENDING" },
        { drinkId: "margarita", quantity: 1, status: "MIXING" },
        { drinkId: "margarita", quantity: 5, status: "READY" },
        { drinkId: "margarita", quantity: 5, status: "COMPLETED" },
        { drinkId: "margarita", quantity: 5, status: "CANCELLED" },
        { drinkId: "mule", quantity: 1, status: "PENDING" },
      ]),
    ).toEqual({ margarita: 3, mule: 1 });
  });
});
