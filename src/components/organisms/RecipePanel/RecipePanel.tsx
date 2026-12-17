"use client";
import "./recipe-panel.scss";

import { useBreakpoint } from "@/src/hooks/useBreakpoint";
import { Drawer } from "@/src/components/molecules/Drawer/Drawer";
import { useContext, useEffect, useRef, useState } from "react";
import { selectedOrderContext } from "@/src/contexts/SelectedOrderContext/selectedOrderContext";
import { OrderWithDrinkWithIngredientsAndUser } from "@/src/types/order.types";
import { H2SectionHeading } from "@/src/components/atoms/SectionHeading/SectionHeading";
import { markdownToHtml } from "@/src/utils/markdown";
import Image from "next/image";
import { toSortedRecipeLines } from "@/src/utils/ingredients/ingredients";
import { NoOrderSelectedStatusScreen } from "@/src/components/organisms/DashboardStatusScreen/DashboardStatusScreens";
import { IngredientList } from "@/src/components/molecules/IngredientList/IngredientList";
import { getOrderKind, OrderKind } from "@/src/utils/orders/orders";
import { VirginBanner } from "./components/VirginBanner";

const DRAWER_CONFIG = {
  mobile: "bottom",
  tablet: "right",
} as const;

const heroImageStyle = {
  objectFit: "cover",
  objectPosition: "center",
} as const;

type RecipePanelContentProps = {
  order: OrderWithDrinkWithIngredientsAndUser;
};

const RecipePanelContent = ({ order }: RecipePanelContentProps) => {
  const { drink } = order;
  const isVirgin = getOrderKind(order) === OrderKind.VIRGIN;
  const [recipeHtml, setRecipeHtml] = useState("");

  useEffect(() => {
    let cancelled = false;

    markdownToHtml(drink.recipe)
      .then((html) => {
        if (!cancelled) setRecipeHtml(html);
      })
      .catch(() => {
        if (!cancelled) setRecipeHtml("");
      });
    return () => {
      cancelled = true;
    };
  }, [drink.recipe]);

  return (
    <div className="recipe-panel__content">
      {drink.image && (
        <div className="recipe-panel__hero">
          <Image
            src={drink.image}
            alt={drink.name}
            fill={true}
            style={heroImageStyle}
          />
        </div>
      )}
      <div className="recipe-panel__body">
        <h2 className="main-heading">{drink.name}</h2>
        {isVirgin && <VirginBanner drink={drink} />}
        <section className="recipe-panel__section">
          <H2SectionHeading>Ingredients</H2SectionHeading>
          <IngredientList
            lines={toSortedRecipeLines(drink.ingredients)}
            isVirgin={isVirgin}
          />
        </section>
        <section className="recipe-panel__section">
          <H2SectionHeading>Instructions</H2SectionHeading>
          <div
            className="body-text recipe-panel__recipe"
            dangerouslySetInnerHTML={{ __html: recipeHtml }}
          />
        </section>
      </div>
    </div>
  );
};

const EmptyState = () => (
  <div className="recipe-panel__empty">
    <NoOrderSelectedStatusScreen />
  </div>
);

export const RecipePanel = () => {
  const breakpoint = useBreakpoint();
  const { setSelectedOrder, selectedOrder } = useContext(selectedOrderContext);

  const isDesktop = breakpoint === "desktop";
  const wasDesktopRef = useRef(isDesktop);

  useEffect(() => {
    if (wasDesktopRef.current && !isDesktop) {
      setSelectedOrder(null);
    }
    wasDesktopRef.current = isDesktop;
  }, [isDesktop, setSelectedOrder]);

  if (isDesktop) {
    return (
      <aside className="recipe-panel">
        {selectedOrder ? (
          <RecipePanelContent order={selectedOrder} />
        ) : (
          <EmptyState />
        )}
      </aside>
    );
  }

  return (
    <Drawer
      side={DRAWER_CONFIG[breakpoint]}
      isOpen={!!selectedOrder}
      onClose={() => {
        setSelectedOrder(null);
      }}
      label={""}
    >
      {selectedOrder && <RecipePanelContent order={selectedOrder} />}
    </Drawer>
  );
};
