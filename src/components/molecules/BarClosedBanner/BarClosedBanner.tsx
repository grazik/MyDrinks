import { Banner } from "@/src/components/atoms/Banner/Banner";
import { Illustration } from "@/src/components/atoms/Illustration/Illustration";
import ShakerAtNight from "public/icons/shaker-at-night.svg";

import "./bar-closed-banner.scss";

type BarClosedBannerProps = {
  suggestion: string;
};

export const BarClosedBanner = ({ suggestion }: BarClosedBannerProps) => (
  <Banner variant="neutral">
    <div className="bar-closed-banner">
      <Illustration>
        <ShakerAtNight className="bar-closed-banner__icon" />
      </Illustration>
      <p className="body-text bar-closed-banner__text">
        The bar is closed right now. {suggestion}
      </p>
    </div>
  </Banner>
);
