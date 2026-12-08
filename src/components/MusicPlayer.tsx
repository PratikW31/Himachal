"use client";

import { useEffect, useRef, useState } from "react";

// Built-in ambient background music (Web Audio, no external file needed).
// Browsers only allow audio after a click, so it starts when the user presses the button.
export default function MusicPlayer() {
  const [on, setOn] = useState(false);
  const stopRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => stopRef.current?.();
  }, []);

  function start() {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    const master = ctx.createGain();
    master.gain.value = 0.12;
    master.connect(ctx.destination);

    // A, F, C, G chords in a gentle major key
    const chords = [
      [220.0, 277.18, 329.63],
      [174.61, 220.0, 261.63],
      [261.63, 329.63, 392.0],
      [196.0, 246.94, 293.66],
    ];
    let step = 0;

    const playChord = () => {
      const t = ctx.currentTime;
      const notes = chords[step % chords.length];
      notes.forEach((f) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = "triangle";
        o.frequency.value = f;
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.25, t + 0.6);
        g.gain.linearRampToValueAtTime(0, t + 2.2);
        o.connect(g).connect(master);
        o.start(t);
        o.stop(t + 2.3);
      });
      // little twinkly arpeggio on top
      for (let i = 0; i < 4; i++) {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = "sine";
        o.frequency.value = notes[i % notes.length] * 2;
        const start = t + i * 0.5;
        g.gain.setValueAtTime(0, start);
        g.gain.linearRampToValueAtTime(0.18, start + 0.05);
        g.gain.linearRampToValueAtTime(0, start + 0.45);
        o.connect(g).connect(master);
        o.start(start);
        o.stop(start + 0.5);
      }
      step++;
    };

    playChord();
    const timer = window.setInterval(playChord, 2200);
    stopRef.current = () => {
      window.clearInterval(timer);
      ctx.close();
    };
    setOn(true);
  }

  function stop() {
    stopRef.current?.();
    stopRef.current = null;
    setOn(false);
  }

  return (
    <button
      type="button"
      onClick={() => (on ? stop() : start())}
      className="fixed bottom-5 right-5 z-50 rounded-full bg-white px-5 py-3 font-bold text-slate-900 shadow-2xl transition hover:scale-105"
      aria-pressed={on}
    >
      {on ? "🔇 Music off" : "🎵 Music on"}
    </button>
  );
}
