import Link from "next/link";
import Image from "next/image";
import { CoBrandedHeader } from "@/components/branding/CoBrandedHeader";
import { Footer } from "@/components/branding/Footer";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { getLocale } from "@/lib/locale";
import { Sprout, Search, BellRing, ArrowRight, ShieldCheck, IndianRupee, Sun } from "lucide-react";

export default function FarmerLanding() {
  const locale = getLocale();
  const isHi = locale === "hi";
  return (
    <>
      <CoBrandedHeader right={<LocaleSwitcher current={locale} />} />

      <main className="flex-1 max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-8 w-full">
        {/* Hero banner — the official PM Kusum Yojna image */}
        <div className="relative rounded-xl overflow-hidden shadow-card border border-gray-100">
          <Image
            src="/images/kusum-hero.png"
            alt="Pradhan Mantri Kusum Yojna"
            width={2200}
            height={800}
            priority
            className="w-full h-auto object-cover"
          />
          {/* CTA overlay strip at bottom of the banner */}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent">
            <div className="px-4 md:px-6 py-4 md:py-5 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <div className="text-white">
                <div className="text-xs md:text-sm font-semibold text-accent">
                  {isHi ? "वित्तीय वर्ष 2024-25 — आवेदन खुले हैं" : "FY 2024-25 — Applications Open"}
                </div>
                <div className="text-base md:text-lg font-bold drop-shadow">
                  {isHi
                    ? "इंडियन बैंक × कृषि विभाग, उत्तर प्रदेश सरकार"
                    : "Indian Bank × Department of Agriculture, Government of UP"}
                </div>
              </div>
              <div className="flex gap-2">
                <Link href="/farmer/apply" className="btn-primary bg-accent hover:bg-accent-600 text-white shadow-lg">
                  {isHi ? "अभी आवेदन करें" : "Apply Now"}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/farmer/status" className="btn-secondary bg-white/95 border-white text-brand hover:bg-white">
                  {isHi ? "स्थिति देखें" : "Check Status"}
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Trust strip */}
        <div className="grid md:grid-cols-3 gap-3 mt-8">
          <TrustItem
            Icon={ShieldCheck}
            title={isHi ? "सुरक्षित भुगतान" : "Secure Payments"}
            desc={isHi ? "RBI-अनुमोदित पेमेंट एग्रीगेटर के माध्यम से।" : "Through an RBI-authorised payment aggregator."}
          />
          <TrustItem
            Icon={IndianRupee}
            title={isHi ? "किफायती टोकन" : "Affordable Token"}
            desc={isHi ? "₹3,000 से शुरू (पंप पर निर्भर)।" : "Starting at ₹3,000 (depends on pump)."}
          />
          <TrustItem
            Icon={Sun}
            title={isHi ? "तीव्र चयन प्रक्रिया" : "Quick Selection"}
            desc={isHi ? "चयन के बाद ऑनलाइन / नकद चालान विकल्प।" : "After selection: online / cash challan options."}
          />
        </div>

        {/* Action cards */}
        <div className="grid md:grid-cols-3 gap-4 mt-6">
          <Link href="/farmer/apply" className="card p-6 hover:border-brand/40 transition group">
            <div className="bg-brand/10 text-brand h-12 w-12 rounded-full flex items-center justify-center group-hover:bg-brand group-hover:text-white transition">
              <Sprout className="h-6 w-6" />
            </div>
            <div className="mt-4 font-semibold text-ink">
              {isHi ? "सोलर पंप के लिए आवेदन करें" : "Apply for Solar Pump"}
            </div>
            <div className="text-sm text-ink-muted mt-1">
              {isHi ? "Apply for Solar Pump" : "सोलर पंप के लिए आवेदन करें"}
            </div>
            <div className="mt-4 text-xs text-brand inline-flex items-center gap-1 font-semibold">
              {isHi ? "शुरू करें" : "Start"} <ArrowRight className="h-3 w-3" />
            </div>
          </Link>

          <Link href="/farmer/status" className="card p-6 hover:border-upagri/40 transition group">
            <div className="bg-upagri/10 text-upagri h-12 w-12 rounded-full flex items-center justify-center group-hover:bg-upagri group-hover:text-white transition">
              <Search className="h-6 w-6" />
            </div>
            <div className="mt-4 font-semibold text-ink">{isHi ? "अपना आवेदन देखें" : "Check My Application"}</div>
            <div className="text-sm text-ink-muted mt-1">
              {isHi ? "Check My Application" : "अपना आवेदन देखें"}
            </div>
            <div className="mt-4 text-xs text-upagri inline-flex items-center gap-1 font-semibold">
              {isHi ? "स्थिति देखें" : "View status"} <ArrowRight className="h-3 w-3" />
            </div>
          </Link>

          <div className="card p-6">
            <div className="bg-accent/20 text-accent h-12 w-12 rounded-full flex items-center justify-center">
              <BellRing className="h-6 w-6" />
            </div>
            <div className="mt-4 font-semibold text-ink">{isHi ? "महत्वपूर्ण सूचनाएं" : "Important Notices"}</div>
            <ul className="text-sm text-ink-muted mt-2 space-y-1 list-disc pl-5">
              {isHi ? (
                <>
                  <li>FY 2024-25 आवेदन खुले हैं।</li>
                  <li>केवल अपना मोबाइल नंबर प्रयोग करें।</li>
                  <li>टोकन ₹3,000 – ₹12,500 (पंप पर निर्भर)।</li>
                </>
              ) : (
                <>
                  <li>FY 2024-25 applications are open.</li>
                  <li>Use only your own mobile number.</li>
                  <li>Token ₹3,000 – ₹12,500 (depends on pump).</li>
                </>
              )}
            </ul>
          </div>
        </div>

        {/* Demo credentials banner */}
        <div className="mt-8 card overflow-hidden border-accent-100">
          <div className="bg-accent-50 px-5 py-3 border-b border-accent-100">
            <strong className="text-accent-600">
              {isHi ? "डेमो किसान लॉगिन (OTP: कोई भी 6-अंक, जैसे 123456)" : "Demo Farmer Logins (OTP: any 6-digit code, e.g. 123456)"}
            </strong>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-xs md:text-sm">
              <thead className="bg-gray-50 text-ink-muted">
                <tr>
                  <th className="px-3 py-2 text-left">{isHi ? "मोबाइल" : "Mobile"}</th>
                  <th className="px-3 py-2 text-left">{isHi ? "किसान ID" : "Farmer ID"}</th>
                  <th className="px-3 py-2 text-left">{isHi ? "नाम" : "Name"}</th>
                  <th className="px-3 py-2 text-left">{isHi ? "जनपद" : "District"}</th>
                  <th className="px-3 py-2 text-left">{isHi ? "वर्तमान स्थिति" : "Current Stage"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                <DemoRow mobile="9999900000" fid="1111000011" name="रमेश यादव"        district="Varanasi"  stage={isHi ? "नया — आवेदन करें"                   : "NEW — try the apply flow"} />
                <DemoRow mobile="9999900001" fid="1111000022" name="सीता देवी"          district="Lucknow"   stage={isHi ? "टोकन भुगतान — चयन की प्रतीक्षा"     : "Token Paid — awaiting officer selection"} />
                <DemoRow mobile="9999900002" fid="1111000033" name="कृष्ण कुमार"        district="Gorakhpur" stage={isHi ? "चयनित — शेष राशि का भुगतान करें"   : "Selected — pay the balance share"} />
                <DemoRow mobile="9999900003" fid="1111000044" name="अनिता शर्मा"        district="Agra"      stage={isHi ? "शेष भुगतान — स्थापना की प्रतीक्षा" : "Balance Paid — awaiting installation"} />
                <DemoRow mobile="9999900004" fid="1111000055" name="हरि प्रसाद मौर्य"  district="Prayagraj" stage={isHi ? "स्थापित — पूर्ण चक्र"                : "Installed — full lifecycle done"} />
              </tbody>
            </table>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

function DemoRow({ mobile, fid, name, district, stage }: { mobile: string; fid: string; name: string; district: string; stage: string }) {
  return (
    <tr className="hover:bg-accent-50/30">
      <td className="px-3 py-2 font-mono tabular text-brand">{mobile}</td>
      <td className="px-3 py-2 font-mono tabular">{fid}</td>
      <td className="px-3 py-2">{name}</td>
      <td className="px-3 py-2 text-ink-muted">{district}</td>
      <td className="px-3 py-2 text-ink-muted">{stage}</td>
    </tr>
  );
}

function TrustItem({ Icon, title, desc }: { Icon: any; title: string; desc: string }) {
  return (
    <div className="flex items-start gap-3 p-4 rounded-lg bg-white border border-gray-100 shadow-card">
      <div className="bg-brand/10 text-brand h-10 w-10 rounded-full flex items-center justify-center shrink-0">
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <div className="font-semibold text-ink text-sm">{title}</div>
        <div className="text-xs text-ink-muted mt-0.5">{desc}</div>
      </div>
    </div>
  );
}
