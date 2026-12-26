import type { FieldErrors, ProductInput } from "@/types/products";

export type ValidationResult =
  | { ok: true; data: ProductInput }
  | { ok: false; errors: FieldErrors };

const MAX_NUMBER = 1_000_000;
const NUMBER_MESSAGE = "Enter a whole number from 0 to 1,000,000.";

function readText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function isWholeNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value);
}

export function validateProductInput(
  raw: unknown,
  mode: "create" | "edit"
): ValidationResult {
  const body =
    typeof raw === "object" && raw !== null ? (raw as Record<string, unknown>) : {};
  const errors: FieldErrors = {};

  const name = readText(body.name);
  const sku = readText(body.sku).toUpperCase();
  const category = readText(body.category);
  const unit = readText(body.unit);

  if (!name) errors.name = "Name is required.";
  else if (name.length > 150) errors.name = "Name is too long (max 150).";

  if (!sku) errors.sku = "SKU is required.";
  else if (sku.length > 50) errors.sku = "SKU is too long (max 50).";
  else if (!/^[A-Z0-9-]+$/.test(sku)) {
    errors.sku = "Use letters, numbers and hyphens only.";
  }

  if (!category) errors.category = "Category is required.";
  else if (category.length > 50) errors.category = "Category is too long (max 50).";

  if (!unit) errors.unit = "Unit is required.";
  else if (unit.length > 20) errors.unit = "Unit is too long (max 20).";

  const reorderLevel = isWholeNumber(body.reorder_level) ? body.reorder_level : -1;
  if (reorderLevel < 0 || reorderLevel > MAX_NUMBER) {
    errors.reorder_level = NUMBER_MESSAGE;
  }

  // Quantity is only set when creating; edits never touch it.
  const quantity =
    mode === "edit" ? 0 : isWholeNumber(body.quantity) ? body.quantity : -1;
  if (mode === "create" && (quantity < 0 || quantity > MAX_NUMBER)) {
    errors.quantity = NUMBER_MESSAGE;
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  return {
    ok: true,
    data: { name, sku, category, unit, reorder_level: reorderLevel, quantity },
  };
}