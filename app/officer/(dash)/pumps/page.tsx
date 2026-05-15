import { prisma } from "@/lib/db";

export default async function PumpsPivot() {
  const fy = "2024-25";
  const skus = await prisma.pumpSku.findMany({ orderBy: { tokenAmount: "asc" } });
  const farmers = await prisma.farmer.findMany({ select: { id: true, district: true } });
  const districtByFarmer: Record<string, string> = {};
  farmers.forEach(f => (districtByFarmer[f.id] = f.district));

  const bookings = await prisma.booking.findMany({
    where: { fy },
    select: { farmerId: true, pumpSkuCode: true, status: true }
  });

  const pivot: Record<string, Record<string, { bookings: number; installed: number }>> = {};
  bookings.forEach((b) => {
    const d = districtByFarmer[b.farmerId];
    if (!d) return;
    pivot[d] ??= {};
    pivot[d][b.pumpSkuCode] ??= { bookings: 0, installed: 0 };
    pivot[d][b.pumpSkuCode].bookings++;
    if (b.status === "INSTALLED") pivot[d][b.pumpSkuCode].installed++;
  });

  const districts = Object.keys(pivot).sort();

  return (
    <>
      <h1 className="text-2xl font-bold mb-4">Pump-variant Pivot — Bookings · FY {fy}</h1>
      <div className="card overflow-x-auto">
        <table className="min-w-full text-xs">
          <thead className="bg-bank text-white">
            <tr>
              <th className="px-2.5 py-2 text-left sticky left-0 bg-bank">District</th>
              {skus.map(s => <th key={s.code} className="px-2.5 py-2 text-center whitespace-nowrap">{s.code.replace("SP_", "")}</th>)}
              <th className="px-2.5 py-2 text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {districts.map((d) => {
              const total = skus.reduce((s, k) => s + (pivot[d][k.code]?.bookings || 0), 0);
              return (
                <tr key={d} className="border-b border-gray-100 hover:bg-bank-50/40">
                  <td className="px-2.5 py-1.5 sticky left-0 bg-white font-medium">{d}</td>
                  {skus.map(s => (
                    <td key={s.code} className="px-2.5 py-1.5 text-center tabular">
                      {pivot[d][s.code]?.bookings || 0}
                      {pivot[d][s.code]?.installed ? <div className="text-[10px] text-emerald-700">↳ {pivot[d][s.code].installed}</div> : null}
                    </td>
                  ))}
                  <td className="px-2.5 py-1.5 text-right font-semibold tabular">{total}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="mt-2 text-xs text-ink-muted">Green sub-numbers indicate installed pumps.</div>
    </>
  );
}
