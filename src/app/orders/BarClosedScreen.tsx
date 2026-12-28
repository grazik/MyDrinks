import { Cta } from "@/src/components/atoms/Cta/Cta";
import { StatusScreen } from "@/src/components/atoms/StatusScreen/StatusScreen";
import ShakerAtNight from "public/icons/shaker-at-night.svg";

export const BarClosedScreen = () => (
  <StatusScreen
    size="large"
    illustration={<ShakerAtNight />}
    Heading="h2"
    title="The bar is closed"
    description="There are no live events right now, but the recipe book is always open. Find your next favorite drink while you wait."
    action={
      <Cta href="/" fill="outline">
        Browse recipes
      </Cta>
    }
  />
);
