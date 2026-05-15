export const dynamic = "force-dynamic";
export const revalidate = 0;

import { CoBrandedHeader } from "@/components/branding/CoBrandedHeader";
import { Footer } from "@/components/branding/Footer";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { getLocale } from "@/lib/locale";
import { getFarmerMobile, getSessionBookingIds } from "@/lib/session";
import { OtpForm } from "../apply/otp/OtpForm";
import { prisma } from "@/lib/db";
import Link from "next/link";
import { inr, fmtDate } from "@/lib/utils";
import { StatusBadge } from "@/components/StatusBadge";
import { PayBalanceButton } from "./PayBalanceButton";

export default async function StatusPage() {
  const locale = getLocale();
  const isHi = locale === "hi";
  const mobile = getFarmerMobile();
  if (!mobile) {
    return (
      <>
        <CoBrandedHeader right={<LocaleSwitcher current={locale} />} />
        <main className="flex-1 max-w-md mx-auto px-4 md:px-6 py-8 w-full">
          <h1 className="text-2xl font-bold">{isHi ? "अपना आवेदन देखें" : "Check My Application"}</h1>
          <p className="text-sm text-ink-muted">{isHi ? "अपने पंजीकृत मोबाइल नंबर से लॉगिन करें।" : "Sign in with your registered mobile number."}</p>
          <OtpForm role="farmer" nextHref="/farmer/status" isHi={isHi}
            identityLabel={isHi ? "मोबाइल नंबर" : "Mobile Number"}
            identityPlaceholder={isHi ? "10-अंकीय मोबाइल नंबर" : "10-digit mobile number"} />
        </main>
        <Footer />
      </>
    );
  }

  const farmer = await prisma.farmer.findUnique({ where: { mobile } });
  const sessionIds = getSessionBookingIds();

  // Show bookings that match EITHER the registered farmer (by mobile)
  // OR were created during this OTP session (cookie-tracked).
  const where = farmer
    ? { OR: [{ farmerId: farmer.id }, { id: { in: sessionIds } }] }
    : { id: { in: sessionIds } };
  const bookings = (farmer || sessionIds.length > 0)
    ? await prisma.booking.findMany({
        where,
        include: { farmer: true, pumpSku: true, transactions: { orderBy: { initiatedAt: "desc" } } },
        orderBy: { createdAt: "desc" }
      })
    : [];

  return (
    <>
      <CoBrandedHeader right={<LocaleSwitcher current={locale} />} />
      <main className="flex-1 max-w-3xl mx-auto px-4 md:px-6 py-8 w-full">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-ink">{isHi ? "मेरी बुकिंग्स" : "My Bookings"}</h1>
            <div className="text-sm text-ink-muted">
              {farmer
                ? `${farmer.name} · ${mobile}`
                : (isHi
                    ? `मोबाइल ${mobile} · इस सत्र में बनाई गई बुकिंग्स दिखा रहे हैं`
                    : `Mobile ${mobile} · showing bookings created in this session`)}
            </div>
          </div>
          <Link href="/farmer/apply" className="btn-secondary">{isHi ? "+ नई बुकिंग" : "+ New Booking"}</Link>
        </div>

        <div className="mt-6 space-y-4">
          {bookings.length === 0 && (
            <div className="card p-6 text-center text-ink-muted">
              {isHi ? "अभी तक कोई बुकिंग नहीं है।" : "No bookings yet."}
            </div>
          )}
          {bookings.map((b) => {
            const agdre3 = b.transactions.find(t => t.paymentCode === "AGDRE3");
            const agdre4 = b.transactions.find(t => t.paymentCode === "AGDRE4" && t.status === "SUCCESS");
            const needsBalance = b.selectionStatus === "SELECTED" && !agdre4;
            return (
              <div key={b.id} className="card overflow-hidden">
                <div className="p-5 flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="font-semibold">{isHi ? b.pumpSku.labelHi : b.pumpSku.labelEn}</div>
                    <div className="text-xs text-ink-muted">{isHi ? b.pumpSku.labelEn : b.pumpSku.labelHi}</div>
                    <div className="text-xs text-ink-subtle mt-1 font-mono">{b.id}</div>
                    <div className="text-xs text-ink-muted mt-1">
                      {isHi ? "बुकिंग दिनांक:" : "Booking date:"} {fmtDate(b.createdAt)}
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <StatusBadge status={b.status} isHi={isHi} />
                      <StatusBadge status={b.selectionStatus} isHi={isHi} />
                      {b.ddStatus !== "NOT_APPLICABLE" && (
                        <span className="chip bg-slate-100 text-slate-700">DD: {b.ddStatus}</span>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-ink-muted">{isHi ? "टोकन" : "Token"}</div>
                    <div className="font-semibold tabular">{inr(Number(agdre3?.amount || b.pumpSku.tokenAmount))}</div>
                    <div className="text-xs text-ink-muted mt-2">{isHi ? "शेष किसान अंश" : "Balance Farmer Share"}</div>
                    <div className="text-sm tabular">{inr(Number(b.pumpSku.balanceAmount))}</div>
                  </div>
                </div>
                {needsBalance && (
                  <div className="px-5 pb-5 border-t border-gray-100 pt-4 bg-emerald-50">
                    <div className="text-sm text-emerald-900 font-semibold">
                      {isHi
                        ? "🎉 बधाई! आप चयनित हैं। कृपया शेष किसान अंश का भुगतान करें।"
                        : "🎉 Congratulations! You have been selected. Please pay the balance farmer share."}
                    </div>
                    <div className="mt-3">
                      <PayBalanceButton bookingId={b.id} isHi={isHi} />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </main>
      <Footer />
    </>
  );
}
