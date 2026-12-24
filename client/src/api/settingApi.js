import API from "./axios";

export const getSettings = async () => {
  const { data } = await API.get("/settings");
  return data.settings;
};

export const updateSettings = async (settings) => {
  const { data } = await API.put("/settings", settings);
  return data;
};
