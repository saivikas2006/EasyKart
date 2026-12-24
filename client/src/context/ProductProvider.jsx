import { getProducts } from "../api/productApi";
import { useList } from "../hooks/useList";
import { ProductContext } from "./ProductContext";

export function ProductProvider({ children }) {
  const { items: products, loading, error, reload: fetchProducts } = useList(getProducts);
  return (
    <ProductContext.Provider value={{ products, loading, error, fetchProducts }}>
      {children}
    </ProductContext.Provider>
  );
}
