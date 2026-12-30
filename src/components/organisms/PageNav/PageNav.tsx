import { ContentBand } from "@/src/components/atoms/ContentBand/ContentBand";
import { NavElement } from "@/src/components/molecules/NavElement/NavElement";
import { FAVORITES_ROUTE } from "@/src/constants/favorite";

import "./page-nav.scss";
import { Suspense } from "react";

const links = [
  { title: "All Drinks", link: "/" },
  { title: "Events", link: "/events" },
  { title: "Favorites", link: FAVORITES_ROUTE },
];

export const PageNav = () => {
  return (
    <div className="page-nav">
      <ContentBand>
        <Suspense>
          <div className="page-nav__items">
            {links.map(({ title, link }) => (
              <NavElement title={title} link={link} key={title} />
            ))}
          </div>
        </Suspense>
      </ContentBand>
    </div>
  );
};
