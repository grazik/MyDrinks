import { getActiveEvent } from "@/db/getEvent";
import { BarClosed } from "@/src/components/organisms/BarClosed/BarClosed";
import { EventsGrid } from "@/src/components/organisms/EventsGrid/EventsGrid";
import { HeroBanner } from "@/src/components/molecules/HeroBanner/HeroBanner";
import { PageNav } from "@/src/components/organisms/PageNav/PageNav";

export const metadata = {
  title: "Events",
};

export default async function Events() {
  const activeEvent = await getActiveEvent();

  return (
    <div>
      <HeroBanner />
      <main className="wrapper">
        <PageNav />
        {!activeEvent && <BarClosed />}
        <h2 className="section-heading">Events</h2>
        <EventsGrid />
      </main>
    </div>
  );
}
