export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export const MEAL_LABELS: Record<MealType, string> = {
  breakfast: '早餐',
  lunch: '午餐',
  dinner: '晚餐',
  snack: '加餐'
};

/**
 * 根据当前时间推断默认餐段（与首页问候时段一致）
 * - 05:00–09:59 早餐（早上好）
 * - 10:00–17:59 午餐（上午好 / 中午好 / 下午好）
 * - 18:00–21:59 晚餐（晚上好）
 * - 其余时段 加餐（深夜夜宵等）
 */
export function getMealByTime(date = new Date()): MealType {
  const hour = date.getHours();

  if (hour >= 5 && hour < 10) return 'breakfast';
  if (hour >= 10 && hour < 18) return 'lunch';
  if (hour >= 18 && hour < 22) return 'dinner';
  return 'snack';
}
