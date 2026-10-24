import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1";

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20_000,
  headers: { "Content-Type": "application/json" }
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("bv_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Keep the user's current screen intact; AuthContext handles session restoration.
    }
    return Promise.reject(error);
  }
);

export function unwrapData(response) {
  const body = response?.data;
  if (body && typeof body === "object" && "data" in body) return body.data;
  return body;
}

export function getErrorMessage(error, fallback = "Something went wrong. Please try again.") {
  return error?.response?.data?.message || error?.response?.data?.error || error?.message || fallback;
}

export const authApi = {
  register: (payload) => api.post("/auth/register", payload),
  login: (payload) => api.post("/auth/login", payload),
  me: () => api.get("/auth/me")
};

export const userApi = {
  lookups: () => api.get("/users/lookups"),
  profile: () => api.get("/users/me"),
  updateProfile: (payload) => api.patch("/users/me", payload)
};

export const jobApi = {
  list: (params = {}) => api.get("/jobs", { params }),
  detail: (id) => api.get(`/jobs/${id}`),
  apply: (id, payload = {}) => api.post(`/jobs/${id}/applications`, payload),
  myApplications: (params = {}) => api.get("/jobs/applications/mine", { params }),
  create: (payload) => api.post("/jobs", payload),
  applications: (id, params = {}) => api.get(`/jobs/${id}/applications`, { params })
};

export const opportunityApi = {
  list: (params = {}) => api.get("/opportunities", { params }),
  detail: (id) => api.get(`/opportunities/${id}`),
  create: (payload) => api.post("/opportunities", payload),
  apply: (id, payload = {}) => api.post(`/opportunities/${id}/applications`, payload),
  myApplications: (params = {}) => api.get("/opportunities/applications/mine", { params })
};

export const bookApi = {
  list: (params = {}) => api.get("/books", { params }),
  detail: (id) => api.get(`/books/${id}`),
  create: (payload) => api.post("/books", payload)
};

export const notificationApi = {
  list: (params = {}) => api.get("/notifications", { params }),
  markRead: (id) => api.patch(`/notifications/${id}/read`)
};

export const complaintApi = {
  list: (params = {}) => api.get("/complaints", { params }),
  create: (payload) => api.post("/complaints", payload)
};

export const searchApi = {
  search: (params = {}) => api.get("/search", { params })
};