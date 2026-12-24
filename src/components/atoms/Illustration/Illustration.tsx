import { ReactNode } from "react";

import "./illustration.scss";

type IllustrationProps = {
  children: ReactNode;
};

export const Illustration = ({ children }: IllustrationProps) => (
  <div className="illustration">{children}</div>
);
