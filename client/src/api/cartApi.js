import API from "./axios";

export const getCart = async (userId) => {
  const { data } = await API.get(`/cart/${userId}`);
  return data.cart;
};

export const addToCart = async (payload) => {
  const { data } = await API.post("/cart", payload);
  return data;
};

export const removeFromCart = async (cartId) => {
  const { data } = await API.delete(`/cart/${cartId}`);
  return data;
};
export const updateCartQuantity = async (cartId, quantity) => {
  const { data } = await API.put(`/cart/${cartId}`, { quantity });
  return data.cart;
};
