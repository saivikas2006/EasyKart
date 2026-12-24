import API from "./axios";

export const getCategories = async () => {
  const { data } = await API.get("/categories");
  return data.categories;
};

export const createCategory = async (category) => {
  const { data } = await API.post("/categories", category);
  return data.category;
};

export const updateCategory = async (id, category) => {
  const { data } = await API.put(`/categories/${id}`, category);
  return data.category;
};

export const deleteCategory = async (id) => {
  const { data } = await API.delete(`/categories/${id}`);
  return data;
};
