import { OtpForm } from "@/app/farmer/apply/otp/OtpForm";
import { getOfficerEmail } from "@/lib/session";
import { redirect } from "next/navigation";

export default function OfficerLogin() {
  if (getOfficerEmail()) redirect("/officer");
  return (
    <main className="flex-1 max-w-md mx-auto px-4 md:px-6 py-10 w-full">
      <h1 className="text-2xl font-bold">Officer Sign-in</h1>
      <p className="text-sm text-ink-muted">Department of Agriculture, Government of Uttar Pradesh</p>
      <OtpForm
        role="officer"
        nextHref="/officer"
        identityLabel="Email"
        identityPlaceholder="officer.demo@up.gov.in"
        identityType="email"
      />
      <p className="text-xs text-ink-subtle mt-4">
        Demo: any email + any 6-digit OTP (try <span className="font-mono">123456</span>).
      </p>
    </main>
  );
}
