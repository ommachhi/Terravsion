import { create } from 'zustand'

export type ComparisonMode = 'sideBySide' | 'swipe' | 'timeline'

type MapCenter = [number, number]

interface MapLocation {
  lat: number
  lng: number
  zoom: number
}

interface MapStore {
  zoom: number
  center: MapCenter
  location: MapLocation
  selectedComparisonMode: ComparisonMode
  setZoom: (zoom: number) => void
  setCenter: (center: MapCenter) => void
  setLocation: (location: MapLocation) => void
  setComparisonMode: (mode: ComparisonMode) => void
}

const defaultLocation: MapLocation = {
  lat: 22.14,
  lng: 71.75,
  zoom: 13,
}

export const useMapStore = create<MapStore>(set => ({
  zoom: defaultLocation.zoom,
  center: [defaultLocation.lat, defaultLocation.lng],
  location: defaultLocation,
  selectedComparisonMode: 'sideBySide',
  setZoom: zoom =>
    set(state => ({
      zoom,
      location: { ...state.location, zoom },
    })),
  setCenter: center =>
    set(state => ({
      center,
      location: { ...state.location, lat: center[0], lng: center[1] },
    })),
  setLocation: location =>
    set({
      location,
      center: [location.lat, location.lng],
      zoom: location.zoom,
    }),
  setComparisonMode: mode => set({ selectedComparisonMode: mode }),
}))
