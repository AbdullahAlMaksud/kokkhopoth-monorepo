import { checkAccess, Screen } from "../../screen";
import { ProductForm } from "../form";
export const metadata = { title: "নতুন পণ্য" };
export default async function AddProduct() {
  await checkAccess("/admin/products/new");
  return (
    <Screen section="products">
      <ProductForm />
    </Screen>
  );
}
