// api/terms.ts
import api from "./axios";

export const acceptTerms = () =>
  api.post("/api/terms/accept", { terms_accepted: true });

export const withdrawTerms = () => api.post("/api/terms/withdraw");
