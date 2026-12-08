import { NextResponse, type NextRequest } from "next/server";
import { SAFE_PHOTO } from "@/lib/photos";

export const dynamic = "force-dynamic";

// Redirects to the static file in public/photos.
export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id") ?? "";
  if (!SAFE_PHOTO.test(id)) return NextResponse.json({ error: "Bad id" }, { status: 400 });
  return NextResponse.redirect(new URL(`/photos/${encodeURIComponent(id)}`, req.url));
}
