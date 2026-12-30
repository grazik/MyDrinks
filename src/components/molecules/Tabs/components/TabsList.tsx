import { ReactNode } from "react";
import "./tabs-list.scss";

type TabsListProps = {
  children: ReactNode;
  actions?: ReactNode;
};
export const TabsList = ({ children, actions }: TabsListProps) => {
  return (
    <div className="tabs-list">
      <div role="tablist" className="tabs-list__inner">
        {children}
      </div>
      {actions}
    </div>
  );
};
