import { ReactNode } from "react";
import Image from "next/image";

import "./status-screen.scss";

interface CommonStatusScreenProps {
  title: string;
  description: string;
}

interface CompactStatusScreenProps extends CommonStatusScreenProps {
  size?: "compact";
  icon: string;
}

interface LargeStatusScreenProps extends CommonStatusScreenProps {
  size: "large";
  /** SVG shapes drawn on a 120×140 canvas. */
  illustration: ReactNode;
  Heading: "h1" | "h2" | "h3";
  action: ReactNode;
}

type StatusScreenProps = CompactStatusScreenProps | LargeStatusScreenProps;

export const StatusScreen = (props: StatusScreenProps) => {
  const { title, description } = props;

  if (props.size === "large") {
    const { illustration, Heading, action } = props;

    return (
      <div className="status-screen status-screen--large">
        <svg
          className="status-screen__illustration"
          viewBox="0 0 120 140"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          {illustration}
        </svg>
        <Heading className="status-screen__title">{title}</Heading>
        <p className="status-screen__description">{description}</p>
        {action}
      </div>
    );
  }

  return (
    <div className="status-screen">
      <Image
        src={props.icon}
        alt=""
        width={64}
        height={64}
        className="status-screen__icon"
      />
      <p className="status-screen__title">{title}</p>
      <p className="status-screen__description">{description}</p>
    </div>
  );
};
