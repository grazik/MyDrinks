import { ComponentType } from "react";
import {
  Order,
  OrderWithDrinkWithIngredientsAndUser,
} from "@/src/types/order.types";
import { QuantityBadge } from "@/src/components/molecules/BartenderOrderCard/components/QuantityBadge";
import { ActiveCardActions } from "@/src/components/molecules/BartenderOrderCard/components/ActiveCardActions";
import { TimeFromNow } from "@/src/components/atoms/TimeFromNow/TimeFromNow";
import { OrderKindTag } from "@/src/components/molecules/OrderKindTag/OrderKindTag";
import { OrderStatus } from "@prisma/client";
import { getOrderKind, OrderKind } from "@/src/utils/orders/orders";
import {
  formatIngredientNames,
  getAlcoholicIngredientNames,
  IngredientListStyle,
} from "@/src/utils/drinks/drinks";
import CheckIcon from "public/icons/check.svg";
import XCircleIcon from "public/icons/x-circle.svg";

import "./bartender-order-card.scss";

type BartenderOrderCardProps = {
  order: OrderWithDrinkWithIngredientsAndUser;
  onClick?: () => void;
  isSelected?: boolean;
  isHighlighted?: boolean;
};

// MUST be unique across rendered cards — a duplicate name aborts the whole
// view transition.
const viewTransitionStyle = (order: Order) => ({
  viewTransitionName: `order-${order.id}`,
});

const isHistoryCard = (order: Order) => {
  return (
    order.status === OrderStatus.COMPLETED ||
    order.status === OrderStatus.CANCELLED
  );
};

export const BartenderOrderCard = ({
  order,
  onClick,
  isSelected,
  isHighlighted,
}: BartenderOrderCardProps) => {
  if (isHistoryCard(order)) {
    return (
      <HistoryCard order={order} onClick={onClick} isSelected={isSelected} />
    );
  }

  return (
    <ActiveCard
      order={order}
      onClick={onClick}
      isSelected={isSelected}
      isHighlighted={isHighlighted}
    />
  );
};

const ActiveCard = ({
  order,
  onClick,
  isSelected,
  isHighlighted,
}: BartenderOrderCardProps) => {
  const kind = getOrderKind(order);

  return (
    <div
      className={[
        "bartender-order-card",
        isSelected && "bartender-order-card--selected",
        isHighlighted && "card-glow",
      ]
        .filter(Boolean)
        .join(" ")}
      onClick={onClick}
      style={viewTransitionStyle(order)}
    >
      <div className="bartender-order-card__header">
        <TimeFromNow date={order.updatedAt} />
        <div className="bartender-order-card__tags">
          <OrderKindTag kind={kind} />
          <QuantityBadge quantity={order.quantity} />
        </div>
      </div>
      <div className="bartender-order-card__body">
        <p className="body-text">{order.drink.name}</p>
        <p className="bartender-order-card__user">For: {order.user.name}</p>
        {kind === OrderKind.VIRGIN && (
          <p className="bartender-order-card__omitted">
            Leave out:{" "}
            {formatIngredientNames(
              getAlcoholicIngredientNames(order.drink),
              IngredientListStyle.LABEL,
            )}
          </p>
        )}
      </div>
      <ActiveCardActions orderId={order.id} status={order.status} />
    </div>
  );
};

type HistoryStatusConfig = {
  Icon: ComponentType<{ className?: string }>;
  label: string;
  className: string;
  strikethrough: boolean;
};

const HISTORY_STATUS_CONFIG: Record<OrderStatus, HistoryStatusConfig | null> = {
  [OrderStatus.PENDING]: null,
  [OrderStatus.MIXING]: null,
  [OrderStatus.READY]: null,
  [OrderStatus.COMPLETED]: {
    Icon: CheckIcon,
    label: "Served at",
    className: "bartender-order-card__status--completed",
    strikethrough: false,
  },
  [OrderStatus.CANCELLED]: {
    Icon: XCircleIcon,
    label: "Cancelled at",
    className: "bartender-order-card__status--cancelled",
    strikethrough: true,
  },
};

const HistoryCard = ({
  order,
  onClick,
  isSelected,
}: BartenderOrderCardProps) => {
  const config = HISTORY_STATUS_CONFIG[order.status];

  if (!config) return null;

  const { Icon } = config;

  const time = order.updatedAt.toLocaleTimeString("pl-pl", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div
      className={`bartender-order-card bartender-order-card--history ${isSelected ? "bartender-order-card--selected" : ""}`}
      onClick={onClick}
      style={viewTransitionStyle(order)}
    >
      <div className="bartender-order-card__header">
        <p className={`bartender-order-card__status ${config.className}`}>
          <Icon className="bartender-order-card__status-icon" />
          {config.label} {time}
        </p>
        <OrderKindTag kind={getOrderKind(order)} />
      </div>
      <div className="bartender-order-card__body">
        <p
          className={`body-text${config.strikethrough ? " bartender-order-card__drink--cancelled" : ""}`}
        >
          {order.quantity}× {order.drink.name}
        </p>
        <p className="bartender-order-card__user">For: {order.user.name}</p>
      </div>
    </div>
  );
};
