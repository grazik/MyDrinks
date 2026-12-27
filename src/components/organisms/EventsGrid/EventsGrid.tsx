import { Event } from "@prisma/client";
import { EventCard } from "@/src/components/molecules/EventCard/EventCard";
import { Grid } from "@/src/components/molecules/Grid/Grid";

type EventsGridProps = {
  events: Event[];
};

export const EventsGrid = ({ events }: EventsGridProps) => (
  <Grid cols={{ mobile: 1, tabletLandscape: 2, desktop: 3 }}>
    {events.map((event) => (
      <EventCard event={event} key={event.id} />
    ))}
  </Grid>
);
