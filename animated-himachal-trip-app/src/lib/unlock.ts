import { createHmac, timingSafeEqual } from "crypto";

// Server-only. After a valid one-time code, the browser gets a signed cookie "<codeRowId>.<signature>".
function secret(): string {
  return process.env.SESSION_SECRET || process.env.DATABASE_URL || "himachal-dev-secret";
}

function sign(id: number): string {
  return createHmac("sha256", secret()).update(`trip:${id}`).digest("hex");
}

export function unlockToken(id: number): string {
  return `${id}.${sign(id)}`;
}

export function isUnlocked(cookieValue?: string): boolean {
  if (!cookieValue) return false;
  const [id, sig] = cookieValue.split(".");
  if (!id || !sig) return false;
  const expected = Buffer.from(sign(Number(id)));
  const given = Buffer.from(sig);
  return expected.length === given.length && timingSafeEqual(expected, given);
}
