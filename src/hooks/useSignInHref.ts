import { usePathname, useSearchParams } from "next/navigation";
import { isAuthPath, withReturnTo } from "@/lib/validation/returnTo";
import { AUTH_ROUTES, RETURN_TO_PARAM } from "@/src/constants/auth";

/** Sign-in link that brings the guest back to the page they are on. */
export const useSignInHref = () => {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const query = searchParams.toString();
  const currentPath = query ? `${pathname}?${query}` : pathname;

  // On /sign-in and /sign-up, pointing back at the form itself would discard
  // where the user originally came from, so pass that along instead.
  const returnTo = isAuthPath(pathname)
    ? searchParams.get(RETURN_TO_PARAM)
    : currentPath;

  return withReturnTo(AUTH_ROUTES.signIn, returnTo);
};
