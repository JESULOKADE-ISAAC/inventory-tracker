import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { getProducts } from "@/lib/products";

export async function GET() {
  // Defence in depth: the proxy checks too, but every API route checks itself.
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  try {
    const products = await getProducts();
    return NextResponse.json({ products });
  } catch (error) {
    // Details stay in the server log, never in the response.
    console.error("Failed to load products:", error);
    return NextResponse.json({ error: "Could not load products." }, { status: 500 });
  }
}