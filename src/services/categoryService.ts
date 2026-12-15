import { Category } from '@/types';
import { mockCategories } from '@/data/mockData';

const categoryStore: Category[] = mockCategories.map((category) => ({ ...category }));

// API later: GET /api/categories
export async function getCategories(): Promise<Category[]> {
  return [...categoryStore];
}

// API later: PATCH /api/categories/:id  { isActive }
export async function setCategoryActive(categoryId: string, isActive: boolean): Promise<Category> {
  try {
    const category = categoryStore.find((c) => c.id === categoryId);
    if (!category) throw new Error('That category no longer exists.');

    category.isActive = isActive;
    category.updatedAt = new Date().toISOString();

    return { ...category };
  } catch (error) {
    console.error('setCategoryActive failed', error);
    throw error;
  }
}
