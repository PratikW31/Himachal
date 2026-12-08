import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { accessCodes } from "@/db/schema";
import { unlockToken } from "@/lib/unlock";

const norm = (s: string) => s.trim().replace(/\s+/g, " ").toLowerCase();

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { name?: unknown; code?: unknown };
  const name = String(body.name ?? "");
  const code = String(body.code ?? "").trim().toUpperCase();

  if (!name.trim() || !code) {
    return NextResponse.json({ error: "Enter your name and the code." }, { status: 400 });
  }

  const [row] = await db.select().from(accessCodes).where(eq(accessCodes.code, code)).limit(1);
  if (!row) return NextResponse.json({ error: "Wrong code." }, { status: 401 });
  if (norm(row.name) !== norm(name)) {
    return NextResponse.json({ error: "This name does not match the payment proof for this code." }, { status: 401 });
  }
  if (row.used) return NextResponse.json({ error: "This code has already been used." }, { status: 409 });

  // Mark used only if still unused (guards against double-submit races)
  const updated = await db
    .update(accessCodes)
    .set({ used: true })
    .where(and(eq(accessCodes.id, row.id), eq(accessCodes.used, false)))
    .returning({ id: accessCodes.id });
  if (updated.length === 0) return NextResponse.json({ error: "This code has already been used." }, { status: 409 });

  const res = NextResponse.json({ ok: true });
  res.cookies.set("trip_unlock", unlockToken(row.id), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  return res;
}
