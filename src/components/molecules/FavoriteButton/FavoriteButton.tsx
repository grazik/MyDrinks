"use client";

import { Drink } from "@prisma/client";
import { use, useOptimistic, useTransition } from "react";
import HeartIcon from "public/icons/heart.svg";
import { setFavorite } from "@/src/actions/setFavorite";
import { FAVORITE_ERRORS } from "@/src/constants/favorite";
import { toastContext } from "@/src/contexts/ToastContext/toastContext";

import "./favorite-button.scss";

type FavoriteButtonProps = {
  drink: Pick<Drink, "id" | "name">;
  isFavorite: boolean;
};

/** Needs a `ToastProvider` above it to report a failed save. */
export const FavoriteButton = ({ drink, isFavorite }: FavoriteButtonProps) => {
  const { showToast } = use(toastContext);
  const [isShownAsFavorite, setIsShownAsFavorite] = useOptimistic(isFavorite);
  const [, startTransition] = useTransition();

  const handleClick = () => {
    const nextIsFavorite = !isShownAsFavorite;

    startTransition(async () => {
      setIsShownAsFavorite(nextIsFavorite);

      try {
        const result = await setFavorite({
          drinkId: drink.id,
          isFavorite: nextIsFavorite,
        });

        if (!result.ok) showToast(result.message);
      } catch {
        // Uncaught, a dropped connection would replace the page with an error.
        showToast(FAVORITE_ERRORS.updateFailed);
      }
    });
  };

  return (
    <button
      type="button"
      className={`favorite-button${isShownAsFavorite ? " favorite-button--active" : ""}`}
      aria-label={`Save ${drink.name} to favorites`}
      aria-pressed={isShownAsFavorite}
      onClick={handleClick}
    >
      <HeartIcon />
    </button>
  );
};
