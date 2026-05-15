import Link from "next/link";
import { CoBrandedHeader } from "@/components/branding/CoBrandedHeader";
import { Footer } from "@/components/branding/Footer";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { getLocale } from "@/lib/locale";
import { Sprout, Shield, Smartphone } from "lucide-react";

export default function HomePage() {
  const locale = getLocale();
  const isHi = locale === "hi";
  return (
    <>
      <CoBrandedHeader right={<LocaleSwitcher current={locale} />} />
      <main className="flex-1">
        <section className="bg-gradient-to-br from-brand to-brand-800 text-white">
          <div className="max-w-7xl mx-auto px-6 py-14 md:py-20">
            <div className="max-w-3xl">
              <div className="text-accent font-semibold uppercase tracking-wide text-sm mb-3">
                {isHi
                  ? "प्रधानमंत्री किसान ऊर्जा सुरक्षा एवं उत्थान महाभियान"
                  : "Pradhan Mantri Kisan Urja Suraksha Evam Utthaan Mahabhiyan"}
              </div>
              <h1 className="text-3xl md:text-5xl font-bold leading-tight">
                {isHi ? "उत्तर प्रदेश के किसानों के लिए सोलर पंप।" : "Solar pumps for the farmers of Uttar Pradesh."}
              </h1>
              <p className="mt-3 text-lg md:text-xl text-accent">
                {isHi ? "सौर ऊर्जा से सिंचाई, अब हर किसान तक।" : "Solar-powered irrigation — for every farmer."}
              </p>
              <p className="mt-6 text-brand-100 max-w-2xl">
                {isHi ? (
                  <><strong>इंडियन बैंक</strong> एवं <strong>कृषि विभाग, उत्तर प्रदेश सरकार</strong> द्वारा सह-ब्रांडेड।
                  आवेदन करें, भुगतान करें और अपने अनुदानित सोलर पंप की स्थिति ऑनलाइन देखें।</>
                ) : (
                  <>Co-branded by <strong>Indian Bank</strong> and the <strong>Department of Agriculture, Government of Uttar Pradesh</strong>.
                  Apply, pay, and track your subsidised solar pump entirely online.</>
                )}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/farmer" className="btn-primary bg-white text-brand hover:bg-accent hover:text-white">
                  <Sprout className="h-5 w-5" /> {isHi ? "किसान पोर्टल" : "Farmer Portal"}
                </Link>
                <Link href="/officer/login" className="btn-secondary border-white text-white hover:bg-white/10">
                  <Shield className="h-5 w-5" /> {isHi ? "अधिकारी डैशबोर्ड" : "Officer Dashboard"}
                </Link>
                <Link href="/m" className="btn-ghost text-white hover:bg-white/10">
                  <Smartphone className="h-5 w-5" /> {isHi ? "फील्ड ऑफिसर (मोबाइल)" : "Field Officer (Mobile)"}
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-6 py-12 grid md:grid-cols-3 gap-4">
          {(isHi ? [
            { t: "चरण 1 — टोकन", d: "ऑनलाइन आवेदन करें, छोटी पंजीकरण टोकन राशि का भुगतान करें। स्वतः चयन/धनवापसी।" },
            { t: "चरण 2 — किसान अंश", d: "चयन के बाद, कार्ड / नेटबैंकिंग / NEFT / RTGS या किसी भी इंडियन बैंक शाखा में नकद चालान से शेष राशि जमा करें।" },
            { t: "चरण 3 — स्थापना", d: "वेंडर पंप स्थापित करता है। विभाग सत्यापित करता है — स्थिति वास्तविक समय में अद्यतन।" }
          ] : [
            { t: "Phase 1 — Token", d: "Apply online, pay a small registration token. Get selected or refunded automatically." },
            { t: "Phase 2 — Farmer Share", d: "If selected, pay the balance via Card / Netbanking / NEFT / RTGS / Cash Challan at any Indian Bank branch." },
            { t: "Phase 3 — Installation", d: "Vendor installs the pump. The Department verifies and updates your status in real time." }
          ]).map((c) => (
            <div key={c.t} className="card p-5">
              <div className="text-brand font-semibold">{c.t}</div>
              <div className="text-ink-muted mt-2 text-sm">{c.d}</div>
            </div>
          ))}
        </section>
      </main>
      <Footer />
    </>
  );
}
