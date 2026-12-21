import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";

async function AdminContent() {
  const session = await getSession();
  if (!session) redirect("/login");
  // Second check, in case the proxy is ever misconfigured.
  if (session.role !== "admin") redirect("/dashboard");
  return <p className="mt-2">Admin-only page. User management comes later.</p>;
}

export default function UsersPage() {
  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold">Users</h1>
      <Suspense fallback={<p className="mt-2">Loading...</p>}>
        <AdminContent />
      </Suspense>
    </main>
  );
}