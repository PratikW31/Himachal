import { cookies } from "next/headers";
import { asc, desc } from "drizzle-orm";
import { db } from "@/db";
import { memories, travelers as travelersTable } from "@/db/schema";
import { toDisplayImage } from "@/lib/drive";
import { isUnlocked } from "@/lib/unlock";
import { listPhotos } from "@/lib/photos";
import TripApp from "@/components/TripApp";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const jar = await cookies();
  const unlocked = isUnlocked(jar.get("trip_unlock")?.value);

  // Locked memories are never sent to the browser until the unlock cookie is valid.
  const rows = unlocked ? await db.select().from(memories).orderBy(desc(memories.createdAt)) : [];
  const items = rows.map((r) => ({
    id: r.id,
    title: r.title,
    spot: r.spot,
    note: r.note ?? "",
    link: r.link,
    displayUrl: toDisplayImage(r.link),
    createdAt: r.createdAt.toISOString(),
  }));

  const team = await db
    .select({ name: travelersTable.name, faceId: travelersTable.faceId })
    .from(travelersTable)
    .orderBy(asc(travelersTable.id));

  return (
    <TripApp
      memories={items}
      unlocked={unlocked}
      travelers={team}
      upiId={process.env.UPI_ID ?? ""}
      upiName={process.env.UPI_NAME ?? "Trip Fund"}
      driveReady={(await listPhotos()).length > 0}
    />
  );
}
