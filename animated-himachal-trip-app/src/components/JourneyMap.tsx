"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import type { Avatar } from "./IndiaMap";

const IndiaMap = dynamic(() => import("./IndiaMap"), {
  ssr: false,
  loading: () => <div className="grid h-[420px] place-items-center rounded-3xl bg-sky-100 sm:h-[480px]">Loading India map…</div>,
});

type Props = { unlocked: boolean; travelers: Avatar[] };

// Progress 0-50 = Mumbai -> Chandigarh (train, free). 50-100 = Chandigarh -> Shimla (Volvo, locked).
export default function JourneyMap({ unlocked, travelers }: Props) {
  const [p, setP] = useState(0);
  const [playing, setPlaying] = useState(false);
  const max = unlocked ? 100 : 50;

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (t: number) => {
      const dt = t - last;
      last = t;
      setP((prev) => Math.min(max, prev + dt / 90));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, max]);

  useEffect(() => {
    if (p >= max) setPlaying(false);
  }, [p, max]);

  const status =
    p < 50
      ? "🚆 Mumbai → Chandigarh by train · free preview ✅"
      : unlocked
        ? "🚌 Chandigarh → Shimla by Volvo bus"
        : "🔒 Reached Chandigarh! Unlock the plan to continue by Volvo to Shimla";

  return (
    <div className="flex flex-col gap-4">
      <IndiaMap progress={p} unlocked={unlocked} travelers={travelers} />
      <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
        <p className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-800 shadow">{status}</p>
        <button
          type="button"
          onClick={() => {
            if (p >= max) setP(0);
            setPlaying(true);
          }}
          disabled={playing}
          className="rounded-full bg-slate-900 px-6 py-2 font-bold text-white shadow-lg transition hover:scale-105 disabled:opacity-50"
        >
          {playing ? "Journey in progress… 🎶" : p >= max ? "Replay 🔁" : "Start the Journey ▶"}
        </button>
      </div>
    </div>
  );
}
