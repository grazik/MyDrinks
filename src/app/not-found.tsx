import { Cta } from "@/src/components/atoms/Cta/Cta";
import { StatusScreen } from "@/src/components/atoms/StatusScreen/StatusScreen";
import SpilledCoupe from "public/icons/spilled-coupe.svg";

export default function NotFound() {
  return (
    <main className="wrapper page">
      {/* Next ignores a `metadata` export here when a page calls notFound(). */}
      <title>Page not found | MyDrinks</title>
      <StatusScreen
        size="large"
        illustration={<SpilledCoupe />}
        Heading="h1"
        title="Not on the menu"
        description="We couldn't find that page. The link may be wrong, or the drink may have left the bar."
        action={<Cta href="/">Browse recipes</Cta>}
      />
    </main>
  );
}
