import { ReactNode } from "react";
import {
  AlcoholFreeKind,
  AlcoholFreeTag,
} from "@/src/components/molecules/AlcoholFreeTag/AlcoholFreeTag";
import { OrderWithDrinkWithIngredients } from "@/src/types/order.types";
import { getOrderKind, OrderKind } from "@/src/utils/orders/orders";
import {
  formatIngredientNames,
  getAlcoholicIngredientNames,
  IngredientListStyle,
} from "@/src/utils/drinks/drinks";

type OrderMarkersProps = {
  order: Pick<OrderWithDrinkWithIngredients, "isVirgin" | "drink">;
};

type OrderDrink = OrderMarkersProps["order"]["drink"];

const VirginMarkers = ({ drink }: { drink: OrderDrink }) => (
  <>
    <AlcoholFreeTag kind={AlcoholFreeKind.VIRGIN} />
    <p className="order-card__omitted">
      Without{" "}
      {formatIngredientNames(
        getAlcoholicIngredientNames(drink),
        IngredientListStyle.LABEL,
      )}
    </p>
  </>
);

const MARKERS: Record<OrderKind, (drink: OrderDrink) => ReactNode> = {
  [OrderKind.REGULAR]: () => null,
  [OrderKind.VIRGIN]: (drink) => <VirginMarkers drink={drink} />,
  [OrderKind.MOCKTAIL]: () => (
    <AlcoholFreeTag kind={AlcoholFreeKind.MOCKTAIL} />
  ),
};

export const OrderMarkers = ({ order }: OrderMarkersProps) =>
  MARKERS[getOrderKind(order)](order.drink);
