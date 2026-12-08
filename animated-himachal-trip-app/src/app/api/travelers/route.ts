import { NextResponse } from "next/server";
import { eq, count } from "drizzle-orm";
import { db } from "@/db";
import { travelers, MAX_TRAVELERS } from "@/db/schema";
import { SAFE_PHOTO } from "@/lib/photos";

// Save or update one traveller (name + face photo id). Max 8 travellers.
export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { name?: unknown; faceId?: unknown };
  const name = String(body.name ?? "").trim().replace(/\s+/g, " ").slice(0, 20);
  const faceId = typeof body.faceId === "string" && SAFE_PHOTO.test(body.faceId) ? body.faceId : null;

  if (!name) return NextResponse.json({ error: "Enter a name." }, { status: 400 });

  const [existing] = await db.select().from(travelers).where(eq(travelers.name, name)).limit(1);
  if (existing) {
    await db.update(travelers).set({ faceId: faceId ?? existing.faceId }).where(eq(travelers.id, existing.id));
    return NextResponse.json({ ok: true, updated: true });
  }

  const [{ total }] = await db.select({ total: count() }).from(travelers);
  if (Number(total) >= MAX_TRAVELERS) {
    return NextResponse.json({ error: `All ${MAX_TRAVELERS} travellers are already added.` }, { status: 400 });
  }

  await db.insert(travelers).values({ name, faceId });
  return NextResponse.json({ ok: true, created: true }, { status: 201 });
}
