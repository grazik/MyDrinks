"use client";

import { startTransition, use, useOptimistic } from "react";
import Image from "next/image";
import { Separator } from "@/src/components/atoms/Separator/Separator";
import { ToggleSwitch } from "@/src/components/atoms/ToggleSwitch/ToggleSwitch";
import { toastContext } from "@/src/contexts/ToastContext/toastContext";
import { setDrinkSoldOut } from "@/src/actions/setDrinkSoldOut";
import { MenuDrink } from "@/src/types/event.types";

type MenuDrinkRowProps = {
  menuDrink: MenuDrink;
  waitingCount: number;
  onSoldOutChange: (drinkId: string, isSoldOut: boolean) => void;
};

export const MenuDrinkRow = ({
  menuDrink: { drinkId, isSoldOut, drink },
  waitingCount,
  onSoldOutChange,
}: MenuDrinkRowProps) => {
  const { showToast } = use(toastContext);
  const [shownIsSoldOut, setShownIsSoldOut] = useOptimistic(isSoldOut);

  const handleChange = (isOnSale: boolean) => {
    startTransition(async () => {
      setShownIsSoldOut(!isOnSale);

      const result = await setDrinkSoldOut({ drinkId, isSoldOut: !isOnSale });

      if (!result.ok) {
        showToast(result.message);
        return;
      }

      // Without this the switch would flick back until the live update lands.
      startTransition(() => onSoldOutChange(drinkId, !isOnSale));
    });
  };

  return (
    <li className="event-menu__drink">
      {drink.image && (
        <Image
          className="event-menu__image"
          src={drink.image}
          alt=""
          width={48}
          height={56}
        />
      )}
      <ToggleSwitch
        className="event-menu__switch"
        label={drink.name}
        hint={
          shownIsSoldOut && (
            <>
              <strong>Sold out</strong>
              {waitingCount > 0 && (
                <>
                  <Separator />
                  {waitingCount} still waiting
                </>
              )}
            </>
          )
        }
        isChecked={!shownIsSoldOut}
        onChange={handleChange}
      />
    </li>
  );
};
