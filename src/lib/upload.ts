import "server-only";
import { randomUUID } from "node:crypto";
import { UPLOAD } from "@/config/site";
import { getStorage } from "@/lib/storage";
import { sniffKind, type FileKind } from "@/lib/file-sniff";

export type UploadErrorCode = "fileType" | `fileSize:${number}`;

export interface SavedUpload {
  storageKey: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
}

const MB = 1024 * 1024;

const MIME: Record<FileKind, string> = {
  pdf: "application/pdf",
  png: "image/png",
  jpg: "image/jpeg",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  webp: "image/webp",
};

const EXTENSIONS_FOR: Record<FileKind, string[]> = { pdf: ["pdf"], png: ["png"], jpg: ["jpg", "jpeg"], docx: ["docx"], webp: ["webp"] };

/**
 * Validate (extension allow-list, declared MIME, size, magic bytes — all must agree) and persist an upload.
 * Returns an error code instead of throwing for user mistakes.
 */
export async function validateAndStoreUpload(file: File): Promise<{ ok: true; saved: SavedUpload } | { ok: false; code: UploadErrorCode }> {
  const maxMb = Math.floor(UPLOAD.maxBytes / MB);
  if (file.size > UPLOAD.maxBytes) return { ok: false, code: `fileSize:${maxMb}` };

  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  const allowedMimes = (UPLOAD.allowed as Record<string, readonly string[]>)[ext];
  if (!allowedMimes || !allowedMimes.includes(file.type)) return { ok: false, code: "fileType" };

  const buffer = Buffer.from(await file.arrayBuffer());
  if (buffer.length > UPLOAD.maxBytes) return { ok: false, code: `fileSize:${maxMb}` };

  const kind = sniffKind(buffer);
  if (!kind || !EXTENSIONS_FOR[kind].includes(ext)) return { ok: false, code: "fileType" };

  const now = new Date();
  const storageKey = `uploads/${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}/${randomUUID()}.${kind === "jpg" ? "jpg" : ext}`;
  await getStorage().put(storageKey, buffer, MIME[kind]);

  // Keep a display name that is safe to render and to use in Content-Disposition.
  const safeName = file.name.replace(/[^\w.\- ()]+/g, "_").slice(0, 120) || `attachment.${ext}`;
  return { ok: true, saved: { storageKey, originalName: safeName, mimeType: MIME[kind], sizeBytes: buffer.length } };
}

const IMAGE_KINDS: FileKind[] = ["png", "jpg", "webp"];
export const IMAGE_MAX_BYTES = 5 * MB;

/** CMS image upload (PNG / JPEG / WebP ≤ 5 MB), stored under the public `media/` prefix. */
export async function storeImageUpload(file: File): Promise<{ ok: true; saved: SavedUpload } | { ok: false; code: "fileType" | `fileSize:${number}` }> {
  if (file.size > IMAGE_MAX_BYTES) return { ok: false, code: `fileSize:${Math.floor(IMAGE_MAX_BYTES / MB)}` };
  const buffer = Buffer.from(await file.arrayBuffer());
  const kind = sniffKind(buffer);
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (!kind || !IMAGE_KINDS.includes(kind) || !EXTENSIONS_FOR[kind].includes(ext)) return { ok: false, code: "fileType" };

  const now = new Date();
  const storageKey = `media/${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}/${randomUUID()}.${kind === "jpg" ? "jpg" : kind}`;
  await getStorage().put(storageKey, buffer, MIME[kind]);
  const safeName = file.name.replace(/[^\w.\- ()]+/g, "_").slice(0, 120) || `image.${kind}`;
  return { ok: true, saved: { storageKey, originalName: safeName, mimeType: MIME[kind], sizeBytes: buffer.length } };
}
