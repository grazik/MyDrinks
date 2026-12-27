import { Banner } from "@/src/components/atoms/Banner/Banner";
import { Illustration } from "@/src/components/atoms/Illustration/Illustration";
import ShakerAtNight from "public/icons/shaker-at-night.svg";

import "./bar-closed-banner.scss";

type BarClosedBannerProps = {
  hasUpcomingEvents: boolean;
  hasPastEvents: boolean;
};

const getSuggestion = ({
  hasUpcomingEvents,
  hasPastEvents,
}: BarClosedBannerProps) => {
  if (hasUpcomingEvents && hasPastEvents) {
    return "See what's coming up, or browse past menus.";
  }

  if (hasUpcomingEvents) {
    return "See what's coming up.";
  }

  if (hasPastEvents) {
    return "Browse past menus below.";
  }

  return "New events will show up here.";
};

export const BarClosedBanner = (props: BarClosedBannerProps) => (
  <Banner variant="neutral">
    <div className="bar-closed-banner">
      <Illustration>
        <ShakerAtNight className="bar-closed-banner__icon" />
      </Illustration>
      <p className="body-text bar-closed-banner__text">
        The bar is closed right now. {getSuggestion(props)}
      </p>
    </div>
  </Banner>
);
