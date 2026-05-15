"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Smartphone, KeyRound } from "lucide-react";

export function OtpForm({
  role,
  nextHref,
  identityLabel,
  identityPlaceholder,
  identityType = "tel",
  isHi = true
}: {
  role: "farmer" | "officer";
  nextHref: string;
  identityLabel?: string;
  identityPlaceholder?: string;
  identityType?: "tel" | "email";
  isHi?: boolean;
}) {
  const router = useRouter();
  const [identity, setIdentity] = useState("");
  const [code, setCode] = useState("");
  const [stage, setStage] = useState<"identity" | "otp">("identity");
  const [busy, setBusy] = useState(false);
  const [hint, setHint] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const T = isHi
    ? { send: "OTP भेजें", verify: "सत्यापित करें", back: "वापस",
        badMobile: "कृपया 10 अंकों का सही मोबाइल नंबर डालें।",
        badEmail: "कृपया एक सही ईमेल डालें।",
        badOtp: "OTP 6 अंकों का होना चाहिए।",
        sendFail: "OTP नहीं भेजा जा सका।",
        verifyFail: "सत्यापन असफल।" }
    : { send: "Send OTP", verify: "Verify", back: "Back",
        badMobile: "Please enter a valid 10-digit mobile number.",
        badEmail: "Please enter a valid email address.",
        badOtp: "OTP must be 6 digits.",
        sendFail: "Could not send OTP.",
        verifyFail: "Verification failed." };

  async function sendOtp(e?: React.FormEvent) {
    e?.preventDefault();
    setErr(null);
    if (identityType === "tel" && !/^\d{10}$/.test(identity)) { setErr(T.badMobile); return; }
    if (identityType === "email" && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(identity)) { setErr(T.badEmail); return; }
    setBusy(true);
    const r = await fetch("/api/otp", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identity })
    });
    setBusy(false);
    if (!r.ok) { setErr(T.sendFail); return; }
    const d = await r.json();
    setHint(d.devHint || (isHi ? "OTP भेज दिया गया" : "OTP sent"));
    setStage("otp");
  }

  async function verifyOtp(e?: React.FormEvent) {
    e?.preventDefault();
    setErr(null);
    if (!/^\d{6}$/.test(code)) { setErr(T.badOtp); return; }
    setBusy(true);
    const r = await fetch("/api/otp/verify", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identity, code, role })
    });
    setBusy(false);
    if (!r.ok) { setErr(T.verifyFail); return; }
    router.push(nextHref);
  }

  return (
    <div className="mt-6">
      {stage === "identity" && (
        <form onSubmit={sendOtp} className="card p-5 space-y-4">
          <label className="block">
            <div className="text-sm font-medium text-ink mb-1.5 flex items-center gap-2">
              {identityType === "tel" ? <Smartphone className="h-4 w-4" /> : <KeyRound className="h-4 w-4" />}
              {identityLabel}
            </div>
            <input
              type={identityType}
              className="input"
              placeholder={identityPlaceholder}
              value={identity}
              onChange={(e) => setIdentity(e.target.value)}
              autoFocus
            />
          </label>
          {err && <div className="text-sm text-red-600">{err}</div>}
          <button disabled={busy} className="btn-primary w-full">
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            {T.send}
          </button>
        </form>
      )}

      {stage === "otp" && (
        <form onSubmit={verifyOtp} className="card p-5 space-y-4">
          {hint && <div className="text-xs bg-accent-50 border border-accent-100 text-accent-600 rounded-md p-2">{hint}</div>}
          <label className="block">
            <div className="text-sm font-medium text-ink mb-1.5">{identity}</div>
            <input
              inputMode="numeric"
              maxLength={6}
              className="input tabular text-center text-2xl tracking-[0.5em]"
              placeholder="• • • • • •"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              autoFocus
            />
          </label>
          {err && <div className="text-sm text-red-600">{err}</div>}
          <div className="flex gap-2">
            <button type="button" className="btn-ghost flex-1" onClick={() => setStage("identity")}>{T.back}</button>
            <button disabled={busy} className="btn-primary flex-[2]">
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              {T.verify}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
