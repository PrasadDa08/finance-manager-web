import api from "./axios";

export const getInsights = (params?: { month?: string }) => {
  return api.get("/api/insights", { params });
};

export const askInsight = (question_id: string) => {
  return api.post("/api/insights/chat", { question_id });
};
  