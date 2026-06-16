import {
  calculateNutritionGoals,
  DEFAULT_USER_PROFILE,
  type GoalMode,
  type NutritionGoals,
  type UserProfile,
  getDefaultHeightByGender
} from './nutritionCalc';

const USER_PROFILE_KEY = 'user_profile';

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
const NUTRITION_GOALS_KEY = 'nutrition_goals';
const NUTRITION_GOALS_CUSTOM_KEY = 'nutrition_goals_custom';
const SELECTED_GOAL_MODE_KEY = 'selected_goal_mode';
const ONBOARDING_COMPLETE_KEY = 'onboarding_complete';
const USER_SESSION_KEY = 'user_session';

export function loadUserProfile(): UserProfile {
  try {
    const stored = localStorage.getItem(USER_PROFILE_KEY);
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

export function saveUserProfile(profile: UserProfile): void {
  localStorage.setItem(USER_PROFILE_KEY, JSON.stringify(profile));
}

/** 仅更新头像并保留其余资料 */
export function saveUserAvatar(avatarUrl: string | undefined): void {
  const profile = loadUserProfile();
  saveUserProfile({
    ...profile,
    avatarUrl: avatarUrl || undefined
  });
}

export function loadNutritionGoals(): NutritionGoals | null {
  try {
    const stored = localStorage.getItem(NUTRITION_GOALS_KEY);
    if (!stored) return null;
    return JSON.parse(stored);
  } catch {
    return null;
  }
}

export function loadNutritionGoalsCustom(): boolean {
  return localStorage.getItem(NUTRITION_GOALS_CUSTOM_KEY) === 'true';
}

export function saveNutritionGoals(goals: NutritionGoals, options?: { custom?: boolean }): void {
  localStorage.setItem(NUTRITION_GOALS_KEY, JSON.stringify(goals));
  if (options?.custom === true) {
    localStorage.setItem(NUTRITION_GOALS_CUSTOM_KEY, 'true');
  } else if (options?.custom === false) {
    localStorage.setItem(NUTRITION_GOALS_CUSTOM_KEY, 'false');
  }
}

export function refreshNutritionGoalsForProfile(
  profile: UserProfile,
  mode: GoalMode = loadSelectedGoalMode()
): NutritionGoals {
  const goals = calculateNutritionGoals(profile, mode);
  saveNutritionGoals(goals, { custom: false });
  return goals;
}

export function loadSelectedGoalMode(): GoalMode {
  const stored = localStorage.getItem(SELECTED_GOAL_MODE_KEY);
  if (stored === 'maintain' || stored === 'loss' || stored === 'gain' || stored === 'muscle') {
    return stored;
  }
  return 'loss';
}

export function saveSelectedGoalMode(mode: GoalMode): void {
  localStorage.setItem(SELECTED_GOAL_MODE_KEY, mode);
}

export function loadOnboardingComplete(): boolean {
  return isUserLoggedIn();
}

export function saveOnboardingComplete(): void {
  markUserLoggedIn();
}

/** 是否已完成引导 / 已登录（可进入首页） */
export function isUserLoggedIn(): boolean {
  if (localStorage.getItem(ONBOARDING_COMPLETE_KEY) === 'true') {
    return true;
  }

  if (localStorage.getItem(USER_SESSION_KEY) !== null) {
    return true;
  }

  // 兼容旧数据：本地已有个人资料与营养目标，视为已登录
  const hasProfile = localStorage.getItem(USER_PROFILE_KEY) !== null;
  const hasGoals = localStorage.getItem(NUTRITION_GOALS_KEY) !== null;
  return hasProfile && hasGoals;
}

/** 引导完成或登录成功后标记会话 */
export function markUserLoggedIn(): void {
  localStorage.setItem(ONBOARDING_COMPLETE_KEY, 'true');
  localStorage.setItem(USER_SESSION_KEY, JSON.stringify({ loggedInAt: Date.now() }));
}

/** 自首次登录/完成引导以来的登录天数（含当天） */
export function getLoginDays(): number {
  try {
    const stored = localStorage.getItem(USER_SESSION_KEY);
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

/** 清除登录态与用户资料（清除数据后回到引导页） */
export function clearUserSession(): void {
  localStorage.removeItem(ONBOARDING_COMPLETE_KEY);
  localStorage.removeItem(USER_SESSION_KEY);
  localStorage.removeItem(USER_PROFILE_KEY);
  localStorage.removeItem(NUTRITION_GOALS_KEY);
  localStorage.removeItem(NUTRITION_GOALS_CUSTOM_KEY);
  localStorage.removeItem(SELECTED_GOAL_MODE_KEY);
}

export function buildPresetGoalValues(profile: UserProfile): Record<GoalMode, NutritionGoals> {
  return {
    maintain: calculateNutritionGoals(profile, 'maintain'),
    loss: calculateNutritionGoals(profile, 'loss'),
    gain: calculateNutritionGoals(profile, 'gain'),
    muscle: calculateNutritionGoals(profile, 'muscle')
  };
}
