import { ReactNode } from "react";

import "./orders-empty-state.scss";

type OrdersEmptyStateProps = {
  illustration: ReactNode;
  heading: ReactNode;
  description: string;
  action: ReactNode;
};

export const OrdersEmptyState = ({
  illustration,
  heading,
  description,
  action,
}: OrdersEmptyStateProps) => (
  <div className="orders-empty-state">
    <svg
      className="orders-empty-state__illustration"
      viewBox="0 0 120 140"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {illustration}
    </svg>
    {heading}
    <p className="body-text orders-empty-state__description">{description}</p>
    {action}
  </div>
);
