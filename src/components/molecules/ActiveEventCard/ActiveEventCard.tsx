import { Event } from "@prisma/client";
import Image from "next/image";
import { Cta } from "@/src/components/atoms/Cta/Cta";

import "./active-event-card.scss";

type ActiveEventCardProps = {
  event: Pick<Event, "title" | "description" | "image" | "slug">;
};

export const ActiveEventCard = ({ event }: ActiveEventCardProps) => {
  const { title, description, image, slug } = event;

  return (
    <article className="active-event-card">
      <div className="active-event-card__image-wrapper">
        {image && (
          <Image
            className="active-event-card__image"
            src={image}
            alt=""
            fill={true}
            sizes="(min-width: 768px) 50vw, 100vw"
          />
        )}
      </div>
      <div className="active-event-card__content">
        <p className="eyebrow-text">Bar is open</p>
        <h3 className="main-heading active-event-card__title">{title}</h3>
        <p className="body-text active-event-card__description">
          {description}
        </p>
        <Cta href={`/events/${slug}`} className="active-event-card__cta">
          See tonight&apos;s menu
        </Cta>
      </div>
    </article>
  );
};
