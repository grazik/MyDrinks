import { beforeEach, describe, expect, it, vi } from "vitest";
import { updateDrinkSoldOut } from "@/db/updateDrinkSoldOut";

const tx = vi.hoisted(() => ({
  eventDrink: { updateMany: vi.fn() },
  $executeRaw: vi.fn(),
}));

vi.mock("@/db/db", () => ({
  prisma: {
    $transaction: (run: (client: typeof tx) => Promise<unknown>) => run(tx),
  },
}));

const markSoldOut = () =>
  updateDrinkSoldOut({ eventId: "tonight", drinkId: "drink", isSoldOut: true });

beforeEach(() => {
  vi.resetAllMocks();
});

describe("updateDrinkSoldOut", () => {
  it("changes only that event's drink, then broadcasts", async () => {
    tx.eventDrink.updateMany.mockResolvedValue({ count: 1 });

    expect(await markSoldOut()).toBe(true);
    expect(tx.eventDrink.updateMany).toHaveBeenCalledExactlyOnceWith({
      where: { eventId: "tonight", drinkId: "drink" },
      data: { isSoldOut: true },
    });
    expect(tx.$executeRaw).toHaveBeenCalled();
  });

  it("broadcasts nothing when the drink is not on the menu", async () => {
    tx.eventDrink.updateMany.mockResolvedValue({ count: 0 });

    expect(await markSoldOut()).toBe(false);
    expect(tx.$executeRaw).not.toHaveBeenCalled();
  });
});
