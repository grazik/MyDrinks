import { getMyFavoriteDrinks } from "@/dal/favorites";
import { NoFavoritesYet } from "@/src/app/favorites/NoFavoritesYet";
import { HeroBanner } from "@/src/components/molecules/HeroBanner/HeroBanner";
import { DrinksGrid } from "@/src/components/organisms/DrinksGrid/DrinksGrid";
import { PageNav } from "@/src/components/organisms/PageNav/PageNav";
import { ToastProvider } from "@/src/contexts/ToastContext/ToastProvider";

export const metadata = {
  title: "Favorites",
};

export default async function FavoritesPage() {
  const drinks = await getMyFavoriteDrinks();

  return (
    <div>
      <HeroBanner />
      <main className="wrapper">
        <PageNav />
        <h2 className="section-heading">Favorites</h2>
        <ToastProvider>
          {drinks.length > 0 ? (
            <DrinksGrid
              drinks={drinks}
              favoriteDrinkIds={new Set(drinks.map(({ id }) => id))}
            />
          ) : (
            <NoFavoritesYet />
          )}
        </ToastProvider>
      </main>
    </div>
  );
}
