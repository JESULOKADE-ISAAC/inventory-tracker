import { NextResponse } from "next/server";
import { pool } from "@/lib/db";

export async function GET() {
  try {
    const result = await pool.query<{ now: Date }>("SELECT NOW() AS now");
    return NextResponse.json({
      status: "ok",
      database: "connected",
      time: result.rows[0].now,
    });
  } catch (error) {
    // Log details on the server only; never send internals to the client.
    console.error("Database health check failed:", error);
    return NextResponse.json(
      { status: "error", database: "unreachable" },
      { status: 500 }
    );
  }
}