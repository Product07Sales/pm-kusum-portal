import { prisma } from "@/lib/db";
import { StatusBadge } from "@/components/StatusBadge";
import { fmtDate } from "@/lib/utils";
import { MobileSearchForm } from "./MobileSearchForm";

export default async function MobileSearch({ searchParams }: { searchParams: { q?: string } }) {
  const q = searchParams.q?.trim();
  const farmer = q ? await prisma.farmer.findFirst({
    where: { OR: [{ id: q }, { mobile: q }] },
    include: { bookings: { include: { pumpSku: true }, orderBy: { createdAt: "desc" } } }
  }) : null;

  return (
    <>
      <MobileSearchForm initial={q || ""} />
      {farmer ? (
        <div className="mt-4 space-y-3">
          <div className="card p-4">
            <div className="font-semibold">{farmer.name}</div>
            <div className="text-xs text-ink-muted">{farmer.fatherName} · {farmer.mobile}</div>
            <div className="text-xs text-ink-muted">{farmer.village || "—"}, {farmer.block}, {farmer.district}</div>
          </div>
          {farmer.bookings.map((b) => (
            <div key={b.id} className="card p-4">
              <div className="font-medium">{b.pumpSku.labelHi}</div>
              <div className="text-xs text-ink-muted">{fmtDate(b.createdAt)} · {b.fy}</div>
              <div className="mt-2 flex gap-2 flex-wrap">
                <StatusBadge status={b.status} />
                <StatusBadge status={b.selectionStatus} />
              </div>
            </div>
          ))}
        </div>
      ) : q ? (
        <div className="mt-4 card p-4 text-ink-muted text-sm">No farmer found.</div>
      ) : null}
    </>
  );
}
