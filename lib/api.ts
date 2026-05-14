import axios from 'axios';

// 部署到 Zeabur 后替换为真实域名
export const API_BASE = process.env.EXPO_PUBLIC_API_URL || 'https://vibe-showcase.zeabur.app';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 10000,
});

api.interceptors.request.use((config) => {
  // token 从 storage 注入（见 useAuth）
  return config;
});

export default api;

// ---------- Types ----------
export interface Project {
  id: string;
  title: string;
  description: string;
  status: 'DRAFT' | 'BETA' | 'PUBLISHED' | 'ARCHIVED';
  tags: string[];
  screenshots: string[];
  videoUrl?: string;
  webUrl?: string;
  betaUrl?: string;
  downloadUrl?: string;
  viewCount: number;
  feedbackCount: number;
  author: {
    id: string;
    name: string;
    avatar?: string;
    badge?: string;
  };
  createdAt: string;
}

export interface Feedback {
  id: string;
  content: string;
  type: 'BUG' | 'FEATURE' | 'GENERAL';
  author: {
    name: string;
    avatar?: string;
  };
  createdAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  badge?: string;
  bio?: string;
}

// ---------- API Calls ----------
export const fetchProjects = (params?: {
  tag?: string;
  status?: string;
  search?: string;
  page?: number;
}) => api.get<{ projects: Project[]; total: number }>('/api/projects', { params });

export const fetchProject = (id: string) =>
  api.get<Project>(`/api/projects/${id}`);

export const fetchFeatured = () =>
  api.get<{ projects: Project[] }>('/api/featured');

export const fetchFeedbacks = (projectId: string) =>
  api.get<{ feedbacks: Feedback[] }>(`/api/projects/${projectId}/feedbacks`);

export const postFeedback = (projectId: string, data: { content: string; type: string }) =>
  api.post(`/api/projects/${projectId}/feedbacks`, data);

export const fetchDashboard = () =>
  api.get('/api/dashboard');

export const fetchTags = () =>
  api.get<{ tags: { name: string; count: number }[] }>('/api/tags');

export const createProject = (data: Partial<Project>) =>
  api.post<Project>('/api/projects', data);

export const updateProject = (id: string, data: Partial<Project>) =>
  api.patch<Project>(`/api/projects/${id}`, data);
