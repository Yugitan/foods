import Taro from '@tarojs/taro';
import { CloudCallError } from './errors';
import { isCloudEnabled } from './init';
import type { CloudFunctionName } from './types';

export async function callCloudFunction<TResult, TPayload = Record<string, unknown>>(
  name: CloudFunctionName,
  data?: TPayload
): Promise<TResult> {
  if (!isCloudEnabled()) {
    throw new CloudCallError(name, '云开发未启用');
  }
  if (!Taro.cloud) {
    throw new CloudCallError(name, 'Taro.cloud 不可用');
  }

  try {
    const res = await Taro.cloud.callFunction({
      name,
      data: data ?? {}
    });
    return res.result as TResult;
  } catch (error) {
    const message = error instanceof Error ? error.message : '云函数调用失败';
    throw new CloudCallError(name, message);
  }
}
