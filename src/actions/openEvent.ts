"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { openEvent as openEventInDb } from "@/db/updateEvent";
import { getUserDto } from "@/lib/auth/getUserDto";
import { isStaff } from "@/lib/auth/roles";
import { STAFF_ROUTES } from "@/src/constants/staff";
import { EVENT_ERRORS } from "@/src/constants/event";
import type { ActionResult } from "@/src/types/generic.types";

export const openEvent = async (eventId: string): Promise<ActionResult> => {
  const user = await getUserDto();

  if (!user || !isStaff(user.role)) {
    return { ok: false, message: EVENT_ERRORS.forbidden };
  }

  const parsedId = z.uuid().safeParse(eventId);

  if (!parsedId.success) {
    return { ok: false, message: EVENT_ERRORS.invalidData };
  }

  const result = await openEventInDb(parsedId.data);

  // Also after a refusal: it means the page the user acted on was out of date.
  revalidatePath(STAFF_ROUTES.events);

  return result === "opened"
    ? { ok: true }
    : { ok: false, message: EVENT_ERRORS[result] };
};
