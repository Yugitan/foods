import type { FoodRecord } from '../../hooks/useFoodRecords';
import { callCloudFunction } from '../functions';
import { isCloudEnabled } from '../init';
import type { CloudSyncFoodRecordsPayload, CloudSyncFoodRecordsResult } from '../types';

/** 预留：上传饮食记录到云端 */
export async function pushFoodRecordsToCloud(
  records: FoodRecord[],
  mode: CloudSyncFoodRecordsPayload['mode'] = 'replace'
): Promise<CloudSyncFoodRecordsResult | null> {
  if (!isCloudEnabled()) return null;

  return callCloudFunction<CloudSyncFoodRecordsResult, CloudSyncFoodRecordsPayload>(
    'syncFoodRecords',
    { records, mode }
  );
}

/** 预留：从云端拉取饮食记录 */
export async function pullFoodRecordsFromCloud(): Promise<FoodRecord[] | null> {
  if (!isCloudEnabled()) return null;
  // TODO: 接入 cloudCollection(CLOUD_COLLECTIONS.foodRecords) 或专用云函数
  return null;
}
