import { H2SectionHeading } from "@/src/components/atoms/SectionHeading/SectionHeading";
import { PastEventOrders } from "@/src/components/organisms/PastEventOrders/PastEventOrders";
import { PastEventWithOrders } from "@/src/types/event.types";

import "./past-orders-section.scss";

type PastOrdersSectionProps = {
  events: PastEventWithOrders[];
  isBarOpen: boolean;
};

export const PastOrdersSection = ({
  events,
  isBarOpen,
}: PastOrdersSectionProps) => (
  <section className="past-orders-section">
    <H2SectionHeading>Past orders</H2SectionHeading>
    <div className="past-orders-section__events">
      {events.map((event, index) => (
        <PastEventOrders
          event={event}
          isInitiallyOpen={!isBarOpen && index === 0}
          key={event.id}
        />
      ))}
    </div>
  </section>
);
