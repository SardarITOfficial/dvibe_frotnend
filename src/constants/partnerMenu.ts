import { routing } from "@/lib/i18n/routing";

export const BASE_LOCALE = routing.defaultLocale;

export const TRANSLATION_LOCALES = routing.locales.filter(
  (locale) => locale !== routing.defaultLocale,
);