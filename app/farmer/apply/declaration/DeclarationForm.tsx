"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { inr } from "@/lib/utils";
import { Loader2 } from "lucide-react";

type Sku = { code: string; labelHi: string; labelEn: string; tokenAmount: number; balanceAmount: number };

export function DeclarationForm({ skus, isHi = true }: { skus: Sku[]; isHi?: boolean }) {
  const router = useRouter();
  const [picked, setPicked] = useState<string>("");
  const [agree, setAgree] = useState(false);
  const [farmerId, setFarmerId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    setFarmerId(sessionStorage.getItem("kusum_farmerId"));
  }, []);

  async function book() {
    if (!farmerId || !picked) return;
    setBusy(true);
    setErr(null);
    const r = await fetch("/api/payments/initiate", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ farmerId, pumpSkuCode: picked, paymentCode: "AGDRE3" })
    });
    setBusy(false);
    if (!r.ok) { setErr(isHi ? "बुकिंग शुरू नहीं हो सकी।" : "Booking could not be initiated."); return; }
    const d = await r.json();
    router.push(d.redirect);
  }

  const pickedSku = skus.find(s => s.code === picked);
  const label = (s: Sku) => isHi ? s.labelHi : s.labelEn;
  const sublabel = (s: Sku) => isHi ? s.labelEn : s.labelHi;

  return (
    <div className="mt-6 space-y-5">
      <div className="card p-5">
        <div className="font-semibold mb-2">{isHi ? "घोषणा" : "Declaration"}</div>
        <p className="text-sm text-ink-muted leading-relaxed">
          {isHi
            ? "मैं एतद्द्वारा घोषणा करता/करती हूँ कि उपरोक्त विवरण सत्य हैं। मेरे पास सिंचाई हेतु स्वयं का बोरवेल/जल स्रोत है तथा मैं इसी वित्तीय वर्ष में किसी अन्य योजना के अंतर्गत सोलर पंप के लिए आवेदन नहीं कर रहा/रही हूँ।"
            : "I hereby declare that the details above are true. I own a borewell/water source for irrigation and I am not applying for a solar pump under any other scheme in this financial year."}
        </p>
        <label className="flex items-start gap-2 mt-3 text-sm">
          <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-1 h-4 w-4 accent-brand" />
          <span>{isHi ? "मैं घोषणा से सहमत हूँ।" : "I agree to the declaration."}</span>
        </label>
      </div>

      <div className="card p-5">
        <div className="font-semibold mb-3">{isHi ? "पंप का चयन" : "Choose your Pump"}</div>
        <div className="space-y-2">
          {skus.map((s) => (
            <label key={s.code}
              className={`flex items-center gap-3 p-3 rounded-md border cursor-pointer ${picked === s.code ? "border-brand bg-brand-50" : "border-gray-200 hover:border-brand/40"}`}>
              <input type="radio" name="pump" checked={picked === s.code} onChange={() => setPicked(s.code)} className="h-4 w-4 accent-brand" />
              <div className="flex-1">
                <div className="font-medium">{label(s)}</div>
                <div className="text-xs text-ink-muted">{sublabel(s)}</div>
              </div>
              <div className="text-right">
                <div className="text-xs text-ink-muted">{isHi ? "टोकन" : "Token"}</div>
                <div className="font-semibold tabular">{inr(s.tokenAmount)}</div>
              </div>
            </label>
          ))}
        </div>
      </div>

      {err && <div className="text-sm text-red-600">{err}</div>}

      <div className="flex justify-end">
        <button
          disabled={!agree || !picked || !farmerId}
          onClick={() => setConfirm(true)}
          className="btn-primary"
        >
          {isHi ? "बुकिंग करें" : "Book Now"}
        </button>
      </div>

      {confirm && pickedSku && (
        <div className="fixed inset-0 bg-black/40 grid place-items-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <div className="text-lg font-bold">{isHi ? "बुकिंग की पुष्टि करें" : "Confirm Booking"}</div>
            <div className="mt-3 text-sm">
              <div className="text-ink-muted">{isHi ? "पंप" : "Pump"}</div>
              <div className="font-medium">{label(pickedSku)}</div>
              <div className="mt-3 flex justify-between items-end">
                <div>
                  <div className="text-ink-muted text-xs">{isHi ? "टोकन राशि (अब देय)" : "Token Amount (payable now)"}</div>
                  <div className="text-3xl font-bold text-brand tabular">{inr(pickedSku.tokenAmount)}</div>
                </div>
                <div className="text-right">
                  <div className="text-ink-muted text-xs">{isHi ? "शेष किसान अंश (चयन के बाद)" : "Balance Farmer Share (after selection)"}</div>
                  <div className="text-sm font-mono">{inr(pickedSku.balanceAmount)}</div>
                </div>
              </div>
            </div>
            <div className="mt-6 flex gap-2 justify-end">
              <button className="btn-ghost" onClick={() => setConfirm(false)}>{isHi ? "रद्द करें" : "Cancel"}</button>
              <button onClick={book} disabled={busy} className="btn-primary">
                {busy && <Loader2 className="h-4 w-4 animate-spin" />} {isHi ? "भुगतान करें" : "Proceed to Pay"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
