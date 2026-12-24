import API from "./axios";

export const addAddress = async (address) => {
  const { data } = await API.post("/address", address);
  return data.address;
};

export const getAddresses = async () => {
  const { data } = await API.get("/address");
  return data.addresses;
};
