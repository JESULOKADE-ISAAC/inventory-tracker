import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { getProductById } from "@/lib/products";
import ProductForm from "@/components/ProductForm";

async function EditProductContent({ params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "admin") redirect("/products");

  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();

  const product = await getProductById(id);
  if (!product) notFound();

  return (
    <ProductForm
      mode="edit"
      productId={product.id}
      currentStock={`${product.quantity.toLocaleString()} ${product.unit}`}
      initial={{
        name: product.name,
        sku: product.sku,
        category: product.category,
        unit: product.unit,
        reorder_level: String(product.reorder_level),
        quantity: String(product.quantity),
      }}
    />
  );
}

export default function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold">Edit product</h1>
      <Suspense fallback={<p className="mt-2">Loading...</p>}>
        <EditProductContent params={params} />
      </Suspense>
    </main>
  );
}