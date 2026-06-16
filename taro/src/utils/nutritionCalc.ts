export type GoalMode = 'maintain' | 'loss' | 'gain' | 'muscle';

export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'high';

export interface UserProfile {
  name: string;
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

export function calculateTDEE(profile: UserProfile): number {
  return calculateBMR(profile) * ACTIVITY_MULTIPLIERS[profile.activityLevel];
}

export function calculateTargetCalories(tdee: number, mode: GoalMode): number {
  switch (mode) {
    case 'maintain':
      return Math.round(tdee);
    case 'loss':
      return Math.round(Math.max(tdee - 500, 1200));
    case 'gain':
      return Math.round(tdee + 400);
    case 'muscle':
      return Math.round(tdee + 300);
    default:
      return Math.round(tdee);
  }
}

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

export const QUICK_WEIGHTS = [50, 100, 150, 200];

export interface NutrientValues {
  calories: number;
  carbs: number;
  protein: number;
  fat: number;
}

export function roundNutrientGrams(value: number): number {
  return Math.round(value * 10) / 10;
}

/** 展示用：固定 1 位小数，避免小程序把浮点数渲染成长串 */
export function formatNutrientGramsText(value: number): string {
  return roundNutrientGrams(value).toFixed(1);
}

export function formatCaloriesText(value: number): string {
  return String(Math.round(value));
}

export const FALLBACK_DAILY_GOALS: NutritionGoals = {
  calories: 1800,
  carbs: 150,
  protein: 80,
  fat: 50
};

export function resolveDailyGoals(stored: NutritionGoals | null | undefined): NutritionGoals {
  if (!stored) return { ...FALLBACK_DAILY_GOALS };
  return {
    calories: stored.calories > 0 ? stored.calories : FALLBACK_DAILY_GOALS.calories,
    carbs: stored.carbs > 0 ? stored.carbs : FALLBACK_DAILY_GOALS.carbs,
    protein: stored.protein > 0 ? stored.protein : FALLBACK_DAILY_GOALS.protein,
    fat: stored.fat > 0 ? stored.fat : FALLBACK_DAILY_GOALS.fat
  };
}

/** 营养素占每日目标的百分比（保留 1 位小数） */
export function calcDailyGoalPercent(value: number, dailyTarget: number): number {
  if (dailyTarget <= 0 || value <= 0) return 0;
  return Math.round((value / dailyTarget) * 1000) / 10;
}

export function formatDailyPercentText(percent: number): string {
  return (Math.round(percent * 10) / 10).toFixed(1);
}

export function clampProgressPercent(percent: number): number {
  return Math.min(100, Math.max(0, percent));
}

export type NutrientDisplayKey = keyof NutrientValues;

export interface NutrientDisplayItem {
  key: NutrientDisplayKey;
  name: string;
  display: string;
  unit: string;
  rawValue: number;
  dailyTarget: number;
  dailyPercent: number;
  dailyPercentText: string;
  progressPercent: number;
  colorClass: string;
  fillClass: string;
  icon?: 'flame' | 'wheat' | 'drumstick' | 'droplet';
}

export function buildNutrientDisplayItems(
  nutrients: NutrientValues,
  dailyGoals: NutritionGoals
): NutrientDisplayItem[] {
  const defs: Array<Omit<NutrientDisplayItem, 'display' | 'rawValue' | 'dailyTarget' | 'dailyPercent' | 'dailyPercentText' | 'progressPercent'>> = [
    { key: 'calories', name: '热量', unit: 'kcal', colorClass: 'text-primary', fillClass: 'fill-primary', icon: 'flame' },
    { key: 'carbs', name: '碳水', unit: 'g', colorClass: 'leaf', fillClass: 'fill-leaf', icon: 'wheat' },
    { key: 'protein', name: '蛋白质', unit: 'g', colorClass: 'sky', fillClass: 'fill-sky', icon: 'drumstick' },
    { key: 'fat', name: '脂肪', unit: 'g', colorClass: 'earth', fillClass: 'fill-earth', icon: 'droplet' }
  ];

  return defs.map((def) => {
    const rawValue = nutrients[def.key];
    const dailyTarget = dailyGoals[def.key];
    const dailyPercent = calcDailyGoalPercent(rawValue, dailyTarget);
    return {
      ...def,
      rawValue,
      dailyTarget,
      dailyPercent,
      dailyPercentText: formatDailyPercentText(dailyPercent),
      progressPercent: clampProgressPercent(dailyPercent),
      display: def.key === 'calories' ? formatCaloriesText(rawValue) : formatNutrientGramsText(rawValue)
    };
  });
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

export function scaleNutrients(per100g: NutrientValues, weightGrams: number): NutrientValues {
  return {
    calories: Math.round((per100g.calories * weightGrams) / 100),
    carbs: roundNutrientGrams((per100g.carbs * weightGrams) / 100),
    protein: roundNutrientGrams((per100g.protein * weightGrams) / 100),
    fat: roundNutrientGrams((per100g.fat * weightGrams) / 100)
  };
}

export function calculateBMI(weightKg: number, heightCm: number): number {
  if (heightCm <= 0) return 0;
  return parseFloat((weightKg / ((heightCm / 100) ** 2)).toFixed(1));
}

export function getBMIStatus(bmi: number): { text: string; color: string } {
  if (bmi < 18.5) return { text: '偏瘦', color: '#9ECFD9' };
  if (bmi < 23) return { text: '正常', color: '#8FBC8F' };
  if (bmi < 27.5) return { text: '偏重', color: '#FF9500' };
  return { text: '肥胖', color: '#FF3B30' };
}
