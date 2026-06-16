import type { FoodItem } from '../types/food';
import foodsData from './foods.json';

interface FoodsBundle {
  meta: {
    version: string;
    total: number;
    featuredIds: string[];
    categories: string[];
  };
  foods: FoodItem[];
}

const bundle = foodsData as FoodsBundle;

export const SEARCH_RESULT_LIMIT = 50;

export const foodDatabase: FoodItem[] = bundle.foods;
export const foodCategories: string[] = bundle.meta.categories;
export const featuredFoodIds: string[] = bundle.meta.featuredIds;
export const foodDatabaseMeta = bundle.meta;

const byId = new Map<string, FoodItem>();
const byName = new Map<string, FoodItem>();
const byAlias = new Map<string, FoodItem>();

function scoreFoodMatch(food: FoodItem, q: string): number {
  const name = food.name.toLowerCase();
  if (name === q) return 100;
  if (food.aliases?.some((alias) => alias.toLowerCase() === q)) return 95;
  if (name.startsWith(q)) return 80;
  if (food.aliases?.some((alias) => alias.toLowerCase().startsWith(q))) return 75;
  if (name.includes(q)) return 60;
  if (food.aliases?.some((alias) => alias.toLowerCase().includes(q))) return 55;
  if (food.category.toLowerCase().includes(q)) return 40;
  return 0;
}

for (const food of foodDatabase) {
  byId.set(food.id, food);
  if (!byName.has(food.name)) {
    byName.set(food.name, food);
  }
  for (const alias of food.aliases ?? []) {
    if (!byAlias.has(alias)) {
      byAlias.set(alias, food);
    }
  }
}

export function getFoodById(id: string): FoodItem | undefined {
  return byId.get(id);
}

export function getFoodByName(name: string): FoodItem | undefined {
  return resolveFoodByName(name);
}

export function resolveFoodByName(name: string): FoodItem | undefined {
  const trimmed = name.trim();
  if (!trimmed) return undefined;

  const exact = byName.get(trimmed) ?? byAlias.get(trimmed);
  if (exact) return exact;

  return searchFoods(trimmed, 1)[0];
}

/** 首页精选（默认 12 条） */
export function getFeaturedFoods(limit = 12): FoodItem[] {
  const featured = featuredFoodIds
    .map((id) => byId.get(id))
    .filter((f): f is FoodItem => Boolean(f));
  if (featured.length >= limit) {
    return featured.slice(0, limit);
  }
  return foodDatabase.slice(0, limit);
}

/** 按名称、别名、分类搜索，按相关度排序 */
export function searchFoods(query: string, limit = SEARCH_RESULT_LIMIT): FoodItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  return foodDatabase
    .map((food) => ({ food, score: scoreFoodMatch(food, q) }))
    .filter((entry) => entry.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score || a.food.name.localeCompare(b.food.name, 'zh-CN')
    )
    .slice(0, limit)
    .map((entry) => entry.food);
}

export const foodDatabaseStats = {
  total: foodDatabase.length,
  categories: foodCategories.length,
};
