import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { sendSms } from "@/lib/sms";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const identity = (body.identity as string)?.trim();
  if (!identity) return NextResponse.json({ error: "identity required" }, { status: 400 });

  // Mock: always issue "123456" so the prototype demos cleanly; in dev also accept any 6-digit.
  const code = "123456";
  await prisma.otp.create({
    data: { identity, code, expiresAt: new Date(Date.now() + 10 * 60 * 1000) }
  });

  sendSms(identity, `Your PM-Kusum OTP is ${code}. Valid for 10 minutes. — Indian Bank × UP Agri`);

  return NextResponse.json({ ok: true, devHint: "Demo OTP is 123456 (any 6-digit also accepted)" });
}
