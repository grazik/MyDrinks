import Link from "next/link";
import { ZoomImage } from "@/src/components/atoms/ZoomImage/ZoomImage";
import { OrderKindTag } from "@/src/components/molecules/OrderKindTag/OrderKindTag";
import { PastEventWithOrders } from "@/src/types/event.types";
import { getOrderKind } from "@/src/utils/orders/orders";
import ChevronDown from "public/icons/chevron-down.svg";

import "./past-order.scss";

type PastOrderProps = {
  order: PastEventWithOrders["Order"][number];
};

export const PastOrder = ({ order }: PastOrderProps) => {
  const { quantity, drink } = order;

  return (
    <Link href={drink.slug} className="past-order">
      <ZoomImage
        className="past-order__image"
        src={drink.image}
        alt=""
        fill={true}
        sizes="48px"
      />
      <div className="past-order__text">
        <p className="body-text past-order__name">
          {quantity}x {drink.name}
        </p>
        <OrderKindTag kind={getOrderKind(order)} />
      </div>
      <ChevronDown className="past-order__arrow" />
    </Link>
  );
};
