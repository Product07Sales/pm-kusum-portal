"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { CreditCard, Landmark, ReceiptText, Smartphone } from "lucide-react";

type Mode = "CARD" | "NETBANKING" | "UPI" | "NEFT" | "RTGS" | "CASH_CHALLAN";

export function CheckoutForm({
  txnId, bookingId, paymentCode, farmerId, amount, isHi
}: {
  txnId: string;
  bookingId: string;
  paymentCode: "AGDRE3" | "AGDRE4";
  farmerId: string;
  amount: number;
  isHi: boolean;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("CARD");
  const [busy, setBusy] = useState(false);

  const groups = paymentCode === "AGDRE3"
    ? [{ label: isHi ? "ऑनलाइन" : "Online", modes: ["CARD","NETBANKING","UPI"] as Mode[] }]
    : [
        { label: isHi ? "ऑनलाइन (कार्ड / नेटबैंकिंग / UPI)" : "Online (Card / Netbanking / UPI)", modes: ["CARD","NETBANKING","UPI"] as Mode[] },
        { label: isHi ? "बैंक स्थानांतरण (NEFT / RTGS)" : "Bank Transfer (NEFT / RTGS)", modes: ["NEFT","RTGS"] as Mode[] },
        { label: isHi ? "इंडियन बैंक शाखा में नकद" : "Cash at Indian Bank branch", modes: ["CASH_CHALLAN"] as Mode[] }
      ];

  async function submit(forceStatus: "SUCCESS" | "FAILED" | "PENDING") {
    setBusy(true);
    const body = {
      txnId, clientTxnId: `${bookingId}|${paymentCode}`,
      paymentCode, farmerId, amount, paymentMode: mode,
      status: forceStatus,
      challanId: mode === "CASH_CHALLAN" ? `CH${Math.floor(100000 + Math.random()*900000)}` : undefined,
      bankRef: `IB${Math.floor(10000000 + Math.random()*90000000)}`,
      completedAt: new Date().toISOString()
    };
    const signed = await fetch("/api/mock-checkout/sign", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    }).then(r => r.json());

    await fetch("/api/sabpaisa/webhook", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(signed)
    });

    router.refresh();
    router.push(`/farmer/booking/${bookingId}/result?status=${forceStatus}&txnId=${txnId}`);
  }

  function labelOf(m: Mode) {
    if (isHi) {
      return ({ CARD: "कार्ड", NETBANKING: "नेटबैंकिंग", UPI: "UPI", NEFT: "NEFT", RTGS: "RTGS", CASH_CHALLAN: "नकद चालान" } as const)[m];
    }
    return ({ CARD: "Card", NETBANKING: "Netbanking", UPI: "UPI", NEFT: "NEFT", RTGS: "RTGS", CASH_CHALLAN: "Cash Challan" } as const)[m];
  }

  return (
    <div className="mt-6 border-t border-gray-200 pt-5">
      <div className="font-semibold mb-3">{isHi ? "भुगतान विधि चुनें" : "Choose Payment Mode"}</div>
      <div className="space-y-4">
        {groups.map((g) => (
          <div key={g.label}>
            <div className="text-xs text-ink-muted mb-1">{g.label}</div>
            <div className="flex flex-wrap gap-2">
              {g.modes.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  className={`px-3 py-2 rounded-md border text-sm flex items-center gap-2
                    ${mode === m ? "border-brand bg-brand-50 text-brand" : "border-gray-300 hover:border-brand/40"}`}
                >
                  {m === "CARD" && <CreditCard className="h-4 w-4" />}
                  {m === "NETBANKING" && <Landmark className="h-4 w-4" />}
                  {m === "UPI" && <Smartphone className="h-4 w-4" />}
                  {(m === "NEFT" || m === "RTGS") && <Landmark className="h-4 w-4" />}
                  {m === "CASH_CHALLAN" && <ReceiptText className="h-4 w-4" />}
                  {labelOf(m)}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 p-3 rounded-md bg-accent-50 border border-accent-100 text-accent-600 text-xs">
        <strong>{isHi ? "प्रोटोटाइप:" : "Prototype:"}</strong>{" "}
        {isHi ? "प्रतिक्रिया अनुकरण करने के लिए नीचे से कोई परिणाम चुनें।"
              : "Choose an outcome below to simulate the response."}
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        <button disabled={busy} className="btn-primary bg-emerald-700 hover:bg-emerald-800" onClick={() => submit("SUCCESS")}>
          {isHi ? "सफलता का अनुकरण" : "Simulate Success"}
        </button>
        <button disabled={busy} className="btn-secondary border-accent text-accent" onClick={() => submit("PENDING")}>
          {isHi ? "लंबित का अनुकरण" : "Simulate Pending"}
        </button>
        <button disabled={busy} className="btn-secondary border-red-600 text-red-700" onClick={() => submit("FAILED")}>
          {isHi ? "विफलता का अनुकरण" : "Simulate Failure"}
        </button>
      </div>
    </div>
  );
}
