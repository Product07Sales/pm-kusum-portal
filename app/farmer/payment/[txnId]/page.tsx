import { prisma } from "@/lib/db";
import { getSabPaisaConfig } from "@/lib/sabpaisa-config";
import { buildEncData } from "@/lib/sabpaisa-pg";
import { redirect } from "next/navigation";
import { IndianBankLogo, UpAgriLogo } from "@/components/branding/Logos";
import { Lock, ShieldCheck, Loader2 } from "lucide-react";
import { getLocale } from "@/lib/locale";
import { inr } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function SabPaisaLauncher({ params }: { params: { txnId: string } }) {
  const isHi = getLocale() === "hi";
  const pg = getSabPaisaConfig();

  const txn = await prisma.transaction.findUnique({
    where: { txnId: params.txnId },
    include: { booking: { include: { farmer: true, pumpSku: true } } }
  });

  if (!txn) return <main className="p-8 text-red-600">{isHi ? "अमान्य लेन-देन।" : "Invalid transaction."}</main>;

  if (!pg.ready) {
    // No sandbox creds configured — fall back to mock.
    redirect(`/mock-checkout?txnId=${txn.txnId}`);
  }

  const f = txn.booking.farmer;
  const encData = buildEncData({
    clientCode: pg.clientCode,
    transUserName: pg.transUserName,
    transUserPassword: pg.transUserPassword,
    authKey: pg.authKey,
    authIV: pg.authIV,
    callbackUrl: pg.callbackUrl,
    channelId: pg.channelId,
    payerName: f.name,
    payerEmail: `${f.id}@kusum-portal.in`,
    payerMobile: f.mobile,
    payerAddress: [f.village, f.block, f.district].filter(Boolean).join(", "),
    amount: Number(txn.amount).toFixed(2),
    clientTxnId: txn.txnId,
    udf1: txn.bookingId,
    udf2: txn.paymentCode,
    udf3: txn.booking.pumpSkuCode,
    udf4: f.district,
    udf5: f.block,
    udf6: txn.fy
  });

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

      <main className="flex-1 max-w-md mx-auto px-4 py-12 w-full">
        <div className="card overflow-hidden">
          <div className="bg-brand text-white px-5 py-3 flex items-center gap-2 font-semibold">
            <ShieldCheck className="h-5 w-5" /> {isHi ? "सुरक्षित भुगतान गेटवे" : "Secure Payment Gateway"}
          </div>
          <div className="p-6">
            <div className="flex items-center gap-3">
              <Loader2 className="h-6 w-6 text-brand animate-spin" />
              <div>
                <div className="font-semibold">{isHi ? "भुगतान गेटवे पर भेज रहे हैं…" : "Redirecting to the payment gateway…"}</div>
                <div className="text-xs text-ink-muted">{isHi ? "कृपया प्रतीक्षा करें, ब्राउज़र बंद न करें।" : "Please wait — do not close this window."}</div>
              </div>
            </div>
            <div className="mt-4 text-sm grid grid-cols-2 gap-3">
              <div>
                <div className="text-ink-muted text-xs">{isHi ? "किसान" : "Farmer"}</div>
                <div className="font-medium">{f.name}</div>
              </div>
              <div className="text-right">
                <div className="text-ink-muted text-xs">{isHi ? "राशि" : "Amount"}</div>
                <div className="font-bold text-brand tabular">{inr(Number(txn.amount))}</div>
              </div>
              <div className="col-span-2">
                <div className="text-ink-muted text-xs">Txn ID</div>
                <div className="font-mono text-xs">{txn.txnId}</div>
              </div>
            </div>
            <noscript>
              <p className="mt-4 text-sm text-red-600">
                {isHi ? "JavaScript आवश्यक है। कृपया नीचे का बटन दबाएँ।" : "JavaScript is required. Please click the button below."}
              </p>
            </noscript>

            <form id="sabpaisaForm" method="POST" action={pg.initUrl} className="mt-4">
              <input type="hidden" name="encData" value={encData} />
              <input type="hidden" name="clientCode" value={pg.clientCode} />
              <button type="submit" className="btn-primary w-full">
                {isHi ? "भुगतान पर जाएँ" : "Continue to Payment"}
              </button>
            </form>
          </div>
        </div>
        <p className="text-center text-xs text-ink-subtle mt-4">
          {isHi ? "भुगतान RBI-अनुमोदित एग्रीगेटर के माध्यम से।" : "Processed via an RBI-authorised payment aggregator."}
        </p>
      </main>

      <script
        dangerouslySetInnerHTML={{
          __html: `setTimeout(function(){var f=document.getElementById('sabpaisaForm');if(f)f.submit();},700);`
        }}
      />
    </>
  );
}
