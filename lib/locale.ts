import { cookies } from "next/headers";
import type { Locale } from "./i18n";

const LOCALE_COOKIE = "kusum_locale";

export function getLocale(): Locale {
  const v = cookies().get(LOCALE_COOKIE)?.value;
  return v === "en" ? "en" : "hi";
}

export function setLocaleCookie(loc: Locale) {
  cookies().set(LOCALE_COOKIE, loc, { path: "/", maxAge: 60 * 60 * 24 * 365 });
}
