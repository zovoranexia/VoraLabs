import { AdminForm } from "@/components/admin/admin-form";
import { Checkbox, ImageField, LocalizedField, Section, TextArea, TextInput } from "@/components/admin/fields";
import { PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/guard";
import type { LocalizedText } from "@/lib/content-types";
import { prisma } from "@/lib/prisma";
import { PAGE_SEO_KEYS, PAGE_SEO_LABELS } from "@/lib/seo-keys";
import { savePageSeo, saveSiteSettings } from "./actions";

export const metadata = { title: "SEO & analytics" };

const loc = (v: unknown) => (v && typeof v === "object" ? (v as LocalizedText) : null);

interface MetricRow {
  key: string;
  value: number;
  suffix?: string;
  label: LocalizedText;
}

export default async function SeoPage() {
  await requireAdmin();
  const [settings, pages] = await Promise.all([prisma.siteSettings.findUnique({ where: { id: "global" } }), prisma.pageSeo.findMany()]);
  const metrics = (Array.isArray(settings?.metrics) ? (settings?.metrics as unknown as MetricRow[]) : []).slice(0, 8);
  const byKey = new Map(pages.map((p) => [p.pageKey, p]));

  return (
    <div className="mx-auto max-w-4xl space-y-14">
      <div>
        <PageHeader title="SEO & analytics" description="Global metadata, tracking IDs, contact details and per-page overrides. Sitemap (/sitemap.xml) and robots.txt are generated automatically from published content in every supported language." />

        <AdminForm action={saveSiteSettings} submitLabel="Save site settings">
          <Section title="Global metadata" description="Used when a page has no override. Titles combine as the template, where %s is the page title.">
            <div className="grid gap-5 sm:grid-cols-2">
              <TextInput label="Site name" name="siteName" defaultValue={settings?.siteName ?? "Vora Labs"} required />
              <TextInput label="Title template" name="titleTemplate" defaultValue={settings?.titleTemplate ?? "%s | Vora Labs"} required hint="Must contain %s" />
            </div>
            <LocalizedField label="Default title (homepage)" name="defaultTitle" defaultValue={loc(settings?.defaultTitle)} />
            <LocalizedField label="Default meta description" name="defaultDescription" defaultValue={loc(settings?.defaultDescription)} multiline rows={3} hint="Aim for 140–160 characters." />
            <ImageField label="Default Open Graph image" name="defaultOgImage" defaultValue={settings?.defaultOgImage} hint="1200×630 PNG/JPEG/WebP works best for link previews (SVG is not shown by most social networks)." />
          </Section>

          <Section title="Search Console & analytics" description="Tracking only loads when an ID is set. Make sure your privacy policy and any cookie-consent rules that apply to your visitors are covered before enabling.">
            <div className="grid gap-5 sm:grid-cols-2">
              <TextInput label="Google Search Console verification" name="searchConsoleVerification" defaultValue={settings?.searchConsoleVerification} hint="Only the token from <meta name=google-site-verification content=…>" />
              <TextInput label="Bing Webmaster verification" name="bingVerification" defaultValue={settings?.bingVerification} hint="Token only" />
              <TextInput label="Google Analytics 4 measurement ID" name="ga4MeasurementId" defaultValue={settings?.ga4MeasurementId} placeholder="G-XXXXXXXXXX" />
              <TextInput label="Google Tag Manager container ID" name="gtmContainerId" defaultValue={settings?.gtmContainerId} placeholder="GTM-XXXXXXX" hint="If both are set, GTM loads and GA4 is skipped (configure GA4 inside GTM)." />
            </div>
          </Section>

          <Section title="Contact details" description="Override the environment defaults. The WhatsApp number powers the floating button and the pre-filled greeting.">
            <div className="grid gap-5 sm:grid-cols-3">
              <TextInput label="WhatsApp number" name="whatsappNumber" defaultValue={settings?.whatsappNumber} placeholder="67077000000" hint="Digits only, with country code" />
              <TextInput label="Contact email" name="contactEmail" type="email" defaultValue={settings?.contactEmail} />
              <TextInput label="Phone" name="contactPhone" defaultValue={settings?.contactPhone} />
            </div>
            <TextArea label="Address" name="address" defaultValue={settings?.address} rows={2} />
          </Section>

          <Section title="Trust metrics bar" description="The animated counters under the homepage hero. Use the suffix for +, % etc.">
            {metrics.map((m, i) => (
              <div key={m.key} className="rounded-xl border border-border bg-surface p-4">
                <input type="hidden" name={`m${i}.key`} value={m.key} />
                <div className="grid gap-4 sm:grid-cols-[140px_100px_1fr]">
                  <TextInput label={`Value (${m.key})`} name={`m${i}.value`} type="number" step="any" defaultValue={m.value} />
                  <TextInput label="Suffix" name={`m${i}.suffix`} defaultValue={m.suffix ?? ""} />
                  <LocalizedField label="Label" name={`m${i}.label`} defaultValue={m.label} />
                </div>
              </div>
            ))}
            {metrics.length === 0 && <p className="text-sm text-muted">No metrics configured. Re-run the seed to create the defaults.</p>}
          </Section>
        </AdminForm>
      </div>

      <div>
        <h2 className="mb-1 text-xl font-extrabold">Per-page SEO</h2>
        <p className="mb-6 text-sm text-muted">Leave a field empty to keep the built-in text for that page. “No-index” asks search engines not to list the page and removes it from the sitemap.</p>
        <AdminForm action={savePageSeo} submitLabel="Save page SEO">
          {PAGE_SEO_KEYS.map((key) => {
            const row = byKey.get(key);
            return (
              <Section key={key} title={PAGE_SEO_LABELS[key].label} description={PAGE_SEO_LABELS[key].path || "/"}>
                <LocalizedField label="Meta title" name={`${key}.title`} defaultValue={loc(row?.title)} required={false} />
                <LocalizedField label="Meta description" name={`${key}.description`} defaultValue={loc(row?.description)} multiline rows={3} required={false} />
                <ImageField label="Open Graph image" name={`${key}.ogImage`} defaultValue={row?.ogImage} />
                <Checkbox label="No-index (hide from search engines)" name={`${key}.noIndex`} defaultChecked={row?.noIndex} />
              </Section>
            );
          })}
        </AdminForm>
      </div>
    </div>
  );
}
