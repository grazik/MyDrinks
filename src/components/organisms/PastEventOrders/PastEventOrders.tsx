import { Separator } from "@/src/components/atoms/Separator/Separator";
import { ZoomImage } from "@/src/components/atoms/ZoomImage/ZoomImage";
import { PastOrder } from "@/src/components/molecules/PastOrder/PastOrder";
import { OrdersGrid } from "@/src/components/organisms/OrdersGrid/OrdersGrid";
import { PastEventWithOrders } from "@/src/types/event.types";
import { formatDate } from "@/src/utils/formatDate";
import ChevronDown from "public/icons/chevron-down.svg";

import "./past-event-orders.scss";

type PastEventOrdersProps = {
  event: PastEventWithOrders;
  isInitiallyOpen: boolean;
};

export const PastEventOrders = ({
  event,
  isInitiallyOpen,
}: PastEventOrdersProps) => {
  const { title, eventDate, image, Order: orders } = event;
  const drinksCount = orders.reduce((sum, { quantity }) => sum + quantity, 0);

  return (
    <details className="past-event-orders" open={isInitiallyOpen}>
      <summary className="past-event-orders__summary">
        <ZoomImage
          className="past-event-orders__image"
          src={image}
          alt=""
          fill={true}
          sizes="(min-width: 1170px) 1138px, 100vw"
        />
        <div className="past-event-orders__header">
          <div>
            <h3 className="card-title">{title}</h3>
            <p className="past-event-orders__details">
              <time dateTime={eventDate.toISOString()}>
                {formatDate(eventDate)}
              </time>
              <Separator />
              {drinksCount} {drinksCount === 1 ? "drink" : "drinks"}
            </p>
          </div>
          <ChevronDown className="past-event-orders__arrow" />
        </div>
      </summary>
      <div className="past-event-orders__content">
        <OrdersGrid>
          {orders.map((order) => (
            <PastOrder order={order} key={order.id} />
          ))}
        </OrdersGrid>
      </div>
    </details>
  );
};
