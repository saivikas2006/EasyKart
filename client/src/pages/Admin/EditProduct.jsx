import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import AdminLayout from "../../components/Admin/AdminLayout";
import ProductForm from "../../components/Admin/ProductForm";
import { getProductById } from "../../api/productApi";

export default function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);

  useEffect(() => {
    let active = true;
    getProductById(id)
      .then((data) => {
        if (active) setProduct(data);
      })
      .catch(() => {
        if (!active) return;
        toast.error("Could not load product");
        navigate("/admin/products", { replace: true });
      });
    return () => {
      active = false;
    };
  }, [id, navigate]);

  return (
    <AdminLayout>
      <div className="mx-auto max-w-5xl rounded-xl bg-white p-8 shadow-lg">
        <h1 className="mb-8 text-3xl font-bold">Edit Product</h1>
        {product?._id === id ? (
          <ProductForm key={id} product={product} onClose={() => navigate("/admin/products")} />
        ) : (
          <p>Loading product…</p>
        )}
      </div>
    </AdminLayout>
  );
}
