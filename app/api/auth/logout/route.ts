import { NextResponse } from "next/server";
import { clearSessionCookie } from "@/lib/session";

// POST only: a plain link or image on another site cannot log a user out.
export async function POST() {
  await clearSessionCookie();
  return NextResponse.json({ ok: true });
}