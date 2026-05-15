import { cn } from "@/lib/utils";

const MAP: Record<string, { hi: string; en: string; cls: string }> = {
  INITIATED:        { hi: "प्रारंभ",            en: "Initiated",         cls: "bg-slate-100 text-slate-700" },
  TOKEN_PAID:       { hi: "टोकन भुगतान हुआ",     en: "Token Paid",        cls: "bg-accent-50 text-accent-600" },
  TOKEN_FAILED:     { hi: "टोकन असफल",          en: "Token Failed",      cls: "bg-red-100 text-red-700" },
  REFUNDED:         { hi: "धनवापसी",             en: "Refunded",          cls: "bg-brand-50 text-brand" },
  BALANCE_PAID:     { hi: "शेष राशि भुगतान",     en: "Balance Paid",      cls: "bg-emerald-100 text-emerald-800" },
  INSTALLED:        { hi: "स्थापित",             en: "Installed",         cls: "bg-upagri text-white" },
  PENDING:          { hi: "लंबित",               en: "Pending",           cls: "bg-slate-100 text-slate-700" },
  SELECTED:         { hi: "चयनित",               en: "Selected",          cls: "bg-emerald-100 text-emerald-800" },
  NOT_SELECTED:     { hi: "चयनित नहीं",          en: "Not Selected",      cls: "bg-red-100 text-red-700" },
  VERIFIED:         { hi: "सत्यापित",             en: "Verified",          cls: "bg-emerald-100 text-emerald-800" },
  REJECTED:         { hi: "अस्वीकृत",             en: "Rejected",          cls: "bg-red-100 text-red-700" },
  NOT_APPLICABLE:   { hi: "—",                  en: "—",                 cls: "bg-gray-100 text-gray-500" },
  SUCCESS:          { hi: "सफल",                en: "Success",           cls: "bg-emerald-100 text-emerald-800" },
  FAILED:           { hi: "विफल",                en: "Failed",            cls: "bg-red-100 text-red-700" },
  REFUND_INITIATED: { hi: "धनवापसी शुरू",         en: "Refund Initiated",  cls: "bg-brand-50 text-brand" },
  PROCESSING:       { hi: "प्रसंस्करण",           en: "Processing",        cls: "bg-accent-50 text-accent-600" },
  COMPLETED:        { hi: "पूर्ण",               en: "Completed",         cls: "bg-emerald-100 text-emerald-800" }
};

export function StatusBadge({ status, isHi = false }: { status: string; isHi?: boolean }) {
  const v = MAP[status] || { hi: status, en: status, cls: "bg-slate-100 text-slate-700" };
  return <span className={cn("chip", v.cls)}>{isHi ? v.hi : v.en}</span>;
}
