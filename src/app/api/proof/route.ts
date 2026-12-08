import { NextResponse, type NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { accessCodes } from "@/db/schema";

// Owner-only: download a payment proof, e.g. /api/proof?file=Pratik_27.jpg&key=ADMIN_KEY
// Set ADMIN_KEY in the environment (Vercel / .env).
export async function GET(req: NextRequest) {
  const key = req.nextUrl.searchParams.get("key") ?? "";
  const file = req.nextUrl.searchParams.get("file") ?? "";
  const adminKey = process.env.ADMIN_KEY;
  if (!adminKey || key !== adminKey) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  if (!file) {
    const rows = await db.select({ fileName: accessCodes.fileName, name: accessCodes.name, used: accessCodes.used }).from(accessCodes);
    return NextResponse.json(rows);
  }

  const [row] = await db.select().from(accessCodes).where(eq(accessCodes.fileName, file)).limit(1);
  if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return new Response(new Uint8Array(Buffer.from(row.proofData, "base64")), {
    headers: {
      "content-type": row.mime,
      "content-disposition": `attachment; filename="${row.fileName}"`,
    },
  });
}
