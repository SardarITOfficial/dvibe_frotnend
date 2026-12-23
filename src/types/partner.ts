import type { IconType } from "react-icons";

export type ApiEnvelope<T> = {
  success: boolean;
  message: string;
  data: T;
};

export type PartnerSession = "authenticated" | "unauthenticated" | "forbidden";

export type PartnerNavItem = {
  key: string;
  href: string;
  icon: IconType;
};

export type PartnerModule = {
  id: string;
  navItems: PartnerNavItem[];
};

export type PartnerSidebarItem = PartnerNavItem & {
  children?: PartnerNavItem[];
  isComingSoon?: boolean;
};

export type PartnerIdentity = {
  name: string;
  email: string;
  role: string;
  restaurantName: string | null;
};