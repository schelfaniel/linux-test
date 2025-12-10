import apiClient from './client';

export interface VideoAnalytics {
  video_id: number;
  title: string;
  views: number;
  total_watch_time: number;
  average_watch_time?: number;
}

export interface VideoDetailAnalytics extends VideoAnalytics {
  views_by_date: Array<{ date: string; count: number }>;
}

export interface UserAnalytics {
  user_id: number;
  username: string;
  videos_watched: number;
  total_watch_time: number;
  watches: Array<{ id: number; watched_at: string; watch_duration?: number }>;
}

export interface SummaryAnalytics {
  total_videos: number;
  total_users: number;
  total_views: number;
  total_watch_time: number;
  most_viewed_videos: Array<{ id: number; title: string; views: number }>;
}

export const analyticsAPI = {
  getVideoAnalytics: () =>
    apiClient.get<VideoAnalytics[]>('/analytics/videos'),

  getVideoDetailAnalytics: (videoId: number) =>
    apiClient.get<VideoDetailAnalytics>(`/analytics/videos/${videoId}`),

  getUserAnalytics: (userId: number) =>
    apiClient.get<UserAnalytics>(`/analytics/users/${userId}`),

  getSummaryAnalytics: () =>
    apiClient.get<SummaryAnalytics>('/analytics/summary'),
};
