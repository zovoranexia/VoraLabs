import { FaqForm } from "@/components/admin/faq-form";
import { PageHeader } from "@/components/admin/ui";
import { requireUser } from "@/lib/admin/guard";

export const metadata = { title: "New FAQ" };

export default async function NewFaqPage() {
  await requireUser();
  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title="New FAQ" />
      <FaqForm />
    </div>
  );
}
