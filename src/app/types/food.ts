export interface FoodItem {
  id: string;
  name: string;
  calories: number;
  carbs: number;
  protein: number;
  fat: number;
  defaultWeight: number;
  /** 云存储对象路径，如 foods/chicken-breast.webp；展示以 emoji 为主 */
  imageKey: string;
  category: string;
  /** Apple 风格展示 emoji；未填时由 inferFoodEmoji 根据名称/分类自动生成 */
  emoji?: string;
  aliases?: string[];
}
