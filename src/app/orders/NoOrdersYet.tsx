import { Cta } from "@/src/components/atoms/Cta/Cta";
import { H3SectionHeading } from "@/src/components/atoms/SectionHeading/SectionHeading";

import "./no-orders-yet.scss";

type NoOrdersYetProps = {
  eventSlug: string;
};

const EmptyCoupe = () => (
  <svg
    className="no-orders-yet__glass"
    viewBox="0 0 120 140"
    fill="none"
    stroke="currentColor"
    strokeWidth="3"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M20 48H100C102 74 84 90 60 90S18 74 20 48Z" />
    <path d="M29 58C31 70 38 77 47 80" opacity="0.5" />
    <path d="M60 90V127M38 130C44 126 76 126 82 130" />
    <path
      className="no-orders-yet__sparkle"
      d="M60 8L64 20L76 24L64 28L60 40L56 28L44 24L56 20Z"
    />
    <path
      className="no-orders-yet__sparkle no-orders-yet__sparkle--late"
      d="M92 14L94 20L100 22L94 24L92 30L90 24L84 22L90 20Z"
      strokeWidth="2"
    />
  </svg>
);

export const NoOrdersYet = ({ eventSlug }: NoOrdersYetProps) => (
  <div className="no-orders-yet">
    <EmptyCoupe />
    <H3SectionHeading>Your glass is empty</H3SectionHeading>
    <p className="body-text no-orders-yet__description">
      You haven&apos;t placed any orders yet. Pick a drink from tonight&apos;s
      menu and follow it here, from shaker to bar top.
    </p>
    <Cta href={`/events/${eventSlug}`}>See tonight&apos;s menu</Cta>
  </div>
);
