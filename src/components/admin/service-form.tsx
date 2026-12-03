import type { ServicePackage } from "@prisma/client";
import { saveService } from "@/app/admin/(panel)/services/actions";
import { AdminForm } from "@/components/admin/admin-form";
import { Checkbox, LocalizedField, LocalizedListField, Section, Select, TextInput } from "@/components/admin/fields";
import type { LocalizedText } from "@/lib/content-types";

const loc = (v: unknown) => (v && typeof v === "object" ? (v as LocalizedText) : null);

export function ServiceForm({ service }: { service?: ServicePackage }) {
  const s = service;
  return (
    <AdminForm action={saveService.bind(null, s?.id ?? null)} submitLabel={s ? "Save package" : "Create package"}>
      <Section title="Package">
        <div className="grid gap-5 sm:grid-cols-4">
          <Select
            label="Website type"
            name="type"
            defaultValue={s?.type ?? "LANDING_PAGE"}
            hint="One package per type."
            options={[
              { value: "LANDING_PAGE", label: "Landing Page" },
              { value: "COMPANY_PROFILE", label: "Company Profile" },
              { value: "ECOMMERCE", label: "E-Commerce" },
              { value: "CUSTOM_WEB_APP", label: "Custom Web App" },
            ]}
          />
          <Select label="Status" name="status" defaultValue={s?.status ?? "PUBLISHED"} options={[{ value: "PUBLISHED", label: "Published" }, { value: "DRAFT", label: "Draft (hidden)" }]} />
          <TextInput label="Slug" name="slug" defaultValue={s?.slug} placeholder="landing-page" hint="Auto-generated if empty." />
          <TextInput label="Sort order" name="sortOrder" type="number" defaultValue={s?.sortOrder ?? 10} />
        </div>
        <Checkbox label="Most popular" name="popular" defaultChecked={s?.popular} hint="Highlights the card with a badge on the homepage." />
        <LocalizedField label="Name" name="name" defaultValue={loc(s?.name)} />
        <LocalizedField label="Tagline" name="tagline" defaultValue={loc(s?.tagline)} multiline rows={2} />
      </Section>
      <Section title="Pricing & delivery (USD)">
        <div className="grid gap-5 sm:grid-cols-3">
          <TextInput label="Starting price (USD)" name="priceUsd" type="number" defaultValue={s?.priceUsd ?? 0} required />
          <TextInput label="Delivery — min days" name="deliveryMinDays" type="number" defaultValue={s?.deliveryMinDays ?? 7} required />
          <TextInput label="Delivery — max days" name="deliveryMaxDays" type="number" defaultValue={s?.deliveryMaxDays ?? 14} required />
        </div>
        <p className="text-xs text-muted">
          The cost estimator uses its own price table in <code>src/lib/pricing.ts</code>. Keep both in sync when you change base prices.
        </p>
      </Section>
      <Section title="Included features">
        <LocalizedListField label="Feature checklist" name="features" defaultValue={Array.isArray(s?.features) ? (s?.features as unknown as LocalizedText[]) : []} />
      </Section>
    </AdminForm>
  );
}
