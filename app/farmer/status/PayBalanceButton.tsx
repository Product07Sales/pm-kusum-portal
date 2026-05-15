"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2 } from "lucide-react";

export function PayBalanceButton({ bookingId, isHi = true }: { bookingId: string; isHi?: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function pay() {
    setBusy(true);
    const r = await fetch("/api/payments/initiate", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookingId, paymentCode: "AGDRE4" })
    });
    setBusy(false);
    if (!r.ok) return;
    const d = await r.json();
    router.push(d.redirect);
  }
  return (
    <div className="flex flex-wrap gap-2">
      <button disabled={busy} onClick={pay} className="btn-primary">
        {busy && <Loader2 className="h-4 w-4 animate-spin" />}
        {isHi ? "शेष राशि का भुगतान" : "Pay Balance Now"}
      </button>
      <Link href={`/farmer/challan/${bookingId}`} className="btn-secondary">
        {isHi ? "नकद चालान (इंडियन बैंक शाखा)" : "Cash Challan (Indian Bank branch)"}
      </Link>
    </div>
  );
}
