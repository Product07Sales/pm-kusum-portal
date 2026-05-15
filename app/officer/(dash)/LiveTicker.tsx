"use client";
import { useEffect, useState } from "react";
import { Activity } from "lucide-react";

type Evt = { type: string; payload: any };

export function LiveTicker() {
  const [events, setEvents] = useState<Evt[]>([]);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const es = new EventSource("/api/events/dashboard");
    es.onopen = () => setConnected(true);
    es.onerror = () => setConnected(false);
    es.onmessage = (ev) => {
      try {
        const data = JSON.parse(ev.data);
        setEvents((prev) => [data, ...prev].slice(0, 20));
      } catch { /* ping or non-json */ }
    };
    return () => es.close();
  }, []);

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 font-semibold">
          <Activity className="h-4 w-4 text-bank" /> Live Events
        </div>
        <span className={`chip ${connected ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-600"}`}>
          <span className={`h-1.5 w-1.5 rounded-full ${connected ? "bg-emerald-500 animate-pulse" : "bg-slate-400"}`} />
          {connected ? "Live" : "Offline"}
        </span>
      </div>
      <div className="space-y-1.5 max-h-80 overflow-auto">
        {events.length === 0 && (
          <div className="text-xs text-ink-subtle">Open the farmer portal in another tab and run a booking — events will stream here.</div>
        )}
        {events.map((e, i) => (
          <div key={i} className="text-xs border-l-2 border-bank/40 pl-2 py-1">
            <div className="font-mono text-ink-muted">{e.type}</div>
            <div>
              {e.type === "txn" && (
                <span>
                  <strong>{e.payload.paymentCode}</strong> {e.payload.status} ·{" "}
                  {e.payload.district} · ₹{Number(e.payload.amount).toLocaleString("en-IN")} · {e.payload.mode}
                </span>
              )}
              {e.type === "selection" && (
                <span>Booking <span className="font-mono">{e.payload.bookingId}</span> → {e.payload.selectionStatus}</span>
              )}
              {e.type === "refund-batch" && (
                <span>Refund Batch {e.payload.status} · {e.payload.count} transactions</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
