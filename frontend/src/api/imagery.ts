import apiClient from './client'

export const imageryAPI = {
  fetch: (
    latitude: number,
    longitude: number,
    year: number,
    options?: { bboxSizeKm?: number; maxCloudCoverPct?: number }
  ) =>
    apiClient.post('/imagery/fetch', {
      latitude,
      longitude,
      year,
      bbox_size_km: options?.bboxSizeKm ?? 10,
      max_cloud_cover_pct: options?.maxCloudCoverPct ?? 10,
    }),
  
  getById: (id: string) =>
    apiClient.get(`/imagery/${id}`),
  getAvailableYears: (lat: number, lon: number) =>
    apiClient.get('/imagery/available-years', { params: { lat, lon } }),
  getSources: () =>
    apiClient.get('/imagery/sources'),
}
