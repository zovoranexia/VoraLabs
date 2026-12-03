import type { Testimonial } from "@prisma/client";
import { saveTestimonial } from "@/app/admin/(panel)/testimonials/actions";
import { AdminForm } from "@/components/admin/admin-form";
import { Checkbox, ImageField, LocalizedField, Section, Select, TextInput } from "@/components/admin/fields";
import type { LocalizedText } from "@/lib/content-types";

const loc = (v: unknown) => (v && typeof v === "object" ? (v as LocalizedText) : null);

export function TestimonialForm({ testimonial, projects }: { testimonial?: Testimonial; projects: { id: string; title: string }[] }) {
  const t = testimonial;
  return (
    <AdminForm action={saveTestimonial.bind(null, t?.id ?? null)} submitLabel={t ? "Save testimonial" : "Create testimonial"}>
      <Section title="Reviewer">
        <div className="grid gap-5 sm:grid-cols-2">
          <TextInput label="Full name" name="authorName" defaultValue={t?.authorName} required />
          <TextInput label="Company" name="company" defaultValue={t?.company} required />
        </div>
        <LocalizedField label="Job title" name="jobTitle" defaultValue={loc(t?.jobTitle)} />
        <ImageField label="Avatar (optional)" name="avatarUrl" defaultValue={t?.avatarUrl} hint="Initials are shown when there is no avatar." />
      </Section>
      <Section title="Review">
        <LocalizedField label="Quote" name="quote" defaultValue={loc(t?.quote)} multiline rows={4} />
        <div className="grid gap-5 sm:grid-cols-4">
          <Select label="Rating" name="rating" defaultValue={String(t?.rating ?? 5)} options={[5, 4, 3, 2, 1].map((n) => ({ value: String(n), label: `${n} star${n === 1 ? "" : "s"}` }))} />
          <Select label="Linked project" name="projectId" defaultValue={t?.projectId ?? ""} options={[{ value: "", label: "— None —" }, ...projects.map((p) => ({ value: p.id, label: p.title }))]} />
          <Select label="Status" name="status" defaultValue={t?.status ?? "PUBLISHED"} options={[{ value: "PUBLISHED", label: "Published" }, { value: "DRAFT", label: "Draft (hidden)" }]} />
          <TextInput label="Sort order" name="sortOrder" type="number" defaultValue={t?.sortOrder ?? 50} />
        </div>
        <Checkbox label="Verified client" name="verified" defaultChecked={t?.verified ?? true} hint="Shows the verified badge. Only tick this for real, confirmed reviews." />
      </Section>
    </AdminForm>
  );
}
