import type { Item } from "@/types/db";

// An item as shown in the app. is_low_stock is calculated in SQL using
// your schema rule: low stock when quantity <= reorder_level.
export type Product = Item & { is_low_stock: boolean };