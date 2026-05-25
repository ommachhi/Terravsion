import apiClient from './client'

export const authAPI = {
  register: (email: string, password: string, username?: string) =>
    apiClient.post('/auth/register', { email, password, username }),
  
  login: (email: string, password: string) =>
    apiClient.post('/auth/login', { email, password }),
  
  getCurrentUser: () =>
    apiClient.get('/auth/me'),
  
  logout: () =>
    apiClient.post('/auth/logout'),
  
  refreshToken: () =>
    apiClient.post('/auth/refresh'),
}
