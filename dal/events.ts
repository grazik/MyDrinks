import { redirect } from "next/navigation";
import { getManageableEvents as _getManageableEvents } from "@/db/getEvent";
import { getUserDto } from "@/lib/auth/getUserDto";
import { isStaff } from "@/lib/auth/roles";
import { withReturnTo } from "@/lib/validation/returnTo";
import { AUTH_ROUTES } from "@/src/constants/auth";
import { STAFF_ROUTES } from "@/src/constants/staff";

export const getManageableEvents = async () => {
  const userDto = await getUserDto();
  if (!userDto) redirect(withReturnTo(AUTH_ROUTES.signIn, STAFF_ROUTES.events));
  if (!isStaff(userDto.role)) redirect("/");
  return _getManageableEvents();
};
