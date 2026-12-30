import z from "zod";

export const favoriteDtoSchema = z.object({
  drinkId: z.uuid(),
  isFavorite: z.boolean(),
});
