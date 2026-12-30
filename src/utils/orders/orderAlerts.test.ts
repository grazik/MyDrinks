import { OrderStatus } from "@prisma/client";
import { describe, expect, it } from "vitest";
import {
  findNewAlerts,
  findNewPendingOrders,
  getAlertKey,
  getAlertText,
  getOpenAlerts,
} from "@/src/utils/orders/orderAlerts";

const { PENDING, MIXING, READY, COMPLETED, CANCELLED } = OrderStatus;

const order = (id: string, status: OrderStatus) => ({ id, status });

const drinkOrder = (name: string, { quantity = 1, isVirgin = false } = {}) => ({
  quantity,
  isVirgin,
  drink: { name, ingredients: [{ ingredient: { isAlcoholic: true } }] },
});

describe("findNewAlerts", () => {
  it.each([
    ["mixing to ready", MIXING, READY, true],
    ["pending to cancelled", PENDING, CANCELLED, true],
    ["ready to cancelled", READY, CANCELLED, true],
    ["pending to mixing", PENDING, MIXING, false],
    ["ready to completed", READY, COMPLETED, false],
    ["ready staying ready", READY, READY, false],
  ])("%s", (_, before, after, isAlert) => {
    const alerts = findNewAlerts([order("a", before)], [order("a", after)]);

    expect(alerts).toHaveLength(isAlert ? 1 : 0);
  });

  it("reports an order that was made while the phone was offline", () => {
    expect(findNewAlerts([], [order("a", READY)])).toHaveLength(1);
  });
});

describe("getOpenAlerts", () => {
  it("leaves out dismissed orders", () => {
    const orders = [order("a", READY), order("b", READY), order("c", MIXING)];
    const dismissed = new Set([getAlertKey(orders[0])]);

    expect(getOpenAlerts(orders, READY, dismissed)).toEqual([orders[1]]);
  });

  it("still reports a cancellation after the ready alert was dismissed", () => {
    const dismissed = new Set([getAlertKey(order("a", READY))]);

    expect(
      getOpenAlerts([order("a", CANCELLED)], CANCELLED, dismissed),
    ).toHaveLength(1);
  });
});

describe("getAlertText", () => {
  it.each([
    [
      "one drink",
      READY,
      [drinkOrder("Negroni")],
      "Your Negroni is ready",
      "Pick it up at the bar",
    ],
    [
      "a virgin drink",
      READY,
      [drinkOrder("Negroni", { isVirgin: true })],
      "Your virgin Negroni is ready",
      "Pick it up at the bar",
    ],
    [
      "one order of several drinks",
      READY,
      [drinkOrder("Paloma", { quantity: 2 })],
      "Your order is ready",
      "2× Paloma · Pick it up at the bar",
    ],
    [
      "several orders",
      READY,
      [
        drinkOrder("Negroni"),
        drinkOrder("Negroni", { quantity: 2, isVirgin: true }),
      ],
      "2 orders are ready",
      "Negroni, 2× virgin Negroni",
    ],
    [
      "a cancelled drink",
      CANCELLED,
      [drinkOrder("Hugo")],
      "Your Hugo was cancelled",
      "Ask at the bar or pick another drink",
    ],
  ] as const)("describes %s", (_, status, orders, title, detail) => {
    expect(getAlertText(status, [...orders])).toEqual({ title, detail });
  });
});

describe("findNewPendingOrders", () => {
  it("reports only pending orders that weren't known", () => {
    const orders = [
      order("known", PENDING),
      order("new", PENDING),
      order("moved on", MIXING),
    ];

    expect(findNewPendingOrders(new Set(["known"]), orders)).toEqual([
      orders[1],
    ]);
  });
});
