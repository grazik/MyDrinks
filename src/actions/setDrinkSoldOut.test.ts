import { UserRole } from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getActiveEvent } from "@/db/getEvent";
import { updateDrinkSoldOut } from "@/db/updateDrinkSoldOut";
import { getUserDto } from "@/lib/auth/getUserDto";
import { setDrinkSoldOut } from "@/src/actions/setDrinkSoldOut";
import { MENU_ERRORS, ORDER_ERRORS } from "@/src/constants/order";

vi.mock("@/db/getEvent", () => ({ getActiveEvent: vi.fn() }));
vi.mock("@/db/updateDrinkSoldOut", () => ({ updateDrinkSoldOut: vi.fn() }));
vi.mock("@/lib/auth/getUserDto", () => ({ getUserDto: vi.fn() }));

const change = {
  drinkId: "3f0e8a52-6c1d-4b7e-9a35-2d8c4f6b1e90",
  isSoldOut: true,
};

const signInAs = (role: UserRole) =>
  vi
    .mocked(getUserDto)
    .mockResolvedValue({ sub: "user", email: "user@example.com", role });

const expectRejected = async (input: typeof change, message: string) => {
  expect(await setDrinkSoldOut(input)).toEqual({ ok: false, message });
  expect(updateDrinkSoldOut).not.toHaveBeenCalled();
};

beforeEach(() => {
  vi.resetAllMocks();
  signInAs("BARTENDER");
  vi.mocked(updateDrinkSoldOut).mockResolvedValue(true);
  vi.mocked(getActiveEvent).mockResolvedValue({
    id: "tonight",
    title: "Tonight",
    description: "",
    eventDate: new Date(0),
    image: "",
    slug: "tonight",
    status: "ACTIVE",
  });
});

describe("setDrinkSoldOut", () => {
  it.each([true, false])(
    "lets a bartender set sold out to %s for the active event",
    async (isSoldOut) => {
      expect(await setDrinkSoldOut({ ...change, isSoldOut })).toEqual({
        ok: true,
      });
      expect(updateDrinkSoldOut).toHaveBeenCalledExactlyOnceWith({
        ...change,
        isSoldOut,
        eventId: "tonight",
      });
    },
  );

  it("refuses a customer", async () => {
    signInAs("CUSTOMER");

    await expectRejected(change, MENU_ERRORS.forbidden);
  });

  it("refuses a signed-out visitor", async () => {
    vi.mocked(getUserDto).mockResolvedValue(null);

    await expectRejected(change, MENU_ERRORS.forbidden);
  });

  it("refuses a malformed drink id", async () => {
    await expectRejected(
      { ...change, drinkId: "margarita" },
      MENU_ERRORS.invalidData,
    );
  });

  it("refuses when no event is active", async () => {
    vi.mocked(getActiveEvent).mockResolvedValue(null);

    await expectRejected(change, ORDER_ERRORS.noActiveEvent);
  });

  it("reports a drink that is not on tonight's menu", async () => {
    vi.mocked(updateDrinkSoldOut).mockResolvedValue(false);

    expect(await setDrinkSoldOut(change)).toEqual({
      ok: false,
      message: ORDER_ERRORS.noDrinkInActiveEvent,
    });
  });
});
