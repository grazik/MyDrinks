"use server";

import { z } from "zod";
import { OrderStatus } from "@prisma/client";
import { getOrderById } from "@/db/getOrders";
import { transitionOrderStatus } from "@/db/updateOrder";
import { getUserDto } from "@/lib/auth/getUserDto";
import { ORDER_ERRORS } from "@/src/constants/order";
import { getOrderConflict } from "@/src/utils/orders/getOrderConflict";
import type { ActionResult } from "@/src/types/generic.types";

/** Customer self-service cancellation. Bartenders cancel via updateOrderStatus. */
export const cancelOwnOrder = async (
  orderId: string,
): Promise<ActionResult> => {
  const user = await getUserDto();

  if (!user) {
    return { ok: false, message: ORDER_ERRORS.unauthorized };
  }

  const parsedId = z.uuid().safeParse(orderId);

  if (!parsedId.success) {
    return { ok: false, message: ORDER_ERRORS.invalidData };
  }

  const order = await getOrderById(parsedId.data);

  if (!order || order.userId !== user.sub) {
    return { ok: false, message: ORDER_ERRORS.notFound };
  }

  const isCancelled = await transitionOrderStatus({
    orderId: order.id,
    from: OrderStatus.PENDING,
    to: OrderStatus.CANCELLED,
  });

  return isCancelled ? { ok: true } : getOrderConflict(order.id);
};
