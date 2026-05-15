import { prisma } from "@/lib/db";

type Row = (string | number | null | undefined)[];

function toCsv(header: string[], rows: Row[]) {
  const esc = (c: any) => {
    const s = String(c ?? "");
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = [header, ...rows].map(r => r.map(esc).join(",")).join("\n");
  return "﻿" + lines; // UTF-8 BOM for Excel/Devanagari
}

function csvResponse(filename: string, body: string) {
  return new Response(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename=${filename}-${Date.now()}.csv`
    }
  });
}

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const id = params.id;

  if (id === "farmers" || id === "confirmed-bookings") {
    const where: any = { paymentCode: "AGDRE3" };
    if (id === "confirmed-bookings") where.status = "SUCCESS";
    const txns = await prisma.transaction.findMany({
      where,
      include: { booking: { include: { farmer: true, pumpSku: true } } },
      orderBy: { initiatedAt: "desc" }, take: 5000
    });
    const rows: Row[] = txns.map((t, i) => [
      i + 1, t.booking.farmer.id, t.booking.farmer.name, t.booking.farmer.fatherName ?? "",
      t.booking.farmer.district, t.booking.farmer.block, t.booking.farmer.village ?? "",
      t.booking.pumpSku.labelHi, t.booking.pumpSku.labelEn,
      new Date(t.initiatedAt).toISOString().slice(0, 10),
      t.booking.status, t.txnId, Number(t.amount)
    ]);
    return csvResponse(id, toCsv(
      ["Sno","FarmerID","FarmerName","FatherName","District","Block","Village","PumpHi","PumpEn","BookingDate","Status","TxnID","Amount"],
      rows
    ));
  }

  if (id === "balance-paid") {
    const txns = await prisma.transaction.findMany({
      where: { paymentCode: "AGDRE4", status: "SUCCESS" },
      include: { booking: { include: { farmer: true, pumpSku: true } } },
      orderBy: { completedAt: "desc" }, take: 5000
    });
    const rows: Row[] = txns.map((t, i) => [
      i + 1, t.booking.farmer.id, t.booking.farmer.name,
      t.booking.farmer.district, t.booking.farmer.block,
      t.booking.pumpSku.labelHi, t.paymentMode,
      t.completedAt ? new Date(t.completedAt).toISOString().slice(0, 10) : "",
      t.txnId, t.bankRef ?? "", t.challanId ?? "", Number(t.amount)
    ]);
    return csvResponse("balance-paid", toCsv(
      ["Sno","FarmerID","FarmerName","District","Block","PumpHi","Mode","PaidOn","TxnID","BankRef","ChallanID","Amount"],
      rows
    ));
  }

  if (id === "refund-register") {
    const txns = await prisma.transaction.findMany({
      where: { OR: [{ status: "REFUNDED" }, { status: "REFUND_INITIATED" }] },
      include: { booking: { include: { farmer: true, pumpSku: true } } },
      orderBy: { refundInitiatedAt: "desc" }, take: 5000
    });
    const rows: Row[] = txns.map((t, i) => [
      i + 1, t.refundBatchId ?? "—", t.booking.farmer.id, t.booking.farmer.name,
      t.booking.farmer.district, t.booking.pumpSku.labelHi,
      t.status,
      t.refundInitiatedAt ? new Date(t.refundInitiatedAt).toISOString().slice(0, 10) : "",
      t.refundCompletedAt ? new Date(t.refundCompletedAt).toISOString().slice(0, 10) : "",
      Number(t.amount), t.txnId
    ]);
    return csvResponse("refund-register", toCsv(
      ["Sno","BatchID","FarmerID","FarmerName","District","PumpHi","Status","RefundInitiated","RefundCompleted","Amount","TxnID"],
      rows
    ));
  }

  if (id === "district-summary") {
    const fy = "2024-25";
    const [targets, farmers, bookings, agdre4] = await Promise.all([
      prisma.districtTarget.findMany({ where: { fy } }),
      prisma.farmer.findMany({ select: { id: true, district: true } }),
      prisma.booking.findMany({ where: { fy }, select: { id: true, farmerId: true, status: true, selectionStatus: true, ddStatus: true } }),
      prisma.transaction.findMany({ where: { fy, paymentCode: "AGDRE4", status: "SUCCESS" }, select: { bookingId: true } })
    ]);
    const dByF: Record<string, string> = {};
    farmers.forEach(f => (dByF[f.id] = f.district));
    const a4 = new Set(agdre4.map(t => t.bookingId));
    const agg: Record<string, any> = {};
    targets.forEach(t => (agg[t.district] = { district: t.district, target: t.target, booking: 0, tokenPaid: 0, selected: 0, balancePaid: 0, ddVerified: 0, installed: 0 }));
    bookings.forEach((b) => {
      const d = dByF[b.farmerId]; if (!d || !agg[d]) return;
      agg[d].booking++;
      if (["TOKEN_PAID","BALANCE_PAID","INSTALLED","REFUNDED"].includes(b.status)) agg[d].tokenPaid++;
      if (b.selectionStatus === "SELECTED") agg[d].selected++;
      if (a4.has(b.id)) agg[d].balancePaid++;
      if (b.ddStatus === "VERIFIED") agg[d].ddVerified++;
      if (b.status === "INSTALLED") agg[d].installed++;
    });
    const rows: Row[] = Object.values(agg).map((r: any, i: number) =>
      [i + 1, r.district, r.target, r.booking, r.tokenPaid, r.selected, r.balancePaid, r.ddVerified, r.installed]);
    return csvResponse("district-summary", toCsv(
      ["Sno","District","Target","Booking","TokenPaid","Selected","BalancePaid","DDVerified","Installed"], rows
    ));
  }

  return new Response("Unknown report id", { status: 404 });
}
