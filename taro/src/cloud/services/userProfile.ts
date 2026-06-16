import type { NutritionGoals, UserProfile } from '../../utils/nutritionCalc';
import { callCloudFunction } from '../functions';
import { isCloudEnabled } from '../init';
import type {
  CloudLoginResult,
  CloudSyncUserProfilePayload,
  CloudSyncUserProfileResult
} from '../types';

/** 预留：云登录，获取 openid */
export async function cloudLogin(): Promise<CloudLoginResult | null> {
  if (!isCloudEnabled()) return null;
  return callCloudFunction<CloudLoginResult>('login');
}

/** 预留：上传用户资料与营养目标到云端 */
export async function pushUserProfileToCloud(
  profile: UserProfile,
  options?: {
    nutritionGoals?: NutritionGoals;
    selectedGoalMode?: string;
  }
): Promise<CloudSyncUserProfileResult | null> {
  if (!isCloudEnabled()) return null;

  const payload: CloudSyncUserProfilePayload = {
    profile,
    nutritionGoals: options?.nutritionGoals,
    selectedGoalMode: options?.selectedGoalMode
  };

  return callCloudFunction<CloudSyncUserProfileResult, CloudSyncUserProfilePayload>(
    'syncUserProfile',
    payload
  );
}

/** 预留：从云端拉取用户资料（后续可改为云函数或直接读库） */
export async function pullUserProfileFromCloud(): Promise<UserProfile | null> {
  if (!isCloudEnabled()) return null;
  // TODO: 接入 cloudCollection(CLOUD_COLLECTIONS.users) 或专用云函数
  return null;
}
