import api from "./axios";

export const getInsights = (params?: { month?: string }) => {
  return api.get("/api/insights", { params });
};
