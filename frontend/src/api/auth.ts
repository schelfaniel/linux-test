import apiClient from './client';

export interface User {
  id: number;
  username: string;
  email: string;
  is_admin: boolean;
  created_at: string;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
}

export interface LoginData {
  username: string;
  password: string;
  remember_me?: boolean;
}

export const authAPI = {
  register: (data: RegisterData) =>
    apiClient.post<{ message: string; user: User }>('/auth/register', data),

  login: (data: LoginData) =>
    apiClient.post<{ message: string; user: User; is_admin: boolean }>('/auth/login', data),

  logout: () =>
    apiClient.post<{ message: string }>('/auth/logout'),

  getCurrentUser: () =>
    apiClient.get<User>('/auth/me'),

  getUser: (userId: number) =>
    apiClient.get<User>(`/auth/users/${userId}`),
};
