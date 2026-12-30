"use client";

import { useMemo, useState } from "react";
import { Order } from "@prisma/client";
import { Drawer } from "@/src/components/molecules/Drawer/Drawer";
import { H2SubsectionHeading } from "@/src/components/atoms/SectionHeading/SectionHeading";
import { useBreakpoint } from "@/src/hooks/useBreakpoint";
import { MenuDrink } from "@/src/types/event.types";
import { countWaitingByDrink } from "@/src/utils/orders/orders";
import { MenuDrinkRow } from "./components/MenuDrinkRow";
import CocktailIcon from "public/icons/cocktail.svg";

import "./event-menu.scss";

type EventMenuProps = {
  menu: MenuDrink[];
  orders: Pick<Order, "drinkId" | "quantity" | "status">[];
  onSoldOutChange: (drinkId: string, isSoldOut: boolean) => void;
};

export const EventMenu = ({
  menu,
  orders,
  onSoldOutChange,
}: EventMenuProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const breakpoint = useBreakpoint();
  const waitingByDrink = useMemo(() => countWaitingByDrink(orders), [orders]);

  const soldOutCount = menu.filter(({ isSoldOut }) => isSoldOut).length;

  return (
    <>
      <button
        type="button"
        className="event-menu__open"
        aria-haspopup="dialog"
        onClick={() => setIsOpen(true)}
      >
        <CocktailIcon />
        <span className="event-menu__label">Menu</span>
        {soldOutCount > 0 && (
          <span className="event-menu__count">
            {soldOutCount}
            <span className="event-menu__label"> sold out</span>
          </span>
        )}
      </button>
      <Drawer
        side={breakpoint === "mobile" ? "bottom" : "right"}
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        label="Tonight's menu"
        isNarrow
      >
        {isOpen && (
          <div className="event-menu">
            <div className="event-menu__header">
              <H2SubsectionHeading>Tonight&apos;s menu</H2SubsectionHeading>
              <button
                type="button"
                className="event-menu__close"
                aria-label="Close"
                onClick={() => setIsOpen(false)}
              >
                &times;
              </button>
            </div>
            <p className="event-menu__intro">
              Switch a drink off when it&apos;s sold out.
            </p>
            <ul>
              {menu.map((menuDrink) => (
                <MenuDrinkRow
                  key={menuDrink.drinkId}
                  menuDrink={menuDrink}
                  waitingCount={waitingByDrink[menuDrink.drinkId] ?? 0}
                  onSoldOutChange={onSoldOutChange}
                />
              ))}
            </ul>
          </div>
        )}
      </Drawer>
    </>
  );
};
