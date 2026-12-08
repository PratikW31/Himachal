"use client";

// Cartoon body with a real face photo (uploaded by the user) in the head.
type Props = {
  name: string;
  photo?: string;
  shirt?: string;
  hat?: string;
  moving?: boolean;
  size?: "sm" | "md";
};

const SKIN = "#f5c28b";

export default function Character({ name, photo, shirt = "#f97316", hat = "🧢", moving = false, size = "md" }: Props) {
  const head = size === "md" ? "h-16 w-16" : "h-12 w-12";
  return (
    <div className={`flex flex-col items-center ${moving ? "bob" : ""}`}>
      <div className="relative">
        <div className={`${head} overflow-hidden rounded-full border-4 border-white bg-amber-100 shadow-md`}>
          {photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photo} alt={name} className="h-full w-full object-cover" />
          ) : (
            <div className="grid h-full w-full place-items-center text-3xl">😄</div>
          )}
        </div>
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-xl drop-shadow">{hat}</span>
        <span className="absolute -right-2 top-4 text-sm">🕶️</span>
      </div>

      <div className="relative -mt-1 h-9 w-14 rounded-2xl shadow" style={{ background: shirt }}>
        <span
          className={`absolute -left-3 top-1 h-7 w-3 rounded-full ${moving ? "arm-a" : ""}`}
          style={{ background: SKIN }}
        />
        <span
          className={`absolute -right-3 top-1 h-7 w-3 rounded-full ${moving ? "arm-b" : ""}`}
          style={{ background: SKIN }}
        />
      </div>

      <div className="flex gap-2">
        <span className={`h-7 w-3 rounded-b-full bg-blue-900 ${moving ? "leg-a" : ""}`} />
        <span className={`h-7 w-3 rounded-b-full bg-blue-900 ${moving ? "leg-b" : ""}`} />
      </div>

      <p className="mt-1 rounded-full bg-white/80 px-2 text-xs font-bold text-slate-800">{name}</p>
    </div>
  );
}
