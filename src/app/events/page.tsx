import {
  getActiveEvent,
  getPastEvents,
  getUpcomingEvents,
} from "@/db/getEvent";
import { EventsSection } from "@/src/app/events/EventsSection";
import { getBarClosedSuggestion } from "@/src/app/events/getBarClosedSuggestion";
import { ActiveEventCard } from "@/src/components/molecules/ActiveEventCard/ActiveEventCard";
import { BarClosedBanner } from "@/src/components/molecules/BarClosedBanner/BarClosedBanner";
import { EventsGrid } from "@/src/components/organisms/EventsGrid/EventsGrid";
import { HeroBanner } from "@/src/components/molecules/HeroBanner/HeroBanner";
import { PageNav } from "@/src/components/organisms/PageNav/PageNav";

export const metadata = {
  title: "Events",
};

export default async function Events() {
  const [activeEvent, upcomingEvents, pastEvents] = await Promise.all([
    getActiveEvent(),
    getUpcomingEvents(),
    getPastEvents(),
  ]);

  const hasUpcomingEvents = upcomingEvents.length > 0;
  const hasPastEvents = pastEvents.length > 0;

  return (
    <div>
      <HeroBanner />
      <main className="wrapper">
        <PageNav />
        <EventsSection heading="Tonight">
          {activeEvent ? (
            <ActiveEventCard event={activeEvent} />
          ) : (
            <BarClosedBanner
              suggestion={getBarClosedSuggestion({
                hasUpcomingEvents,
                hasPastEvents,
              })}
            />
          )}
        </EventsSection>
        {hasUpcomingEvents && (
          <EventsSection heading="Coming up">
            <EventsGrid events={upcomingEvents} />
          </EventsSection>
        )}
        {hasPastEvents && (
          <EventsSection heading="Past events">
            <EventsGrid events={pastEvents} />
          </EventsSection>
        )}
      </main>
    </div>
  );
}
