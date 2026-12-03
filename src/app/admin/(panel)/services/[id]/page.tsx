import { Trash2 } from "lucide-react";
import { notFound } from "next/navigation";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { PageHeader } from "@/components/admin/ui";
import { ServiceForm } from "@/components/admin/service-form";
import { requireUser } from "@/lib/admin/guard";
import { pickText } from "@/lib/content-types";
import { prisma } from "@/lib/prisma";
import { deleteService } from "../actions";

export const metadata = { title: "Edit service package" };

export default async function EditServicePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> }) {
  const user = await requireUser();
  const [{ id }, { created }] = await Promise.all([params, searchParams]);
  const service = await prisma.servicePackage.findUnique({ where: { id } });
  if (!service) notFound();
  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title={pickText(service.name, "en")} description={`/${service.slug}`} />
      {created && <p role="status" className="mb-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm font-semibold text-emerald-700">Package created.</p>}
      <ServiceForm service={service} />
      {user.role === "ADMIN" && (
        <form action={deleteService.bind(null, service.id)} className="mt-10 border-t border-border pt-6">
          <ConfirmButton message="Delete this service package permanently?">
            <Trash2 className="size-4" aria-hidden /> Delete package
          </ConfirmButton>
        </form>
      )}
    </div>
  );
}
