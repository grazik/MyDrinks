import { ReactNode } from "react";
import { H2SectionHeading } from "@/src/components/atoms/SectionHeading/SectionHeading";

import "./events-section.scss";

type EventsSectionProps = {
  heading: string;
  children: ReactNode;
};

export const EventsSection = ({ heading, children }: EventsSectionProps) => (
  <section className="events-section">
    <H2SectionHeading>{heading}</H2SectionHeading>
    {children}
  </section>
);
