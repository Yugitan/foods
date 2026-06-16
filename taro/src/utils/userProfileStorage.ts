import {
  calculateNutritionGoals,
  DEFAULT_USER_PROFILE,
  type GoalMode,
  type NutritionGoals,
  type UserProfile,
  getDefaultHeightByGender
} from './nutritionCalc';
import { storage } from './storage';
import { deleteSavedAvatar } from './avatarImage';

const USER_PROFILE_KEY = 'user_profile';
const NUTRITION_GOALS_KEY = 'nutrition_goals';
const NUTRITION_GOALS_CUSTOM_KEY = 'nutrition_goals_custom';
const SELECTED_GOAL_MODE_KEY = 'selected_goal_mode';
const ONBOARDING_COMPLETE_KEY = 'onboarding_complete';
const USER_SESSION_KEY = 'user_session';

export const MAX_NICKNAME_LENGTH = 10;

export function normalizeNickname(name: string): string {
  return name.trim().slice(0, MAX_NICKNAME_LENGTH);
}

export function isValidNickname(name: string): boolean {
  const normalized = normalizeNickname(name);
  return normalized.length >= 1 && normalized.length <= MAX_NICKNAME_LENGTH;
}

export function getDisplayName(profile?: UserProfile): string {
  const name = normalizeNickname(profile?.name ?? loadUserProfile().name ?? DEFAULT_USER_PROFILE.name);
  return name || DEFAULT_USER_PROFILE.name;
}

export function loadUserProfile(): UserProfile {
  try {
    const stored = storage.getItem(USER_PROFILE_KEY);
    if (!stored) return { ...DEFAULT_USER_PROFILE };
    const parsed = JSON.parse(stored);
    return {
      ...DEFAULT_USER_PROFILE,
      ...parsed,
      name: normalizeNickname(parsed.name ?? '') || DEFAULT_USER_PROFILE.name,
      avatarUrl: typeof parsed.avatarUrl === 'string' ? parsed.avatarUrl : undefined,
      height: parsed.height ?? getDefaultHeightByGender(parsed.gender ?? ''),
      activityLevel: parsed.activityLevel ?? 'light'
    };
  } catch {
    return { ...DEFAULT_USER_PROFILE };
  }
}

export function saveUserProfile(profile: UserProfile): boolean {
  return storage.setItem(USER_PROFILE_KEY, JSON.stringify(profile));
}

export function saveUserAvatar(avatarUrl: string | undefined): boolean {
  const profile = loadUserProfile();
  return saveUserProfile({
    ...profile,
    avatarUrl: avatarUrl || undefined
  });
}

export function loadNutritionGoals(): NutritionGoals | null {
  try {
    const stored = storage.getItem(NUTRITION_GOALS_KEY);
    if (!stored) return null;
    return JSON.parse(stored);
  } catch {
    return null;
  }
}

export function loadNutritionGoalsCustom(): boolean {
  return storage.getItem(NUTRITION_GOALS_CUSTOM_KEY) === 'true';
}

export function saveNutritionGoals(goals: NutritionGoals, options?: { custom?: boolean }): void {
  storage.setItem(NUTRITION_GOALS_KEY, JSON.stringify(goals));
  if (options?.custom === true) {
    storage.setItem(NUTRITION_GOALS_CUSTOM_KEY, 'true');
  } else if (options?.custom === false) {
    storage.setItem(NUTRITION_GOALS_CUSTOM_KEY, 'false');
  }
}

/** 个人资料变更后，按当前模式重算并覆盖营养目标（清除自定义标记） */
export function refreshNutritionGoalsForProfile(
  profile: UserProfile,
  mode: GoalMode = loadSelectedGoalMode()
): NutritionGoals {
  const goals = calculateNutritionGoals(profile, mode);
  saveNutritionGoals(goals, { custom: false });
  return goals;
}

export function loadSelectedGoalMode(): GoalMode {
  const stored = storage.getItem(SELECTED_GOAL_MODE_KEY);
  if (stored === 'maintain' || stored === 'loss' || stored === 'gain' || stored === 'muscle') {
    return stored;
  }
  return 'loss';
}

export function saveSelectedGoalMode(mode: GoalMode): void {
  storage.setItem(SELECTED_GOAL_MODE_KEY, mode);
}

export function hasCompletedOnboarding(): boolean {
  if (storage.getItem(ONBOARDING_COMPLETE_KEY) === 'true') {
    return true;
  }
  const hasProfile = storage.getItem(USER_PROFILE_KEY) !== null;
  const hasGoals = storage.getItem(NUTRITION_GOALS_KEY) !== null;
  return hasProfile && hasGoals;
}

export function isOnboardingMarkedComplete(): boolean {
  return storage.getItem(ONBOARDING_COMPLETE_KEY) === 'true';
}

export function loadOnboardingComplete(): boolean {
  return hasCompletedOnboarding();
}

export function saveOnboardingComplete(): void {
  markUserLoggedIn();
}

export function isUserLoggedIn(): boolean {
  if (storage.getItem(ONBOARDING_COMPLETE_KEY) === 'true') {
    return true;
  }

  if (storage.getItem(USER_SESSION_KEY) !== null) {
    return true;
  }

  const hasProfile = storage.getItem(USER_PROFILE_KEY) !== null;
  const hasGoals = storage.getItem(NUTRITION_GOALS_KEY) !== null;
  return hasProfile && hasGoals;
}

export function markUserLoggedIn(): void {
  storage.setItem(ONBOARDING_COMPLETE_KEY, 'true');
  storage.setItem(USER_SESSION_KEY, JSON.stringify({ loggedInAt: Date.now() }));
}

/** 自首次登录/完成引导以来的登录天数（含当天） */
export function getLoginDays(): number {
  try {
    const stored = storage.getItem(USER_SESSION_KEY);
    if (!stored) return 1;
    const { loggedInAt } = JSON.parse(stored) as { loggedInAt?: number };
    if (!loggedInAt) return 1;

    const start = new Date(loggedInAt);
    const today = new Date();
    start.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);

    const diffDays = Math.floor((today.getTime() - start.getTime()) / 86_400_000);
    return Math.max(1, diffDays + 1);
  } catch {
    return 1;
  }
}

export function clearUserSession(): void {
  storage.removeItem(ONBOARDING_COMPLETE_KEY);
  storage.removeItem(USER_SESSION_KEY);
  storage.removeItem(USER_PROFILE_KEY);
  storage.removeItem(NUTRITION_GOALS_KEY);
  storage.removeItem(NUTRITION_GOALS_CUSTOM_KEY);
  storage.removeItem(SELECTED_GOAL_MODE_KEY);
  deleteSavedAvatar();
}

export function buildPresetGoalValues(profile: UserProfile): Record<GoalMode, NutritionGoals> {
  return {
    maintain: calculateNutritionGoals(profile, 'maintain'),
    loss: calculateNutritionGoals(profile, 'loss'),
    gain: calculateNutritionGoals(profile, 'gain'),
    muscle: calculateNutritionGoals(profile, 'muscle')
  };
}
