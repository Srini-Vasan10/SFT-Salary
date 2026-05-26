import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

export const api = axios.create({ baseURL: API });

export const Employees = {
  list: () => api.get("/employees").then((r) => r.data),
  get: (id) => api.get(`/employees/${id}`).then((r) => r.data),
  create: (data) => api.post("/employees", data).then((r) => r.data),
  update: (id, data) => api.put(`/employees/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/employees/${id}`).then((r) => r.data),
};

export const Slips = {
  list: (params = {}) => api.get("/salary-slips", { params }).then((r) => r.data),
  get: (id) => api.get(`/salary-slips/${id}`).then((r) => r.data),
  create: (data) => api.post("/salary-slips", data).then((r) => r.data),
  remove: (id) => api.delete(`/salary-slips/${id}`).then((r) => r.data),
};

export const Company = {
  get: () => api.get("/company").then((r) => r.data),
  update: (data) => api.put("/company", data).then((r) => r.data),
};

export const Dashboard = {
  stats: (month) => api.get("/dashboard/stats", { params: month ? { month } : {} }).then((r) => r.data),
};
