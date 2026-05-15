import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSabPaisaConfig } from "@/lib/sabpaisa-config";
import { rememberBooking } from "@/lib/session";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const { farmerId, pumpSkuCode, bookingId, paymentCode } = body as {
    farmerId?: string;
    pumpSkuCode?: string;
    bookingId?: string;
    paymentCode: "AGDRE3" | "AGDRE4";
  };

  if (!paymentCode || !["AGDRE3", "AGDRE4"].includes(paymentCode))
    return NextResponse.json({ error: "paymentCode required" }, { status: 400 });

  const fy = "2024-25";
  const pg = getSabPaisaConfig();

  // ---------- Phase 1 (AGDRE3) — create booking + token transaction ----------
  if (paymentCode === "AGDRE3") {
    if (!farmerId || !pumpSkuCode)
      return NextResponse.json({ error: "farmerId & pumpSkuCode required" }, { status: 400 });

    const farmer = await prisma.farmer.findUnique({ where: { id: farmerId } });
    if (!farmer) return NextResponse.json({ error: "farmer not found" }, { status: 404 });
    const sku = await prisma.pumpSku.findUnique({ where: { code: pumpSkuCode } });
    if (!sku) return NextResponse.json({ error: "pump not found" }, { status: 404 });

    const booking = await prisma.booking.create({
      data: { farmerId, pumpSkuCode, fy, status: "INITIATED" }
    });
    rememberBooking(booking.id);

    const txnId = `SP${Math.random().toString(36).slice(2, 12).toUpperCase()}`;
    await prisma.transaction.create({
      data: {
        txnId,
        clientTxnId: `${booking.id}|AGDRE3`,
        bookingId: booking.id,
        paymentCode,
        amount: Number(sku.tokenAmount),
        paymentMode: "CARD",
        status: "PENDING",
        fy
      }
    });

    if (pg.ready) {
      // Hand off to the SabPaisa launcher page (it builds encData and auto-POSTs)
      return NextResponse.json({
        provider: "sabpaisa",
        txnId,
        bookingId: booking.id,
        amount: Number(sku.tokenAmount),
        redirect: `/farmer/payment/${txnId}`
      });
    }

    return NextResponse.json({
      provider: "mock",
      txnId,
      bookingId: booking.id,
      amount: Number(sku.tokenAmount),
      redirect: `/mock-checkout?txnId=${txnId}`
    });
  }

  // ---------- Phase 2 (AGDRE4) — balance share ----------
  if (!bookingId) return NextResponse.json({ error: "bookingId required" }, { status: 400 });
  const b = await prisma.booking.findUnique({ where: { id: bookingId }, include: { pumpSku: true } });
  if (!b) return NextResponse.json({ error: "booking not found" }, { status: 404 });
  if (b.selectionStatus !== "SELECTED")
    return NextResponse.json({ error: "booking is not selected; balance not due" }, { status: 400 });

  rememberBooking(b.id);
  const txnId = `SP${Math.random().toString(36).slice(2, 12).toUpperCase()}`;
  await prisma.transaction.create({
    data: {
      txnId,
      clientTxnId: `${b.id}|AGDRE4`,
      bookingId: b.id,
      paymentCode,
      amount: Number(b.pumpSku.balanceAmount),
      paymentMode: "CARD",
      status: "PENDING",
      fy
    }
  });

  if (pg.ready) {
    return NextResponse.json({
      provider: "sabpaisa",
      txnId,
      bookingId: b.id,
      amount: Number(b.pumpSku.balanceAmount),
      redirect: `/farmer/payment/${txnId}`
    });
  }

  return NextResponse.json({
    provider: "mock",
    txnId,
    bookingId: b.id,
    amount: Number(b.pumpSku.balanceAmount),
    redirect: `/mock-checkout?txnId=${txnId}`
  });
}
