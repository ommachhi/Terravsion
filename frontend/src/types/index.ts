export interface User {
  id: string
  email: string
  full_name: string
  is_active: boolean
  plan: 'free' | 'pro'
}

export interface AuthResponse {
  access_token: string
  refresh_token: string
  user: User
}

export interface Comparison {
  id: string
  year_a: number
  year_b: number
  status: 'pending' | 'processing' | 'completed' | 'complete' | 'failed'
  created_at: string
  location_name?: string
  latitude?: number
  longitude?: number
  user_id?: string
  location_id?: string
  image_url_a?: string
  image_url_b?: string
  thumbnail_url?: string
  heatmap_url?: string
  is_public?: boolean
  is_saved?: boolean
  title?: string
  notes?: string
  completed_at?: string
}

export interface AnalysisResult {
  id: string
  comparison_id: string
  urban_growth_pct: number
  vegetation_change_pct: number
  bare_land_change_pct: number
  ai_summary: string
  water_body_change_pct?: number
  water_change_pct?: number
  change_confidence?: number
  confidence_score?: number
  heatmap_url?: string
  change_pixels?: number
  total_pixels?: number
  ndvi_before?: number
  ndvi_after?: number
  change_metrics?: Record<string, number>
  processing_time_seconds?: number
  created_at?: string
}

export interface LocationSearchResult {
  name: string
  latitude: number
  longitude: number
  boundingbox?: [number, number, number, number]
}

export interface Location {
  id: string
  name: string
  display_name: string
  latitude: number
  longitude: number
  country: string
  region: string
  city: string
  osm_place_id: string
  created_at: string
}

export interface Report {
  id: string
  user_id: string
  comparison_id: string
  pdf_url: string
  title: string
  created_at: string
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  limit: number
}
