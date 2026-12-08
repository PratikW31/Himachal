"use client";

import { useEffect, useState, type FormEvent } from "react";
import QRCode from "qrcode";
import { useRouter } from "next/navigation";
import { ADVANCE, TOTAL } from "@/lib/trip-data";

type Props = { upiId: string; upiName: string };
type Issued = { code: string; fileName: string };

const input = "w-full rounded-xl border border-slate-300 px-4 py-2 text-slate-900 focus:border-orange-500 focus:outline-none";

export default function Paywall({ upiId, upiName }: Props) {
  const router = useRouter();
  const [qr, setQr] = useState("");
  // Your own QR image from GitHub: public/payment/qr.jpg (falls back to generated QR if missing)
  const [qrImg, setQrImg] = useState<string | null>("/payment/qr.jpg");
  const [name, setName] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [issued, setIssued] = useState<Issued | null>(null);
  const [unlockName, setUnlockName] = useState("");
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const upiUrl = `upi://pay?pa=${encodeURIComponent(upiId || "set-UPI_ID@upi")}&pn=${encodeURIComponent(
    upiName || "Trip",
  )}&am=${ADVANCE}&cu=INR&tn=${encodeURIComponent("Himachal trip advance")}`;

  useEffect(() => {
    QRCode.toDataURL(upiUrl, { width: 260, margin: 2 })
      .then(setQr)
      .catch(() => setQr(""));
  }, [upiUrl]);

  async function uploadProof(e: FormEvent) {
    e.preventDefault();
    if (!file) return setMsg("Please choose your payment screenshot.");
    setBusy(true);
    setMsg("");
    const form = new FormData();
    form.append("name", name);
    form.append("proof", file);
    const res = await fetch("/api/payment", { method: "POST", body: form });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (res.ok) {
      setIssued({ code: data.code, fileName: data.fileName });
      setUnlockName(name);
      setMsg("");
    } else {
      setMsg(data.error ?? "Upload failed.");
    }
  }

  async function unlock(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    const res = await fetch("/api/unlock", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: unlockName, code }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (res.ok) router.refresh();
    else setMsg(data.error ?? "Unlock failed.");
  }

  return (
    <div className="grid gap-8 rounded-3xl bg-white p-6 shadow-xl md:grid-cols-2 md:p-10">
      <div className="flex flex-col items-center text-center">
        <p className="text-sm font-bold uppercase tracking-widest text-orange-600">Unlock the next part</p>
        <h3 className="mt-2 text-2xl font-black text-slate-900">Pay ₹{ADVANCE.toLocaleString("en-IN")} advance 💸</h3>
        <p className="mt-2 text-slate-600">
          Total trip approx <b>₹{TOTAL.toLocaleString("en-IN")}</b>. Advance now ₹{ADVANCE.toLocaleString("en-IN")}, balance ₹
          {(TOTAL - ADVANCE).toLocaleString("en-IN")} later.
        </p>
        {qrImg ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={qrImg}
            alt="UPI QR code"
            onError={() => setQrImg(null)}
            className="mt-4 h-64 w-64 rounded-2xl border-4 border-slate-900 bg-white p-2 object-contain"
          />
        ) : qr ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={qr} alt="UPI QR code" className="mt-4 h-64 w-64 rounded-2xl border-4 border-slate-900 bg-white p-2" />
        ) : (
          <div className="mt-4 grid h-64 w-64 place-items-center rounded-2xl bg-slate-100">Loading QR…</div>
        )}
        <p className="mt-3 text-sm text-slate-500">
          UPI ID: <b>{upiId || "set UPI_ID in .env"}</b>
        </p>
        <p className="mt-1 text-xs text-slate-400">Scan with any UPI app (GPay, PhonePe, Paytm).</p>
      </div>

      <div className="flex flex-col gap-6">
        {!issued ? (
          <form onSubmit={uploadProof} className="flex flex-col gap-3 rounded-2xl bg-slate-50 p-5">
            <h4 className="font-bold text-slate-900">1. Upload your payment proof</h4>
            <input className={input} placeholder="Your name (e.g. Pratik)" value={name} onChange={(e) => setName(e.target.value)} required />
            <input
              className={`${input} bg-white file:mr-3 file:rounded-lg file:border-0 file:bg-orange-100 file:px-3 file:py-1`}
              type="file"
              accept="image/*,application/pdf"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              required
            />
            <button disabled={busy} className="rounded-xl bg-orange-500 px-4 py-2 font-bold text-white hover:bg-orange-600 disabled:opacity-50">
              {busy ? "Uploading…" : "Submit Payment Proof"}
            </button>
          </form>
        ) : (
          <div className="flex flex-col gap-3 rounded-2xl border-2 border-dashed border-orange-400 bg-orange-50 p-5 text-center">
            <p className="font-bold text-slate-900">✅ Proof saved as <b>{issued.fileName}</b></p>
            <p className="text-sm text-slate-600">Your one-time unlock code:</p>
            <p className="select-all text-4xl font-black tracking-[0.3em] text-slate-900">{issued.code}</p>
            <p className="text-xs text-slate-500">Save this code now. It works only once and needs the same name you paid with.</p>
          </div>
        )}

        <form onSubmit={unlock} className="flex flex-col gap-3 rounded-2xl bg-slate-50 p-5">
          <h4 className="font-bold text-slate-900">2. Enter your name and code</h4>
          <input className={input} placeholder="Your name" value={unlockName} onChange={(e) => setUnlockName(e.target.value)} required />
          <input
            className={`${input} uppercase tracking-widest`}
            placeholder="One-time code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            required
          />
          <button disabled={busy} className="rounded-xl bg-slate-900 px-4 py-2 font-bold text-white hover:bg-slate-700 disabled:opacity-50">
            Unlock the Journey 🔓
          </button>
        </form>

        {msg && <p className="rounded-xl bg-amber-50 p-3 text-sm font-semibold text-slate-800">{msg}</p>}
      </div>
    </div>
  );
}
