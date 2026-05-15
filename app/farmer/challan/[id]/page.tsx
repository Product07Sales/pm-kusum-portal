import { prisma } from "@/lib/db";
import { inr, inrWords, fmtDate } from "@/lib/utils";
import { IndianBankLogo, UpAgriLogo } from "@/components/branding/Logos";
import { PrintButton } from "./PrintButton";
import { getLocale } from "@/lib/locale";

export default async function ChallanPage({ params }: { params: { id: string } }) {
  const isHi = getLocale() === "hi";
  const booking = await prisma.booking.findUnique({
    where: { id: params.id },
    include: { farmer: true, pumpSku: true }
  });
  if (!booking) return <main className="p-8">{isHi ? "बुकिंग नहीं मिली।" : "Booking not found."}</main>;

  const validity = new Date(Date.now() + 7 * 86400000);
  const challanId = `CH${Math.abs(hashCode(booking.id)).toString().slice(0, 6)}`;
  const amount = Number(booking.pumpSku.balanceAmount);

  return (
    <main className="min-h-screen bg-gray-100 p-4 md:p-8 print:bg-white print:p-0">
      <div className="max-w-3xl mx-auto bg-white shadow rounded-lg overflow-hidden print:shadow-none">
        <div className="bg-white px-6 py-4 flex items-center justify-between border-b border-gray-200">
          <IndianBankLogo className="h-12" />
          <div className="text-center flex-1 px-2">
            <div className="font-bold text-lg text-ink">
              {isHi ? "कृषि विभाग, उत्तर प्रदेश सरकार" : "Department of Agriculture, Government of Uttar Pradesh"}
            </div>
            <div className="text-sm text-ink-muted">
              {isHi ? "पी.एम. कुसुम सोलर पंप — नकद जमा चालान" : "PM-Kusum Solar Pump — Cash Deposit Challan"}
            </div>
          </div>
          <UpAgriLogo className="h-12" />
        </div>
        <div className="gold-rule" />

        <div className="px-6 py-6 grid grid-cols-2 gap-4 text-sm">
          <Field label={isHi ? "चालान संख्या" : "Challan No."} value={challanId} mono />
          <Field label={isHi ? "बुकिंग ID" : "Booking ID"} value={booking.id} mono />
          <Field label={isHi ? "जारी दिनांक" : "Issue Date"} value={fmtDate(new Date())} />
          <Field label={isHi ? "वैध तक" : "Valid Until"} value={fmtDate(validity)} />
          <Field label={isHi ? "भुगतान कोड" : "Payment Code"} value="AGDRE4" mono />
          <Field label={isHi ? "वित्तीय वर्ष" : "Financial Year"} value={booking.fy} />
        </div>

        <div className="border-t border-gray-200 px-6 py-5 grid grid-cols-2 gap-4 text-sm">
          <Field label={isHi ? "किसान का नाम" : "Farmer Name"} value={booking.farmer.name} big />
          <Field label={isHi ? "पिता का नाम" : "Father's Name"} value={booking.farmer.fatherName || "—"} />
          <Field label={isHi ? "किसान ID" : "Farmer ID"} value={booking.farmer.id} mono />
          <Field label={isHi ? "मोबाइल" : "Mobile"} value={booking.farmer.mobile} mono />
          <Field label={isHi ? "जनपद" : "District"} value={booking.farmer.district} />
          <Field label={isHi ? "विकास खंड" : "Block"} value={booking.farmer.block} />
          <Field label={isHi ? "ग्राम" : "Village"} value={booking.farmer.village || "—"} />
          <Field label={isHi ? "पंप" : "Pump"} value={isHi ? booking.pumpSku.labelHi : booking.pumpSku.labelEn} />
        </div>

        <div className="border-t border-gray-200 px-6 py-5">
          <div className="text-xs text-ink-muted">{isHi ? "देय राशि" : "Amount Payable"}</div>
          <div className="text-3xl font-bold tabular text-brand">{inr(amount)}</div>
          <div className="text-sm text-ink-muted italic mt-1">({isHi ? "रुपये" : "Rupees"} {inrWords(amount)})</div>
        </div>

        <div className="border-t border-gray-200 px-6 py-5 text-xs text-ink-muted">
          <div className="font-semibold text-ink mb-1">{isHi ? "किसान / शाखा हेतु निर्देश:" : "Instructions to the Farmer / Branch:"}</div>
          <ul className="list-disc pl-5 space-y-1">
            {isHi ? (
              <>
                <li>उपरोक्त राशि किसी भी <strong>इंडियन बैंक</strong> शाखा में नकद जमा करें।</li>
                <li>जमा करते समय <strong>चालान संख्या</strong> का संदर्भ लें।</li>
                <li>यह चालान <strong>{fmtDate(validity)}</strong> तक वैध है। इसके बाद नया चालान जनरेट करें।</li>
                <li>जमा के 1 कार्य दिवस में आपकी स्थिति अद्यतन हो जाएगी।</li>
              </>
            ) : (
              <>
                <li>Deposit the above amount in cash at any <strong>Indian Bank</strong> branch.</li>
                <li>Use the <strong>Challan No.</strong> as reference when depositing.</li>
                <li>This challan is valid until <strong>{fmtDate(validity)}</strong>. After that, generate a fresh challan.</li>
                <li>Your status will be updated within 1 working day of deposit.</li>
              </>
            )}
          </ul>
        </div>

        <div className="border-t border-gray-200 px-6 py-4 grid grid-cols-3 gap-4 text-xs text-ink-muted text-center">
          <div><div className="border-t border-gray-300 mt-10 pt-1">{isHi ? "किसान के हस्ताक्षर" : "Farmer's Signature"}</div></div>
          <div><div className="border-t border-gray-300 mt-10 pt-1">{isHi ? "शाखा मुहर" : "Branch Stamp"}</div></div>
          <div><div className="border-t border-gray-300 mt-10 pt-1">{isHi ? "कैशियर के हस्ताक्षर" : "Cashier's Signature"}</div></div>
        </div>

        <div className="bg-gray-50 px-6 py-3 text-[10px] text-ink-subtle flex items-center justify-end print:hidden">
          <PrintButton />
        </div>
      </div>
    </main>
  );
}

function Field({ label, value, mono, big }: { label: string; value: string; mono?: boolean; big?: boolean }) {
  return (
    <div>
      <div className="text-xs text-ink-muted">{label}</div>
      <div className={`${mono ? "font-mono" : ""} ${big ? "text-lg font-semibold" : "font-medium"}`}>{value}</div>
    </div>
  );
}

function hashCode(s: string) {
  let h = 0; for (let i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
  return h;
}
