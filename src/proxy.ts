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

const LOGIN_REQUIRED_PAGES = [
  new RegExp(`^/(${LOCALES})(/restaurants/[^/]+/reservation)/?$`),
  new RegExp(`^/(${LOCALES})(/cart)/?$`),
];

function getLoginRedirect(pathname: string, requestUrl: string) {
  for (const page of LOGIN_REQUIRED_PAGES) {
    const match = page.exec(pathname);

    if (match) {
      const [, locale, path] = match;
      const loginUrl = new URL(`/${locale}/login`, requestUrl);
      loginUrl.searchParams.set("next", path);

      return loginUrl;
    }
  }

  return null;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasToken = request.cookies.has("token");
  const guardedArea = GUARDED_AREAS.find(
    ({ area, login }) => area.test(pathname) && !login.test(pathname),
  );

  if (guardedArea && !hasToken) {
    const locale = pathname.split("/")[1];
    return NextResponse.redirect(
      new URL(`/${locale}/${guardedArea.loginPath}`, request.url),
    );
  }

  if (!hasToken) {
    const loginUrl = getLoginRedirect(pathname, request.url);

    if (loginUrl) return NextResponse.redirect(loginUrl);
  }

  return handleI18nRouting(request);
}

export const config = {
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};