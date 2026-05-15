"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

export function MobileSearchForm({ initial }: { initial: string }) {
  const router = useRouter();
  const [q, setQ] = useState(initial);
  return (
    <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); router.push(`/m/search?q=${encodeURIComponent(q)}`); }}>
      <input className="input" placeholder="Farmer ID or mobile" value={q} onChange={(e) => setQ(e.target.value)} />
      <button className="btn-primary !px-4"><Search className="h-4 w-4" /></button>
    </form>
  );
}
