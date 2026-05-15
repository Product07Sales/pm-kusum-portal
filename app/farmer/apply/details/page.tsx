import { CoBrandedHeader } from "@/components/branding/CoBrandedHeader";
import { Footer } from "@/components/branding/Footer";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { getLocale } from "@/lib/locale";
import { getFarmerMobile } from "@/lib/session";
import { redirect } from "next/navigation";
import { DetailsForm } from "./DetailsForm";

export default function DetailsPage() {
  const mobile = getFarmerMobile();
  if (!mobile) redirect("/farmer/apply/otp");
  const locale = getLocale();
  const isHi = locale === "hi";

  return (
    <>
      <CoBrandedHeader right={<LocaleSwitcher current={locale} />} />
      <main className="flex-1 max-w-2xl mx-auto px-4 md:px-6 py-8 w-full">
        <div className="text-sm text-ink-muted mb-2">{isHi ? "चरण 3 / 5" : "Step 3 of 5"}</div>
        <h1 className="text-2xl font-bold text-ink">
          {isHi ? "किसान पंजीकरण विवरण" : "Farmer Registration Details"}
        </h1>
        <p className="text-ink-muted text-sm">
          {isHi ? "अपनी किसान पंजीकरण संख्या डालें" : "Enter your Kisan Panjikaran Sankhya (Farmer ID)"}
        </p>
        <DetailsForm mobile={mobile} isHi={isHi} />
      </main>
      <Footer />
    </>
  );
}
