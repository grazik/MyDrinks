import { beforeEach, describe, expect, it, vi } from "vitest";
import { createOrder } from "@/db/createOrder";
import { getDrinkVirginFlags } from "@/db/getDrink";
import { getActiveEventWithDrinkIds } from "@/db/getEvent";
import { getUserDto } from "@/lib/auth/getUserDto";
import { orderDrink } from "@/src/actions/orderDrink";
import { ORDER_ERRORS } from "@/src/constants/order";

vi.mock("@/db/createOrder", () => ({ createOrder: vi.fn() }));
vi.mock("@/db/getDrink", () => ({ getDrinkVirginFlags: vi.fn() }));
vi.mock("@/db/getEvent", () => ({ getActiveEventWithDrinkIds: vi.fn() }));
vi.mock("@/lib/auth/getUserDto", () => ({ getUserDto: vi.fn() }));

const DRINK_ID = "3f0e8a52-6c1d-4b7e-9a35-2d8c4f6b1e90";
const OTHER_DRINK_ID = "b1c2d3e4-5f60-4a7b-8c9d-0e1f2a3b4c5d";

const order = { drinkId: DRINK_ID, quantity: 2, isVirgin: false };
const virginOrder = { ...order, isVirgin: true };

const mockVirginFlags = (isVirginAllowed: boolean, alcoholFlags: boolean[]) =>
  vi.mocked(getDrinkVirginFlags).mockResolvedValue({
    isVirginAllowed,
    ingredients: alcoholFlags.map((isAlcoholic) => ({
      ingredient: { isAlcoholic },
    })),
  });

const mockActiveEvent = (isSoldOut: boolean) =>
  vi.mocked(getActiveEventWithDrinkIds).mockResolvedValue({
    id: "tonight",
    title: "Tonight",
    description: "",
    eventDate: new Date(0),
    image: "",
    slug: "tonight",
    status: "ACTIVE",
    eventDrink: [{ drinkId: DRINK_ID, isSoldOut }],
  });

const expectRejected = async (
  data: Parameters<typeof orderDrink>[0],
  message: string,
) => {
  expect(await orderDrink(data)).toEqual({ ok: false, message });
  expect(createOrder).not.toHaveBeenCalled();
};

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(getUserDto).mockResolvedValue({
    sub: "guest",
    email: "guest@example.com",
    role: "CUSTOMER",
  });
  mockActiveEvent(false);
});

describe("orderDrink", () => {
  it("places a regular order for the signed-in guest at the active event", async () => {
    expect(await orderDrink(order)).toEqual({ ok: true });
    expect(createOrder).toHaveBeenCalledExactlyOnceWith({
      ...order,
      userId: "guest",
      eventId: "tonight",
    });
  });

  it("rejects a signed-out guest", async () => {
    vi.mocked(getUserDto).mockResolvedValue(null);

    await expectRejected(order, ORDER_ERRORS.unauthorized);
  });

  it("rejects an order when no event is active", async () => {
    vi.mocked(getActiveEventWithDrinkIds).mockResolvedValue(null);

    await expectRejected(order, ORDER_ERRORS.noActiveEvent);
  });

  it("rejects a drink that is not on tonight's menu", async () => {
    await expectRejected(
      { ...order, drinkId: OTHER_DRINK_ID },
      ORDER_ERRORS.noDrinkInActiveEvent,
    );
  });

  it.each([order, virginOrder])(
    "rejects a sold-out drink (virgin: $isVirgin)",
    async (data) => {
      mockActiveEvent(true);
      mockVirginFlags(true, [true, false]);

      await expectRejected(data, ORDER_ERRORS.soldOut);
    },
  );

  it.each([0, 6])("rejects a quantity of %i", async (quantity) => {
    await expectRejected({ ...order, quantity }, ORDER_ERRORS.invalidData);
  });
});

describe("orderDrink, virgin", () => {
  it("keeps the virgin flag on the created order", async () => {
    mockVirginFlags(true, [true, false]);

    expect(await orderDrink(virginOrder)).toEqual({ ok: true });
    expect(createOrder).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ isVirgin: true }),
    );
  });

  it.each([
    ["the drink does not allow it", false, [true, false]],
    ["the drink is already a mocktail", true, [false, false]],
    ["the drink has no ingredients", true, []],
  ])("is rejected when %s", async (_, isVirginAllowed, alcoholFlags) => {
    mockVirginFlags(isVirginAllowed, alcoholFlags);

    await expectRejected(virginOrder, ORDER_ERRORS.virginNotAvailable);
  });

  it("is rejected when the drink no longer exists", async () => {
    vi.mocked(getDrinkVirginFlags).mockResolvedValue(null);

    await expectRejected(virginOrder, ORDER_ERRORS.virginNotAvailable);
  });
});
