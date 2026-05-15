import { prisma } from "@/lib/db";
import Link from "next/link";

export default async function DistrictsPage({ searchParams }: { searchParams: { fy?: string } }) {
  const fy = searchParams.fy || "2024-25";

  const targets = await prisma.districtTarget.findMany({ where: { fy } });
  const targetByDistrict: Record<string, number> = {};
  targets.forEach((t) => (targetByDistrict[t.district] = t.target));

  const farmers = await prisma.farmer.findMany({ select: { id: true, district: true } });
  const districtByFarmer: Record<string, string> = {};
  farmers.forEach((f) => (districtByFarmer[f.id] = f.district));

  const bookings = await prisma.booking.findMany({
    where: { fy },
    select: { id: true, farmerId: true, status: true, selectionStatus: true, ddStatus: true, companyStatus: true }
  });

  const rows: Record<string, any> = {};
  Object.keys(targetByDistrict).forEach((d) => {
    rows[d] = {
      district: d, target: targetByDistrict[d], booking: 0, confirmed: 0, notConfirmed: 0,
      remDep: 0, remNotDep: 0, ddV: 0, ddR: 0, ddP: 0, coV: 0, coR: 0, coP: 0, installed: 0
    };
  });

  const tokenSuccess = new Set(
    (await prisma.transaction.findMany({ where: { fy, paymentCode: "AGDRE3", status: "SUCCESS" }, select: { bookingId: true } })).map(t => t.bookingId)
  );
  const tokenFailed = new Set(
    (await prisma.transaction.findMany({ where: { fy, paymentCode: "AGDRE3", status: "FAILED" }, select: { bookingId: true } })).map(t => t.bookingId)
  );
  const agdre4Success = new Set(
    (await prisma.transaction.findMany({ where: { fy, paymentCode: "AGDRE4", status: "SUCCESS" }, select: { bookingId: true } })).map(t => t.bookingId)
  );

  bookings.forEach((b) => {
    const d = districtByFarmer[b.farmerId]; if (!d || !rows[d]) return;
    rows[d].booking++;
    if (tokenSuccess.has(b.id)) rows[d].confirmed++;
    if (tokenFailed.has(b.id)) rows[d].notConfirmed++;
    if (agdre4Success.has(b.id)) rows[d].remDep++;
    if (b.selectionStatus === "SELECTED" && !agdre4Success.has(b.id)) rows[d].remNotDep++;
    if (b.ddStatus === "VERIFIED") rows[d].ddV++;
    if (b.ddStatus === "REJECTED") rows[d].ddR++;
    if (b.ddStatus === "PENDING") rows[d].ddP++;
    if (b.companyStatus === "VERIFIED") rows[d].coV++;
    if (b.companyStatus === "REJECTED") rows[d].coR++;
    if (b.companyStatus === "PENDING") rows[d].coP++;
    if (b.status === "INSTALLED") rows[d].installed++;
  });

  const list = Object.values(rows).sort((a: any, b: any) => b.booking - a.booking);

  return (
    <>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold">District-wise View</h1>
          <div className="text-sm text-ink-muted">FY {fy} · {list.length} districts</div>
        </div>
      </div>
      <div className="card overflow-x-auto">
        <table className="min-w-full text-xs">
          <thead className="bg-bank text-white">
            <tr>
              {["District","Target","Booking","Confirmed","Not Confirmed","Rem. Dep.","Rem. Not Dep.","DD V","DD R","DD P","Co V","Co R","Co P","Installed"]
                .map(h => <th key={h} className="px-2.5 py-2 text-left whitespace-nowrap font-semibold">{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {list.map((r: any) => (
              <tr key={r.district} className="border-b border-gray-100 hover:bg-bank-50/40">
                <td className="px-2.5 py-2 whitespace-nowrap">
                  <Link href={`/officer/districts/${encodeURIComponent(r.district)}?fy=${fy}`} className="text-bank hover:underline">{r.district}</Link>
                </td>
                <td className="px-2.5 py-2 tabular">{r.target.toLocaleString("en-IN")}</td>
                <td className="px-2.5 py-2 tabular">{r.booking}</td>
                <td className="px-2.5 py-2 tabular">{r.confirmed}</td>
                <td className="px-2.5 py-2 tabular">{r.notConfirmed}</td>
                <td className="px-2.5 py-2 tabular">{r.remDep}</td>
                <td className="px-2.5 py-2 tabular">{r.remNotDep}</td>
                <td className="px-2.5 py-2 tabular">{r.ddV}</td>
                <td className="px-2.5 py-2 tabular">{r.ddR}</td>
                <td className="px-2.5 py-2 tabular">{r.ddP}</td>
                <td className="px-2.5 py-2 tabular">{r.coV}</td>
                <td className="px-2.5 py-2 tabular">{r.coR}</td>
                <td className="px-2.5 py-2 tabular">{r.coP}</td>
                <td className="px-2.5 py-2 tabular font-semibold">{r.installed}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
