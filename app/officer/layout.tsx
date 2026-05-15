import { CoBrandedHeader } from "@/components/branding/CoBrandedHeader";
import { Footer } from "@/components/branding/Footer";

export default function OfficerRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <CoBrandedHeader variant="officer" />
      {children}
      <Footer />
    </>
  );
}
