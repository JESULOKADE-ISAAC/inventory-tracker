import Link from "next/link";
import { getSession } from "@/lib/session";
import LogoutButton from "@/components/LogoutButton";

// Server component: it reads the session on the server, so the admin-only
// "Users" link is never even sent to staff browsers.
export default async function NavBar() {
  const session = await getSession();
  if (!session) return null;

  return (
    <header className="border-b border-gray-700">
      <nav className="mx-auto flex max-w-5xl items-center justify-between gap-4 p-4">
        <div className="flex items-center gap-6">
          <span className="font-bold">Wichwei Mills</span>
          <Link href="/dashboard" className="text-sm hover:underline">
            Dashboard
          </Link>
          <Link href="/products" className="text-sm hover:underline">
            Products
          </Link>
          {session.role === "admin" && (
            <Link href="/users" className="text-sm hover:underline">
              Users
            </Link>
          )}
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-400">
            {session.name} ({session.role})
          </span>
          <LogoutButton />
        </div>
      </nav>
    </header>
  );
}