/** Logical pages that can carry SEO overrides in the CMS (PageSeo.pageKey). */
export const PAGE_SEO_KEYS = ["home", "services", "portfolio", "estimator", "domains", "booking", "quote", "blog", "faq"] as const;
export type PageSeoKey = (typeof PAGE_SEO_KEYS)[number];

export const PAGE_SEO_LABELS: Record<PageSeoKey, { label: string; path: string }> = {
  home: { label: "Homepage", path: "" },
  services: { label: "Services (homepage section)", path: "/#services" },
  portfolio: { label: "Portfolio", path: "/portfolio" },
  estimator: { label: "Cost estimator", path: "/estimator" },
  domains: { label: "Domains & hosting", path: "/domains" },
  booking: { label: "Book a consultation", path: "/booking" },
  quote: { label: "Request a quote", path: "/quote" },
  blog: { label: "Blog", path: "/blog" },
  faq: { label: "FAQ", path: "/faq" },
};
