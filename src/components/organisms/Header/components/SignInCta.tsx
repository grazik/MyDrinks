"use client";

import { Suspense } from "react";
import { Cta } from "@/src/components/atoms/Cta/Cta";
import { AUTH_ROUTES } from "@/src/constants/auth";
import { useSignInHref } from "@/src/hooks/useSignInHref";

const SignInLink = ({ href }: { href: string }) => (
  <Cta href={href}>Sign in</Cta>
);

const SignInLinkWithReturnTo = () => <SignInLink href={useSignInHref()} />;

export const SignInCta = () => (
  <Suspense fallback={<SignInLink href={AUTH_ROUTES.signIn} />}>
    <SignInLinkWithReturnTo />
  </Suspense>
);
