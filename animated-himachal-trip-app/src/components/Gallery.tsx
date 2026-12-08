"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { linkKind } from "@/lib/drive";

export type Memory = {
  id: number;
  title: string;
  spot: string;
  note: string;
  link: string;
  displayUrl: string;
  createdAt: string;
};

const input = "w-full rounded-xl border border-slate-300 px-4 py-2 text-slate-900 focus:border-orange-500 focus:outline-none";

export default function Gallery({ memories, spots }: { memories: Memory[]; spots: string[] }) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [spot, setSpot] = useState(spots[0] ?? "");
  const [note, setNote] = useState("");
  const [link, setLink] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function addMemory(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    const res = await fetch("/api/memories", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title, spot, note, link }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (res.ok) {
      setTitle("");
      setNote("");
      setLink("");
      setMsg("Memory saved 🎉");
      router.refresh();
    } else {
      setMsg(data.error ?? "Could not save.");
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <form onSubmit={addMemory} className="grid gap-3 rounded-3xl bg-white p-6 shadow-lg md:grid-cols-2">
        <h3 className="text-xl font-black md:col-span-2">📸 Add a new memory</h3>
        <input className={input} placeholder="Title (e.g. Maggi at Mall Road)" value={title} onChange={(e) => setTitle(e.target.value)} required />
        <select className={input} value={spot} onChange={(e) => setSpot(e.target.value)}>
          {spots.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <input
          className={`${input} md:col-span-2`}
          placeholder="Google Drive or Apple iCloud share link (Anyone with the link)"
          value={link}
          onChange={(e) => setLink(e.target.value)}
          required
        />
        <textarea className={`${input} md:col-span-2`} rows={2} placeholder="A line about this moment 😂" value={note} onChange={(e) => setNote(e.target.value)} />
        <div className="flex items-center justify-between gap-4 md:col-span-2">
          <p className="text-sm text-slate-500">{msg}</p>
          <button disabled={busy} className="rounded-xl bg-orange-500 px-6 py-2 font-bold text-white hover:bg-orange-600 disabled:opacity-50">
            Save Memory
          </button>
        </div>
      </form>

      {memories.length === 0 ? (
        <p className="rounded-2xl bg-white p-8 text-center text-slate-500">No memories yet. Add the first photo! 🏔️</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {memories.map((m) => (
            <article key={m.id} className="overflow-hidden rounded-3xl bg-white shadow-lg transition hover:-translate-y-1">
              <div className="grid aspect-video place-items-center bg-slate-200">
                {m.displayUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={m.displayUrl} alt={m.title} loading="lazy" className="h-full w-full object-cover" />
                ) : (
                  <div className="text-center">
                    <div className="text-5xl">📷</div>
                    <p className="text-sm text-slate-600">{linkKind(m.link)} link (no preview)</p>
                  </div>
                )}
              </div>
              <div className="p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-orange-600">{m.spot}</p>
                <h4 className="mt-1 text-lg font-black">{m.title}</h4>
                {m.note && <p className="mt-1 text-sm text-slate-600">{m.note}</p>}
                <div className="mt-3 flex items-center justify-between text-sm">
                  <span className="text-slate-400">{new Date(m.createdAt).toLocaleDateString("en-IN")}</span>
                  <a href={m.link} target="_blank" rel="noopener noreferrer" className="font-bold text-sky-600 hover:underline">
                    Open original ↗
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
