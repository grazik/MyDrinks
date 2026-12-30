import { notify } from "@/db/notify";
import {
  ORDERS_BARTENDER_CHANNEL,
  ORDERS_CUSTOMER_CHANNEL,
  SoldOutEvent,
} from "@/lib/realtime/channels";
import { NotifyEvent } from "@/lib/sse/types";

class DrinkNotOnMenuError extends Error {}

/** Resolves to false, writing and broadcasting nothing, when the drink is not on the event's menu. */
export const updateDrinkSoldOut = async ({
  eventId,
  drinkId,
  isSoldOut,
}: SoldOutEvent): Promise<boolean> => {
  try {
    await notify({
      type: NotifyEvent.SOLD_OUT_CHANGED,
      operation: async (tx) => {
        const { count } = await tx.eventDrink.updateMany({
          where: { eventId, drinkId },
          data: { isSoldOut },
        });

        // Throwing aborts the transaction before notify broadcasts.
        if (count === 0) throw new DrinkNotOnMenuError();
      },
      channels: [ORDERS_CUSTOMER_CHANNEL, ORDERS_BARTENDER_CHANNEL],
      getPayload: () => ({ eventId, drinkId, isSoldOut }),
    });

    return true;
  } catch (error) {
    if (error instanceof DrinkNotOnMenuError) return false;
    throw error;
  }
};
