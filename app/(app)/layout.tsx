import { Suspense } from "react";
import type { ReactNode } from "react";
import NavBar from "@/components/NavBar";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen">
      {/* Reading cookies is per-request data, so with Cache Components
          it must sit inside Suspense. */}
      <Suspense fallback={<div className="h-[65px] border-b border-gray-700" />}>
        <NavBar />
      </Suspense>
      <div className="mx-auto max-w-5xl">{children}</div>
    </div>
  );
}