import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { requireAdmin } from "@/lib/guards";
import { createProduct, getProducts } from "@/lib/products";
import { isUniqueViolation } from "@/lib/db";
import { validateProductInput } from "@/lib/validation";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }
  try {
    const products = await getProducts();
    return NextResponse.json({ products });
  } catch (error) {
    console.error("Failed to load products:", error);
    return NextResponse.json({ error: "Could not load products." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const result = validateProductInput(body, "create");
  if (!result.ok) {
    return NextResponse.json({ errors: result.errors }, { status: 400 });
  }

  try {
    const product = await createProduct(result.data, guard.session.userId);
    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    if (isUniqueViolation(error)) {
      return NextResponse.json(
        { errors: { sku: "This SKU is already used." } },
        { status: 409 }
      );
    }
    console.error("Failed to create product:", error);
    return NextResponse.json({ error: "Could not save the product." }, { status: 500 });
  }
}