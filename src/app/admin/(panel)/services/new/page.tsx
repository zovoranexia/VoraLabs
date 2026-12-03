import { PageHeader } from "@/components/admin/ui";
import { ServiceForm } from "@/components/admin/service-form";
import { requireUser } from "@/lib/admin/guard";

export const metadata = { title: "New service package" };

export default async function NewServicePage() {
  await requireUser();
  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title="New service package" />
      <ServiceForm />
    </div>
  );
}
