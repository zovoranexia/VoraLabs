import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  // Localise everything except the API, the (English-only) admin CMS, the standalone demo sites,
  // uploads, Next internals and any request for a file with an extension.
  matcher: ["/((?!api|admin|demo|uploads|_next|_vercel|.*\\..*).*)"],
};
