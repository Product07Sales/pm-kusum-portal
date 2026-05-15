import { NextResponse } from "next/server";
import { clearOfficerSession } from "@/lib/session";

export async function POST(req: Request) {
  clearOfficerSession();
  const url = new URL("/officer/login", req.url);
  return NextResponse.redirect(url, 303);
}
