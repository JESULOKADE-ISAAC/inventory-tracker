import type { UserRole } from "@/types/db";

// What we store inside the session token. No password hash, ever.
export interface SessionPayload {
  userId: number;
  name: string;
  role: UserRole;
}