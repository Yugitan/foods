export interface FoodItem {
  id: string;
  name: string;
  calories: number;
  carbs: number;
  protein: number;
  fat: number;
  defaultWeight: number;
  imageKey: string;
  category: string;
  emoji?: string;
  /** 搜索/模板套用的别名，如「沙拉」→ 蔬菜沙拉 */
  aliases?: string[];
}
