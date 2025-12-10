export { authAPI } from './auth';
export type { User, RegisterData, LoginData } from './auth';

export { videosAPI, categoriesAPI } from './videos';
export type { Category, Video, VideoListResponse } from './videos';

export { analyticsAPI } from './analytics';
export type { VideoAnalytics, VideoDetailAnalytics, UserAnalytics, SummaryAnalytics } from './analytics';

export { default as apiClient } from './client';
