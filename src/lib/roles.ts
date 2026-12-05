import type { Role } from "./types";

/** Home after sign-in / when a path is forbidden for the role. */
export const ROLE_HOME: Record<Role, string> = {
  Officer: "/dashboard",
  Appraiser: "/appraiser",
  Borrower: "/borrower",
};

/**
 * Path prefixes each role may open. Officer is unrestricted.
 * More specific prefixes win via startsWith checks in order of the list.
 */
const ROLE_ALLOW: Record<Role, string[] | "*"> = {
  Officer: "*",
  Appraiser: [
    "/appraiser",
    "/appraisals",
    "/applications",
    "/documents",
    "/notifications",
    "/help",
    "/dashboard",
  ],
  Borrower: [
    "/borrower",
    "/applications",
    "/payments",
    "/loan-book",
    "/loans",
    "/sizer",
    "/notifications",
    "/help",
  ],
};

export function canAccessPath(role: Role, pathname: string): boolean {
  const allow = ROLE_ALLOW[role];
  if (allow === "*") return true;
  if (pathname === "/login") return true;
  return allow.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

export function filterNavByRole<T extends { href: string }>(
  role: Role,
  items: T[],
): T[] {
  return items.filter((item) => canAccessPath(role, item.href));
}
