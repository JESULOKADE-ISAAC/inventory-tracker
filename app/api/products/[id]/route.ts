import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/guards";
import { deleteProduct, updateProduct } from "@/lib/products";
import { isUniqueViolation } from "@/lib/db";
import { validateProductInput } from "@/lib/validation";

type RouteContext = { params: Promise<{ id: string }> };

function parseId(value: string): number | null {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function PATCH(request: Request, context: RouteContext) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;

  const id = parseId((await context.params).id);
  if (id === null) {
    return NextResponse.json({ error: "Invalid product id." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const result = validateProductInput(body, "edit");
  if (!result.ok) {
    return NextResponse.json({ errors: result.errors }, { status: 400 });
  }

  try {
    const product = await updateProduct(id, result.data);
    if (!product) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }
    return NextResponse.json({ product });
  } catch (error) {
    if (isUniqueViolation(error)) {
      return NextResponse.json(
        { errors: { sku: "This SKU is already used." } },
        { status: 409 }
      );
    }
    console.error("Failed to update product:", error);
    return NextResponse.json({ error: "Could not save the product." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;

  const id = parseId((await context.params).id);
  if (id === null) {
    return NextResponse.json({ error: "Invalid product id." }, { status: 400 });
  }

  try {
    const outcome = await deleteProduct(id);
    if (outcome === "not_found") {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }
    if (outcome === "has_history") {
      return NextResponse.json(
        { error: "This product has stock history, so it cannot be deleted." },
        { status: 409 }
      );
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Failed to delete product:", error);
    return NextResponse.json({ error: "Could not delete the product." }, { status: 500 });
  }
}