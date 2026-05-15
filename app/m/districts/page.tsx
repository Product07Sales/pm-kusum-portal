import { prisma } from "@/lib/db";
import Link from "next/link";

export default async function MDistricts() {
  const farmers = await prisma.farmer.findMany({ select: { district: true } });
  const counts: Record<string, number> = {};
  farmers.forEach(f => { counts[f.district] = (counts[f.district] || 0) + 1; });
  const list = Object.entries(counts).sort((a, b) => b[1] - a[1]);

  return (
    <>
      <h1 className="font-bold mb-3">Districts</h1>
      <div className="space-y-1.5">
        {list.map(([d, c]) => (
          <Link key={d} href={`/officer/districts/${encodeURIComponent(d)}`}
            className="flex justify-between items-center card p-3 hover:border-bank/40">
            <span className="font-medium">{d}</span>
            <span className="tabular text-ink-muted">{c}</span>
          </Link>
        ))}
      </div>
    </>
  );
}
