import Link from "next/link";
import { IndianBankLogo, UpAgriLogo } from "./Logos";

export function CoBrandedHeader({
  variant = "farmer",
  right
}: {
  variant?: "farmer" | "officer";
  right?: React.ReactNode;
}) {
  return (
    <header className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-3 flex items-center justify-between gap-4">
        <Link href={variant === "officer" ? "/officer" : "/farmer"} className="flex items-center">
          <IndianBankLogo className="h-9 md:h-10" />
        </Link>
        <div className="flex-1 text-center hidden md:block">
          <div className="font-semibold text-ink leading-tight">PM-Kusum Solar Pump Scheme</div>
          <div className="text-sm text-ink-muted">पी.एम. कुसुम योजना</div>
        </div>
        <div className="flex items-center gap-3">
          {right}
          <UpAgriLogo className="h-9 md:h-10" />
        </div>
      </div>
      <div className="gold-rule" />
    </header>
  );
}
