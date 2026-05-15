"use client";
import { useRouter } from "next/navigation";
import { Languages } from "lucide-react";
import { useTransition } from "react";

export function LocaleSwitcher({ current }: { current: "hi" | "en" }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  function set(loc: "hi" | "en") {
    start(async () => {
      await fetch("/api/locale", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale: loc })
      });
      router.refresh();
    });
  }
  return (
    <div className="inline-flex items-center gap-1 bg-gray-100 rounded-md p-0.5 text-xs">
      <Languages className="h-3.5 w-3.5 text-ink-muted ml-1.5" />
      <button onClick={() => set("hi")} disabled={pending}
        className={`px-2 py-1 rounded ${current === "hi" ? "bg-white text-bank font-semibold shadow-sm" : "text-ink-muted"}`}>
        हिंदी
      </button>
      <button onClick={() => set("en")} disabled={pending}
        className={`px-2 py-1 rounded ${current === "en" ? "bg-white text-bank font-semibold shadow-sm" : "text-ink-muted"}`}>
        EN
      </button>
    </div>
  );
}
