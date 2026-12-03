import { BlogForm } from "@/components/admin/blog-form";
import { PageHeader } from "@/components/admin/ui";
import { requireUser } from "@/lib/admin/guard";

export const metadata = { title: "New post" };

export default async function NewPostPage() {
  await requireUser();
  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title="New blog post" />
      <BlogForm />
    </div>
  );
}
