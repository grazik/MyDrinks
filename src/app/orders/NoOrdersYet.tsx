import { Cta } from "@/src/components/atoms/Cta/Cta";
import { StatusScreen } from "@/src/components/atoms/StatusScreen/StatusScreen";

type NoOrdersYetProps = {
  eventSlug: string;
};

const EmptyCoupe = () => (
  <>
    <path d="M20 48H100C102 74 84 90 60 90S18 74 20 48Z" />
    <path d="M29 58C31 70 38 77 47 80" opacity="0.5" />
    <path d="M60 90V127M38 130C44 126 76 126 82 130" />
    <path
      className="status-screen__sparkle"
      d="M60 8L64 20L76 24L64 28L60 40L56 28L44 24L56 20Z"
    />
    <path
      className="status-screen__sparkle status-screen__sparkle--late"
      d="M92 14L94 20L100 22L94 24L92 30L90 24L84 22L90 20Z"
      strokeWidth="2"
    />
  </>
);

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
