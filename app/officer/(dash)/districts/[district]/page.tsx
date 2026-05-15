import { prisma } from "@/lib/db";

export default async function DistrictDrill({
  params, searchParams
}: { params: { district: string }; searchParams: { fy?: string } }) {
  const district = decodeURIComponent(params.district);
  const fy = searchParams.fy || "2024-25";

  const farmers = await prisma.farmer.findMany({ where: { district }, select: { id: true, block: true } });
  const farmerIds = farmers.map(f => f.id);
  const blockByFarmer: Record<string, string> = {};
  farmers.forEach(f => (blockByFarmer[f.id] = f.block));

  const bookings = await prisma.booking.findMany({
    where: { fy, farmerId: { in: farmerIds } },
    select: { id: true, farmerId: true, status: true, selectionStatus: true, ddStatus: true, companyStatus: true }
  });

  const agdre4 = new Set(
    (await prisma.transaction.findMany({ where: { fy, paymentCode: "AGDRE4", status: "SUCCESS" }, select: { bookingId: true } })).map(t => t.bookingId)
  );

  const rows: Record<string, any> = {};
  bookings.forEach((b) => {
    const block = blockByFarmer[b.farmerId];
    if (!rows[block]) rows[block] = { block, booking: 0, balancePaid: 0, ddV: 0, installed: 0, selected: 0 };
    rows[block].booking++;
    if (b.selectionStatus === "SELECTED") rows[block].selected++;
    if (agdre4.has(b.id)) rows[block].balancePaid++;
    if (b.ddStatus === "VERIFIED") rows[block].ddV++;
    if (b.status === "INSTALLED") rows[block].installed++;
  });

  const list = Object.values(rows).sort((a: any, b: any) => b.booking - a.booking);

  return (
    <>
      <div className="mb-4">
        <h1 className="text-2xl font-bold">{district}</h1>
        <div className="text-sm text-ink-muted">Block-wise summary · FY {fy}</div>
      </div>
      <div className="card overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-bank text-white">
            <tr>
              {["Block","Booking","Selected","Balance Paid","DD Verified","Installed"].map(h =>
                <th key={h} className="px-3 py-2 text-left">{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {list.map((r: any) => (
              <tr key={r.block} className="border-b border-gray-100">
                <td className="px-3 py-2">{r.block}</td>
                <td className="px-3 py-2 tabular">{r.booking}</td>
                <td className="px-3 py-2 tabular">{r.selected}</td>
                <td className="px-3 py-2 tabular">{r.balancePaid}</td>
                <td className="px-3 py-2 tabular">{r.ddV}</td>
                <td className="px-3 py-2 tabular font-semibold">{r.installed}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
