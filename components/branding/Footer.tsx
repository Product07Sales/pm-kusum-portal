import { getLocale } from "@/lib/locale";

export function Footer() {
  const isHi = getLocale() === "hi";
  return (
    <footer className="border-t border-gray-200 bg-white mt-10">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-2 text-xs text-ink-muted">
        <div>
          {isHi
            ? "इंडियन बैंक × कृषि विभाग, उत्तर प्रदेश सरकार"
            : "Indian Bank × Department of Agriculture, Government of Uttar Pradesh"}
        </div>
        <div>© 2026 · {isHi ? "पी.एम. कुसुम सोलर पंप योजना" : "PM-Kusum Solar Pump Scheme"}</div>
      </div>
    </footer>
  );
}
