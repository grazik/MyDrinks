import { cache } from "react";
import { redirect } from "next/navigation";
import { getUserDto } from "@/lib/auth/getUserDto";
import { AUTH_ROUTES } from "@/src/constants/auth";
import {
  getUserFavoriteDrinkIds,
  getUserFavoriteDrinks,
} from "@/db/getFavorites";

/** `null` when signed out, so callers can offer sign-in instead of saving. */
export const getMyFavoriteDrinkIds = cache(async () => {
  const userDto = await getUserDto();
  return userDto && getUserFavoriteDrinkIds(userDto.sub);
});

export const getMyFavoriteDrinks = cache(async () => {
  const userDto = await getUserDto();
  if (!userDto) redirect(AUTH_ROUTES.signIn);
  return getUserFavoriteDrinks(userDto.sub);
});
