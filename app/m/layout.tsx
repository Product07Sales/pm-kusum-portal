import Link from "next/link";
import { IndianBankLogo, UpAgriLogo } from "@/components/branding/Logos";
import { Home, Search, Building2, Bell } from "lucide-react";
import { PwaInstall } from "./PwaInstall";

export default function MobileLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="bg-white border-b border-gray-200">
        <div className="px-4 py-3 flex items-center justify-between gap-3">
          <IndianBankLogo className="h-9" />
          <div className="text-xs font-semibold text-brand text-center">
            PM-Kusum Officer
          </div>
          <UpAgriLogo className="h-9" />
        </div>
        <div className="gold-rule" />
      </header>
      <main className="flex-1 max-w-md mx-auto w-full px-4 py-4 pb-24">{children}</main>
      <PwaInstall />
      <nav className="fixed bottom-0 inset-x-0 bg-white border-t border-gray-200">
        <div className="max-w-md mx-auto flex items-center justify-around">
          <MNav href="/m" Icon={Home} label="Home" />
          <MNav href="/m/search" Icon={Search} label="Search" />
          <MNav href="/m/districts" Icon={Building2} label="Districts" />
          <MNav href="/m/notifications" Icon={Bell} label="Live" />
        </div>
      </nav>
    </>
  );
}

function MNav({ href, Icon, label }: { href: string; Icon: any; label: string }) {
  return (
    <Link href={href} className="flex-1 py-3 flex flex-col items-center gap-0.5 text-ink-muted hover:text-brand">
      <Icon className="h-5 w-5" />
      <span className="text-[10px] font-medium">{label}</span>
    </Link>
  );
}
