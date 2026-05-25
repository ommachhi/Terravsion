import { useAuthStore } from '../store/authStore';
import { useCallback, useEffect } from 'react';
import { apiClient } from '../services/api';

export const useAuth = () => {
  const {
    user,
    isAuthenticated,
    isLoading,
    token,
    setUser,
    setToken,
    setIsAuthenticated,
    setIsLoading,
    logout: logoutStore,
  } = useAuthStore();

  // Load current user on mount
  useEffect(() => {
    const loadUser = async () => {
      if (token) {
        try {
          setIsLoading(true);
          const response = await apiClient.get('/auth/me');
          setUser(response.data);
          setIsAuthenticated(true);
        } catch (error) {
          setToken(null);
          setIsAuthenticated(false);
        } finally {
          setIsLoading(false);
        }
      }
    };
    loadUser();
  }, [token]);

  const login = useCallback(async (email: string, password: string) => {
    try {
      setIsLoading(true);
      const response = await apiClient.post('/auth/login', { email, password });
      setToken(response.data.access_token);
      setUser(response.data.user);
      setIsAuthenticated(true);
    } catch (error: any) {
      console.error('Login error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [setIsLoading, setToken, setUser, setIsAuthenticated]);

  const register = useCallback(async (email: string, password: string, fullName: string) => {
    try {
      setIsLoading(true);
      const response = await apiClient.post('/auth/register', {
        email,
        password,
        full_name: fullName,
      });
      setToken(response.data.access_token);
      setUser(response.data.user);
      setIsAuthenticated(true);
    } catch (error: any) {
      console.error('Register error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [setIsLoading, setToken, setUser, setIsAuthenticated]);

  const logout = useCallback(() => {
    logoutStore();
  }, [logoutStore]);

  return {
    user,
    isAuthenticated,
    isLoading,
    token,
    login,
    register,
    logout,
  };
};
