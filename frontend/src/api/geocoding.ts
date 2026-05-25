import apiClient from './client'

export const geocodingAPI = {
  searchLocation: (query: string) =>
    apiClient.get('/geocoding/search', { params: { q: query } }),
  
  reverseGeocode: (lat: number, lon: number) =>
    apiClient.get('/geocoding/reverse', { params: { lat, lon } }),
}
