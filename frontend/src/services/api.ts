import axios from "axios";

// Same origin in production (API + UI on one host). Locally Vite proxies /api.
const baseURL = import.meta.env.VITE_API_URL || "/api";

const api = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("intervexa_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const url = err.config?.url || "";
    const isAuthCall = url.includes("/auth/");
    if (err.response?.status === 401 && !isAuthCall) {
      console.error("[INTERVEXA] 401 on", url, err.response?.data);
      const path = window.location.pathname;
      if (path.startsWith("/app")) {
        localStorage.removeItem("intervexa_token");
        localStorage.removeItem("intervexa_user");
        setTimeout(() => {
          window.location.href = "/login";
        }, 800);
      }
    }
    return Promise.reject(err);
  }
);

export default api;

export const register = (data: { username: string; email: string; password: string }) =>
  api.post("/auth/register", data);

export const login = (email: string, password: string) =>
  api.post("/auth/login/json", { email, password });

export const getProfile = () => api.get("/users/me/profile");
export const updateProfile = (data: any) => api.put("/users/me/profile", data);

export const getTopics = () => api.get("/topics/");
export const getMyTopics = () => api.get("/topics/my");
export const toggleTopic = (id: number) => api.post(`/topics/my/${id}/toggle`);

export const startInterview = (data: any) => api.post("/interviews/start", data);
export const submitAnswer = (id: number, data: any) => api.post(`/interviews/${id}/answer`, data);
export const endInterview = (id: number) => api.post(`/interviews/${id}/end`);
export const listInterviews = () => api.get("/interviews/");
export const getReport = (id: number) => api.get(`/interviews/${id}/report`);

export const uploadResume = (file: File) => {
  const form = new FormData();
  form.append("file", file);
  return api.post("/resume/upload", form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};
export const listResumes = () => api.get("/resume/");
export const confirmResume = (id: number, data: any) =>
  api.put(`/resume/${id}/confirm`, { extracted_data: data });
export const deleteResume = (id: number) => api.delete(`/resume/${id}`);

export const getDashboard = () => api.get("/analytics/dashboard");
