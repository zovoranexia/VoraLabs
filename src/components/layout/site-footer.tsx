import { Clock, DollarSign, Mail } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { COMPANY } from "@/config/site";
import { getContact } from "@/lib/settings";
import { Container } from "@/components/ui/section";
import { Logo } from "./logo";
import { PaymentMethods } from "./payment-methods";

export async function SiteFooter() {
  const t = await getTranslations("footer");
  const nav = await getTranslations("nav");
  const year = new Date().getFullYear();
  const contact = await getContact();

  const company = [
    { label: nav("portfolio"), href: "/portfolio" },
    { label: nav("process"), href: "/#process" },
    { label: nav("bookConsultation"), href: "/booking" },
  ];
  const resources = [
    { label: nav("blog"), href: "/blog" },
    { label: nav("faq"), href: "/faq" },
    { label: nav("estimator"), href: "/estimator" },
  ];
  const services = [
    { label: nav("services"), href: "/#services" },
    { label: nav("domainsHosting"), href: "/domains" },
    { label: nav("getQuote"), href: "/quote" },
  ];

  return (
    <footer className="mt-auto border-t border-border bg-surface">
      <Container className="grid gap-10 py-14 md:grid-cols-5">
        <div className="md:col-span-2">
          <Logo />
          <p className="mt-4 max-w-sm text-sm text-muted">{t("operator", { company: COMPANY.legalName })}</p>
          <p className="mt-2 max-w-sm text-sm text-muted">
            <span className="font-semibold text-foreground">{t("addressLabel")}:</span> {contact.address || COMPANY.address}
          </p>
          <ul className="mt-5 space-y-2 text-sm text-muted">
            <li className="flex items-center gap-2">
              <Clock className="size-4 text-brand" aria-hidden /> {t("timezone")}
            </li>
            <li className="flex items-center gap-2">
              <DollarSign className="size-4 text-brand" aria-hidden /> {t("currency")}
            </li>
            {contact.email && (
              <li className="flex items-center gap-2">
                <Mail className="size-4 text-brand" aria-hidden />
                <a href={`mailto:${contact.email}`} className="hover:text-brand">
                  {contact.email}
                </a>
              </li>
            )}
          </ul>
        </div>

        <FooterColumn title={t("company")} links={company} />
        <FooterColumn title={t("services")} links={services} />
        <FooterColumn title={t("resources")} links={resources} />
      </Container>
      <div className="border-t border-border">
        {/* Right padding keeps the payment badges clear of the floating chat / WhatsApp buttons. */}
        <Container className="flex flex-col items-center justify-between gap-4 py-5 text-sm text-muted sm:flex-row sm:pr-24 lg:pr-28">
          <p>{t("rights", { year })}</p>
          <PaymentMethods />

        </Container>
      </div>
    </footer>
  );
}

function FooterColumn({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  return (
    <div>
      <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">{title}</h3>
      <ul className="mt-4 space-y-2.5 text-sm">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="text-muted transition hover:text-brand">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
