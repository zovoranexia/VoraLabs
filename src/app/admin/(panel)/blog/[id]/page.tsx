import { ExternalLink, Trash2 } from "lucide-react";
import { notFound } from "next/navigation";
import { BlogForm } from "@/components/admin/blog-form";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { PageHeader, StatusBadge } from "@/components/admin/ui";
import { requireUser } from "@/lib/admin/guard";
import { pickText } from "@/lib/content-types";
import { prisma } from "@/lib/prisma";
import { deletePost } from "../actions";

export const metadata = { title: "Edit post" };

export default async function EditPostPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> }) {
  const user = await requireUser();
  const [{ id }, { created }] = await Promise.all([params, searchParams]);
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) notFound();
  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title={pickText(post.title, "en")}
        description={`/${post.slug}`}
        actions={
          <>
            <StatusBadge published={post.status === "PUBLISHED"} />
            {post.status === "PUBLISHED" && (
              <a href={`/en/blog/${post.slug}`} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-semibold hover:border-brand hover:text-brand">
                <ExternalLink className="size-4" aria-hidden /> View
              </a>
            )}
          </>
        }
      />
      {created && <p role="status" className="mb-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm font-semibold text-emerald-700">Post created.</p>}
      <BlogForm post={post} />
      {user.role === "ADMIN" && (
        <form action={deletePost.bind(null, post.id)} className="mt-10 border-t border-border pt-6">
          <ConfirmButton message="Delete this post permanently?">
            <Trash2 className="size-4" aria-hidden /> Delete post
          </ConfirmButton>
        </form>
      )}
    </div>
  );
}
