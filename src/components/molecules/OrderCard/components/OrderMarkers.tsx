import { OrderKindTag } from "@/src/components/molecules/OrderKindTag/OrderKindTag";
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

export const OrderMarkers = ({ order }: OrderMarkersProps) => {
  const kind = getOrderKind(order);

  return (
    <>
      <OrderKindTag kind={kind} />
      {kind === OrderKind.VIRGIN && (
        <p className="order-card__omitted">
          Without{" "}
          {formatIngredientNames(
            getAlcoholicIngredientNames(order.drink),
            IngredientListStyle.LABEL,
          )}
        </p>
      )}
    </>
  );
};
