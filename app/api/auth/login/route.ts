import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { query } from "@/lib/db";
import { createSessionToken, setSessionCookie } from "@/lib/session";
import type { User } from "@/types/db";

type LoginUser = Pick<User, "id" | "name" | "password_hash" | "role">;

interface LoginBody {
  email?: unknown;
  password?: unknown;
}

export async function POST(request: Request) {
  let body: LoginBody;
  try {
    body = (await request.json()) as LoginBody;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Server-side validation: never trust the browser.
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (!email.includes("@") || email.length > 255 || !password || password.length > 200) {
    return NextResponse.json({ error: "Enter a valid email and password." }, { status: 400 });
  }

  try {
    const users = await query<LoginUser>(
      "SELECT id, name, password_hash, role FROM users WHERE email = $1",
      [email]
    );
    const user = users[0];
    const passwordOk = user ? await bcrypt.compare(password, user.password_hash) : false;

    // Same message for "no such email" and "wrong password", so attackers
    // cannot discover which emails exist.
    if (!user || !passwordOk) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    const token = await createSessionToken({
      userId: user.id,
      name: user.name,
      role: user.role,
    });
    await setSessionCookie(token);
    return NextResponse.json({ role: user.role });
  } catch (error) {
    console.error("Login failed:", error);
    return NextResponse.json({ error: "Something went wrong. Try again." }, { status: 500 });
  }
}