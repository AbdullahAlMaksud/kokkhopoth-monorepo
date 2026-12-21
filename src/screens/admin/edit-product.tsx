import { notFound } from "next/navigation";
import { checkAccess } from "@/server/access";
import { Screen } from "@/components/admin/screen";
import { product } from "@/lib/products";
import { ProductForm } from "@/components/admin/product-form";
export const metadata = { title: "পণ্য সম্পাদনা" };
export default async function EditProduct({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await checkAccess("/admin/products/" + id + "/edit");
  const item = await product(id, true);
  if (!item) notFound();
  return (
    <Screen section="products">
      <ProductForm item={item} />
    </Screen>
  );
}
