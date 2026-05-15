import crypto from "node:crypto";

const SECRET = process.env.SABPAISA_WEBHOOK_SECRET || "prototype-secret";

export type SabPaisaWebhook = {
  txnId: string;
  clientTxnId: string;
  paymentCode: "AGDRE3" | "AGDRE4";
  farmerId: string;
  amount: number;
  paymentMode: "CARD" | "NETBANKING" | "NEFT" | "RTGS" | "CASH_CHALLAN" | "UPI";
  status: "SUCCESS" | "FAILED" | "PENDING";
  challanId?: string;
  bankRef?: string;
  completedAt: string;
  signature: string;
};

export function sign(payload: Omit<SabPaisaWebhook, "signature">) {
  const body = canonical(payload);
  return crypto.createHmac("sha256", SECRET).update(body).digest("hex");
}

export function verify(payload: SabPaisaWebhook) {
  const { signature, ...rest } = payload;
  const expected = sign(rest);
  return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
}

function canonical(obj: any) {
  return Object.keys(obj).sort().map(k => `${k}=${obj[k] ?? ""}`).join("&");
}
