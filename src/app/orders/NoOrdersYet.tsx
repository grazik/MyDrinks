import { Cta } from "@/src/components/atoms/Cta/Cta";
import { StatusScreen } from "@/src/components/atoms/StatusScreen/StatusScreen";
import EmptyCoupe from "public/icons/empty-coupe.svg";

type NoOrdersYetProps = {
  eventSlug: string;
};

export const NoOrdersYet = ({ eventSlug }: NoOrdersYetProps) => (
  <StatusScreen
    size="large"
    illustration={<EmptyCoupe />}
    Heading="h3"
    title="Your glass is empty"
    description="You haven't placed any orders yet. Pick a drink from tonight's menu and follow it here, from shaker to bar top."
    action={<Cta href={`/events/${eventSlug}`}>See tonight&apos;s menu</Cta>}
  />
);
