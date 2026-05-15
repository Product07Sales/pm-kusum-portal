import { prisma } from "@/lib/db";
import { StatusBadge } from "@/components/StatusBadge";
import { fmtDateTime, inr } from "@/lib/utils";
import { RefundInitiator } from "./RefundInitiator";

export default async function RefundsPage({ searchParams }: { searchParams: { tab?: string } }) {
  const tab = searchParams.tab === "history" ? "history" : "initiate";

  if (tab === "history") {
    const batches = await prisma.refundBatch.findMany({ orderBy: { initiatedAt: "desc" }, take: 50 });
    return (
      <>
        <Header tab={tab} />
        <div className="card overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-bank text-white">
              <tr>{["Batch ID","Initiated","Officer","Reason","Count","Amount","Status"].map(h =>
                <th key={h} className="px-3 py-2 text-left">{h}</th>)}</tr>
            </thead>
            <tbody>
              {batches.map((b) => (
                <tr key={b.id} className="border-b border-gray-100">
                  <td className="px-3 py-2 font-mono text-xs">{b.id}</td>
                  <td className="px-3 py-2">{fmtDateTime(b.initiatedAt)}</td>
                  <td className="px-3 py-2">{b.initiatedBy}</td>
                  <td className="px-3 py-2">{b.reasonCode}</td>
                  <td className="px-3 py-2 tabular">{b.totalCount}</td>
                  <td className="px-3 py-2 tabular">{inr(Number(b.totalAmount))}</td>
                  <td className="px-3 py-2"><StatusBadge status={b.status} /></td>
                </tr>
              ))}
              {batches.length === 0 && <tr><td colSpan={7} className="text-center text-ink-muted py-8">No batches yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </>
    );
  }

  // initiate tab: list AGDRE3-paid transactions where booking is NOT_SELECTED but not yet refunded
  const candidates = await prisma.transaction.findMany({
    where: {
      paymentCode: "AGDRE3",
      status: "SUCCESS",
      booking: { selectionStatus: "NOT_SELECTED" }
    },
    include: { booking: { include: { farmer: true, pumpSku: true } } },
    take: 100,
    orderBy: { initiatedAt: "desc" }
  });

  return (
    <>
      <Header tab={tab} />
      <RefundInitiator
        candidates={candidates.map(c => ({
          id: c.id,
          farmer: c.booking.farmer.name,
          farmerId: c.booking.farmer.id,
          district: c.booking.farmer.district,
          pump: c.booking.pumpSku.labelEn,
          amount: Number(c.amount),
          txnId: c.txnId
        }))}
      />
    </>
  );
}

function Header({ tab }: { tab: string }) {
  return (
    <div className="flex items-center justify-between mb-4">
      <h1 className="text-2xl font-bold">Refunds</h1>
      <div className="flex items-center gap-1 bg-white border border-gray-200 rounded-md p-1">
        <a href="/officer/refunds" className={`px-3 py-1.5 text-sm rounded ${tab === "initiate" ? "bg-bank text-white" : "text-ink-muted"}`}>Initiate</a>
        <a href="/officer/refunds?tab=history" className={`px-3 py-1.5 text-sm rounded ${tab === "history" ? "bg-bank text-white" : "text-ink-muted"}`}>History</a>
      </div>
    </div>
  );
}
