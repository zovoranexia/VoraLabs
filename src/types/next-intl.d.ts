import type { Locale } from "@/i18n/languages";
import type messages from "../../messages/en.json";

// Type-safe translation keys: English is the source of truth (other locales are verified by `npm run i18n:check`).
declare module "next-intl" {
  interface AppConfig {
    Locale: Locale;
    Messages: typeof messages;
  }
}
