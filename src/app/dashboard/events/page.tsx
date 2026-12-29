import { EventStatus } from "@prisma/client";
import { getManageableEvents } from "@/dal/events";
import { EventsSection } from "@/src/app/events/EventsSection";
import { H1Heading } from "@/src/components/atoms/SectionHeading/SectionHeading";
import { EventStatusAction } from "@/src/components/molecules/EventStatusAction/EventStatusAction";
import { ManagedEvent } from "@/src/components/molecules/ManagedEvent/ManagedEvent";

import "./page.scss";

export const metadata = {
  title: "Manage events",
};

export default async function ManageEventsPage() {
  const events = await getManageableEvents();

  const activeEvent = events.find(
    ({ status }) => status === EventStatus.ACTIVE,
  );
  const openableSections = [
    { heading: "Coming up", status: EventStatus.UPCOMING },
    { heading: "Drafts", status: EventStatus.DRAFT },
  ]
    .map(({ heading, status }) => ({
      heading,
      events: events.filter((event) => event.status === status),
    }))
    .filter(({ events }) => events.length > 0);

  return (
    <main className="wrapper page manage-events">
      <H1Heading>Manage events</H1Heading>
      <EventsSection heading="Tonight">
        {activeEvent ? (
          <ManagedEvent
            event={activeEvent}
            action={
              <EventStatusAction
                eventId={activeEvent.id}
                eventTitle={activeEvent.title}
                variant="close"
              />
            }
          />
        ) : (
          <p className="body-text manage-events__note">
            The bar is closed. Guests can browse recipes but can&apos;t order.
          </p>
        )}
      </EventsSection>
      {activeEvent && openableSections.length > 0 && (
        <p className="body-text manage-events__note">
          Close {activeEvent.title} before opening another event.
        </p>
      )}
      {openableSections.map(({ heading, events }) => (
        <EventsSection heading={heading} key={heading}>
          {events.map((event) => (
            <ManagedEvent
              key={event.id}
              event={event}
              action={
                <EventStatusAction
                  eventId={event.id}
                  eventTitle={event.title}
                  variant="open"
                  disabled={activeEvent !== undefined}
                />
              }
            />
          ))}
        </EventsSection>
      ))}
      {!activeEvent && openableSections.length === 0 && (
        <p className="body-text manage-events__note">
          There are no upcoming events to open.
        </p>
      )}
    </main>
  );
}
