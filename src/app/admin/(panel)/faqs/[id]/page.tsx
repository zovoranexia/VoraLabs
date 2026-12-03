import { Trash2 } from "lucide-react";
import { notFound } from "next/navigation";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { FaqForm } from "@/components/admin/faq-form";
import { PageHeader } from "@/components/admin/ui";
import { requireUser } from "@/lib/admin/guard";
import { pickText } from "@/lib/content-types";
import { prisma } from "@/lib/prisma";
import { deleteFaq } from "../actions";

export const metadata = { title: "Edit FAQ" };

export default async function EditFaqPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> }) {
  const user = await requireUser();
  const [{ id }, { created }] = await Promise.all([params, searchParams]);
  const faq = await prisma.faq.findUnique({ where: { id } });
  if (!faq) notFound();
  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title="Edit FAQ" description={pickText(faq.question, "en")} />
      {created && <p role="status" className="mb-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm font-semibold text-emerald-700">FAQ created.</p>}
      <FaqForm faq={faq} />
      {user.role === "ADMIN" && (
        <form action={deleteFaq.bind(null, faq.id)} className="mt-10 border-t border-border pt-6">
          <ConfirmButton message="Delete this FAQ permanently?">
            <Trash2 className="size-4" aria-hidden /> Delete FAQ
          </ConfirmButton>
        </form>
      )}
    </div>
  );
}
