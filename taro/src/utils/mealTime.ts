export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export const MEAL_LABELS: Record<MealType, string> = {
  breakfast: '早餐',
  lunch: '午餐',
  dinner: '晚餐',
  snack: '加餐'
};

export function getMealByTime(date = new Date()): MealType {
  const hour = date.getHours();

  if (hour >= 5 && hour < 10) return 'breakfast';
  if (hour >= 10 && hour < 18) return 'lunch';
  if (hour >= 18 && hour < 22) return 'dinner';
  return 'snack';
}

export const MEAL_COLORS: Record<MealType, string> = {
  breakfast: '#FF8B6B',
  lunch: '#34C759',
  dinner: '#7B8FB5',
  snack: '#FF9500'
};

export const MEAL_ICONS: Record<MealType, string> = {
  breakfast: 'coffee',
  lunch: 'utensils',
  dinner: 'moon',
  snack: 'cookie'
};
