import { CoBrandedHeader } from "@/components/branding/CoBrandedHeader";
import { Footer } from "@/components/branding/Footer";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { getLocale } from "@/lib/locale";
import { OtpForm } from "./OtpForm";

export default function OtpPage() {
  const locale = getLocale();
  const isHi = locale === "hi";
  return (
    <>
      <CoBrandedHeader right={<LocaleSwitcher current={locale} />} />
      <main className="flex-1 max-w-md mx-auto px-4 md:px-6 py-8 w-full">
        <div className="text-sm text-ink-muted mb-2">{isHi ? "चरण 2 / 5" : "Step 2 of 5"}</div>
        <h1 className="text-2xl font-bold text-ink">{isHi ? "मोबाइल सत्यापन" : "Mobile verification"}</h1>
        <p className="text-ink-muted text-sm">{isHi ? "अपने मोबाइल पर OTP प्राप्त करें" : "Receive an OTP on your mobile"}</p>
        <OtpForm
          role="farmer"
          nextHref="/farmer/apply/details"
          isHi={isHi}
          identityLabel={isHi ? "मोबाइल नंबर" : "Mobile Number"}
          identityPlaceholder={isHi ? "10-अंकीय मोबाइल नंबर" : "10-digit mobile number"}
          identityType="tel"
        />
      </main>
      <Footer />
    </>
  );
}
