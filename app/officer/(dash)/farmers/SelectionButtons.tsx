"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export function SelectionButtons({
  bookingId, current, disabled
}: { bookingId: string; current: string; disabled?: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function set(selectionStatus: "SELECTED" | "NOT_SELECTED") {
    setBusy(true);
    await fetch("/api/bookings/selection", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookingId, selectionStatus })
    });
    setBusy(false);
    router.refresh();
  }

  if (disabled) return <span className="text-xs text-ink-subtle">—</span>;

  return (
    <div className="flex gap-1">
      <button disabled={busy || current === "SELECTED"} onClick={() => set("SELECTED")}
        className="text-xs px-2 py-1 rounded border border-emerald-500 text-emerald-700 hover:bg-emerald-50 disabled:opacity-40">
        Select
      </button>
      <button disabled={busy || current === "NOT_SELECTED"} onClick={() => set("NOT_SELECTED")}
        className="text-xs px-2 py-1 rounded border border-red-500 text-red-700 hover:bg-red-50 disabled:opacity-40">
        Reject
      </button>
    </div>
  );
}
