import { prisma } from "@/db/db";

type FavoriteKey = { userId: string; drinkId: string };

// Both are no-ops when the drink is already in the requested state, so a double
// tap or a second open tab can't fail or flip it back.
export const addFavorite = (favorite: FavoriteKey) =>
  prisma.favorite.createMany({ data: favorite, skipDuplicates: true });

export const removeFavorite = (favorite: FavoriteKey) =>
  prisma.favorite.deleteMany({ where: favorite });
