"use client";

import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { validateProductInput } from "@/lib/validation";
import type { FieldErrors } from "@/types/products";

type FieldName = "name" | "sku" | "category" | "unit" | "reorder_level" | "quantity";
export type ProductFormValues = Record<FieldName, string>;

interface ProductFormProps {
  mode: "create" | "edit";
  productId?: number;
  initial?: ProductFormValues;
  currentStock?: string; // edit mode only, e.g. "320 bag"
}

const EMPTY: ProductFormValues = {
  name: "",
  sku: "",
  category: "",
  unit: "",
  reorder_level: "0",
  quantity: "0",
};

// An empty box must fail validation, not silently become 0.
function toNumber(text: string): number {
  return text.trim() === "" ? Number.NaN : Number(text);
}

interface FieldProps {
  id: FieldName;
  label: string;
  value: string;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  error?: string;
  type?: string;
  list?: string;
  hint?: string;
}

function Field({ id, label, value, onChange, error, type = "text", list, hint }: FieldProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm">
        {label}
      </label>
      <input
        id={id}
        name={id}
        type={type}
        value={value}
        onChange={onChange}
        list={list}
        min={type === "number" ? 0 : undefined}
        aria-invalid={error ? true : undefined}
        className="w-full rounded border border-gray-400 bg-transparent px-3 py-2"
      />
      {hint && !error && <p className="mt-1 text-xs text-gray-400">{hint}</p>}
      {error && (
        <p role="alert" className="mt-1 text-xs text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}

export default function ProductForm({
  mode,
  productId,
  initial = EMPTY,
  currentStock,
}: ProductFormProps) {
  const router = useRouter();
  const [values, setValues] = useState<ProductFormValues>(initial);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const field = event.target.name as FieldName;
    setValues((previous) => ({ ...previous, [field]: event.target.value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const payload = {
      name: values.name,
      sku: values.sku,
      category: values.category,
      unit: values.unit,
      reorder_level: toNumber(values.reorder_level),
      quantity: toNumber(values.quantity),
    };

    // Same function the server uses: quick feedback here, real check there.
    const check = validateProductInput(payload, mode);
    if (!check.ok) {
      setErrors(check.errors);
      return;
    }
    setErrors({});
    setSaving(true);

    try {
      const response = await fetch(
        mode === "create" ? "/api/products" : `/api/products/${productId}`,
        {
          method: mode === "create" ? "POST" : "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(check.data),
        }
      );
      if (!response.ok) {
        const data = (await response.json()) as { errors?: FieldErrors; error?: string };
        if (data.errors) setErrors(data.errors);
        else setFormError(data.error ?? "Could not save. Try again.");
        return;
      }
      router.push("/products");
      router.refresh();
    } catch {
      setFormError("Network error. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 max-w-md space-y-4">
      <Field id="name" label="Product name" value={values.name} onChange={handleChange} error={errors.name} />
      <Field id="sku" label="SKU" value={values.sku} onChange={handleChange} error={errors.sku} hint="Letters, numbers and hyphens, e.g. FLR-WHT-50" />
      <Field id="category" label="Category" value={values.category} onChange={handleChange} error={errors.category} list="category-options" />
      <Field id="unit" label="Unit" value={values.unit} onChange={handleChange} error={errors.unit} list="unit-options" />
      <Field id="reorder_level" label="Reorder level" type="number" value={values.reorder_level} onChange={handleChange} error={errors.reorder_level} hint="An alert shows when stock reaches this number or below." />

      {mode === "create" ? (
        <Field id="quantity" label="Opening stock" type="number" value={values.quantity} onChange={handleChange} error={errors.quantity} hint="Recorded as an 'Opening stock' movement." />
      ) : (
        <p className="text-sm text-gray-400">
          Current stock: {currentStock}. Stock changes through stock movements, not this form.
        </p>
      )}

      <datalist id="category-options">
        {["Flour", "Sugar", "Rice", "Molasses", "Spaghetti", "Oil"].map((c) => (
          <option key={c} value={c} />
        ))}
      </datalist>
      <datalist id="unit-options">
        {["bag", "carton", "litre", "kg"].map((u) => (
          <option key={u} value={u} />
        ))}
      </datalist>

      {formError && (
        <p role="alert" className="text-sm text-red-500">
          {formError}
        </p>
      )}

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={saving}
          className="rounded bg-blue-600 px-4 py-2 font-medium text-white disabled:opacity-60"
        >
          {saving ? "Saving..." : mode === "create" ? "Add product" : "Save changes"}
        </button>
        <Link href="/products" className="text-sm underline">
          Cancel
        </Link>
      </div>
    </form>
  );
}