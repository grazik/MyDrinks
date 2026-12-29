import { ReactNode } from "react";
import { getUserDto } from "@/lib/auth/getUserDto";
import { isStaff } from "@/lib/auth/roles";
import { StaffNav } from "@/src/components/organisms/StaffNav/StaffNav";

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const userDto = await getUserDto();

  return (
    <>
      {isStaff(userDto?.role) && <StaffNav />}
      {children}
    </>
  );
}
