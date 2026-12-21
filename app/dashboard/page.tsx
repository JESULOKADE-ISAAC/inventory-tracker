import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import LogoutButton from "@/components/LogoutButton";

async function SessionInfo() {
  const session = await getSession();
  if (!session) redirect("/login");
  return (
    <div className="mt-2 flex items-center gap-4">
      <p>
        Signed in as {session.name} ({session.role})
      </p>
      {session.role === "admin" && (
        <Link href="/users" className="text-sm text-blue-500 underline">
          Users
        </Link>
      )}
      <LogoutButton />
    </div>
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