/**
 * Vorakai, Lda. also sells domain names and hosting through its own storefront.
 * Pricing and availability are intentionally NOT copied here — they change often and live on the store,
 * so the site only links to the matching product pages.
 */
export const DOMAINS_STORE_URL = "https://domains.vorakai.com";

/** `key` doubles as the translation key under `domains.products.<key>`. */
export const DOMAIN_PRODUCTS = [
  { key: "registration", path: "/products/domain-registration" },
  { key: "transfer", path: "/products/domain-transfer" },
  { key: "hosting", path: "/products/cpanel" },
  { key: "wordpress", path: "/products/wordpress" },
  { key: "email", path: "/products/professional-email" },
  { key: "ssl", path: "/products/ssl" },
  { key: "vps", path: "/products/vps" },
  { key: "builder", path: "/products/website-builder" },
] as const;

export type DomainProductKey = (typeof DOMAIN_PRODUCTS)[number]["key"];

/** Mega-menu structure: `key` is the translation key under `domains.menu.<key>`; products reuse DOMAIN_PRODUCTS keys. */
export const MENU_CATEGORIES = [
  { key: "domains", products: ["registration", "transfer"] },
  { key: "hosting", products: ["hosting", "wordpress", "builder"] },
  { key: "email", products: ["email", "ssl"] },
  { key: "servers", products: ["vps"] },
] as const satisfies readonly { key: string; products: readonly DomainProductKey[] }[];

export type MenuCategoryKey = (typeof MENU_CATEGORIES)[number]["key"];

export const domainsStoreUrl = (path = "") => `${DOMAINS_STORE_URL}${path}`;
