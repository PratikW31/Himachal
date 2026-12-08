import { NextResponse, type NextRequest } from "next/server";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { memories } from "@/db/schema";
import { isValidLink, toDisplayImage } from "@/lib/drive";
import { isUnlocked } from "@/lib/unlock";
import { SPOT_NAMES } from "@/lib/trip-data";

export async function GET(req: NextRequest) {
  if (!isUnlocked(req.cookies.get("trip_unlock")?.value)) {
    return NextResponse.json({ error: "Locked" }, { status: 403 });
  }
  const rows = await db.select().from(memories).orderBy(desc(memories.createdAt));
  return NextResponse.json(
    rows.map((r) => ({
      id: r.id,
      title: r.title,
      spot: r.spot,
      note: r.note ?? "",
      link: r.link,
      displayUrl: toDisplayImage(r.link),
      createdAt: r.createdAt.toISOString(),
    })),
  );
}

export async function POST(req: NextRequest) {
  if (!isUnlocked(req.cookies.get("trip_unlock")?.value)) {
    return NextResponse.json({ error: "Unlock the plan first." }, { status: 403 });
  }

  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const title = String(body.title ?? "").trim().slice(0, 120);
  const spot = String(body.spot ?? "").trim();
  const note = String(body.note ?? "").trim().slice(0, 500);
  const link = String(body.link ?? "").trim();

  if (!title) return NextResponse.json({ error: "Please add a title." }, { status: 400 });
  if (!SPOT_NAMES.includes(spot)) return NextResponse.json({ error: "Choose a valid spot." }, { status: 400 });
  if (!isValidLink(link)) {
    return NextResponse.json({ error: "Please paste a valid Google Drive or iCloud link." }, { status: 400 });
  }

  const [row] = await db.insert(memories).values({ title, spot, note, link }).returning();
  return NextResponse.json({ ok: true, id: row.id }, { status: 201 });
}
