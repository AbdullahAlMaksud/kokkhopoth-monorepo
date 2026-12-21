import { checkAccess } from "@/server/access";
import { Screen } from "@/components/admin/screen";
import { ProductForm } from "@/components/admin/product-form";
export const metadata = { title: "নতুন পণ্য" };
export default async function AddProduct() {
  await checkAccess("/admin/products/new");
  return (
    <Screen section="products">
      <ProductForm />
    </Screen>
  );
}
