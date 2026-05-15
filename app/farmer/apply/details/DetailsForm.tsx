"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Search } from "lucide-react";

export function DetailsForm({ mobile, isHi = true }: { mobile: string; isHi?: boolean }) {
  const router = useRouter();
  const [farmerId, setFarmerId] = useState("1111000011");
  const [busy, setBusy] = useState(false);
  const [farmer, setFarmer] = useState<any | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function lookup(e?: React.FormEvent) {
    e?.preventDefault();
    setErr(null);
    setBusy(true);
    const r = await fetch(`/api/farmers/lookup?id=${encodeURIComponent(farmerId)}`);
    setBusy(false);
    if (!r.ok) {
      setErr(isHi
        ? "किसान नहीं मिला। डेमो के लिए ID 1111000011 का प्रयोग करें।"
        : "Farmer not found. For the demo, use ID 1111000011.");
      setFarmer(null);
      return;
    }
    const d = await r.json();
    setFarmer(d.farmer);
  }

  function proceed() {
    sessionStorage.setItem("kusum_farmerId", farmer.id);
    sessionStorage.setItem("kusum_farmerName", farmer.name);
    router.push("/farmer/apply/declaration");
  }

  return (
    <div className="mt-6 space-y-4">
      <form onSubmit={lookup} className="card p-5 space-y-3">
        <div className="text-xs text-ink-muted">
          {isHi ? "सत्यापित मोबाइल:" : "Verified mobile:"} <span className="font-mono">{mobile}</span>
        </div>
        <label className="block">
          <div className="text-sm font-medium mb-1.5">
            {isHi ? "किसान पंजीकरण संख्या" : "Farmer ID"}
          </div>
          <input
            className="input font-mono"
            value={farmerId}
            onChange={(e) => setFarmerId(e.target.value.trim())}
            placeholder={isHi ? "10 या 12 अंकीय आईडी" : "10 or 12 digit ID"}
          />
        </label>
        {err && <div className="text-sm text-red-600">{err}</div>}
        <button disabled={busy} className="btn-primary w-full">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          {isHi ? "विवरण खोजें" : "Look up details"}
        </button>
      </form>

      {farmer && (
        <div className="card p-5">
          <div className="text-sm text-ink-muted">{isHi ? "पंजीकृत किसान" : "Registered Farmer"}</div>
          <div className="text-xl font-bold mt-1">{farmer.name}</div>
          <div className="text-sm text-ink-muted">
            {isHi ? "पिता:" : "Father:"} {farmer.fatherName || "—"}
          </div>
          <div className="grid grid-cols-3 gap-3 mt-3 text-sm">
            <div>
              <div className="text-ink-muted text-xs">{isHi ? "जनपद" : "District"}</div>
              <div className="font-medium">{farmer.district}</div>
            </div>
            <div>
              <div className="text-ink-muted text-xs">{isHi ? "विकास खंड" : "Block"}</div>
              <div className="font-medium">{farmer.block}</div>
            </div>
            <div>
              <div className="text-ink-muted text-xs">{isHi ? "ग्राम" : "Village"}</div>
              <div className="font-medium">{farmer.village || "—"}</div>
            </div>
          </div>
          <button onClick={proceed} className="btn-primary w-full mt-5">
            {isHi ? "आगे बढ़ें" : "Proceed"}
          </button>
        </div>
      )}
    </div>
  );
}
