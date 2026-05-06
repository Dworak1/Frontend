import type { KyInstance } from "ky";
import type { Category, LocationItem } from "@/lib/types/api";
import { unwrap } from "./client";

export async function listLocations(api: KyInstance): Promise<LocationItem[]> {
  return unwrap<LocationItem[]>(api.get("locations"));
}

// The backend exposes categories as part of feed/article responses; this is
// a placeholder for a dedicated endpoint if/when one is added.
export async function listCategories(api: KyInstance): Promise<Category[]> {
  return unwrap<Category[]>(api.get("categories"));
}
