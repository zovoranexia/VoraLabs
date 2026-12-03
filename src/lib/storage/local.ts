import "server-only";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, extname, join, resolve, sep } from "node:path";
import { assertSafeKey, type StorageDriver, type StoredObject } from "./types";

const MIME_BY_EXT: Record<string, string> = {
  ".pdf": "application/pdf",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

/** Writes to <cwd>/storage — outside /public, so files are only reachable through authenticated routes. */
export class LocalStorageDriver implements StorageDriver {
  readonly name = "local" as const;
  private readonly root = resolve(process.env.STORAGE_LOCAL_DIR ?? join(process.cwd(), "storage"));

  private pathFor(key: string): string {
    assertSafeKey(key);
    const full = resolve(this.root, key);
    if (!full.startsWith(this.root + sep)) throw new Error("Path escapes storage root");
    return full;
  }

  async put(key: string, body: Buffer): Promise<void> {
    const file = this.pathFor(key);
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, body, { flag: "wx" }); // never overwrite
  }

  async get(key: string): Promise<StoredObject | null> {
    try {
      const body = await readFile(this.pathFor(key));
      return { body, contentType: MIME_BY_EXT[extname(key).toLowerCase()] ?? "application/octet-stream" };
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
      throw error;
    }
  }

  async delete(key: string): Promise<void> {
    await rm(this.pathFor(key), { force: true });
  }
}
