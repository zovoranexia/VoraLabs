import { ExternalLink, Trash2 } from "lucide-react";
import { notFound } from "next/navigation";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { ProjectForm } from "@/components/admin/project-form";
import { PageHeader, StatusBadge } from "@/components/admin/ui";
import { requireUser } from "@/lib/admin/guard";
import { pickText } from "@/lib/content-types";
import { prisma } from "@/lib/prisma";
import { deleteProject } from "../actions";

export const metadata = { title: "Edit project" };

export default async function EditProjectPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> }) {
  const user = await requireUser();
  const [{ id }, { created }] = await Promise.all([params, searchParams]);
  const [project, categories] = await Promise.all([prisma.project.findUnique({ where: { id } }), prisma.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, slug: true } })]);
  if (!project) notFound();

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title={pickText(project.title, "en")}
        description={`/${project.slug}`}
        actions={
          <>
            <StatusBadge published={project.status === "PUBLISHED"} />
            {project.status === "PUBLISHED" && (
              <a href={`/en/portfolio/${project.slug}`} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-semibold hover:border-brand hover:text-brand">
                <ExternalLink className="size-4" aria-hidden /> View
              </a>
            )}
          </>
        }
      />
      {created && <p role="status" className="mb-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm font-semibold text-emerald-700">Project created.</p>}
      <ProjectForm project={project} categories={categories} />
      {user.role === "ADMIN" && (
        <form action={deleteProject.bind(null, project.id)} className="mt-10 border-t border-border pt-6">
          <ConfirmButton message="Delete this project permanently? Linked testimonials are kept but unlinked.">
            <Trash2 className="size-4" aria-hidden /> Delete project
          </ConfirmButton>
        </form>
      )}
    </div>
  );
}
