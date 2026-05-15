import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { broadcast } from "@/lib/events";
import { getOfficerEmail } from "@/lib/session";

export async function POST(req: Request) {
  const officer = getOfficerEmail();
  if (!officer) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const txnIds = (body.txnIds as string[]) || [];
  const reasonCode = (body.reasonCode as string) || "NOT_SELECTED";
  if (txnIds.length === 0) return NextResponse.json({ error: "no transactions" }, { status: 400 });

  const txns = await prisma.transaction.findMany({ where: { id: { in: txnIds } } });
  const total = txns.reduce((s, t) => s + Number(t.amount), 0);

  const batch = await prisma.refundBatch.create({
    data: {
      initiatedBy: officer,
      totalCount: txns.length,
      totalAmount: total,
      reasonCode,
      status: "PROCESSING"
    }
  });

  await prisma.transaction.updateMany({
    where: { id: { in: txnIds } },
    data: {
      status: "REFUND_INITIATED",
      refundBatchId: batch.id,
      refundInitiatedAt: new Date(),
      refundAmount: undefined
    }
  });

  // Simulate batch processing finishing in 3s
  setTimeout(async () => {
    await prisma.transaction.updateMany({
      where: { refundBatchId: batch.id },
      data: { status: "REFUNDED", refundCompletedAt: new Date() }
    });
    await prisma.booking.updateMany({
      where: { id: { in: txns.map(t => t.bookingId) } },
      data: { status: "REFUNDED", selectionStatus: "NOT_SELECTED" }
    });
    await prisma.refundBatch.update({
      where: { id: batch.id },
      data: { status: "COMPLETED" }
    });
    broadcast({ type: "refund-batch", payload: { batchId: batch.id, status: "COMPLETED", count: txns.length } });
  }, 3000);

  broadcast({ type: "refund-batch", payload: { batchId: batch.id, status: "PROCESSING", count: txns.length } });
  return NextResponse.json({ ok: true, batchId: batch.id });
}
