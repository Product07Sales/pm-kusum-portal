import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verify, type SabPaisaWebhook } from "@/lib/sabpaisa";
import { broadcast } from "@/lib/events";
import { sendSms } from "@/lib/sms";

export async function POST(req: Request) {
  const payload = (await req.json().catch(() => null)) as SabPaisaWebhook | null;
  if (!payload) return NextResponse.json({ error: "invalid payload" }, { status: 400 });

  try {
    if (!verify(payload)) return NextResponse.json({ error: "signature mismatch" }, { status: 401 });
  } catch {
    return NextResponse.json({ error: "signature mismatch" }, { status: 401 });
  }

  const existing = await prisma.transaction.findUnique({ where: { txnId: payload.txnId } });
  if (!existing) return NextResponse.json({ error: "txn not found" }, { status: 404 });

  // Idempotency: if already in a terminal state matching this event, no-op.
  if (existing.status === payload.status && existing.completedAt) {
    return NextResponse.json({ ok: true, idempotent: true });
  }

  const updated = await prisma.transaction.update({
    where: { txnId: payload.txnId },
    data: {
      status: payload.status,
      paymentMode: payload.paymentMode,
      challanId: payload.challanId ?? existing.challanId,
      challanValidity:
        payload.paymentMode === "CASH_CHALLAN"
          ? new Date(Date.now() + 7 * 86400000)
          : existing.challanValidity,
      bankRef: payload.bankRef ?? existing.bankRef,
      completedAt: new Date(payload.completedAt)
    },
    include: { booking: { include: { farmer: true, pumpSku: true } } }
  });

  // Booking state transitions
  let newStatus = updated.booking.status;
  if (payload.paymentCode === "AGDRE3") {
    if (payload.status === "SUCCESS") newStatus = "TOKEN_PAID";
    else if (payload.status === "FAILED") newStatus = "TOKEN_FAILED";
  } else if (payload.paymentCode === "AGDRE4") {
    if (payload.status === "SUCCESS") newStatus = "BALANCE_PAID";
  }

  if (newStatus !== updated.booking.status) {
    await prisma.booking.update({
      where: { id: updated.bookingId },
      data: { status: newStatus }
    });
  }

  // SMS
  const f = updated.booking.farmer;
  const skuLabel = updated.booking.pumpSku.labelHi;
  if (payload.status === "SUCCESS") {
    sendSms(
      f.mobile,
      `नमस्ते ${f.name}, आपका ${payload.paymentCode === "AGDRE3" ? "टोकन" : "शेष किसान अंश"} ` +
      `भुगतान ₹${payload.amount} सफल। बुकिंग ID: ${updated.bookingId}. — पी.एम. कुसुम योजना`
    );
  } else if (payload.status === "FAILED") {
    sendSms(f.mobile, `आपका भुगतान असफल रहा। कृपया दोबारा कोशिश करें। बुकिंग: ${updated.bookingId}.`);
  }

  // SSE broadcast
  broadcast({
    type: "txn",
    payload: {
      txnId: payload.txnId,
      bookingId: updated.bookingId,
      paymentCode: payload.paymentCode,
      status: payload.status,
      amount: payload.amount,
      mode: payload.paymentMode,
      district: f.district,
      pump: updated.booking.pumpSku.code,
      at: new Date().toISOString()
    }
  });

  return NextResponse.json({ ok: true });
}
