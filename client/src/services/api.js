import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api",
});

export const uploadResume = (file, onUploadProgress) => {
  const formData = new FormData();
  formData.append("resume", file);

  return api.post("/upload-resume", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
    onUploadProgress,
  });
};

export const analyzeMatch = (payload) => api.post("/analyze-match", payload);
export const getResultById = (id) => api.get(`/results/${id}`);
export const getHistory = () => api.get("/history");

export default api;
