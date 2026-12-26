import type { Item } from "@/types/db";

// An item as shown in the app. is_low_stock is calculated in SQL:
// low stock when quantity <= reorder_level.
export type Product = Item & { is_low_stock: boolean };

// What the product form sends.
export interface ProductInput {
  name: string;
  sku: string;
  category: string;
  unit: string;
  reorder_level: number;
  quantity: number; // opening stock; only used when creating
}

export type FieldErrors = Partial<Record<keyof ProductInput, string>>;