import { beforeEach, describe, expect, it, vi } from "vitest";
import { transitionOrderStatus } from "@/db/updateOrder";

const tx = vi.hoisted(() => ({
  order: { updateMany: vi.fn() },
  $executeRaw: vi.fn(),
}));

vi.mock("@/db/db", () => ({
  prisma: {
    $transaction: (run: (client: typeof tx) => Promise<unknown>) => run(tx),
  },
}));

const startMixing = () =>
  transitionOrderStatus({ orderId: "order", from: "PENDING", to: "MIXING" });

beforeEach(() => {
  vi.resetAllMocks();
});

describe("transitionOrderStatus", () => {
  it("updates only an order still in the expected status, then broadcasts", async () => {
    tx.order.updateMany.mockResolvedValue({ count: 1 });

    expect(await startMixing()).toBe(true);
    expect(tx.order.updateMany).toHaveBeenCalledExactlyOnceWith({
      where: { id: "order", status: "PENDING" },
      data: { status: "MIXING" },
    });
    expect(tx.$executeRaw).toHaveBeenCalled();
  });

  it("broadcasts nothing when the order has moved on", async () => {
    tx.order.updateMany.mockResolvedValue({ count: 0 });

    expect(await startMixing()).toBe(false);
    expect(tx.$executeRaw).not.toHaveBeenCalled();
  });

  it("does not report a database failure as a lost update", async () => {
    tx.order.updateMany.mockRejectedValue(new Error("connection lost"));

    await expect(startMixing()).rejects.toThrow("connection lost");
  });
});
