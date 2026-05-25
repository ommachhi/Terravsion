import apiClient from './client'

export const weatherAPI = {
  getCurrentWeather: (query: string) =>
    apiClient.get('/weather/current', { params: { query } }),
}
