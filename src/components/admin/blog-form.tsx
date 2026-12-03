import type { BlogPost } from "@prisma/client";
import { saveBlogPost } from "@/app/admin/(panel)/blog/actions";
import { AdminForm } from "@/components/admin/admin-form";
import { ImageField, LocalizedField, Section, Select, TextInput } from "@/components/admin/fields";
import type { LocalizedText } from "@/lib/content-types";

const loc = (v: unknown) => (v && typeof v === "object" ? (v as LocalizedText) : null);

export const BLOG_CATEGORY_LABELS = { "web-design": "Web Design", seo: "SEO", "tech-insights": "Tech Insights", "digital-transformation": "Digital Transformation" } as const;

export function BlogForm({ post }: { post?: BlogPost }) {
  const p = post;
  return (
    <AdminForm action={saveBlogPost.bind(null, p?.id ?? null)} submitLabel={p ? "Save post" : "Create post"}>
      <Section title="Publishing">
        <div className="grid gap-5 sm:grid-cols-3">
          <Select label="Status" name="status" defaultValue={p?.status ?? "DRAFT"} options={[{ value: "DRAFT", label: "Draft (hidden)" }, { value: "PUBLISHED", label: "Published" }]} />
          <Select label="Category" name="category" defaultValue={p?.category ?? "web-design"} options={Object.entries(BLOG_CATEGORY_LABELS).map(([value, label]) => ({ value, label }))} />
          <TextInput label="URL slug" name="slug" defaultValue={p?.slug} placeholder="my-article" hint="Generated from the English title if empty." />
        </div>
      </Section>
      <Section title="Article">
        <LocalizedField label="Title" name="title" defaultValue={loc(p?.title)} />
        <LocalizedField label="Excerpt" name="excerpt" defaultValue={loc(p?.excerpt)} multiline rows={3} hint="Shown on cards and in search results." />
        <LocalizedField label="Content (Markdown)" name="content" defaultValue={loc(p?.content)} multiline rows={22} hint="Markdown: ## headings (feed the table of contents), lists, tables, links, **bold**. Raw HTML is not rendered." />
        <ImageField label="Cover image" name="coverImage" defaultValue={p?.coverImage} required hint="Recommended 1200×630." />
      </Section>
      <Section title="Details">
        <div className="grid gap-5 sm:grid-cols-4">
          <TextInput label="Author" name="authorName" defaultValue={p?.authorName ?? "Vora Labs Team"} required />
          <TextInput label="Author role" name="authorRole" defaultValue={p?.authorRole} />
          <TextInput label="Reading time (min)" name="readingMinutes" type="number" defaultValue={p?.readingMinutes} hint="Empty = calculated." />
          <TextInput label="Tags" name="tags" defaultValue={p?.tags.join(", ")} hint="Comma-separated" />
        </div>
      </Section>
      <Section title="SEO overrides (optional)">
        <LocalizedField label="Meta title" name="seoTitle" defaultValue={loc(p?.seoTitle)} required={false} />
        <LocalizedField label="Meta description" name="seoDescription" defaultValue={loc(p?.seoDescription)} multiline rows={3} required={false} />
      </Section>
    </AdminForm>
  );
}
