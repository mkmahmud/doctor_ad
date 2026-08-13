import { LayoutDashboard, Stethoscope, Users, type LucideIcon } from "lucide-react";

export interface NavItem {
  title: string;
  href: string;
  icon: LucideIcon;
}

/**
 * The whole of the app's navigation. The sidebar, the mobile drawer and the
 * header title all read from here, so a route is added in exactly one place.
 */
export const NAV_ITEMS: NavItem[] = [
  { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { title: "Doctors", href: "/doctors", icon: Stethoscope },
  { title: "Patients", href: "/patients", icon: Users },
];

/** Matches `/doctors` and `/doctors/123`, but not `/doctors-archive`. */
export const isNavItemActive = (pathname: string, href: string): boolean =>
  pathname === href || pathname.startsWith(`${href}/`);

export const findNavItem = (pathname: string): NavItem | undefined =>
  NAV_ITEMS.find((item) => isNavItemActive(pathname, item.href));
