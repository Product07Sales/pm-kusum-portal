import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const id = url.searchParams.get("id")?.trim();
  const mobile = url.searchParams.get("mobile")?.trim();
  if (!id && !mobile) return NextResponse.json({ error: "id or mobile required" }, { status: 400 });

  const farmer = await prisma.farmer.findFirst({
    where: id ? { id } : { mobile: mobile! }
  });
  if (!farmer) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json({ farmer });
}
