import { NextResponse, type NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";

import { routing } from "@/lib/i18n/routing";

const handleI18nRouting = createMiddleware(routing);

const LOCALES = routing.locales.join("|");
const PARTNER_AREA = new RegExp(`^/(${LOCALES})/partner(/|$)`);
const PARTNER_LOGIN = new RegExp(`^/(${LOCALES})/partner/login/?$`);

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    PARTNER_AREA.test(pathname) &&
    !PARTNER_LOGIN.test(pathname) &&
    !request.cookies.has("token")
  ) {
    const locale = pathname.split("/")[1];
    return NextResponse.redirect(
      new URL(`/${locale}/partner/login`, request.url),
    );
  }

  return handleI18nRouting(request);
}

export const config = {
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};