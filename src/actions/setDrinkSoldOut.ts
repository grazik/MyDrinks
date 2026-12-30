"use server";

import { z } from "zod";
import { getActiveEvent } from "@/db/getEvent";
import { updateDrinkSoldOut } from "@/db/updateDrinkSoldOut";
import { getUserDto } from "@/lib/auth/getUserDto";
import { isStaff } from "@/lib/auth/roles";
import { MENU_ERRORS, ORDER_ERRORS } from "@/src/constants/order";
import type { ActionResult } from "@/src/types/generic.types";

const setDrinkSoldOutSchema = z.object({
  drinkId: z.uuid(),
  isSoldOut: z.boolean(),
});

export const setDrinkSoldOut = async (
  input: z.infer<typeof setDrinkSoldOutSchema>,
): Promise<ActionResult> => {
  const user = await getUserDto();

  if (!user || !isStaff(user.role)) {
    return { ok: false, message: MENU_ERRORS.forbidden };
  }

  const parsedInput = setDrinkSoldOutSchema.safeParse(input);

  if (!parsedInput.success) {
    return { ok: false, message: MENU_ERRORS.invalidData };
  }

  const activeEvent = await getActiveEvent();

  if (!activeEvent) {
    return { ok: false, message: ORDER_ERRORS.noActiveEvent };
  }

  const isUpdated = await updateDrinkSoldOut({
    ...parsedInput.data,
    eventId: activeEvent.id,
  });

  return isUpdated
    ? { ok: true }
    : { ok: false, message: ORDER_ERRORS.noDrinkInActiveEvent };
};
