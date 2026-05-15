import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSabPaisaConfig } from "@/lib/sabpaisa-config";
import { parseEncResponse } from "@/lib/sabpaisa-pg";
import { broadcast } from "@/lib/events";
import { sendSms } from "@/lib/sms";

// SabPaisa hosted checkout redirects the browser back to this endpoint with
// `encResponse` (the encrypted, URL-encoded response). It may arrive as either
// GET (query string) or POST (form-urlencoded), so we handle both.

async function handle(encResponse: string | null, req: Request) {
  const pg = getSabPaisaConfig();
  if (!pg.ready) return NextResponse.json({ error: "PG not configured" }, { status: 500 });
  if (!encResponse) return NextResponse.json({ error: "missing encResponse" }, { status: 400 });

  let payload: Record<string, string>;
  try {
    payload = parseEncResponse(pg.authKey, pg.authIV, encResponse);
  } catch (e: any) {
    return NextResponse.json({ error: "decrypt failed: " + e.message }, { status: 401 });
  }

  const clientTxnId = payload.clientTxnId || payload.client_txn_id;
  const status = (payload.status || payload.statusCode || "PENDING").toUpperCase();
  const sabpaisaTxnId = payload.sabpaisaTxnId || payload.txnId || clientTxnId;
  const paymentMode = (payload.paymentMode || payload.mode || "CARD").toUpperCase();
  const bankRef = payload.bankRefNumber || payload.bankRef || payload.bankTxnId || null;
  const completedAt = payload.transDate ? new Date(payload.transDate) : new Date();
  const amount = Number(payload.amount || payload.paidAmount || 0);

  if (!clientTxnId) {
    return NextResponse.json({ error: "no clientTxnId in response", payload }, { status: 400 });
  }

  // Map status: SabPaisa returns SUCCESS / FAILED / PENDING / ABORTED.
  const mapped: "SUCCESS" | "FAILED" | "PENDING" =
    status === "SUCCESS" ? "SUCCESS" :
    status === "PENDING" ? "PENDING" : "FAILED";

  const existing = await prisma.transaction.findUnique({
    where: { txnId: clientTxnId },
    include: { booking: { include: { farmer: true, pumpSku: true } } }
  });
  if (!existing) {
    return NextResponse.json({ error: "txn not found", clientTxnId }, { status: 404 });
  }

  // Idempotency: skip if already in this terminal state
  if (existing.status === mapped && existing.completedAt) {
    return redirectToResult(req, existing.bookingId, clientTxnId, mapped);
  }

  const updated = await prisma.transaction.update({
    where: { txnId: clientTxnId },
    data: {
      status: mapped,
      paymentMode,
      bankRef: bankRef ?? existing.bankRef,
      completedAt
    }
  });

  // Booking state transition
  let newStatus = existing.booking.status;
  if (existing.paymentCode === "AGDRE3") {
    if (mapped === "SUCCESS") newStatus = "TOKEN_PAID";
    else if (mapped === "FAILED") newStatus = "TOKEN_FAILED";
  } else if (existing.paymentCode === "AGDRE4") {
    if (mapped === "SUCCESS") newStatus = "BALANCE_PAID";
  }
  if (newStatus !== existing.booking.status) {
    await prisma.booking.update({ where: { id: existing.bookingId }, data: { status: newStatus } });
  }

  // SMS
  const f = existing.booking.farmer;
  if (mapped === "SUCCESS") {
    sendSms(f.mobile,
      `नमस्ते ${f.name}, आपका ${existing.paymentCode === "AGDRE3" ? "टोकन" : "शेष किसान अंश"} ` +
      `भुगतान ₹${amount || existing.amount} सफल। बुकिंग ID: ${existing.bookingId}. — पी.एम. कुसुम योजना · SabPaisa Ref ${sabpaisaTxnId}`
    );
  } else if (mapped === "FAILED") {
    sendSms(f.mobile, `आपका भुगतान असफल रहा। कृपया दोबारा कोशिश करें। बुकिंग: ${existing.bookingId}.`);
  }

  // SSE broadcast to officer dashboard
  broadcast({
    type: "txn",
    payload: {
      txnId: clientTxnId,
      sabpaisaTxnId,
      bookingId: existing.bookingId,
      paymentCode: existing.paymentCode,
      status: mapped,
      amount: amount || Number(existing.amount),
      mode: paymentMode,
      district: f.district,
      pump: existing.booking.pumpSku.code,
      via: "sabpaisa",
      at: new Date().toISOString()
    }
  });

  return redirectToResult(req, existing.bookingId, clientTxnId, mapped);
}

function redirectToResult(req: Request, bookingId: string, txnId: string, status: string) {
  const url = new URL(`/farmer/booking/${bookingId}/result`, req.url);
  url.searchParams.set("status", status);
  url.searchParams.set("txnId", txnId);
  return NextResponse.redirect(url, 303);
}

export async function GET(req: Request) {
  const enc = new URL(req.url).searchParams.get("encResponse");
  return handle(enc, req);
}

export async function POST(req: Request) {
  const ctype = req.headers.get("content-type") || "";
  let enc: string | null = null;
  if (ctype.includes("application/x-www-form-urlencoded")) {
    const form = await req.formData();
    enc = (form.get("encResponse") as string) || null;
  } else if (ctype.includes("application/json")) {
    const j = await req.json().catch(() => ({} as any));
    enc = j.encResponse || null;
  } else {
    enc = new URL(req.url).searchParams.get("encResponse");
  }
  return handle(enc, req);
}
