export const dynamic = "force-dynamic";
export const revalidate = 0;

import Link from "next/link";
import { CoBrandedHeader } from "@/components/branding/CoBrandedHeader";
import { Footer } from "@/components/branding/Footer";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { getLocale } from "@/lib/locale";
import { prisma } from "@/lib/db";
import { inr } from "@/lib/utils";
import { CheckCircle2, XCircle, Clock } from "lucide-react";
import { recentSms } from "@/lib/sms";

export default async function ResultPage({
  params, searchParams
}: {
  params: { id: string };
  searchParams: { status?: string; txnId?: string };
}) {
  const locale = getLocale();
  const isHi = locale === "hi";
  const booking = await prisma.booking.findUnique({
    where: { id: params.id },
    include: { farmer: true, pumpSku: true, transactions: { orderBy: { initiatedAt: "desc" } } }
  });

  const status = (searchParams.status || (booking?.transactions[0]?.status ?? "PENDING")).toUpperCase();
  const last = booking?.transactions.find(t => t.txnId === searchParams.txnId) || booking?.transactions[0];
  const sms = recentSms(5);

  return (
    <>
      <CoBrandedHeader right={<LocaleSwitcher current={locale} />} />
      <main className="flex-1 max-w-2xl mx-auto px-4 md:px-6 py-8 w-full">
        {!booking ? (
          <div className="card p-6 text-red-600">{isHi ? "बुकिंग नहीं मिली।" : "Booking not found."}</div>
        ) : (
          <>
            <div className="card overflow-hidden">
              <div className={`p-6 text-white ${status === "SUCCESS" ? "bg-emerald-700" : status === "FAILED" ? "bg-red-600" : "bg-accent"}`}>
                {status === "SUCCESS" && <>
                  <CheckCircle2 className="h-10 w-10" />
                  <div className="text-2xl font-bold mt-3">{isHi ? "भुगतान सफल" : "Payment Successful"}</div>
                </>}
                {status === "FAILED" && <>
                  <XCircle className="h-10 w-10" />
                  <div className="text-2xl font-bold mt-3">{isHi ? "भुगतान असफल" : "Payment Failed"}</div>
                </>}
                {status === "PENDING" && <>
                  <Clock className="h-10 w-10" />
                  <div className="text-2xl font-bold mt-3">{isHi ? "भुगतान प्रतीक्षा में" : "Payment Pending"}</div>
                </>}
              </div>
              <div className="p-6 space-y-2 text-sm">
                <div><span className="text-ink-muted">{isHi ? "किसान:" : "Farmer:"}</span> <span className="font-medium">{booking.farmer.name}</span></div>
                <div><span className="text-ink-muted">{isHi ? "पंप:" : "Pump:"}</span> <span>{isHi ? booking.pumpSku.labelHi : booking.pumpSku.labelEn}</span></div>
                <div><span className="text-ink-muted">{isHi ? "बुकिंग ID:" : "Booking ID:"}</span> <span className="font-mono">{booking.id}</span></div>
                {last && (<>
                  <div><span className="text-ink-muted">Txn ID:</span> <span className="font-mono">{last.txnId}</span></div>
                  <div><span className="text-ink-muted">{isHi ? "राशि:" : "Amount:"}</span> <span className="font-semibold">{inr(Number(last.amount))}</span></div>
                </>)}
              </div>
              <div className="px-6 pb-6 flex gap-2 flex-wrap">
                {status === "SUCCESS" && <Link href="/farmer/status" className="btn-primary">{isHi ? "स्थिति देखें" : "Track Status"}</Link>}
                {status === "FAILED" && <Link href="/farmer/apply/declaration" className="btn-primary">{isHi ? "दोबारा कोशिश करें" : "Try Again"}</Link>}
                <Link href="/farmer" className="btn-ghost">{isHi ? "होम" : "Home"}</Link>
              </div>
            </div>

            <div className="card p-5 mt-6">
              <div className="text-sm font-semibold mb-2">{isHi ? "SMS लॉग (डेव)" : "SMS Log (dev preview)"}</div>
              <ul className="text-xs space-y-1.5 text-ink-muted font-mono">
                {sms.map((s, i) => <li key={i}>→ <strong>{s.to}</strong>: {s.body}</li>)}
                {sms.length === 0 && <li>{isHi ? "अभी तक कोई SMS नहीं।" : "No SMS yet."}</li>}
              </ul>
            </div>
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
