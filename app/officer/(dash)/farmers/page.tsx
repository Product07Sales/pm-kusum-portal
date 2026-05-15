import { prisma } from "@/lib/db";
import { StatusBadge } from "@/components/StatusBadge";
import { fmtDate, inr } from "@/lib/utils";
import { SelectionButtons } from "./SelectionButtons";

export default async function FarmersRegister({
  searchParams
}: { searchParams: { fy?: string; district?: string; status?: string; q?: string; filter?: string } }) {
  const fy = searchParams.fy || "2024-25";
  const q = searchParams.q?.trim();

  const where: any = { fy };
  if (searchParams.status) where.status = searchParams.status;
  if (searchParams.filter === "token_paid") where.status = "TOKEN_PAID";

  let farmerWhere: any = undefined;
  if (q) farmerWhere = { OR: [{ id: { contains: q } }, { mobile: { contains: q } }, { name: { contains: q } }] };
  if (searchParams.district) farmerWhere = { ...(farmerWhere || {}), district: searchParams.district };
  if (farmerWhere) where.farmer = farmerWhere;

  const bookings = await prisma.booking.findMany({
    where,
    include: { farmer: true, pumpSku: true, transactions: true },
    orderBy: { createdAt: "desc" },
    take: 200
  });

  return (
    <>
      <div className="flex items-center justify-between mb-4 gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold">Farmer Register</h1>
          <div className="text-sm text-ink-muted">FY {fy} · showing latest {bookings.length}</div>
        </div>
        <form className="flex items-center gap-2">
          <input type="text" name="q" defaultValue={q || ""} placeholder="farmer ID / mobile / name"
            className="input !py-2 !min-h-0 w-64" />
          <select name="status" defaultValue={searchParams.status || ""} className="input !py-2 !min-h-0">
            <option value="">All Statuses</option>
            {["INITIATED","TOKEN_PAID","TOKEN_FAILED","REFUNDED","BALANCE_PAID","INSTALLED"].map(s =>
              <option key={s} value={s}>{s}</option>)}
          </select>
          <input type="hidden" name="fy" value={fy} />
          <button className="btn-secondary !py-2 !min-h-0">Filter</button>
        </form>
      </div>

      <div className="card overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-bank text-white">
            <tr>
              {["Sno","Farmer ID","Name","Father","District","Block","Pump","Booking Date","Status","Selection","Actions"].map(h =>
                <th key={h} className="px-3 py-2 text-left whitespace-nowrap">{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {bookings.map((b, i) => (
              <tr key={b.id} className="border-b border-gray-100 hover:bg-bank-50/40">
                <td className="px-3 py-2 text-ink-muted">{i + 1}</td>
                <td className="px-3 py-2 font-mono text-xs">{b.farmer.id}</td>
                <td className="px-3 py-2">{b.farmer.name}</td>
                <td className="px-3 py-2 text-ink-muted">{b.farmer.fatherName}</td>
                <td className="px-3 py-2">{b.farmer.district}</td>
                <td className="px-3 py-2 text-ink-muted">{b.farmer.block}</td>
                <td className="px-3 py-2"><div className="font-medium">{b.pumpSku.labelHi}</div><div className="text-xs text-ink-subtle">{inr(Number(b.pumpSku.tokenAmount))}</div></td>
                <td className="px-3 py-2 whitespace-nowrap">{fmtDate(b.createdAt)}</td>
                <td className="px-3 py-2"><StatusBadge status={b.status} /></td>
                <td className="px-3 py-2"><StatusBadge status={b.selectionStatus} /></td>
                <td className="px-3 py-2">
                  <SelectionButtons bookingId={b.id} current={b.selectionStatus} disabled={b.status === "TOKEN_FAILED"} />
                </td>
              </tr>
            ))}
            {bookings.length === 0 && (
              <tr><td colSpan={11} className="text-center text-ink-muted py-8">No results.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
