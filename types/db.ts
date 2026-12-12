export type UserRole = "admin" | "staff";
export type MovementType = "in" | "out";

export interface User {
  id: number;
  name: string;
  email: string;
  password_hash: string; // server-side only, never send to the client
  role: UserRole;
  created_at: Date;
}

export interface Item {
  id: number;
  name: string;
  sku: string;
  category: string;
  unit: string;
  quantity: number;
  reorder_level: number;
  created_at: Date;
  updated_at: Date;
}

export interface StockMovement {
  id: number;
  item_id: number;
  user_id: number;
  type: MovementType;
  quantity: number;
  note: string | null;
  created_at: Date;
}