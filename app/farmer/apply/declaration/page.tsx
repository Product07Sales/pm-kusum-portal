import { CoBrandedHeader } from "@/components/branding/CoBrandedHeader";
import { Footer } from "@/components/branding/Footer";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { getLocale } from "@/lib/locale";
import { prisma } from "@/lib/db";
import { getFarmerMobile } from "@/lib/session";
import { redirect } from "next/navigation";
import { DeclarationForm } from "./DeclarationForm";

export default async function DeclarationPage() {
  if (!getFarmerMobile()) redirect("/farmer/apply/otp");
  const locale = getLocale();
  const isHi = locale === "hi";
  const skus = await prisma.pumpSku.findMany({ where: { active: true }, orderBy: { tokenAmount: "asc" } });
  return (
    <>
      <CoBrandedHeader right={<LocaleSwitcher current={locale} />} />
      <main className="flex-1 max-w-2xl mx-auto px-4 md:px-6 py-8 w-full">
        <div className="text-sm text-ink-muted mb-2">{isHi ? "चरण 4 / 5" : "Step 4 of 5"}</div>
        <h1 className="text-2xl font-bold text-ink">
          {isHi ? "घोषणा एवं पंप का चयन" : "Declaration & Pump Selection"}
        </h1>
        <p className="text-ink-muted text-sm">
          {isHi ? "घोषणा स्वीकार करें और अपना पंप चुनें" : "Accept the declaration and choose your pump"}
        </p>
        <DeclarationForm
          isHi={isHi}
          skus={skus.map(s => ({
            code: s.code, labelHi: s.labelHi, labelEn: s.labelEn,
            tokenAmount: Number(s.tokenAmount), balanceAmount: Number(s.balanceAmount)
          }))} />
      </main>
      <Footer />
    </>
  );
}
