import { Cta } from "@/src/components/atoms/Cta/Cta";

import "./no-orders-yet.scss";

type NoOrdersYetProps = {
  eventSlug: string;
};

export const NoOrdersYet = ({ eventSlug }: NoOrdersYetProps) => (
  <div className="no-orders-yet">
    <p className="body-text">
      You haven&apos;t placed any orders yet. Head to tonight&apos;s menu to get
      started!
    </p>
    <Cta href={`/events/${eventSlug}`}>See tonight&apos;s menu</Cta>
  </div>
);
