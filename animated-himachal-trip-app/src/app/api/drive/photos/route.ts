import { NextResponse } from "next/server";
import { listPhotos } from "@/lib/photos";

export const dynamic = "force-dynamic";

// Lists face photos from public/photos (GitHub repo).
export async function GET() {
  const photos = await listPhotos();
  return NextResponse.json({
    photos,
    error: photos.length ? undefined : "No photos yet. Add images to public/photos in the GitHub repo.",
  });
}
