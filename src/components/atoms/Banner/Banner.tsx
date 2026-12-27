import { ReactNode } from "react";
import "./banner.scss";

interface BannerProps {
  children: ReactNode;
  variant?: "danger" | "neutral";
}
export const Banner = ({ children, variant }: BannerProps) => {
  return (
    <div className={`banner ${variant ? `banner--${variant}` : ""}`}>
      {children}
    </div>
  );
};
