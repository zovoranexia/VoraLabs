import "server-only";
import { LocalStorageDriver } from "./local";
import { S3StorageDriver } from "./s3";
import type { StorageDriver } from "./types";

export type { StorageDriver, StoredObject } from "./types";

let driver: StorageDriver | undefined;

/** Storage abstraction: STORAGE_DRIVER=local (default, ./storage) or s3 (any S3-compatible bucket). */
export function getStorage(): StorageDriver {
  if (driver) return driver;
  driver = process.env.STORAGE_DRIVER === "s3" ? new S3StorageDriver() : new LocalStorageDriver();
  return driver;
}
