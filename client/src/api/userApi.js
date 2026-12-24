import API from "./axios";

export const getAllUsers = async () => {
  const { data } = await API.get("/users");
  return data.users;
};

export const deleteUser = async (id) => {
  const { data } = await API.delete(`/users/${id}`);
  return data;
};
