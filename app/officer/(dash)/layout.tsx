import { OfficerNav } from "@/components/OfficerNav";
import { getOfficerEmail } from "@/lib/session";
import { redirect } from "next/navigation";

export default function DashLayout({ children }: { children: React.ReactNode }) {
  const email = getOfficerEmail();
  if (!email) redirect("/officer/login");
  return (
    <>
      <OfficerNav email={email} />
      <main className="flex-1 max-w-7xl mx-auto px-4 md:px-6 py-6 w-full">{children}</main>
    </>
  );
}
