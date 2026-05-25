import { useQuery } from '@tanstack/react-query'
import { imageryAPI } from '@/api/imagery'

export const useImagery = (latitude: number | null, longitude: number | null, year: number) => {
  return useQuery({
    queryKey: ['imagery', latitude, longitude, year],
    queryFn: () => {
      if (!latitude || !longitude) return null
      return imageryAPI.fetch(latitude, longitude, year)
    },
    enabled: !!latitude && !!longitude,
  })
}

export const useAvailableYears = (latitude: number | null, longitude: number | null) => {
  return useQuery({
    queryKey: ['availableYears', latitude, longitude],
    queryFn: () => {
      if (!latitude || !longitude) return null
      return imageryAPI.getAvailableYears(latitude, longitude)
    },
    enabled: !!latitude && !!longitude,
  })
}
