import { prisma } from "@/lib/db";
import { IndianBankLogo, UpAgriLogo } from "@/components/branding/Logos";
import { Footer } from "@/components/branding/Footer";
import { inr } from "@/lib/utils";
import { CheckoutForm } from "./CheckoutForm";
import { Lock, ShieldCheck } from "lucide-react";
import { getLocale } from "@/lib/locale";

export default async function MockCheckoutPage({
  searchParams
}: {
  searchParams: { txnId?: string };
}) {
  const txnId = searchParams.txnId;
  const isHi = getLocale() === "hi";
  const txn = txnId
    ? await prisma.transaction.findUnique({
        where: { txnId },
        include: { booking: { include: { farmer: true, pumpSku: true } } }
      })
    : null;

  return (
    <>
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <IndianBankLogo className="h-10" />
          <div className="flex items-center gap-2 text-xs text-ink-muted">
            <Lock className="h-4 w-4 text-emerald-600" /> {isHi ? "सुरक्षित भुगतान" : "Secure Checkout"}
          </div>
          <UpAgriLogo className="h-10" />
        </div>
        <div className="gold-rule" />
      </header>

      <main className="flex-1 max-w-3xl mx-auto px-4 py-8 w-full">
        <div className="card overflow-hidden">
          <div className="bg-brand text-white px-5 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2 font-semibold">
              <ShieldCheck className="h-5 w-5" />
              {isHi ? "सुरक्षित भुगतान गेटवे" : "Secure Payment Gateway"}
            </div>
            <div className="text-xs">RBI-Authorised</div>
          </div>

          {!txn ? (
            <div className="p-6 text-red-600">{isHi ? "अमान्य लेन-देन।" : "Invalid transaction."}</div>
          ) : (
            <div className="p-6">
              <div className="text-sm text-ink-muted">{isHi ? "व्यापारी" : "Merchant"}</div>
              <div className="font-semibold text-ink">
                {isHi ? "कृषि विभाग, उत्तर प्रदेश सरकार" : "Department of Agriculture, Government of Uttar Pradesh"}
              </div>
              <div className="text-xs text-ink-subtle">
                {isHi ? "इंडियन बैंक के माध्यम से · योजना: पी.एम. कुसुम" : "via Indian Bank · Scheme: PM-Kusum"}
              </div>

              <div className="mt-5 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <div className="text-ink-muted">{isHi ? "किसान" : "Farmer"}</div>
                  <div className="font-medium">{txn.booking.farmer.name}</div>
                  <div className="text-ink-subtle">{txn.booking.farmer.mobile}</div>
                </div>
                <div className="text-right">
                  <div className="text-ink-muted">{isHi ? "राशि" : "Amount"}</div>
                  <div className="text-2xl font-bold text-brand tabular">{inr(Number(txn.amount))}</div>
                </div>
              </div>

              <div className="mt-3 text-sm">
                <span className="text-ink-muted">{isHi ? "बुकिंग:" : "Booking:"}</span>{" "}
                <span className="font-mono">{txn.bookingId}</span>{" "}
                <span className="text-ink-muted">{isHi ? "· पंप:" : "· Pump:"}</span>{" "}
                <span>{isHi ? txn.booking.pumpSku.labelHi : txn.booking.pumpSku.labelEn}</span>
              </div>
              <div className="mt-1 text-sm">
                <span className="text-ink-muted">{isHi ? "भुगतान कोड:" : "Payment Code:"}</span>{" "}
                <span className="font-mono">{txn.paymentCode}</span>{" "}
                <span className="text-ink-muted">· Txn ID:</span>{" "}
                <span className="font-mono">{txn.txnId}</span>
              </div>

              <CheckoutForm
                txnId={txn.txnId}
                bookingId={txn.bookingId}
                paymentCode={txn.paymentCode as "AGDRE3" | "AGDRE4"}
                farmerId={txn.booking.farmerId}
                amount={Number(txn.amount)}
                isHi={isHi}
              />
            </div>
          )}
        </div>

        <p className="text-center text-xs text-ink-subtle mt-4">
          {isHi ? "यह एक प्रोटोटाइप है। वास्तविक धन का स्थानांतरण नहीं होता।"
                : "This is a prototype mock-checkout. No real money is moved."}
        </p>
      </main>
      <Footer />
    </>
  );
}
