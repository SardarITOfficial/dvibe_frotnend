import { NextResponse, type NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";

import { routing } from "@/lib/i18n/routing";

const handleI18nRouting = createMiddleware(routing);

const LOCALES = routing.locales.join("|");
const PARTNER_AREA = new RegExp(`^/(${LOCALES})/partner(/|$)`);
const PARTNER_LOGIN = new RegExp(`^/(${LOCALES})/partner/login/?$`);
const ADMIN_AREA = new RegExp(`^/(${LOCALES})/admin(/|$)`);
const ADMIN_LOGIN = new RegExp(`^/(${LOCALES})/admin/login/?$`);

const GUARDED_AREAS = [
  { area: PARTNER_AREA, login: PARTNER_LOGIN, loginPath: "partner/login" },
  { area: ADMIN_AREA, login: ADMIN_LOGIN, loginPath: "admin/login" },
];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const guardedArea = GUARDED_AREAS.find(
    ({ area, login }) => area.test(pathname) && !login.test(pathname),
  );

  if (guardedArea && !request.cookies.has("token")) {
    const locale = pathname.split("/")[1];
    return NextResponse.redirect(
      new URL(`/${locale}/${guardedArea.loginPath}`, request.url),
    );
  }

  return handleI18nRouting(request);
}

export const config = {
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};