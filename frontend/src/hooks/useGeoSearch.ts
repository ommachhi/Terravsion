import { useState, useCallback } from 'react';
import { apiClient } from '../services/api';

interface GeoSearchResult {
  id: string;
  name: string;
  displayName: string;
  latitude: number;
  longitude: number;
  country: string;
}

export const useGeoSearch = () => {
  const [results, setResults] = useState<GeoSearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const search = useCallback(async (query: string) => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      const response = await apiClient.get('/locations/search', {
        params: { q: query },
      });
      setResults(response.data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    results,
    isLoading,
    error,
    search,
  };
};
