import type { Faq } from "@prisma/client";
import { saveFaq } from "@/app/admin/(panel)/faqs/actions";
import { AdminForm } from "@/components/admin/admin-form";
import { LocalizedField, Section, Select, TextInput } from "@/components/admin/fields";
import type { LocalizedText } from "@/lib/content-types";

const loc = (v: unknown) => (v && typeof v === "object" ? (v as LocalizedText) : null);

export const FAQ_GROUP_LABELS = { pricing: "Pricing & hosting", ownership: "Source code & ownership", payments: "Payments", revisions: "Revisions", support: "Support & maintenance" } as const;

export function FaqForm({ faq }: { faq?: Faq }) {
  const f = faq;
  return (
    <AdminForm action={saveFaq.bind(null, f?.id ?? null)} submitLabel={f ? "Save FAQ" : "Create FAQ"}>
      <Section title="Question & answer">
        <div className="grid gap-5 sm:grid-cols-3">
          <Select label="Group" name="group" defaultValue={f?.group ?? "pricing"} options={Object.entries(FAQ_GROUP_LABELS).map(([value, label]) => ({ value, label }))} />
          <Select label="Status" name="status" defaultValue={f?.status ?? "PUBLISHED"} options={[{ value: "PUBLISHED", label: "Published" }, { value: "DRAFT", label: "Draft (hidden)" }]} />
          <TextInput label="Sort order" name="sortOrder" type="number" defaultValue={f?.sortOrder ?? 50} hint="Within its group." />
        </div>
        <LocalizedField label="Question" name="question" defaultValue={loc(f?.question)} />
        <LocalizedField label="Answer" name="answer" defaultValue={loc(f?.answer)} multiline rows={6} />
      </Section>
    </AdminForm>
  );
}
