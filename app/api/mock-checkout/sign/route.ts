import { NextResponse } from "next/server";
import { sign } from "@/lib/sabpaisa";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "bad" }, { status: 400 });
  const signature = sign(body);
  return NextResponse.json({ ...body, signature });
}
