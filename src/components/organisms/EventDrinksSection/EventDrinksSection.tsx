import { Drink } from "@prisma/client";
import { EventDrink } from "../EventDrink/EventDrink";
import "./event-drinks-section.scss";

type EventDrinksSectionProps = { heading: string; drinks: Drink[] };

export const EventDrinksSection = ({
  heading,
  drinks,
}: EventDrinksSectionProps) => {
  return (
    <section className="event-drinks-section">
      <h2 className="section-heading mt-4">{heading}</h2>
      <div className="event-drinks">
        {drinks.map((drink) => (
          <EventDrink drink={drink} key={drink.id} />
        ))}
      </div>
    </section>
  );
};
