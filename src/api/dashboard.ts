import api from "./axios";

export const getDashboard = (params?: { account_id?: number }) => {
  return api.get("/api/dashboard", { params });
};

export const getDailySpendVelocity = () => {
  return api.get("/api/dailyVelocity");
};

export const getCategoryPercentage = () => {
  return api.get("/api/categoryPercentage");
};
