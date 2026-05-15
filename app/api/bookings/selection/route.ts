import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { broadcast } from "@/lib/events";
import { getOfficerEmail } from "@/lib/session";

export async function POST(req: Request) {
  if (!getOfficerEmail()) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { bookingId, selectionStatus } = await req.json();
  if (!bookingId || !["SELECTED", "NOT_SELECTED"].includes(selectionStatus))
    return NextResponse.json({ error: "invalid" }, { status: 400 });

  const b = await prisma.booking.update({
    where: { id: bookingId },
    data: { selectionStatus }
  });
  broadcast({ type: "selection", payload: { bookingId, selectionStatus } });
  return NextResponse.json({ ok: true, booking: b });
}
