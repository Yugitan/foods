import type { NutritionGoals, UserProfile } from '../utils/nutritionCalc';
import type { FoodRecord } from '../hooks/useFoodRecords';

/** 云函数名称（与 cloudfunctions/ 下目录名一致） */
export type CloudFunctionName = 'login' | 'syncUserProfile' | 'syncFoodRecords';

/** login 云函数返回 */
export interface CloudLoginResult {
  openid: string;
  appid: string;
  unionid?: string;
}

/** syncUserProfile 云函数入参 */
export interface CloudSyncUserProfilePayload {
  profile: UserProfile;
  nutritionGoals?: NutritionGoals;
  selectedGoalMode?: string;
}

/** syncUserProfile 云函数返回 */
export interface CloudSyncUserProfileResult {
  ok: boolean;
  updatedAt: number;
}

/** syncFoodRecords 云函数入参 */
export interface CloudSyncFoodRecordsPayload {
  records: FoodRecord[];
  /** 全量覆盖 / 增量追加，预留 */
  mode?: 'replace' | 'merge';
}

/** syncFoodRecords 云函数返回 */
export interface CloudSyncFoodRecordsResult {
  ok: boolean;
  count: number;
  updatedAt: number;
}

/** 云存储上传结果 */
export interface CloudUploadResult {
  fileID: string;
  cloudPath: string;
}

/** 云数据库集合名 */
export const CLOUD_COLLECTIONS = {
  users: 'users',
  foodRecords: 'food_records',
  nutritionGoals: 'nutrition_goals'
} as const;

export type CloudCollectionName = (typeof CLOUD_COLLECTIONS)[keyof typeof CLOUD_COLLECTIONS];
