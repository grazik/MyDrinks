import Image from "next/image";
import Link from "next/link";
import type { OrderWithDrinkWithIngredients } from "@/src/types/order.types";
import { type AlertStatus, getAlertText } from "@/src/utils/orders/orderAlerts";
import CloseIcon from "public/icons/close.svg";
import "./order-alert-banner.scss";

type OrderAlertBannerProps = {
  status: AlertStatus;
  orders: OrderWithDrinkWithIngredients[];
  onDismiss: () => void;
};

export const OrderAlertBanner = ({
  status,
  orders,
  onDismiss,
}: OrderAlertBannerProps) => {
  const { title, detail } = getAlertText(status, orders);
  const { image } = orders[0].drink;

  return (
    <div
      className={`order-alert-banner order-alert-banner--${status.toLowerCase()}`}
    >
      <div className="order-alert-banner__content wrapper">
        <Link href="/orders" className="order-alert-banner__link">
          {image && (
            <Image
              className="order-alert-banner__image"
              src={image}
              alt=""
              width={44}
              height={56}
            />
          )}
          <span className="order-alert-banner__text">
            <span className="order-alert-banner__title">{title}</span>
            <span className="order-alert-banner__detail">{detail}</span>
          </span>
        </Link>
        <button
          type="button"
          className="order-alert-banner__dismiss"
          aria-label="Dismiss"
          onClick={onDismiss}
        >
          <CloseIcon />
        </button>
      </div>
    </div>
  );
};
