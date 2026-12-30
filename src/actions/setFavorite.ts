"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { addFavorite, removeFavorite } from "@/db/updateFavorite";
import { getUserDto } from "@/lib/auth/getUserDto";
import { favoriteDtoSchema } from "@/lib/dto/favorite";
import { FAVORITE_ERRORS } from "@/src/constants/favorite";
import type { ActionResult } from "@/src/types/generic.types";

export const setFavorite = async (
  data: z.infer<typeof favoriteDtoSchema>,
): Promise<ActionResult> => {
  const user = await getUserDto();

  if (!user) {
    return { ok: false, message: FAVORITE_ERRORS.unauthorized };
  }

  const parsedData = favoriteDtoSchema.safeParse(data);

  if (!parsedData.success) {
    return { ok: false, message: FAVORITE_ERRORS.updateFailed };
  }

  const { drinkId, isFavorite } = parsedData.data;
  const updateFavorite = isFavorite ? addFavorite : removeFavorite;

  await updateFavorite({ userId: user.sub, drinkId });

  // Without this the heart snaps back right after saving, and pages visited
  // earlier keep the old one. "/" with "layout" covers every page.
  revalidatePath("/", "layout");

  return { ok: true };
};
