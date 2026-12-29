import { Suspense } from "react";
import { NavElement } from "@/src/components/molecules/NavElement/NavElement";
import { STAFF_ROUTES } from "@/src/constants/staff";

import "./staff-nav.scss";

const links = [
  { title: "Orders", link: STAFF_ROUTES.orders },
  { title: "Events", link: STAFF_ROUTES.events },
];

export const StaffNav = () => (
  <nav className="staff-nav" aria-label="Staff">
    <Suspense>
      <div className="wrapper staff-nav__items">
        {links.map(({ title, link }) => (
          <NavElement title={title} link={link} key={link} />
        ))}
      </div>
    </Suspense>
  </nav>
);
