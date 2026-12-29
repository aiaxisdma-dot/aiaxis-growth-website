export interface FilterablePortfolioItem {
  id: string;
  category: string;
  projectType: 'Demo Project' | 'Concept Study' | 'Client Work';
  title: string;
  summary: string;
  services: string[];
}

export function filterPortfolioItems<T extends FilterablePortfolioItem>(
  items: T[],
  selectedCategory: string,
  selectedType: string = 'All'
): T[] {
  return items.filter((item) => {
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesType = selectedType === 'All' || item.projectType === selectedType;
    return matchesCategory && matchesType;
  });
}

export function extractUniqueCategories<T extends { category: string }>(items: T[]): string[] {
  return ['All', ...Array.from(new Set(items.map((item) => item.category)))];
}
