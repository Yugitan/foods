export type GoalMode = 'maintain' | 'loss' | 'gain' | 'muscle';

export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'high';

export interface UserProfile {
  name: string;
  /** 用户上传的头像（data URL） */
  avatarUrl?: string;
  weight: number;
  height: number;
  age: number;
  gender: '男' | '女' | '保密' | '';
  activityLevel: ActivityLevel;
}

export interface NutritionGoals {
  calories: number;
  carbs: number;
  protein: number;
  fat: number;
}

export const DEFAULT_USER_PROFILE: UserProfile = {
  name: '健康达人',
  weight: 65,
  height: 165,
  age: 25,
  gender: '女',
  activityLevel: 'light'
};

const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  high: 1.725
};

const PROTEIN_G_PER_KG: Record<GoalMode, number> = {
  maintain: 1.6,
  loss: 1.8,
  gain: 1.6,
  muscle: 2.0
};

const FAT_CALORIE_RATIO = 0.225;

/** Mifflin-St Jeor 基础代谢 BMR */
export function calculateBMR(profile: UserProfile): number {
  const { weight, height, age, gender } = profile;

  if (gender === '男') {
    return 10 * weight + 6.25 * height - 5 * age + 5;
  }
  if (gender === '女') {
    return 10 * weight + 6.25 * height - 5 * age - 161;
  }
  return 10 * weight + 6.25 * height - 5 * age - 78;
}

/** 每日总消耗 TDEE = BMR × 活动系数 */
export function calculateTDEE(profile: UserProfile): number {
  return calculateBMR(profile) * ACTIVITY_MULTIPLIERS[profile.activityLevel];
}

/** 四类目标每日摄入热量 */
export function calculateTargetCalories(tdee: number, mode: GoalMode): number {
  switch (mode) {
    case 'maintain':
      return Math.round(tdee);
    case 'loss':
      return Math.round(Math.max(tdee - 500, tdee - 400));
    case 'gain':
      return Math.round(tdee + 400);
    case 'muscle':
      return Math.round(tdee + 300);
    default:
      return Math.round(tdee);
  }
}

/** 蛋白质按体重、脂肪占 22.5%、剩余热量给碳水 */
export function calculateCaloriesFromMacros(
  macros: Pick<NutritionGoals, 'carbs' | 'protein' | 'fat'>
): number {
  return Math.round(macros.carbs * 4 + macros.protein * 4 + macros.fat * 9);
}

export function calculateMacrosFromCalories(
  calories: number,
  weightKg: number,
  mode: GoalMode
): Pick<NutritionGoals, 'carbs' | 'protein' | 'fat'> {
  if (calories <= 0 || weightKg <= 0) {
    return { carbs: 0, protein: 0, fat: 0 };
  }

  const protein = Math.round(weightKg * PROTEIN_G_PER_KG[mode]);
  const fat = Math.round((calories * FAT_CALORIE_RATIO) / 9);
  const proteinCalories = protein * 4;
  const fatCalories = fat * 9;
  const carbs = Math.max(0, Math.round((calories - proteinCalories - fatCalories) / 4));

  return { protein, fat, carbs };
}

/** 自定义目标：按当前三大营养素比例等比缩放至目标热量 */
export function scaleMacrosToCalories(
  targetCalories: number,
  current: NutritionGoals
): Pick<NutritionGoals, 'carbs' | 'protein' | 'fat'> {
  if (targetCalories <= 0) {
    return { carbs: 0, protein: 0, fat: 0 };
  }

  const currentCalories = calculateCaloriesFromMacros(current);
  if (currentCalories <= 0) {
    return { carbs: 0, protein: 0, fat: 0 };
  }

  const ratio = targetCalories / currentCalories;
  let carbs = Math.round(current.carbs * ratio);
  let protein = Math.round(current.protein * ratio);
  let fat = Math.round(current.fat * ratio);

  const roundedTotal = calculateCaloriesFromMacros({ carbs, protein, fat });
  const diff = targetCalories - roundedTotal;
  if (diff !== 0) {
    carbs = Math.max(0, carbs + Math.round(diff / 4));
  }

  return { carbs, protein, fat };
}

export function calculateNutritionGoals(
  profile: UserProfile,
  mode: GoalMode
): NutritionGoals {
  const tdee = calculateTDEE(profile);
  const calories = calculateTargetCalories(tdee, mode);
  const macros = calculateMacrosFromCalories(calories, profile.weight, mode);
  return { calories, ...macros };
}

export function getDefaultHeightByGender(gender: UserProfile['gender']): number {
  if (gender === '男') return 175;
  if (gender === '女') return 165;
  return 170;
}

export interface NutrientValues {
  calories: number;
  carbs: number;
  protein: number;
  fat: number;
}

export function roundNutrientGrams(value: number): number {
  return Math.round(value * 10) / 10;
}

export function formatNutrientGramsText(value: number): string {
  return roundNutrientGrams(value).toFixed(1);
}

export function formatCaloriesText(value: number): string {
  return String(Math.round(value));
}

export function sumNutrientTotals(
  items: Array<{ calories: number; carbs: number; protein: number; fat: number }>
): NutrientValues {
  const totals = items.reduce(
    (acc, item) => ({
      calories: acc.calories + Math.round(item.calories),
      carbs: acc.carbs + roundNutrientGrams(item.carbs),
      protein: acc.protein + roundNutrientGrams(item.protein),
      fat: acc.fat + roundNutrientGrams(item.fat)
    }),
    { calories: 0, carbs: 0, protein: 0, fat: 0 }
  );
  return {
    calories: Math.round(totals.calories),
    carbs: roundNutrientGrams(totals.carbs),
    protein: roundNutrientGrams(totals.protein),
    fat: roundNutrientGrams(totals.fat)
  };
}
