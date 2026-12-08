import { randomInt } from "crypto";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { accessCodes } from "@/db/schema";
import { ADVANCE } from "@/lib/trip-data";

const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const MAX_BYTES = 8 * 1024 * 1024;

function makeCode(): string {
  let out = "";
  for (let i = 0; i < 6; i++) out += CODE_CHARS[randomInt(CODE_CHARS.length)];
  return out;
}

// "Pratik Shah!" -> "Pratik_Shah"
function cleanName(raw: string): string {
  return raw.replace(/[^A-Za-z0-9 ]/g, "").trim().replace(/\s+/g, "_").slice(0, 30);
}

export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  if (!form) return NextResponse.json({ error: "Invalid form data." }, { status: 400 });

  const rawName = String(form.get("name") ?? "").trim();
  const file = form.get("proof");
  const base = cleanName(rawName);

  if (!base) return NextResponse.json({ error: "Please enter your name (letters only)." }, { status: 400 });
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: "Please upload your payment screenshot." }, { status: 400 });
  }
  if (file.size > MAX_BYTES) return NextResponse.json({ error: "File too large (max 8 MB)." }, { status: 400 });
  if (!(file.type.startsWith("image/") || file.type === "application/pdf")) {
    return NextResponse.json({ error: "Only image or PDF proof is allowed." }, { status: 400 });
  }

  // Random 2-digit number (10-99), unique per name
  let fileBase = "";
  for (let attempt = 0; attempt < 50; attempt++) {
    const candidate = `${base}_${randomInt(10, 100)}`;
    const taken = await db.select({ id: accessCodes.id }).from(accessCodes).where(eq(accessCodes.fileBase, candidate)).limit(1);
    if (taken.length === 0) {
      fileBase = candidate;
      break;
    }
  }
  if (!fileBase) return NextResponse.json({ error: "Could not allocate a file name, try again." }, { status: 500 });

  const extRaw = (file.name.split(".").pop() ?? "").toLowerCase();
  const ext = /^[a-z0-9]{1,5}$/.test(extRaw) ? extRaw : file.type === "application/pdf" ? "pdf" : "jpg";
  const fileName = `${fileBase}.${ext}`;

  const proofData = Buffer.from(await file.arrayBuffer()).toString("base64");

  let code = makeCode();
  for (let i = 0; i < 5; i++) {
    const clash = await db.select({ id: accessCodes.id }).from(accessCodes).where(eq(accessCodes.code, code)).limit(1);
    if (clash.length === 0) break;
    code = makeCode();
  }

  await db.insert(accessCodes).values({
    name: rawName,
    fileBase,
    fileName,
    mime: file.type,
    proofData,
    code,
  });

  return NextResponse.json({ ok: true, code, fileName, amount: ADVANCE }, { status: 201 });
}
