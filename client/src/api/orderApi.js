import API from "./axios";

export const getUserOrders = async (userId) => {
  const { data } = await API.get(`/orders/user/${userId}`);
  return data.orders;
};

export const getOrderById = async (id) => {
  const { data } = await API.get(`/orders/${id}`);
  return data.order;
};

export const getAllOrders = async () => {
  const { data } = await API.get("/orders/admin/all");
  return data.orders;
};

export const updateOrderStatus = async (id, status) => {
  const { data } = await API.put(`/orders/admin/${id}`, { status });
  return data;
};

export const deleteOrder = async (id) => {
  const { data } = await API.delete(`/orders/admin/${id}`);
  return data;
};
