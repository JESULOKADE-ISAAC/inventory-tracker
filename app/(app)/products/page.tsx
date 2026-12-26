import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { getProducts } from "@/lib/products";

async function ProductsTable() {
  // The proxy already blocks logged-out users; this is the second check.
  const session = await getSession();
  if (!session) redirect("/login");

  const products = await getProducts();
  const lowCount = products.filter((p) => p.is_low_stock).length;

  return (
    <>
      <p className="mt-2 text-sm text-gray-400">
        {products.length} products, {lowCount} low on stock
      </p>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-gray-700 text-gray-400">
              <th className="p-2">Name</th>
              <th className="p-2">SKU</th>
              <th className="p-2">Category</th>
              <th className="p-2 text-right">In stock</th>
              <th className="p-2 text-right">Reorder level</th>
              <th className="p-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr
                key={p.id}
                className={`border-b border-gray-800 ${
                  p.is_low_stock ? "bg-red-950/40" : ""
                }`}
              >
                <td className="p-2 font-medium">{p.name}</td>
                <td className="p-2">{p.sku}</td>
                <td className="p-2">{p.category}</td>
                <td className="p-2 text-right">
                  {p.quantity.toLocaleString()} {p.unit}
                </td>
                <td className="p-2 text-right">
                  {p.reorder_level.toLocaleString()}
                </td>
                <td className="p-2">
                  {p.is_low_stock ? (
                    <span className="rounded bg-red-600 px-2 py-0.5 text-xs font-medium text-white">
                      Low stock
                    </span>
                  ) : (
                    <span className="rounded bg-green-700 px-2 py-0.5 text-xs font-medium text-white">
                      OK
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default function ProductsPage() {
  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold">Products</h1>
      <Suspense fallback={<p className="mt-2">Loading products...</p>}>
        <ProductsTable />
      </Suspense>
    </main>
  );
}