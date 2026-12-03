import { NextResponse } from "next/server";
import { getAdminUser } from "@/lib/admin/guard";
import { prisma } from "@/lib/prisma";
import { getStorage } from "@/lib/storage";

export const runtime = "nodejs";

/**
 * GET /api/files/<key>
 *  - `media/…`   CMS images → public, long-cached (random UUID names, never overwritten)
 *  - `uploads/…` visitor attachments (quotes) → admin/editor session required, always downloaded
 */
export async function GET(_request: Request, { params }: { params: Promise<{ key: string[] }> }) {
  const { key: parts } = await params;
  const key = parts.join("/");
  const isPublic = key.startsWith("media/");

  if (!isPublic) {
    if (!key.startsWith("uploads/")) return new NextResponse("Not found", { status: 404 });
    if (!(await getAdminUser())) return new NextResponse("Unauthorized", { status: 401 });
  }

  let object;
  try {
    object = await getStorage().get(key);
  } catch {
    return new NextResponse("Not found", { status: 404 }); // unsafe key or driver error
  }
  if (!object) return new NextResponse("Not found", { status: 404 });

  const headers: Record<string, string> = {
    "Content-Type": object.contentType,
    "Content-Length": String(object.body.length),
    "X-Content-Type-Options": "nosniff",
    "Content-Security-Policy": "default-src 'none'; sandbox",
  };
  if (isPublic) {
    headers["Cache-Control"] = "public, max-age=31536000, immutable";
    headers["Content-Disposition"] = "inline";
  } else {
    const media = await prisma.media.findUnique({ where: { storageKey: key }, select: { originalName: true } });
    const lead = media ? null : await prisma.lead.findFirst({ where: { attachmentKey: key }, select: { attachmentName: true } });
    const name = (media?.originalName ?? lead?.attachmentName ?? "attachment").replace(/[^\w.\- ()]+/g, "_");
    headers["Cache-Control"] = "private, no-store";
    headers["Content-Disposition"] = `attachment; filename="${name}"`;
  }
  return new NextResponse(new Uint8Array(object.body), { headers });
}
