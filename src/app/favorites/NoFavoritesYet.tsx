import { Cta } from "@/src/components/atoms/Cta/Cta";
import { StatusScreen } from "@/src/components/atoms/StatusScreen/StatusScreen";
import EmptyCoupe from "public/icons/empty-coupe.svg";

export const NoFavoritesYet = () => (
  <StatusScreen
    size="large"
    illustration={<EmptyCoupe />}
    Heading="h3"
    title="No favorites yet"
    description="Tap the heart on any drink you like and it will be waiting for you here."
    action={<Cta href="/">Browse drinks</Cta>}
  />
);
