"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { inr } from "@/lib/utils";
import { Loader2 } from "lucide-react";

type Row = { id: string; farmer: string; farmerId: string; district: string; pump: string; amount: number; txnId: string };

export function RefundInitiator({ candidates }: { candidates: Row[] }) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const router = useRouter();

  const total = candidates.filter(c => selected.has(c.id)).reduce((s, c) => s + c.amount, 0);

  function toggle(id: string) {
    const next = new Set(selected);
    next.has(id) ? next.delete(id) : next.add(id);
    setSelected(next);
  }
  function toggleAll() {
    if (selected.size === candidates.length) setSelected(new Set());
    else setSelected(new Set(candidates.map(c => c.id)));
  }

  async function initiate() {
    setBusy(true);
    const r = await fetch("/api/refunds/batch", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ txnIds: Array.from(selected), reasonCode: "NOT_SELECTED" })
    });
    setBusy(false);
    setConfirm(false);
    if (r.ok) {
      setSelected(new Set());
      router.push("/officer/refunds?tab=history");
    }
  }

  return (
    <>
      <div className="card overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-bank text-white">
            <tr>
              <th className="px-3 py-2"><input type="checkbox" checked={selected.size === candidates.length && candidates.length > 0} onChange={toggleAll} /></th>
              {["Farmer","Farmer ID","District","Pump","Amount","Txn ID"].map(h =>
                <th key={h} className="px-3 py-2 text-left whitespace-nowrap">{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {candidates.map((c) => (
              <tr key={c.id} className={`border-b border-gray-100 ${selected.has(c.id) ? "bg-bank-50/60" : ""}`}>
                <td className="px-3 py-2"><input type="checkbox" checked={selected.has(c.id)} onChange={() => toggle(c.id)} /></td>
                <td className="px-3 py-2">{c.farmer}</td>
                <td className="px-3 py-2 font-mono text-xs">{c.farmerId}</td>
                <td className="px-3 py-2">{c.district}</td>
                <td className="px-3 py-2">{c.pump}</td>
                <td className="px-3 py-2 tabular">{inr(c.amount)}</td>
                <td className="px-3 py-2 font-mono text-xs">{c.txnId}</td>
              </tr>
            ))}
            {candidates.length === 0 && (
              <tr><td colSpan={7} className="text-center text-ink-muted py-8">
                No refund candidates. Mark a farmer as <strong>Not Selected</strong> in the Farmer Register first.
              </td></tr>
            )}
          </tbody>
        </table>
      </div>

      {selected.size > 0 && (
        <div className="sticky bottom-0 mt-4 bg-white border border-bank/30 rounded-md shadow-lg p-4 flex items-center justify-between">
          <div>
            <div className="text-sm text-ink-muted">Selected</div>
            <div className="font-semibold"><span className="tabular">{selected.size}</span> refunds · {inr(total)}</div>
          </div>
          <button className="btn-primary" onClick={() => setConfirm(true)}>Initiate Refund Batch</button>
        </div>
      )}

      {confirm && (
        <div className="fixed inset-0 bg-black/40 grid place-items-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <div className="text-lg font-bold">Confirm Refund Batch</div>
            <p className="text-sm text-ink-muted mt-2">
              You're about to initiate <strong>{selected.size}</strong> refunds totalling <strong>{inr(total)}</strong>.
              Status will transition to REFUND_INITIATED → REFUNDED (simulated in 3s).
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button className="btn-ghost" onClick={() => setConfirm(false)}>Cancel</button>
              <button className="btn-primary" disabled={busy} onClick={initiate}>
                {busy && <Loader2 className="h-4 w-4 animate-spin" />} Initiate
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
