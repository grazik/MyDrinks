import { getOrderById } from "@/db/getOrders";
import { ORDER_CONFLICT_MESSAGES, ORDER_ERRORS } from "@/src/constants/order";
import type { ActionResult } from "@/src/types/generic.types";

export const getOrderConflict = async (
  orderId: string,
): Promise<ActionResult> => {
  const order = await getOrderById(orderId);

  return {
    ok: false,
    message: order
      ? ORDER_CONFLICT_MESSAGES[order.status]
      : ORDER_ERRORS.notFound,
  };
};
