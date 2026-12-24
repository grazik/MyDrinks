import { Cta } from "@/src/components/atoms/Cta/Cta";
import { H2SubsectionHeading } from "@/src/components/atoms/SectionHeading/SectionHeading";
import { OrdersEmptyState } from "@/src/app/orders/OrdersEmptyState";

const ShakerAtNight = () => (
  <>
    <path d="M40 30V20C40 17 42 15 45 15H63C66 15 68 17 68 20V30Z" />
    <path d="M40 30C39 40 28 42 28 56H80C80 42 69 40 68 30" />
    <path d="M28 56L35 126C35 129 37 130 40 130H68C71 130 73 129 73 126L80 56" />
    <path d="M39 68L43 110" opacity="0.5" />
    <path d="M98 12A14 14 0 1 0 112 32A12 12 0 0 1 98 12Z" />
    <path
      className="orders-empty-state__sparkle"
      d="M98 56L100 62L106 64L100 66L98 72L96 66L90 64L96 62Z"
      strokeWidth="2"
    />
  </>
);

export const BarClosed = () => (
  <OrdersEmptyState
    illustration={<ShakerAtNight />}
    heading={<H2SubsectionHeading>The bar is closed</H2SubsectionHeading>}
    description="There are no live events right now, but the recipe book is always open. Find your next favorite drink while you wait."
    action={
      <Cta href="/" fill="outline">
        Browse recipes
      </Cta>
    }
  />
);
