import { useEffect, useState } from "react";
import { getProducts } from "../api/productApi";
import { useList } from "../hooks/useList";
import { useAuth } from "./AuthContext";
import { ProductContext } from "./ProductContext";
import catalog from "../../backend/data/products";

// Use distinct IDs so a sample item can never be mistaken for a database record.
const samples = catalog.map((item) => ({ ...item, _id: "sample-" + item.slug }));

async function publicCatalog() {
  try {
    return await getProducts();
  } catch {
    return null;
  }
}

export function ProductProvider({ children }) {
  const { isLoggedIn } = useAuth();
  const previewAllowed = import.meta.env.PROD && !isLoggedIn;
  const { items, loading, error, reload: fetchProducts } = useList(previewAllowed ? publicCatalog : getProducts);
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    if (!previewAllowed || !loading) return;
    const timer = setTimeout(() => setSlow(true), 2200);
    return () => clearTimeout(timer);
  }, [previewAllowed, loading]);

  const sample = previewAllowed && (items === null || (slow && loading));
  const products = sample ? samples : items || [];
  return (
    <ProductContext.Provider value={{ products, loading: loading && !sample, error, fetchProducts, sample }}>
      {children}
    </ProductContext.Provider>
  );
}
