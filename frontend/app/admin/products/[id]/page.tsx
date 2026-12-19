import { Suspense } from "react";
import { EditProduct } from "@/components/admin/product-form";
import { Loading } from "@/components/ui";

export default function EditProductPage({ params }: PageProps<"/admin/products/[id]">) {
  return <Suspense fallback={<Loading />}><EditProduct params={params} /></Suspense>;
}
