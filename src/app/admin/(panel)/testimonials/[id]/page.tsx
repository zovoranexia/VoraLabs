import { Trash2 } from "lucide-react";
import { notFound } from "next/navigation";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { PageHeader } from "@/components/admin/ui";
import { TestimonialForm } from "@/components/admin/testimonial-form";
import { requireUser } from "@/lib/admin/guard";
import { pickText } from "@/lib/content-types";
import { prisma } from "@/lib/prisma";
import { deleteTestimonial } from "../actions";

export const metadata = { title: "Edit testimonial" };

export default async function EditTestimonialPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> }) {
  const user = await requireUser();
  const [{ id }, { created }] = await Promise.all([params, searchParams]);
  const [testimonial, rows] = await Promise.all([prisma.testimonial.findUnique({ where: { id } }), prisma.project.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, title: true } })]);
  if (!testimonial) notFound();
  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title={testimonial.authorName} description={testimonial.company} />
      {created && <p role="status" className="mb-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm font-semibold text-emerald-700">Testimonial created.</p>}
      <TestimonialForm testimonial={testimonial} projects={rows.map((p) => ({ id: p.id, title: pickText(p.title, "en") }))} />
      {user.role === "ADMIN" && (
        <form action={deleteTestimonial.bind(null, testimonial.id)} className="mt-10 border-t border-border pt-6">
          <ConfirmButton message="Delete this testimonial permanently?">
            <Trash2 className="size-4" aria-hidden /> Delete testimonial
          </ConfirmButton>
        </form>
      )}
    </div>
  );
}
