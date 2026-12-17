"use client";

import { use, useState, useTransition } from "react";
import { Cta } from "@/src/components/atoms/Cta/Cta";
import { Spinner } from "@/src/components/atoms/Spinner/Spinner";
import { QuantityStepper } from "@/src/components/atoms/QuantityStepper/QuantityStepper";
import { Toast } from "@/src/components/atoms/Toast/Toast";
import { ToggleSwitch } from "@/src/components/atoms/ToggleSwitch/ToggleSwitch";
import { Separator } from "@/src/components/atoms/Separator/Separator";
import { useToast } from "@/src/hooks/useToast";
import { virginOrderContext } from "@/src/contexts/VirginOrderContext/virginOrderContext";
import {
  formatIngredientNames,
  IngredientListStyle,
} from "@/src/utils/drinks/drinks";
import type { ActionResult } from "@/src/types/generic.types";
import "./quick-order-controls.scss";

interface QuickOrderControlsClientProps {
  isAvailable: boolean;
  isVirginAvailable?: boolean;
  omittedIngredientNames?: string[];
  onOrder?: (quantity: number, isVirgin: boolean) => Promise<ActionResult>;
}

export const QuickOrderControlsClient = ({
  isAvailable,
  isVirginAvailable = false,
  omittedIngredientNames = [],
  onOrder,
}: QuickOrderControlsClientProps) => {
  const [quantity, setQuantity] = useState(1);
  const { isVirgin, setIsVirgin } = use(virginOrderContext);
  const { toastProps, showToast } = useToast();
  const [isPending, startTransition] = useTransition();

  // The virgin toggle deliberately survives a successful order: an accidental
  // alcoholic drink is worse than an accidental virgin one.
  const handleOrder = () => {
    if (!onOrder) return;

    startTransition(async () => {
      const result = await onOrder(quantity, isVirgin);

      if (result.ok) {
        showToast("Order placed!", "success");
        setQuantity(1);
      } else {
        showToast(result.message);
      }
    });
  };

  if (!isAvailable) {
    return (
      <div className="quick-order-controls quick-order-controls--unavailable">
        <div className="quick-order-controls__unavailable-wrapper">
          <button
            type="button"
            className="quick-order-controls__unavailable-btn"
            disabled
          >
            Unavailable Tonight
          </button>
          <p className="quick-order-controls__micro-copy">
            This drink isn&apos;t on tonight&apos;s menu.
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Toast {...toastProps} />
      <div className="quick-order-controls quick-order-controls--available">
        {isVirginAvailable && (
          <ToggleSwitch
            label="Make it virgin"
            hint={
              <>
                Without{" "}
                {formatIngredientNames(
                  omittedIngredientNames,
                  IngredientListStyle.LABEL,
                )}
                <Separator />
                0% alcohol
              </>
            }
            isChecked={isVirgin}
            isDisabled={isPending}
            onChange={setIsVirgin}
          />
        )}
        <div className="quick-order-controls__row">
          <QuantityStepper value={quantity} onChange={setQuantity} />
          <Cta
            className="quick-order-controls__order-btn"
            disabled={isPending}
            onClick={handleOrder}
          >
            {isPending && <Spinner />} Order Now
          </Cta>
        </div>
      </div>
    </>
  );
};
