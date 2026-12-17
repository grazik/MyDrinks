import { ComponentProps } from "react";
import { Tag } from "@/src/components/atoms/tag/Tag";
import { Separator } from "@/src/components/atoms/Separator/Separator";
import tokens from "@/src/styles/tokens.module.scss";

export enum AlcoholFreeKind {
  MOCKTAIL = "mocktail",
  VIRGIN = "virgin",
}

const TAGS: Record<
  AlcoholFreeKind,
  Required<Pick<ComponentProps<typeof Tag>, "title" | "variant">>
> = {
  [AlcoholFreeKind.MOCKTAIL]: { title: "Mocktail", variant: "subtle" },
  [AlcoholFreeKind.VIRGIN]: { title: "Virgin", variant: "solid" },
};

type AlcoholFreeTagProps = {
  kind: AlcoholFreeKind;
  detail?: string;
};

export const AlcoholFreeTag = ({ kind, detail }: AlcoholFreeTagProps) => {
  const { title, variant } = TAGS[kind];

  return (
    <Tag
      title={
        detail ? (
          <>
            {title}
            <Separator />
            {detail}
          </>
        ) : (
          title
        )
      }
      variant={variant}
      bgColor={tokens.colorIceAqua}
      color={tokens.colorBackground}
    />
  );
};
