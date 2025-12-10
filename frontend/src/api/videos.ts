import apiClient from './client';

export interface Category {
  id: number;
  name: string;
  description?: string;
  video_count: number;
}

export interface Video {
  id: number;
  title: string;
  description?: string;
  file_size: number;
  duration?: number;
  created_at: string;
  categories: Category[];
  view_count: number;
  uploader: {
    id: number;
    username: string;
  };
}

export interface VideoListResponse {
  videos: Video[];
  total: number;
  pages: number;
  current_page: number;
}

export const videosAPI = {
  getVideos: (page: number = 1, perPage: number = 20, categoryId?: number) =>
    apiClient.get<VideoListResponse>('/videos', {
      params: { page, per_page: perPage, category_id: categoryId },
    }),

  getVideo: (videoId: number) =>
    apiClient.get<Video>(`/videos/${videoId}`),

  uploadVideo: (formData: FormData) =>
    apiClient.post<{ message: string; video: Video }>('/videos', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }),

  updateVideo: (videoId: number, data: Partial<Video>) =>
    apiClient.put<{ message: string; video: Video }>(`/videos/${videoId}`, data),

  deleteVideo: (videoId: number) =>
    apiClient.delete<{ message: string }>(`/videos/${videoId}`),
};

export const categoriesAPI = {
  getCategories: () =>
    apiClient.get<Category[]>('/categories'),

  getCategory: (categoryId: number) =>
    apiClient.get<Category>(`/categories/${categoryId}`),

  createCategory: (data: { name: string; description?: string }) =>
    apiClient.post<{ message: string; category: Category }>('/categories', data),

  updateCategory: (categoryId: number, data: Partial<Category>) =>
    apiClient.put<{ message: string; category: Category }>(`/categories/${categoryId}`, data),

  deleteCategory: (categoryId: number) =>
    apiClient.delete<{ message: string }>(`/categories/${categoryId}`),
};
