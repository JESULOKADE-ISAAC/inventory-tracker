import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";

async function Welcome() {
  const session = await getSession();
  if (!session) redirect("/login");
  return (
    <p className="mt-2">
      Welcome, {session.name}. Totals and charts arrive in Step 7.
    </p>
  );
}

export default function DashboardPage() {
  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <Suspense fallback={<p className="mt-2">Loading...</p>}>
        <Welcome />
      </Suspense>
    </main>
  );
}