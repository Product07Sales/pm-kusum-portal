import { NextResponse } from "next/server";
import { setLocaleCookie } from "@/lib/locale";

export async function POST(req: Request) {
  const { locale } = await req.json().catch(() => ({}));
  if (locale !== "hi" && locale !== "en") return NextResponse.json({ error: "invalid" }, { status: 400 });
  setLocaleCookie(locale);
  return NextResponse.json({ ok: true });
}
