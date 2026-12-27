import { Drink } from "@prisma/client";
import { H2SectionHeading } from "@/src/components/atoms/SectionHeading/SectionHeading";
import { EventDrink } from "../EventDrink/EventDrink";
import "./event-drinks-section.scss";

type EventDrinksSectionProps = { heading: string; drinks: Drink[] };

export const EventDrinksSection = ({
  heading,
  drinks,
}: EventDrinksSectionProps) => {
  return (
    <section className="event-drinks-section">
      <H2SectionHeading>{heading}</H2SectionHeading>
      <div className="event-drinks">
        {drinks.map((drink) => (
          <EventDrink drink={drink} key={drink.id} />
        ))}
      </div>
    </section>
  );
};
