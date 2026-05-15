import Link from "next/link";
import { CoBrandedHeader } from "@/components/branding/CoBrandedHeader";
import { Footer } from "@/components/branding/Footer";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { getLocale } from "@/lib/locale";
import { ArrowRight, CheckCircle2 } from "lucide-react";

const BULLETS_HI = [
  "केवल वही किसान आवेदन करें जिनके पास सिंचाई के लिए स्वयं का बोरवेल/जल स्रोत हो।",
  "अपना ही मोबाइल नंबर प्रयोग करें — OTP उसी नंबर पर आएगा।",
  "आवेदन शुल्क (टोकन) ऑनलाइन देना होगा — Card / Netbanking / UPI।",
  "चयन के बाद शेष किसान अंश (Farmer Share) ऑनलाइन या Indian Bank शाखा में नकद चालान से जमा करें।",
  "एक किसान — एक आवेदन प्रति वित्तीय वर्ष।",
  "गलत जानकारी देने पर आवेदन रद्द किया जा सकता है।",
  "टोकन भुगतान वापसी (चयनित न होने पर) 30 कार्य दिवसों में होगी।",
  "किसी भी समस्या के लिए जिला कृषि अधिकारी से संपर्क करें।"
];
const BULLETS_EN = [
  "Apply only if you own a borewell or water source for irrigation.",
  "Use only your own mobile number — the OTP will be sent there.",
  "Token fee must be paid online — Card / Netbanking / UPI.",
  "After selection, deposit the balance farmer share online or via cash challan at any Indian Bank branch.",
  "One farmer — one application per financial year.",
  "Providing incorrect information may result in your application being cancelled.",
  "Refund of the token (if not selected) will be processed within 30 working days.",
  "For any issue, contact your District Agriculture Officer."
];

export default function ApplyInstructions() {
  const locale = getLocale();
  const isHi = locale === "hi";
  const bullets = isHi ? BULLETS_HI : BULLETS_EN;
  return (
    <>
      <CoBrandedHeader right={<LocaleSwitcher current={locale} />} />
      <main className="flex-1 max-w-3xl mx-auto px-4 md:px-6 py-8 w-full">
        <div className="text-sm text-ink-muted mb-2">Step 1 of 5</div>
        <h1 className="text-2xl font-bold text-ink">
          {isHi ? "आवेदन से पहले — कृपया पढ़ें" : "Before you apply — please read"}
        </h1>
        <p className="text-ink-muted text-sm">
          {isHi ? "Please read before you apply" : "आवेदन से पहले पढ़ें"}
        </p>

        <ul className="mt-6 space-y-3">
          {bullets.map((b, i) => (
            <li key={i} className="flex gap-3 items-start">
              <CheckCircle2 className="h-5 w-5 text-upagri mt-0.5 shrink-0" />
              <span className="text-ink">{b}</span>
            </li>
          ))}
        </ul>

        <div className="mt-8 flex justify-end">
          <Link href="/farmer/apply/otp" className="btn-primary">
            {isHi ? "आगे बढ़ें" : "Proceed"} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
