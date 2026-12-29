import { ReactNode } from "react";
import { ZoomImage } from "@/src/components/atoms/ZoomImage/ZoomImage";
import { ManageableEvent } from "@/src/types/event.types";
import { formatDate } from "@/src/utils/formatDate";

import "./managed-event.scss";

type ManagedEventProps = {
  event: ManageableEvent;
  action: ReactNode;
};

export const ManagedEvent = ({ event, action }: ManagedEventProps) => {
  const { title, eventDate, image, _count } = event;
  const drinksCount = _count.eventDrink;

  return (
    <article className="managed-event">
      <ZoomImage
        className="managed-event__image"
        src={image}
        alt=""
        fill={true}
        sizes="120px"
      />
      <div className="managed-event__text">
        <h3 className="card-title managed-event__title">{title}</h3>
        <p className="managed-event__details">
          <time dateTime={eventDate.toISOString()}>
            {formatDate(eventDate)}
          </time>
          {" · "}
          {drinksCount} {drinksCount === 1 ? "drink" : "drinks"}
        </p>
      </div>
      <div className="managed-event__action">{action}</div>
    </article>
  );
};
