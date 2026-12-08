// Server-only: lists face photos stored in public/photos (committed to GitHub).
import { readdir } from "fs/promises";
import path from "path";

const IMAGE = /\.(jpe?g|png|webp|gif)$/i;
export const SAFE_PHOTO = /^[\w .()-]{1,120}\.(jpe?g|png|webp|gif)$/i;

export async function listPhotos(): Promise<{ id: string; name: string }[]> {
  try {
    const dir = path.join(process.cwd(), "public", "photos");
    const files = await readdir(dir);
    return files
      .filter((f) => IMAGE.test(f))
      .sort()
      .map((f) => ({ id: f, name: f.replace(/\.[^.]+$/, "") }));
  } catch {
    return [];
  }
}
