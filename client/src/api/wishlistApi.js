import API from "./axios";

export const getWishlist = async (userId) => {
  const { data } = await API.get(`/wishlist/${userId}`);
  return data.wishlist;
};

export const addToWishlistApi = async (payload) => {
  const { data } = await API.post("/wishlist", payload);
  return data;
};

export const removeWishlistApi = async (wishlistId) => {
  const { data } = await API.delete(`/wishlist/${wishlistId}`);
  return data;
};
