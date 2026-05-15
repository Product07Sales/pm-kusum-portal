import Link from "next/link";
import { LogOut } from "lucide-react";

const links = [
  { href: "/officer", label: "Dashboard" },
  { href: "/officer/districts", label: "Districts" },
  { href: "/officer/farmers", label: "Farmer Register" },
  { href: "/officer/pumps", label: "Pump Pivot" },
  { href: "/officer/refunds", label: "Refunds" },
  { href: "/officer/reports", label: "Reports" }
];

export function OfficerNav({ email }: { email: string }) {
  return (
    <nav className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 md:px-6 flex items-center gap-1 overflow-x-auto">
        {links.map((l) => (
          <Link key={l.href} href={l.href}
            className="px-3 py-3 text-sm font-medium text-ink-muted hover:text-bank hover:border-b-2 hover:border-bank whitespace-nowrap">
            {l.label}
          </Link>
        ))}
        <div className="ml-auto flex items-center gap-3 text-xs text-ink-muted">
          <span>{email}</span>
          <form action="/api/officer/logout" method="post">
            <button className="inline-flex items-center gap-1 text-bank hover:underline">
              <LogOut className="h-4 w-4" /> Logout
            </button>
          </form>
        </div>
      </div>
    </nav>
  );
}
