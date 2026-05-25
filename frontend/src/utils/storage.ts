export interface SavedComparison {
  id: number;
  location: string;
  yearA: number;
  yearB: number;
  stat: string;
  statLabel: string;
  hasReport: boolean;
  isFavorite: boolean;
  dateCreated: string;
}

export const getSavedComparisons = (): SavedComparison[] => {
  try {
    return JSON.parse(localStorage.getItem('saved_comparisons') || '[]');
  } catch {
    return [];
  }
};

export const saveComparison = (item: Omit<SavedComparison, 'id' | 'dateCreated'>) => {
  const items = getSavedComparisons();
  const newItem = {
    ...item,
    id: Date.now(),
    dateCreated: new Date().toISOString(),
  };
  localStorage.setItem('saved_comparisons', JSON.stringify([newItem, ...items].slice(0, 20)));
  return newItem;
};

export const deleteComparison = (id: number) => {
  const items = getSavedComparisons().filter(i => i.id !== id);
  localStorage.setItem('saved_comparisons', JSON.stringify(items));
};

export const getUsageStats = () => {
  const items = getSavedComparisons();
  return {
    comparisons: items.length,
    reports: items.filter(i => i.hasReport).length,
    favorites: items.filter(i => i.isFavorite).length,
  };
};
