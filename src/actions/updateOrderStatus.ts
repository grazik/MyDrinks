"use server";

import { OrderStatus } from "@prisma/client";
import { getUserDto } from "@/lib/auth/getUserDto";
import { isStaff } from "@/lib/auth/roles";
import { ORDER_ERRORS, ALLOWED_TRANSITIONS } from "@/src/constants/order";
import z from "zod";
import { transitionOrderStatus } from "@/db/updateOrder";
import { getOrderConflict } from "@/src/utils/orders/getOrderConflict";
import type { ActionResult } from "@/src/types/generic.types";

type UpdateOrderStatusInput = {
  orderId: string;
  /** The status the bartender saw when they acted, so a stale screen can't override a newer change. */
  from: OrderStatus;
  to: OrderStatus;
};

const updateOrderStatusSchema = z.object({
  orderId: z.uuid(),
  from: z.enum(OrderStatus),
  to: z.enum(OrderStatus),
});

export const updateOrderStatus = async (
  input: UpdateOrderStatusInput,
): Promise<ActionResult> => {
  const user = await getUserDto();

  if (!user || !isStaff(user.role)) {
    return { ok: false, message: ORDER_ERRORS.forbidden };
  }

  const parsedInput = updateOrderStatusSchema.safeParse(input);

  if (!parsedInput.success) {
    return { ok: false, message: ORDER_ERRORS.invalidData };
  }

  const { orderId, from, to } = parsedInput.data;

  if (!ALLOWED_TRANSITIONS[from].includes(to)) {
    return { ok: false, message: ORDER_ERRORS.invalidTransition };
  }

  const isUpdated = await transitionOrderStatus({ orderId, from, to });

  return isUpdated ? { ok: true } : getOrderConflict(orderId);
};
