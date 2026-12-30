import { beforeEach, describe, expect, it, vi } from "vitest";
import { revalidatePath } from "next/cache";
import { addFavorite, removeFavorite } from "@/db/updateFavorite";
import { getUserDto } from "@/lib/auth/getUserDto";
import { setFavorite } from "@/src/actions/setFavorite";
import { FAVORITE_ERRORS } from "@/src/constants/favorite";

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/db/updateFavorite", () => ({
  addFavorite: vi.fn(),
  removeFavorite: vi.fn(),
}));
vi.mock("@/lib/auth/getUserDto", () => ({ getUserDto: vi.fn() }));

const DRINK_ID = "3f0e8a52-6c1d-4b7e-9a35-2d8c4f6b1e90";

const expectRejected = async (
  data: Parameters<typeof setFavorite>[0],
  message: string,
) => {
  expect(await setFavorite(data)).toEqual({ ok: false, message });
  expect(addFavorite).not.toHaveBeenCalled();
  expect(removeFavorite).not.toHaveBeenCalled();
};

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(getUserDto).mockResolvedValue({
    sub: "guest",
    email: "guest@example.com",
    role: "CUSTOMER",
  });
});

describe("setFavorite", () => {
  it.each([
    ["saves", true, addFavorite, removeFavorite],
    ["removes", false, removeFavorite, addFavorite],
  ])(
    "%s the drink for the signed-in guest",
    async (_, isFavorite, called, notCalled) => {
      expect(await setFavorite({ drinkId: DRINK_ID, isFavorite })).toEqual({
        ok: true,
      });
      expect(called).toHaveBeenCalledExactlyOnceWith({
        userId: "guest",
        drinkId: DRINK_ID,
      });
      expect(notCalled).not.toHaveBeenCalled();
      expect(revalidatePath).toHaveBeenCalledWith("/", "layout");
    },
  );

  it("ignores a user id sent by the client", async () => {
    const data = {
      drinkId: DRINK_ID,
      isFavorite: true,
      userId: "someone-else",
    };

    await setFavorite(data);

    expect(addFavorite).toHaveBeenCalledExactlyOnceWith({
      userId: "guest",
      drinkId: DRINK_ID,
    });
  });

  it("rejects a signed-out guest", async () => {
    vi.mocked(getUserDto).mockResolvedValue(null);

    await expectRejected(
      { drinkId: DRINK_ID, isFavorite: true },
      FAVORITE_ERRORS.unauthorized,
    );
  });

  it("rejects an invalid drink id", async () => {
    await expectRejected(
      { drinkId: "mojito", isFavorite: true },
      FAVORITE_ERRORS.updateFailed,
    );
  });
});
