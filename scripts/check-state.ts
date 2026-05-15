import { prisma } from "../lib/db";

const ids = process.argv.slice(2);
async function main() {
  for (const id of ids) {
    const t = await prisma.transaction.findUnique({ where: { txnId: id }, include: { booking: true } });
    if (!t) { console.log(`${id} — not found`); continue; }
    console.log(`${id}  txn.status=${t.status}  mode=${t.paymentMode}  bankRef=${t.bankRef ?? "—"}  completedAt=${t.completedAt?.toISOString() ?? "—"}  booking.status=${t.booking.status}`);
  }
  await prisma.$disconnect();
}
main().catch(e => { console.error(e); process.exit(1); });
