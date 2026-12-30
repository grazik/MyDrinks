import { ReactNode } from "react";
import { Drink } from "@prisma/client";
import "./drink-card.scss";
import Link from "next/link";
import { Tag } from "@/src/components/atoms/tag/Tag";
import { ZoomImage } from "@/src/components/atoms/ZoomImage/ZoomImage";
import tokens from "@/src/styles/tokens.module.scss";

type DrinkCardProps = {
  drink: Drink;
  isMocktail?: boolean;
  action?: ReactNode;
};

export const DrinkCard = ({
  drink,
  isMocktail = false,
  action,
}: DrinkCardProps) => {
  return (
    <div className={"drink-card"}>
      <Link href={drink.slug} className="drink-card__link">
        <ZoomImage
          className="drink-card__image"
          src={drink.image}
          alt=""
          fill={true}
          sizes="(min-width: 1100px) 220px, (min-width: 768px) 25vw, (min-width: 480px) 33vw, 50vw"
        >
          {isMocktail && (
            <span className="drink-card__badge">
              <Tag
                title="Mocktail"
                bgColor={tokens.colorIceAqua}
                color={tokens.colorBackground}
              />
            </span>
          )}
        </ZoomImage>
        <p className="drink-card__title card-title">{drink.name}</p>
      </Link>
      {action && <div className="drink-card__action">{action}</div>}
    </div>
  );
};
