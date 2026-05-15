import { prisma } from "@/lib/db";
import { inr } from "@/lib/utils";

export default async function MobileHome() {
  const fy = "2024-25";
  const todayStart = new Date(); todayStart.setHours(0,0,0,0);

  const [bookingsToday, collectionsTodayAgg, refundsToday] = await Promise.all([
    prisma.booking.count({ where: { fy, createdAt: { gte: todayStart } } }),
    prisma.transaction.aggregate({ _sum: { amount: true }, where: { fy, status: "SUCCESS", completedAt: { gte: todayStart } } }),
    prisma.transaction.count({ where: { fy, status: "REFUNDED", refundCompletedAt: { gte: todayStart } } })
  ]);

  const [bookingsTotal, balancePaid, installed] = await Promise.all([
    prisma.booking.count({ where: { fy } }),
    prisma.transaction.count({ where: { fy, paymentCode: "AGDRE4", status: "SUCCESS" } }),
    prisma.booking.count({ where: { fy, status: "INSTALLED" } })
  ]);

  return (
    <>
      <div className="text-sm text-ink-muted">Today · FY {fy}</div>
      <div className="grid grid-cols-3 gap-2 mt-2">
        <Card label="Bookings" value={bookingsToday} />
        <Card label="Collected" value={inr(Number(collectionsTodayAgg._sum.amount || 0))} small />
        <Card label="Refunds" value={refundsToday} />
      </div>

      <div className="mt-6 text-sm font-semibold">FY Totals</div>
      <div className="card p-4 mt-2 space-y-3">
        <Row label="Total Bookings" value={bookingsTotal} />
        <Row label="Balance Paid" value={balancePaid} />
        <Row label="Installed" value={installed} accent />
      </div>
    </>
  );
}

function Card({ label, value, small }: { label: string; value: any; small?: boolean }) {
  return (
    <div className="card p-3">
      <div className="text-[10px] uppercase tracking-wide text-ink-muted font-semibold">{label}</div>
      <div className={`mt-1 font-bold tabular ${small ? "text-base" : "text-xl"}`}>{typeof value === "number" ? value.toLocaleString("en-IN") : value}</div>
    </div>
  );
}

function Row({ label, value, accent }: { label: string; value: number; accent?: boolean }) {
  return (
    <div className="flex justify-between items-center">
      <div className="text-sm text-ink-muted">{label}</div>
      <div className={`font-semibold tabular ${accent ? "text-upagri text-lg" : ""}`}>{value.toLocaleString("en-IN")}</div>
    </div>
  );
}
