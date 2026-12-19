import "server-only";
import { hasStorage, query } from "./db";
import type { Product } from "./catalog";

type Row = Omit<Product, "published"> & { published: number };
function format(row: Row): Product {
  return { ...row, published: !!row.published };
}

export async function catalog(includeDrafts = false, featured = false) {
  if (!hasStorage) return [];
  const rows = await query<Row>(
    "SELECT id,name,type,description,image,price,published FROM products " +
      (includeDrafts ? "" : "WHERE published=1 ") +
      "ORDER BY updated DESC, id" +
      (featured ? " LIMIT 3" : ""),
  );
  return rows.map(format);
}
export async function product(id: string, includeDrafts = false) {
  if (!hasStorage) return;
  const [row] = await query<Row>(
    "SELECT id,name,type,description,image,price,published FROM products WHERE id=$1" +
      (includeDrafts ? "" : " AND published=1"),
    [id],
  );
  return row && format(row);
}
