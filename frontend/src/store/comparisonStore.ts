import { create } from 'zustand'

interface ComparisonStore {
  locationName: string
  latitude: number | null
  longitude: number | null
  yearA: number
  yearB: number
  comparisonMode: 'sidebyside' | 'swipe' | 'timeline'
  setLocation: (name: string, lat: number, lon: number) => void
  setYears: (a: number, b: number) => void
  setComparisonMode: (mode: 'sidebyside' | 'swipe' | 'timeline') => void
}

export const useComparisonStore = create<ComparisonStore>(set => ({
  locationName: '',
  latitude: null,
  longitude: null,
  yearA: 2004,
  yearB: 2024,
  comparisonMode: 'sidebyside',
  setLocation: (name, lat, lon) => set({ locationName: name, latitude: lat, longitude: lon }),
  setYears: (a, b) => set({ yearA: a, yearB: b }),
  setComparisonMode: (mode) => set({ comparisonMode: mode }),
}))
