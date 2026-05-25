export const COLORS = {
  primary: '#4ade80',
  secondary: '#818cf8',
  accent: '#f87171',
  warning: '#fbbf24',
  success: '#10b981',
  error: '#ef4444',
};

export const YEARS = Array.from({ length: 41 }, (_, i) => 1984 + i);

export const LAND_USE_CATEGORIES = [
  'Urban',
  'Vegetation',
  'Water',
  'Bare Land',
  'Agricultural',
  'Other',
];

export const COMPARISON_MODES = [
  { id: 'sideBySide', label: 'Side by Side' },
  { id: 'swipe', label: 'Swipe' },
  { id: 'timeline', label: 'Timeline' },
] as const;

export const API_LIMITS = {
  FREE: 1000,
  PRO: 10000,
} as const;
