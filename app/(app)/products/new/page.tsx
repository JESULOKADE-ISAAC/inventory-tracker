import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import ProductForm from "@/components/ProductForm";

async function NewProductContent() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "admin") redirect("/products"); // second check after the proxy
  return <ProductForm mode="create" />;
}

export default function NewProductPage() {
  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold">Add product</h1>
      <Suspense fallback={<p className="mt-2">Loading...</p>}>
        <NewProductContent />
      </Suspense>
    </main>
  );
}