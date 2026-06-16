import Taro from '@tarojs/taro';
import { cloudConfig } from '../config/cloud';

let initialized = false;

export function isCloudEnabled(): boolean {
  return cloudConfig.enabled && cloudConfig.envId.trim().length > 0;
}

export function isCloudInitialized(): boolean {
  return initialized;
}

/** App 启动时调用，全局只需一次 */
export function initCloud(): boolean {
  if (initialized) return true;
  if (!isCloudEnabled()) return false;
  if (!Taro.cloud) {
    console.warn('[cloud] 当前环境不支持 Taro.cloud');
    return false;
  }

  Taro.cloud.init({
    env: cloudConfig.envId.trim(),
    traceUser: cloudConfig.traceUser
  });

  initialized = true;
  return true;
}
