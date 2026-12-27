import { Event } from "@prisma/client";
import "./event-card.scss";
import Link from "next/link";
import { ZoomImage } from "@/src/components/atoms/ZoomImage/ZoomImage";
import { formatDate } from "@/src/utils/formatDate";

type EventCardProps = {
  event: Event;
};

export const EventCard = ({ event }: EventCardProps) => {
  const { title, description, eventDate, image, slug } = event;

  return (
    <Link href={`/events/${slug}`} className="event-card">
      <ZoomImage className="event-card__image" src={image} alt="" fill={true}>
        <div className="event-card__text-box">
          <p className="card-title">{title}</p>
        </div>
      </ZoomImage>
      <time className="event-card__date" dateTime={eventDate.toISOString()}>
        {formatDate(eventDate)}
      </time>
      <p className="body-text event-card__description">{description}</p>
    </Link>
  );
};
