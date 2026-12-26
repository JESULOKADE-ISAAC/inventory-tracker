"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface DeleteProductButtonProps {
  productId: number;
  productName: string;
}

export default function DeleteProductButton({
  productId,
  productName,
}: DeleteProductButtonProps) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function handleDelete() {
    if (!window.confirm(`Delete "${productName}"? This cannot be undone.`)) return;
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch(`/api/products/${productId}`, { method: "DELETE" });
      if (!response.ok) {
        const data = (await response.json()) as { error?: string };
        setMessage(data.error ?? "Could not delete.");
        return;
      }
      router.refresh();
    } catch {
      setMessage("Network error. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleDelete}
        disabled={busy}
        className="text-sm text-red-500 underline disabled:opacity-60"
      >
        {busy ? "Deleting..." : "Delete"}
      </button>
      {message && (
        <p role="alert" className="mt-1 max-w-[200px] text-xs text-red-500">
          {message}
        </p>
      )}
    </div>
  );
}