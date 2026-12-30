import "server-only";
import { writeFile, readFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { DomainError } from "./domain";
import { postgresStore } from "./postgres-store";
// Production keeps file bytes in Postgres: Vercel's filesystem is read-only
// and not shared between instances. Local disk is for development only.
const dir = path.join(process.cwd(), ".data", "uploads");
export const ALLOWED_MIMETYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/png",
  "image/jpeg",
  "text/plain",
];
function unavailable() {
  return new DomainError(
    "UPLOADS_UNAVAILABLE",
    "File uploads aren’t available right now. Paste your text or add a link instead.",
    503
  );
}
async function database<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (e) {
    // 42P01: the uploads migration has not been applied yet.
    if ((e as { code?: string }).code === "42P01") {
      console.error("Valora uploads: apply the uploads database migration.");
      throw unavailable();
    }
    throw e;
  }
}
export async function saveUploadBytes(id: string, bytes: Buffer) {
  if (process.env.DATA_PROVIDER === "supabase")
    return database(() => postgresStore().saveUpload(id, bytes));
  if (process.env.NODE_ENV === "production") throw unavailable();
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, id), bytes, { mode: 0o600 });
}
export async function readUploadBytes(id: string): Promise<Buffer | null> {
  if (process.env.DATA_PROVIDER === "supabase")
    return database(() => postgresStore().readUpload(id));
  try {
    return await readFile(path.join(dir, id));
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw e;
  }
}
