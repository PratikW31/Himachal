"use client";

import Travelers from "./Travelers";
import JourneyMap from "./JourneyMap";
import Paywall from "./Paywall";
import Gallery, { type Memory } from "./Gallery";
import Snowfall from "./Snowfall";
import MusicPlayer from "./MusicPlayer";
import { SPOTS, SPOT_NAMES, ADVANCE, TOTAL } from "@/lib/trip-data";

type Traveler = { name: string; faceId: string | null };

type Props = {
  memories: Memory[];
  unlocked: boolean;
  travelers: Traveler[];
  upiId: string;
  upiName: string;
  driveReady: boolean;
};

export default function TripApp({ memories, unlocked, travelers, upiId, upiName, driveReady }: Props) {
  return (
    <main className="min-h-screen">
      <Snowfall />
      <MusicPlayer />

      {/* Hero */}
      <header className="relative overflow-hidden bg-gradient-to-b from-sky-600 via-sky-400 to-sky-100">
        <div className="relative z-10 mx-auto max-w-5xl px-6 py-16 text-center text-white">
          <p className="inline-block rounded-full bg-white/20 px-4 py-1 text-sm font-bold tracking-wide">
            Mumbai → Chandigarh → Shimla 🏔️ · 8 friends
          </p>
          <h1 className="mt-4 text-4xl font-black drop-shadow-lg sm:text-6xl">Our Himachal Journey ❄️</h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-white/95">
            Mountains, chai, Maggi and zero-plan fun. This isn&apos;t just a trip, it&apos;s a lifetime story.
          </p>
          <a href="#journey" className="mt-8 inline-block rounded-full bg-white px-8 py-3 font-black text-sky-700 shadow-xl transition hover:scale-105">
            See the Journey ⬇
          </a>
        </div>
      </header>

      <div className="mx-auto flex max-w-5xl flex-col gap-14 px-4 py-12 sm:px-6">
        {/* Travellers */}
        <section className="flex flex-col gap-6">
          <div>
            <h2 className="text-2xl font-black">🙋 Our 8 Travellers</h2>
            <p className="mt-1 text-slate-600">Add yourself and pick your face from our Drive photos. Your cartoon body appears on the journey map.</p>
          </div>
          {!driveReady && (
            <p className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-800">No face photos yet. Add images to the public/photos folder in the GitHub repo, then redeploy.</p>
          )}
          <Travelers travelers={travelers} />
        </section>

        {/* Journey */}
        <section id="journey" className="flex flex-col gap-4">
          <h2 className="text-2xl font-black">🗺️ Our Journey Across India</h2>
          <p className="text-slate-600">Press start and watch us travel from Mumbai to Chandigarh by train.</p>
          <JourneyMap unlocked={unlocked} travelers={travelers.map((t) => ({ name: t.name, faceId: t.faceId }))} />
        </section>

        {unlocked ? (
          <>
            <section className="flex flex-col gap-6">
              <h2 className="text-2xl font-black">🏔️ Himachal Spots</h2>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {SPOTS.map((s) => (
                  <div key={s.name} className="rounded-3xl bg-white p-6 shadow-lg transition hover:-translate-y-1">
                    <div className="text-4xl">{s.emoji}</div>
                    <p className="mt-3 text-xs font-bold uppercase tracking-widest text-orange-600">{s.day}</p>
                    <h3 className="text-xl font-black">{s.name}</h3>
                    <p className="mt-2 text-sm text-slate-600">{s.desc}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="flex flex-col gap-6">
              <h2 className="text-2xl font-black">📸 Our Memories</h2>
              <Gallery memories={memories} spots={SPOT_NAMES} />
            </section>
          </>
        ) : (
          <>
            <section className="relative">
              <h2 className="text-2xl font-black">🏔️ Himachal Spots</h2>
              <div className="mt-6 grid select-none gap-5 blur-sm sm:grid-cols-2 lg:grid-cols-3" aria-hidden>
                {SPOTS.map((s) => (
                  <div key={s.name} className="rounded-3xl bg-white p-6 shadow-lg">
                    <div className="text-4xl">{s.emoji}</div>
                    <h3 className="text-xl font-black">{s.name}</h3>
                  </div>
                ))}
              </div>
              <div className="absolute inset-0 top-12 flex items-center justify-center">
                <span className="rounded-full bg-slate-900 px-5 py-2 font-bold text-white shadow-xl">🔒 Locked · pay ₹{ADVANCE} advance to unlock</span>
              </div>
            </section>

            <section id="payment" className="flex flex-col gap-4">
              <h2 className="text-2xl font-black">💳 Payment to Continue</h2>
              <p className="text-slate-600">
                The Volvo ride to Shimla and the Manali, Kasol, Kullu and Rohtang plan unlock after the advance payment is confirmed.
              </p>
              <Paywall upiId={upiId} upiName={upiName} />
              <p className="text-center text-sm text-slate-500">
                Total approx ₹{TOTAL.toLocaleString("en-IN")} · Advance ₹{ADVANCE.toLocaleString("en-IN")}
              </p>
            </section>
          </>
        )}

        <footer className="pb-24 text-center text-sm text-slate-500">Made with ❤️ for our Himachal trip · See you in the snow ❄️</footer>
      </div>
    </main>
  );
}
