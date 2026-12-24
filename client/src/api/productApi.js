import API from "./axios";

export const getProducts = async () => {
  const { data } = await API.get("/products");
  return data.products;
};

// Create Product
export const createProduct = async (productData) => {
  const { data } = await API.post("/products", productData);
  return data;
};
// Get Product By MongoDB ID
export const getProductById = async (id) => {
  const { data } = await API.get(`/products/id/${id}`);
  return data.product;
};

// Update Product
export const updateProduct = async (id, productData) => {
  const { data } = await API.put(`/products/${id}`, productData);
  return data;
};

// Delete Product
export const deleteProduct = async (id) => {
  const { data } = await API.delete(`/products/${id}`);
  return data;
};
