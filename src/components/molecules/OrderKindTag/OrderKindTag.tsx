import {
  AlcoholFreeKind,
  AlcoholFreeTag,
} from "@/src/components/molecules/AlcoholFreeTag/AlcoholFreeTag";
import { OrderKind } from "@/src/utils/orders/orders";

const ALCOHOL_FREE_KIND: Record<OrderKind, AlcoholFreeKind | null> = {
  [OrderKind.REGULAR]: null,
  [OrderKind.VIRGIN]: AlcoholFreeKind.VIRGIN,
  [OrderKind.MOCKTAIL]: AlcoholFreeKind.MOCKTAIL,
};

type OrderKindTagProps = {
  kind: OrderKind;
};

export const OrderKindTag = ({ kind }: OrderKindTagProps) => {
  const alcoholFreeKind = ALCOHOL_FREE_KIND[kind];

  if (!alcoholFreeKind) return null;

  return <AlcoholFreeTag kind={alcoholFreeKind} />;
};
