"use client";

import { use, useState, useTransition } from "react";
import { Cta } from "@/src/components/atoms/Cta/Cta";
import { Spinner } from "@/src/components/atoms/Spinner/Spinner";
import { toastContext } from "@/src/contexts/ToastContext/toastContext";
import { orderAlertsContext } from "@/src/contexts/OrderAlertsContext/orderAlertsContext";
import { cancelOwnOrder } from "@/src/actions/cancelOwnOrder";

type CancelOrderProps = {
  orderId: string;
};

export const CancelOrder = ({ orderId }: CancelOrderProps) => {
  const [isConfirming, setIsConfirming] = useState(false);
  const { showToast } = use(toastContext);
  const { muteOwnCancellation, unmuteOwnCancellation } =
    use(orderAlertsContext);
  const [isPending, startTransition] = useTransition();

  const handleConfirm = () => {
    startTransition(async () => {
      // Before the action, because the live update can arrive before its result.
      muteOwnCancellation(orderId);
      const result = await cancelOwnOrder(orderId);

      if (!result.ok) {
        unmuteOwnCancellation(orderId);
        showToast(result.message);
        setIsConfirming(false);
      }
    });
  };

  return (
    <>
      {isConfirming ? (
        <>
          <Cta
            fill="outline"
            tone="primary"
            disabled={isPending}
            onClick={() => setIsConfirming(false)}
          >
            Keep it
          </Cta>
          <Cta
            fill="solid"
            tone="danger"
            disabled={isPending}
            onClick={handleConfirm}
          >
            {isPending && <Spinner />} Confirm
          </Cta>
        </>
      ) : (
        <Cta fill="outline" tone="danger" onClick={() => setIsConfirming(true)}>
          Cancel
        </Cta>
      )}
    </>
  );
};
