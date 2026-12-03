import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { APP_TIMEZONE } from "@/config/site";
import { routing } from "./routing";

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
    // All date/time formatting defaults to Dili time (UTC+9, no DST).
    timeZone: APP_TIMEZONE,
  };
});
