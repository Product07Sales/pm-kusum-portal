import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { setFarmerSession, setOfficerSession } from "@/lib/session";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const identity = (body.identity as string)?.trim();
  const code = (body.code as string)?.trim();
  const role = (body.role as string) || "farmer";

  if (!identity || !code) return NextResponse.json({ error: "identity & code required" }, { status: 400 });
  if (!/^\d{6}$/.test(code)) return NextResponse.json({ error: "OTP must be 6 digits" }, { status: 400 });

  // Prototype: accept any 6-digit OTP. Find the latest OTP and consume.
  const otp = await prisma.otp.findFirst({
    where: { identity, consumed: false },
    orderBy: { createdAt: "desc" }
  });
  if (otp) await prisma.otp.update({ where: { id: otp.id }, data: { consumed: true } });

  if (role === "officer") setOfficerSession(identity);
  else setFarmerSession(identity);

  return NextResponse.json({ ok: true });
}
