import { ProjectForm } from "@/components/admin/project-form";
import { PageHeader } from "@/components/admin/ui";
import { requireUser } from "@/lib/admin/guard";
import { prisma } from "@/lib/prisma";

export const metadata = { title: "New project" };

export default async function NewProjectPage() {
  await requireUser();
  const categories = await prisma.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, slug: true } });
  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title="New project" description="Create a portfolio case study. Save as draft first if you want to review it before publishing." />
      <ProjectForm categories={categories} />
    </div>
  );
}
