import { BarClosedScreen } from "@/src/app/orders/BarClosedScreen";
import { BarClosedBanner } from "@/src/components/molecules/BarClosedBanner/BarClosedBanner";

import "./no-event-section.scss";

type NoEventSectionProps = {
  hasPastOrders: boolean;
};

export const NoEventSection = ({ hasPastOrders }: NoEventSectionProps) => {
  if (!hasPastOrders) {
    return <BarClosedScreen />;
  }

  return (
    <div className="no-event-section">
      <BarClosedBanner suggestion="Your past orders are below." />
    </div>
  );
};
