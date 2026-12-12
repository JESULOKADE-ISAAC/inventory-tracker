import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";

// Reading cookies is per-request data. Your project has Cache Components
// enabled, so that part must sit inside <Suspense>.
async function SessionInfo() {
  const session = await getSession();
  if (!session) redirect("/login");
  return (
    <p className="mt-2">
      Signed in as {session.name} ({session.role})
    </p>
  );
}

export default function DashboardPage() {
  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <Suspense fallback={<p className="mt-2">Loading...</p>}>
        <SessionInfo />
      </Suspense>
    </main>
  );
}