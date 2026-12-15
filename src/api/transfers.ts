import api from "./axios";

export const getTransfers = (params?: {
  month?: string;
  page?: number;
  per_page?: number;
}) => {
  return api.get("/api/transfers", { params });
};

export const createTransfers = (data: {
  from_account_id: number;
  to_account_id: number;
  amount: number;
  note?: string;
  transfer_date: string;
}) => {
  return api.post("/api/transfers", data);
};

export const getTransfer = (id: number) => {
  return api.get(`/api/transfers/${id}`);
};

export const updateTransfers = (
  id: number,
  data: {
    from_account_id: number;
    to_account_id: number;
    amount: number;
    note?: string;
    transfer_date: string;
  },
) => {
  return api.put(`/api/transfers/${id}`, data);
};

export const deleteTransfer = (id: number) => {
  return api.delete(`/api/transfers/${id}`);
};
