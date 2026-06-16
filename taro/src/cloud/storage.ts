import Taro from '@tarojs/taro';
import { CloudCallError } from './errors';
import { isCloudEnabled } from './init';
import type { CloudUploadResult } from './types';

const AVATAR_CLOUD_DIR = 'avatars';

/** 生成头像云存储路径 */
export function buildAvatarCloudPath(openid: string, ext = 'jpg'): string {
  const safeId = openid.replace(/[^\w-]/g, '_');
  return `${AVATAR_CLOUD_DIR}/${safeId}.${ext}`;
}

/**
 * 预留：上传本地临时文件到云存储
 * @param localPath 本地临时路径（如 chooseImage 返回）
 * @param cloudPath 云存储目标路径
 */
export async function uploadToCloudStorage(
  localPath: string,
  cloudPath: string
): Promise<CloudUploadResult> {
  if (!isCloudEnabled()) {
    throw new CloudCallError('uploadFile', '云开发未启用');
  }
  if (!Taro.cloud) {
    throw new CloudCallError('uploadFile', 'Taro.cloud 不可用');
  }

  const res = await Taro.cloud.uploadFile({
    cloudPath,
    filePath: localPath
  });

  return {
    fileID: res.fileID,
    cloudPath
  };
}

/** 预留：云文件 ID 换临时 HTTPS 链接 */
export async function getCloudTempFileURL(fileID: string): Promise<string> {
  if (!isCloudEnabled() || !Taro.cloud) {
    throw new CloudCallError('getTempFileURL', '云开发未启用');
  }

  const res = await Taro.cloud.getTempFileURL({ fileList: [fileID] });
  const item = res.fileList[0];
  if (!item?.tempFileURL) {
    throw new CloudCallError('getTempFileURL', item?.errMsg || '获取临时链接失败');
  }
  return item.tempFileURL;
}
