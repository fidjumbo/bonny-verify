import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1";

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20_000,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

// Attach the current access token to requests.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("bv_token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Prevent multiple simultaneous refresh requests.
let refreshPromise = null;

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      originalRequest.url?.includes("/auth/refresh") ||
      originalRequest.url?.includes("/auth/login") ||
      originalRequest.url?.includes("/auth/register") ||
      !localStorage.getItem("bv_token")
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      if (!refreshPromise) {
        refreshPromise = axios
          .post(`${API_BASE_URL}/auth/refresh`, {}, { withCredentials: true })
          .then((response) => {
            const newToken = response.data?.data?.accessToken;

            if (!newToken) {
              throw new Error("Access token missing from refresh response.");
            }

            localStorage.setItem("bv_token", newToken);
            return newToken;
          })
          .finally(() => {
            refreshPromise = null;
          });
      }

      const newToken = await refreshPromise;

      originalRequest.headers = originalRequest.headers || {};
      originalRequest.headers.Authorization = `Bearer ${newToken}`;

      return api(originalRequest);
    } catch (refreshError) {
      localStorage.removeItem("bv_token");
      delete api.defaults.headers.common.Authorization;

      return Promise.reject(refreshError);
    }
  },
);

export function unwrapData(response) {
  const body = response?.data;

  if (body && typeof body === "object" && "data" in body) {
    return body.data;
  }

  return body;
}

export function getErrorMessage(
  error,
  fallback = "Something went wrong. Please try again.",
) {
  const responseData = error?.response?.data;

  return (
    responseData?.message ||
    responseData?.error?.message ||
    (typeof responseData?.error === "string" ? responseData.error : null) ||
    error?.message ||
    fallback
  );
}

export const authApi = {
  register: (payload) => api.post("/auth/register", payload),
  login: (payload) => api.post("/auth/login", payload),
  me: () => api.get("/auth/me"),
  refresh: () => api.post("/auth/refresh"),
  logout: () => api.post("/auth/logout"),
  verifyEmail: (token) => api.get("/auth/verify-email", { params: { token } }),
  forgotPassword: (payload) => api.post("/auth/forgot-password", payload),
  resetPassword: (payload) => api.post("/auth/reset-password", payload),
  changePassword: (payload) => api.patch("/auth/change-password", payload),
};

export const userApi = {
  lookups: () => api.get("/users/lookups"),
  profile: () => api.get("/users/me"),
  profileById: (userId) => api.get(`/users/${userId}`),
  updateProfile: (payload) => api.patch("/users/me", payload),

  uploadProfilePicture: (file) => {
    const formData = new FormData();
    formData.append("profilePicture", file);

    return api.post("/users/me/profile-picture", formData, {
      headers: {
        "Content-Type": undefined,
      },
    });
  },

  uploadCV: (file) => {
    const formData = new FormData();
    formData.append("cv", file);

    return api.post("/users/me/cv", formData, {
      headers: {
        "Content-Type": undefined,
      },
    });
  },
};

export const jobApi = {
  list: (params = {}) => api.get("/jobs", { params }),
  detail: (id) => api.get(`/jobs/${id}`),

  // Existing individual job application
  apply: (id, payload = {}) => api.post(`/jobs/${id}/applications`, payload),

  // New general Job Office application
  createJobOfficeApplication: (payload = {}) =>
    api.post("/jobs/job-office/applications", payload),

  myApplications: (params = {}) =>
    api.get("/jobs/applications/mine", { params }),

  create: (payload) => api.post("/jobs", payload),

  applications: (id, params = {}) =>
    api.get(`/jobs/${id}/applications`, { params }),

  myJobOfficeApplications: (params = {}) =>
    api.get("/jobs/job-office/applications/mine", { params }),

  // Jobs created by the logged-in manager
  myCreatedJobs: (params = {}) => api.get("/jobs/manager/created", { params }),

  // Delete a job
  deleteJob: (id) => api.delete(`/jobs/${id}`),

  // Close a job without deleting its application history
  closeJob: (id) => api.patch(`/jobs/${id}/close`),
};

export const opportunityApi = {
  remove: (id) => api.delete(`/opportunities/${id}`),

  list: (params = {}) => api.get("/opportunities", { params }),

  detail: (id) => api.get(`/opportunities/${id}`),

  create: (payload) => api.post("/opportunities", payload),

  apply: (id, payload = {}) =>
    api.post(`/opportunities/${id}/applications`, payload, {
      headers: {
        "Content-Type": undefined,
      },
    }),

  myApplications: (params = {}) =>
    api.get("/opportunities/applications/mine", { params }),

  mine: (params = {}) => api.get("/opportunities/mine", { params }),

  applications: (id, params = {}) =>
    api.get(`/opportunities/${id}/applications`, { params }),

  acceptApplicant: (applicationId) =>
    api.patch(`/opportunities/applications/${applicationId}/status`, {
      status: "accepted",
    }),
};

export const bookApi = {
  list: (params = {}) => api.get("/books", { params }),
  detail: (id) => api.get(`/books/${id}`),
  create: (payload) => api.post("/books", payload),
  myBooks: (params = {}) => api.get("/books/mine", { params }),
  update: (id, payload) => api.patch(`/books/${id}`, payload),
  remove: (id) => api.delete(`/books/${id}`),
  submit: (id) => api.post(`/books/${id}/submit`),
  adminPending: (params = {}) =>
    api.get("/books/admin/pending", { params }),
  approve: (id) => api.post(`/books/${id}/approve`),
  reject: (id, reason) =>
    api.post(`/books/${id}/reject`, { reason }),
};

export const notificationApi = {
  list: (params = {}) => api.get("/notifications", { params }),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
};

export const complaintApi = {
  list: (params = {}) => api.get("/complaints", { params }),
  create: (payload) => api.post("/complaints", payload),
  mine: (params = {}) => api.get("/complaints/mine", { params }),
};

export const searchApi = {
  search: (params = {}) => api.get("/search", { params }),
};

export const jobOfficeManagerApi = {
  listSubManagers: () => api.get("/job-office/managers/sub-managers"),

  createSubManager: (payload) =>
    api.post("/job-office/managers/sub-managers", payload),

  deactivateSubManager: (id) =>
    api.patch(`/job-office/managers/sub-managers/${id}/deactivate`),
};

export const jobOfficeApi = {
  employedPeople: (params = {}) =>
    api.get("/jobs/job-office/employed", { params }),

  unemployedPeople: (params = {}) =>
    api.get("/jobs/job-office/unemployed", { params }),

  applications: (params = {}) =>
    api.get("/jobs/job-office/applications", { params }),

  updateEmploymentStatus: (userId, employmentStatus) =>
    api.patch(`/jobs/job-office/people/${userId}/employment-status`, {
      employmentStatus,
    }),

  updateApplicationStatus: (applicationId, payload) =>
    api.patch(`/jobs/job-office/applications/${applicationId}/status`, payload),
};

export const supportApi = {
  create: (payload) => api.post("/support", payload),

  mine: () => api.get("/support/mine"),

  detail: (id) => api.get(`/support/${id}`),

  reply: (id, message) => api.post(`/support/${id}/reply`, { message }),

  adminList: (params = {}) => api.get("/support/admin/all", { params }),

  resolve: (id) => api.patch(`/support/admin/${id}/resolve`),
};

export const adminApi = {
  users: (params = {}) => api.get("/admin/users", { params }),

  chairman: () => api.get("/admin/chairman"),

  updateChairman: (payload) => api.patch("/admin/chairman", payload),
};
