"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Character from "./Character";
import { MAX_TRAVELERS } from "@/lib/trip-consts";

type Traveler = { name: string; faceId: string | null };
type Photo = { id: string; name: string };

const SHIRTS = ["#f97316", "#22c55e", "#3b82f6", "#ec4899", "#eab308", "#8b5cf6", "#14b8a6", "#ef4444"];

export default function Travelers({ travelers }: { travelers: Traveler[] }) {
  const router = useRouter();
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [photoError, setPhotoError] = useState("");
  const [name, setName] = useState("");
  const [faceId, setFaceId] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch("/api/drive/photos")
      .then((r) => r.json())
      .then((d) => {
        setPhotos(d.photos ?? []);
        if (d.error) setPhotoError(d.error);
      })
      .catch(() => setPhotoError("Could not load photos."));
  }, []);

  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    const res = await fetch("/api/travelers", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name, faceId }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (res.ok) {
      setMsg("Saved ✅");
      setName("");
      setFaceId(null);
      router.refresh();
    } else {
      setMsg(data.error ?? "Could not save.");
    }
  }

  const slots = Array.from({ length: MAX_TRAVELERS }, (_, i) => travelers[i] ?? null);

  return (
    <div className="flex flex-col gap-8">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {slots.map((t, i) => (
          <div key={i} className="flex flex-col items-center rounded-2xl bg-white p-4 shadow">
            {t ? (
              <Character
                name={t.name}
                photo={t.faceId ? `/api/drive/image?id=${t.faceId}` : undefined}
                shirt={SHIRTS[i]}
                hat={i % 2 ? "👒" : "🧢"}
                size="sm"
              />
            ) : (
              <div className="grid h-24 place-items-center text-sm text-slate-400">Slot {i + 1} empty</div>
            )}
          </div>
        ))}
      </div>

      {travelers.length < MAX_TRAVELERS && (
        <form onSubmit={save} className="flex flex-col gap-4 rounded-3xl bg-white p-6 shadow-lg">
          <h3 className="text-lg font-black">Add yourself ({travelers.length}/{MAX_TRAVELERS})</h3>
          <input
            className="rounded-xl border border-slate-300 px-4 py-2"
            placeholder="Your name"
            value={name}
            maxLength={20}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <p className="text-sm text-slate-600">Pick your face photo:</p>
          {photoError && <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">{photoError}</p>}
          <div className="grid max-h-72 grid-cols-4 gap-3 overflow-y-auto sm:grid-cols-6">
            {photos.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setFaceId(p.id)}
                className={`aspect-square overflow-hidden rounded-xl border-4 ${faceId === p.id ? "border-orange-500" : "border-transparent"}`}
                title={p.name}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/api/drive/image?id=${p.id}`} alt={p.name} loading="lazy" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm text-slate-500">{msg}</p>
            <button disabled={busy} className="rounded-xl bg-orange-500 px-6 py-2 font-bold text-white hover:bg-orange-600 disabled:opacity-50">
              Save me 🙋
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
