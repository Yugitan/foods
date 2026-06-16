import Taro from '@tarojs/taro';
import { CloudCallError } from './errors';
import { isCloudEnabled } from './init';
import type { CloudCollectionName } from './types';

export function getCloudDatabase() {
  if (!isCloudEnabled()) {
    throw new CloudCallError('database', '云开发未启用');
  }
  if (!Taro.cloud) {
    throw new CloudCallError('database', 'Taro.cloud 不可用');
  }
  return Taro.cloud.database();
}

/** 获取集合引用，后续可直接 db.collection(name).get() 等 */
export function cloudCollection(name: CloudCollectionName) {
  return getCloudDatabase().collection(name);
}

/**
 * 预留：按 openid 读取用户文档
 * 需在云函数或数据库安全规则中校验权限后再启用
 */
export async function fetchCloudDoc<T>(
  collection: CloudCollectionName,
  docId: string
): Promise<T | null> {
  const res = await cloudCollection(collection).doc(docId).get();
  return (res.data as T) ?? null;
}
