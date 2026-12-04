import type { Category, Project } from "@prisma/client";
import { AdminForm } from "@/components/admin/admin-form";
import { Checkbox, DemoLoginsEditor, ImageField, ImageListField, LocalizedField, LocalizedListField, ResultsEditor, Section, Select, TextInput } from "@/components/admin/fields";
import { type LocalizedText, parseDemoLogins, type ProjectResult } from "@/lib/content-types";
import { saveProject } from "@/app/admin/(panel)/projects/actions";

const loc = (v: unknown) => (v && typeof v === "object" ? (v as LocalizedText) : null);
const locList = (v: unknown) => (Array.isArray(v) ? (v as LocalizedText[]) : []);
const results = (v: unknown) => (Array.isArray(v) ? (v as ProjectResult[]) : []);

export function ProjectForm({ project, categories }: { project?: Project; categories: Pick<Category, "id" | "slug">[] }) {
  const p = project;
  return (
    <AdminForm action={saveProject.bind(null, p?.id ?? null)} submitLabel={p ? "Save project" : "Create project"}>
      <Section title="Publishing">
        <div className="grid gap-5 sm:grid-cols-3">
          <Select label="Status" name="status" defaultValue={p?.status ?? "DRAFT"} options={[{ value: "DRAFT", label: "Draft (hidden)" }, { value: "PUBLISHED", label: "Published" }]} />
          <TextInput label="URL slug" name="slug" defaultValue={p?.slug} hint="Leave empty to generate from the English title." placeholder="my-project" />
          <TextInput label="Sort order" name="sortOrder" type="number" defaultValue={p?.sortOrder ?? 100} hint="Lower numbers appear first." />
        </div>
        <Checkbox label="Featured" name="featured" defaultChecked={p?.featured} hint="Shown on the homepage and ranked first in the portfolio." />
      </Section>

      <Section title="Card & overview">
        <LocalizedField label="Title" name="title" defaultValue={loc(p?.title)} />
        <LocalizedField label="Short summary" name="summary" defaultValue={loc(p?.summary)} multiline rows={3} hint="One or two sentences shown on the portfolio card." />
        <div className="grid gap-5 sm:grid-cols-3">
          <Select label="Category" name="categoryId" defaultValue={p?.categoryId ?? categories[0]?.id} options={categories.map((c) => ({ value: c.id, label: c.slug }))} required />
          <TextInput label="Client name" name="clientName" defaultValue={p?.clientName} required />
          <TextInput label="Industry label" name="industry" defaultValue={p?.industry} placeholder="e.g. Luxury real estate" />
        </div>
      </Section>

      <Section title="Media & live demo">
        <ImageField label="Card thumbnail / preview image" name="previewImage" defaultValue={p?.previewImage} required hint="16:10 website screenshot or mockup. PNG, JPEG or WebP, up to 5 MB." />
        <div className="grid gap-5 lg:grid-cols-2">
          <ImageField label="Desktop mockup (large)" name="desktopImage" defaultValue={p?.desktopImage} hint="Defaults to the preview image." />
          <ImageField label="Mobile mockup" name="mobileImage" defaultValue={p?.mobileImage} hint="Optional phone screenshot (≈ 390×844)." />
        </div>
        <ImageListField label="Screenshots gallery" name="screenshots" defaultValue={p?.screenshots} />
        <TextInput label="Demo URL" name="demoUrl" defaultValue={p?.demoUrl} required hint="Opened in the Live Preview viewer. Use /demo/<slug> for built-in demos or a full https:// URL for an external site (it must allow being embedded in an iframe)." />
        <DemoLoginsEditor defaultValue={parseDemoLogins(p?.demoLogins)} />
      </Section>

      <Section title="Case study" description="Challenge and solution accept plain paragraphs (blank line = new paragraph).">
        <LocalizedField label="Client challenge" name="challenge" defaultValue={loc(p?.challenge)} multiline rows={5} />
        <LocalizedField label="Technical solution" name="solution" defaultValue={loc(p?.solution)} multiline rows={5} />
        <LocalizedListField label="Key features" name="features" defaultValue={locList(p?.features)} />
        <ResultsEditor defaultValue={results(p?.results)} />
      </Section>

      <Section title="Pricing & specifications (sidebar)">
        <div className="grid gap-5 sm:grid-cols-3">
          <TextInput label="Reference price (USD)" name="priceUsd" type="number" defaultValue={p?.priceUsd ?? 0} required />
          <TextInput label="Delivery estimate (days)" name="deliveryDays" type="number" defaultValue={p?.deliveryDays ?? 28} required />
          <TextInput label="Compatible browsers" name="compatibleBrowsers" defaultValue={(p?.compatibleBrowsers ?? ["Chrome", "Firefox", "Safari", "Edge", "Opera"]).join(", ")} hint="Comma-separated" />
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <TextInput label="Tech stack" name="techStack" defaultValue={p?.techStack.join(", ")} hint="Comma-separated, e.g. Next.js, PostgreSQL" />
          <TextInput label="Tags" name="tags" defaultValue={p?.tags.join(", ")} hint="Comma-separated" />
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <Checkbox label="High resolution" name="highResolution" defaultChecked={p?.highResolution ?? true} />
          <Checkbox label="Responsive layout" name="responsive" defaultChecked={p?.responsive ?? true} />
          <Checkbox label="Includes source code" name="includesSourceCode" defaultChecked={p?.includesSourceCode ?? true} />
        </div>
      </Section>

      <Section title="Performance snapshot" description="Lighthouse (0–100) and Core Web Vitals measured on mobile at launch.">
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-4">
          <TextInput label="Performance" name="perfScore" type="number" defaultValue={p?.perfScore ?? 90} />
          <TextInput label="Accessibility" name="accessibilityScore" type="number" defaultValue={p?.accessibilityScore ?? 100} />
          <TextInput label="Best practices" name="bestPracticesScore" type="number" defaultValue={p?.bestPracticesScore ?? 100} />
          <TextInput label="SEO" name="seoScore" type="number" defaultValue={p?.seoScore ?? 100} />
        </div>
        <div className="grid gap-5 sm:grid-cols-3">
          <TextInput label="LCP (ms)" name="lcpMs" type="number" defaultValue={p?.lcpMs ?? 1500} />
          <TextInput label="INP (ms)" name="inpMs" type="number" defaultValue={p?.inpMs ?? 120} />
          <TextInput label="CLS" name="clsScore" type="number" step="0.001" defaultValue={p ? Number(p.clsScore) : 0.01} />
        </div>
      </Section>

      <Section title="SEO overrides (optional)" description="Leave empty to use the project title and summary.">
        <LocalizedField label="Meta title" name="seoTitle" defaultValue={loc(p?.seoTitle)} required={false} />
        <LocalizedField label="Meta description" name="seoDescription" defaultValue={loc(p?.seoDescription)} multiline rows={3} required={false} />
        <ImageField label="Open Graph image" name="ogImage" defaultValue={p?.ogImage} />
      </Section>
    </AdminForm>
  );
}
