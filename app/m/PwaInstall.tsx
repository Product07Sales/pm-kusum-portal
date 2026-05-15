"use client";
import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";

const VISITS_KEY = "kusum_m_visits";
const DISMISSED_KEY = "kusum_m_install_dismissed";

export function PwaInstall() {
  const [deferred, setDeferred] = useState<any>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    const visits = Number(localStorage.getItem(VISITS_KEY) || "0") + 1;
    localStorage.setItem(VISITS_KEY, String(visits));

    const handler = (e: any) => {
      e.preventDefault();
      setDeferred(e);
      const dismissed = localStorage.getItem(DISMISSED_KEY) === "1";
      if (visits >= 2 && !dismissed) setShow(true);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  if (!show) return null;

  async function install() {
    if (!deferred) return;
    deferred.prompt();
    const { outcome } = await deferred.userChoice;
    if (outcome === "accepted" || outcome === "dismissed") {
      localStorage.setItem(DISMISSED_KEY, "1");
      setShow(false);
    }
  }

  function dismiss() {
    localStorage.setItem(DISMISSED_KEY, "1");
    setShow(false);
  }

  return (
    <div className="fixed bottom-20 inset-x-3 max-w-md mx-auto z-40 bg-bank text-white rounded-lg shadow-lg p-3 flex items-start gap-3">
      <Download className="h-5 w-5 mt-0.5 shrink-0" />
      <div className="flex-1">
        <div className="font-semibold text-sm">Install PM-Kusum Officer</div>
        <div className="text-xs text-white/80">Add this app to your home screen for one-tap access.</div>
        <div className="mt-2 flex gap-2">
          <button onClick={install} className="bg-white text-bank px-3 py-1 rounded text-xs font-semibold">Install</button>
          <button onClick={dismiss} className="text-xs text-white/70">Not now</button>
        </div>
      </div>
      <button onClick={dismiss} className="text-white/60 hover:text-white"><X className="h-4 w-4" /></button>
    </div>
  );
}
