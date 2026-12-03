import { PageHeader } from "@/components/admin/ui";
import { TestimonialForm } from "@/components/admin/testimonial-form";
import { requireUser } from "@/lib/admin/guard";
import { pickText } from "@/lib/content-types";
import { prisma } from "@/lib/prisma";

export const metadata = { title: "New testimonial" };

export default async function NewTestimonialPage() {
  await requireUser();
  const rows = await prisma.project.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, title: true } });
  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title="New testimonial" />
      <TestimonialForm projects={rows.map((p) => ({ id: p.id, title: pickText(p.title, "en") }))} />
    </div>
  );
}
