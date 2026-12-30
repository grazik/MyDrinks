import { prisma } from "@/db/db";

export const getUserFavoriteDrinkIds = async (userId: string) => {
  const favorites = await prisma.favorite.findMany({
    where: { userId },
    select: { drinkId: true },
  });

  return new Set(favorites.map(({ drinkId }) => drinkId));
};

export const getUserFavoriteDrinks = async (userId: string) => {
  const favorites = await prisma.favorite.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: {
      drink: {
        include: {
          ingredients: {
            include: { ingredient: true },
          },
        },
      },
    },
  });

  return favorites.map(({ drink }) => drink);
};
