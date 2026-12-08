"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export type Avatar = { name: string; faceId: string | null };

// Route 1 (free): Mumbai -> Vadodara -> Bhopal -> Delhi -> Chandigarh (train)
export const ROUTE_TRAIN: [number, number][] = [
  [19.076, 72.8777],
  [22.3072, 73.1812],
  [23.2599, 77.4126],
  [28.6139, 77.209],
  [30.7333, 76.7794],
];
// Route 2 (locked): Chandigarh -> Kalka -> Shimla (Volvo)
export const ROUTE_VOLVO: [number, number][] = [
  [30.7333, 76.7794],
  [30.8417, 76.9378],
  [31.1048, 77.1734],
];

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function avatarsHtml(list: Avatar[], vehicle: string) {
  const items = list.length
    ? list
        .map(
          (t) =>
            `<div title="${esc(t.name)}" style="width:32px;height:32px;border-radius:9999px;border:2px solid #fff;overflow:hidden;background:#fde68a;margin:0 -5px;box-shadow:0 2px 6px rgba(0,0,0,.35);display:grid;place-items:center;font-size:16px">${
              t.faceId ? `<img src="/api/drive/image?id=${encodeURIComponent(t.faceId)}" style="width:100%;height:100%;object-fit:cover" />` : "🙂"
            }</div>`,
        )
        .join("")
    : `<div style="font-size:28px">🙂</div>`;
  return `<div style="transform:translate(-50%,-100%);display:flex;flex-direction:column;align-items:center;pointer-events:none"><div style="display:flex">${items}</div><div style="font-size:32px;line-height:1;margin-top:2px">${vehicle}</div></div>`;
}

// Position along a polyline by fraction 0..1 (distance in lat/lng space)
function pointOn(route: [number, number][], f: number): [number, number] {
  const segs: number[] = [];
  let total = 0;
  for (let i = 1; i < route.length; i++) {
    const d = Math.hypot(route[i][0] - route[i - 1][0], route[i][1] - route[i - 1][1]);
    segs.push(d);
    total += d;
  }
  let target = Math.max(0, Math.min(1, f)) * total;
  for (let i = 0; i < segs.length; i++) {
    if (target <= segs[i] || i === segs.length - 1) {
      const t = segs[i] === 0 ? 0 : target / segs[i];
      const a = route[i];
      const b = route[i + 1];
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    }
    target -= segs[i];
  }
  return route[route.length - 1];
}

export default function IndiaMap({ progress, unlocked, travelers }: { progress: number; unlocked: boolean; travelers: Avatar[] }) {
  const elRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const onTrain = progress < 50;
  const travelersKey = travelers.map((t) => `${t.name}:${t.faceId ?? ""}`).join("|");

  // Init map once
  useEffect(() => {
    if (!elRef.current || mapRef.current) return;
    const map = L.map(elRef.current, { center: [24.5, 78], zoom: 5, scrollWheelZoom: false });
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 9,
    }).addTo(map);

    L.polyline(ROUTE_TRAIN, { color: "#f97316", weight: 5, dashArray: "2 8" }).addTo(map);
    L.polyline(ROUTE_VOLVO, { color: "#8b5cf6", weight: 5, dashArray: "2 8" }).addTo(map);

    const stations: [number, number, string][] = [
      [19.076, 72.8777, "Mumbai"],
      [30.7333, 76.7794, "Chandigarh"],
      [31.1048, 77.1734, "Shimla"],
    ];
    stations.forEach(([lat, lng, label]) => {
      L.circleMarker([lat, lng], { radius: 7, color: "#fff", weight: 2, fillColor: "#0f172a", fillOpacity: 1 })
        .bindTooltip(label, { permanent: true, direction: "right", className: "font-bold" })
        .addTo(map);
    });

    map.fitBounds(L.latLngBounds([...ROUTE_TRAIN, ...ROUTE_VOLVO]), { padding: [30, 30] });
    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []);

  // Moving marker: created once, then moved + re-iconed as the progress changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const [lat, lng] = onTrain ? pointOn(ROUTE_TRAIN, progress / 50) : pointOn(ROUTE_VOLVO, (progress - 50) / 50);
    const icon = L.divIcon({ html: avatarsHtml(travelers, onTrain ? "🚆" : "🚌"), className: "", iconSize: [0, 0] });
    if (!markerRef.current) {
      markerRef.current = L.marker([lat, lng], { icon, interactive: false, zIndexOffset: 1000 }).addTo(map);
    } else {
      markerRef.current.setLatLng([lat, lng]);
    }
  }, [progress, onTrain]);

  useEffect(() => {
    const marker = markerRef.current;
    if (!marker) return;
    marker.setIcon(L.divIcon({ html: avatarsHtml(travelers, onTrain ? "🚆" : "🚌"), className: "", iconSize: [0, 0] }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [travelersKey, onTrain]);

  return (
    <div className="relative">
      <div ref={elRef} className="h-[420px] w-full overflow-hidden rounded-3xl shadow-xl sm:h-[480px]" />
      {!unlocked && (
        <div className="pointer-events-none absolute right-3 top-3 z-[500] rounded-full bg-slate-900/90 px-3 py-1 text-xs font-bold text-white">
          🔒 Volvo leg (Chandigarh → Shimla) locked
        </div>
      )}
    </div>
  );
}
