import API from "./axios";

export const getAnalytics = async () => {
  const { data } = await API.get("/analytics");
  return data;
};
