export const dynamic = "force-dynamic";
export const revalidate = 0;

import { prisma } from "@/lib/db";
import { KpiTile } from "@/components/KpiTile";
import { LiveTicker } from "./LiveTicker";

const FYS = ["2022-23", "2023-24", "2024-25", "2025-26"] as const;

export default async function OfficerDashboard({
  searchParams
}: {
  searchParams: { fy?: string };
}) {
  const fy = (searchParams.fy && FYS.includes(searchParams.fy as any)) ? searchParams.fy! : "2024-25";

  const [targetAgg, bookings, tokenSuccess, tokenFailed, balancePaid, balanceNotDeposited,
         ddVerified, ddRejected, ddPending, companyVerified, companyRejected, companyPending, installed] =
    await Promise.all([
      prisma.districtTarget.aggregate({ _sum: { target: true }, where: { fy } }),
      prisma.booking.count({ where: { fy } }),
      prisma.transaction.count({ where: { fy, paymentCode: "AGDRE3", status: "SUCCESS" } }),
      prisma.transaction.count({ where: { fy, paymentCode: "AGDRE3", status: "FAILED" } }),
      prisma.transaction.count({ where: { fy, paymentCode: "AGDRE4", status: "SUCCESS" } }),
      prisma.booking.count({ where: { fy, selectionStatus: "SELECTED", status: { in: ["TOKEN_PAID"] } } }),
      prisma.booking.count({ where: { fy, ddStatus: "VERIFIED" } }),
      prisma.booking.count({ where: { fy, ddStatus: "REJECTED" } }),
      prisma.booking.count({ where: { fy, ddStatus: "PENDING" } }),
      prisma.booking.count({ where: { fy, companyStatus: "VERIFIED" } }),
      prisma.booking.count({ where: { fy, companyStatus: "REJECTED" } }),
      prisma.booking.count({ where: { fy, companyStatus: "PENDING" } }),
      prisma.booking.count({ where: { fy, status: "INSTALLED" } })
    ]);

  return (
    <>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">State KPI Dashboard</h1>
          <div className="text-sm text-ink-muted">PM-Kusum Solar Pump · Uttar Pradesh</div>
        </div>
        <div className="flex items-center gap-1 bg-white border border-gray-200 rounded-md p-1">
          {FYS.map((f) => (
            <a key={f} href={`/officer?fy=${f}`}
              className={`px-3 py-1.5 text-sm rounded ${fy === f ? "bg-bank text-white" : "text-ink-muted hover:text-bank"}`}>
              FY {f}
            </a>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        <KpiTile label="Target"                          value={targetAgg._sum.target || 0}  accent="bank"  hint={`FY ${fy}`} />
        <KpiTile label="Booking"                         value={bookings}                     accent="indigo" href={`/officer/farmers?fy=${fy}`} />
        <KpiTile label="Confirmed Booking"               value={tokenSuccess}                 accent="green" href={`/officer/farmers?fy=${fy}&filter=token_paid`} />
        <KpiTile label="Not Confirmed"                   value={tokenFailed}                  accent="red" />
        <KpiTile label="Remaining Amount Deposited"      value={balancePaid}                  accent="green" />

        <KpiTile label="Remaining Amount Not Deposited"  value={balanceNotDeposited}          accent="amber" />
        <KpiTile label="DD Verified"                     value={ddVerified}                   accent="green" />
        <KpiTile label="DD Rejected"                     value={ddRejected}                   accent="red" />
        <KpiTile label="Verification Pending from DD"    value={ddPending}                    accent="amber" />
        <KpiTile label="Company Verified"                value={companyVerified}              accent="green" />

        <KpiTile label="Reject By Company"               value={companyRejected}              accent="red" />
        <KpiTile label="Verification Pending by Company" value={companyPending}               accent="amber" />
        <KpiTile label="Installed Pump"                  value={installed}                    accent="upagri" />
      </div>

      <div className="mt-6 grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 card p-5">
          <div className="font-semibold mb-3">Funnel — FY {fy}</div>
          <Funnel
            steps={[
              { label: "Booked", value: bookings },
              { label: "Token Paid", value: tokenSuccess },
              { label: "Balance Paid", value: balancePaid },
              { label: "DD Verified", value: ddVerified },
              { label: "Company Verified", value: companyVerified },
              { label: "Installed", value: installed }
            ]}
          />
        </div>
        <LiveTicker />
      </div>
    </>
  );
}

function Funnel({ steps }: { steps: { label: string; value: number }[] }) {
  const max = Math.max(...steps.map(s => s.value), 1);
  return (
    <div className="space-y-2">
      {steps.map((s) => (
        <div key={s.label}>
          <div className="flex justify-between text-xs">
            <span className="text-ink-muted">{s.label}</span>
            <span className="font-mono">{s.value.toLocaleString("en-IN")}</span>
          </div>
          <div className="h-2.5 bg-gray-100 rounded">
            <div className="h-full rounded bg-bank" style={{ width: `${(s.value / max) * 100}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}
