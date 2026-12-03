import { NextResponse } from "next/server";
import { getAdminUser } from "@/lib/admin/guard";
import { limitOr429 } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { getStorage } from "@/lib/storage";
import { storeImageUpload } from "@/lib/upload";

export const runtime = "nodejs";

/** POST multipart (`file`) — CMS image upload. Admin/Editor only. Returns the public URL to store on the record. */
export async function POST(request: Request) {
  const user = await getAdminUser();
  if (!user) return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });

  const limited = limitOr429(request, `admin-upload:${user.id}`, 60, 60 * 60 * 1000);
  if (limited) return limited;

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File) || file.size === 0) return NextResponse.json({ ok: false, error: "no_file" }, { status: 400 });

  const result = await storeImageUpload(file);
  if (!result.ok) return NextResponse.json({ ok: false, error: result.code }, { status: 400 });

  const { saved } = result;
  const url = `/api/files/${saved.storageKey}`;
  try {
    await prisma.media.create({
      data: { storageKey: saved.storageKey, url, originalName: saved.originalName, mimeType: saved.mimeType, sizeBytes: saved.sizeBytes, uploadedById: user.id },
    });
  } catch (error) {
    console.error("[api/admin/upload] db failed:", error);
    await getStorage().delete(saved.storageKey).catch(() => undefined);
    return NextResponse.json({ ok: false, error: "server" }, { status: 500 });
  }
  return NextResponse.json({ ok: true, url });
}
