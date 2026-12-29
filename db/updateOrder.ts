import { OrderStatus } from "@prisma/client";
import { notify } from "@/db/notify";
import {
  ORDERS_BARTENDER_CHANNEL,
  ORDERS_CUSTOMER_CHANNEL,
} from "@/lib/realtime/channels";
import { NotifyEvent } from "@/lib/sse/types";

type TransitionOrderStatusInput = {
  orderId: string;
  from: OrderStatus;
  to: OrderStatus;
};

/** Resolves to false, writing and broadcasting nothing, when the order is no longer in `from`. */
export const transitionOrderStatus = ({
  orderId,
  from,
  to,
}: TransitionOrderStatusInput): Promise<boolean> =>
  notify({
    type: NotifyEvent.UPDATE_ORDER,
    operation: async (tx) => {
      // The status check MUST stay in the UPDATE's own WHERE: checked in a
      // separate query, a concurrent change in between gets overwritten.
      const { count } = await tx.order.updateMany({
        where: { id: orderId, status: from },
        data: { status: to },
      });

      return count > 0;
    },
    channels: [ORDERS_CUSTOMER_CHANNEL, ORDERS_BARTENDER_CHANNEL],
    getPayload: (isUpdated) => (isUpdated ? { orderId } : null),
  });
