import { OrderStatus, UserRole } from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getOrderById } from "@/db/getOrders";
import { setOrderStatus } from "@/db/updateOrder";
import { getUserDto } from "@/lib/auth/getUserDto";
import { cancelOwnOrder } from "@/src/actions/cancelOwnOrder";
import { updateOrderStatus } from "@/src/actions/updateOrderStatus";
import { ORDER_ERRORS } from "@/src/constants/order";

vi.mock("@/db/getOrders", () => ({ getOrderById: vi.fn() }));
vi.mock("@/db/updateOrder", () => ({ setOrderStatus: vi.fn() }));
vi.mock("@/lib/auth/getUserDto", () => ({ getUserDto: vi.fn() }));

const ORDER_ID = "3f0e8a52-6c1d-4b7e-9a35-2d8c4f6b1e90";
const GUEST_ID = "guest";

const STATUSES = Object.values(OrderStatus);

// Spelled out rather than read from ALLOWED_TRANSITIONS, so that a mistake
// there fails a test.
const LEGAL_MOVES = [
  "PENDING -> MIXING",
  "PENDING -> CANCELLED",
  "MIXING -> READY",
  "MIXING -> CANCELLED",
  "READY -> COMPLETED",
  "READY -> CANCELLED",
];

const MOVES = STATUSES.flatMap((from) =>
  STATUSES.map((to) => ({
    from,
    to,
    isLegal: LEGAL_MOVES.includes(`${from} -> ${to}`),
  })),
);

const signInAs = (role: UserRole, sub = "user") =>
  vi
    .mocked(getUserDto)
    .mockResolvedValue({ sub, email: "user@example.com", role });

const mockOrder = (status: OrderStatus) =>
  vi.mocked(getOrderById).mockResolvedValue({
    id: ORDER_ID,
    orderNumber: 1,
    quantity: 1,
    isVirgin: false,
    status,
    eventId: "tonight",
    drinkId: "drink",
    userId: GUEST_ID,
    createdAt: new Date(0),
    updatedAt: new Date(0),
  });

beforeEach(() => {
  vi.resetAllMocks();
});

describe("updateOrderStatus", () => {
  it.each(MOVES.filter(({ isLegal }) => isLegal))(
    "lets a bartender move $from to $to",
    async ({ from, to }) => {
      signInAs("BARTENDER");
      mockOrder(from);

      expect(await updateOrderStatus(ORDER_ID, to)).toEqual({ ok: true });
      expect(setOrderStatus).toHaveBeenCalledExactlyOnceWith(ORDER_ID, to);
    },
  );

  it.each(MOVES.filter(({ isLegal }) => !isLegal))(
    "refuses to move $from to $to",
    async ({ from, to }) => {
      signInAs("BARTENDER");
      mockOrder(from);

      expect(await updateOrderStatus(ORDER_ID, to)).toEqual({
        ok: false,
        message: ORDER_ERRORS.invalidTransition,
      });
      expect(setOrderStatus).not.toHaveBeenCalled();
    },
  );

  it("lets an admin update an order", async () => {
    signInAs("ADMIN");
    mockOrder("PENDING");

    expect(await updateOrderStatus(ORDER_ID, "MIXING")).toEqual({ ok: true });
  });

  it("refuses a customer, even on their own order", async () => {
    signInAs("CUSTOMER", GUEST_ID);
    mockOrder("PENDING");

    expect(await updateOrderStatus(ORDER_ID, "MIXING")).toEqual({
      ok: false,
      message: ORDER_ERRORS.forbidden,
    });
    expect(setOrderStatus).not.toHaveBeenCalled();
  });
});

describe("cancelOwnOrder", () => {
  it("cancels the guest's own pending order", async () => {
    signInAs("CUSTOMER", GUEST_ID);
    mockOrder("PENDING");

    expect(await cancelOwnOrder(ORDER_ID)).toEqual({ ok: true });
    expect(setOrderStatus).toHaveBeenCalledExactlyOnceWith(
      ORDER_ID,
      "CANCELLED",
    );
  });

  it.each(STATUSES.filter((status) => status !== "PENDING"))(
    "refuses once the order is %s",
    async (status) => {
      signInAs("CUSTOMER", GUEST_ID);
      mockOrder(status);

      expect(await cancelOwnOrder(ORDER_ID)).toEqual({
        ok: false,
        message: ORDER_ERRORS.notCancellable,
      });
      expect(setOrderStatus).not.toHaveBeenCalled();
    },
  );

  it("hides another guest's order", async () => {
    signInAs("CUSTOMER", "someone-else");
    mockOrder("PENDING");

    expect(await cancelOwnOrder(ORDER_ID)).toEqual({
      ok: false,
      message: ORDER_ERRORS.notFound,
    });
    expect(setOrderStatus).not.toHaveBeenCalled();
  });
});
