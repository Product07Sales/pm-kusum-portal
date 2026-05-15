import { Download } from "lucide-react";

const reports = [
  { id: "farmers",            label: "Farmer-level Register (AGDRE3)", desc: "All token-payment transactions with farmer + pump + district." },
  { id: "confirmed-bookings", label: "Confirmed Bookings",              desc: "AGDRE3 transactions with SUCCESS status." },
  { id: "balance-paid",       label: "Balance Paid (AGDRE4)",           desc: "Farmer-share collections with mode, bank ref, challan ID." },
  { id: "refund-register",    label: "Refund Register",                 desc: "All refunds with batch ID, initiation & completion timestamps." },
  { id: "district-summary",   label: "District Performance Summary",    desc: "Per-district KPIs: target, booking, selected, balance paid, installed." }
];

export default function ReportsPage() {
  return (
    <>
      <h1 className="text-2xl font-bold mb-2">Reports</h1>
      <p className="text-sm text-ink-muted mb-6">CSV exports preserve Devanagari (UTF-8 with BOM — opens cleanly in Excel).</p>
      <div className="grid md:grid-cols-2 gap-4">
        {reports.map((r) => (
          <div key={r.id} className="card p-5">
            <div className="font-semibold text-ink">{r.label}</div>
            <div className="text-sm text-ink-muted mt-1">{r.desc}</div>
            <a href={`/api/reports/${r.id}`} className="btn-secondary mt-4">
              <Download className="h-4 w-4" /> Download CSV
            </a>
          </div>
        ))}
      </div>
    </>
  );
}
