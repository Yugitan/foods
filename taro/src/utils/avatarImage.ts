import Taro from '@tarojs/taro';

const MAX_AVATAR_SIZE_BYTES = 2 * 1024 * 1024;
const AVATAR_FILE_NAME = 'user_avatar.jpg';
const AVATAR_QUALITY = 60;

export function getAvatarFilePath(): string {
  return `${Taro.env.USER_DATA_PATH}/${AVATAR_FILE_NAME}`;
}

export function parseAvatarUrl(avatarUrl?: string): { path: string; cacheKey: string } {
  if (!avatarUrl) return { path: '', cacheKey: 'default' };
  const [path, query = ''] = avatarUrl.split('?');
  return { path, cacheKey: query || path };
}

export function deleteSavedAvatar(): void {
  try {
    Taro.getFileSystemManager().unlinkSync(getAvatarFilePath());
  } catch {
    // ignore missing file
  }
}

function removeFileIfExists(path: string): void {
  try {
    Taro.getFileSystemManager().unlinkSync(path);
  } catch {
    // ignore
  }
}

function copyFile(srcPath: string, destPath: string): Promise<void> {
  return new Promise((resolve, reject) => {
    Taro.getFileSystemManager().copyFile({
      srcPath,
      destPath,
      success: () => resolve(),
      fail: (err) => reject(new Error(err.errMsg || '头像文件复制失败'))
    });
  });
}

function compressImage(src: string): Promise<string> {
  return new Promise((resolve) => {
    Taro.compressImage({
      src,
      quality: AVATAR_QUALITY,
      success: (res) => resolve(res.tempFilePath),
      fail: () => resolve(src)
    });
  });
}

export async function persistAvatarFile(tempFilePath: string): Promise<string> {
  const compressedPath = await compressImage(tempFilePath);
  const destPath = getAvatarFilePath();
  const version = Date.now();

  removeFileIfExists(destPath);
  try {
    await copyFile(compressedPath, destPath);
    return `${destPath}?v=${version}`;
  } catch {
    const saved = await Taro.saveFile({ tempFilePath: compressedPath });
    return `${saved.savedFilePath}?v=${version}`;
  }
}

function ensurePrivacyAuthorized(): Promise<void> {
  return new Promise((resolve, reject) => {
    const requirePrivacy = (Taro as typeof Taro & {
      requirePrivacyAuthorize?: (option: {
        success?: () => void;
        fail?: () => void;
      }) => void;
    }).requirePrivacyAuthorize;

    if (typeof requirePrivacy !== 'function') {
      resolve();
      return;
    }

    requirePrivacy({
      success: () => resolve(),
      fail: () => reject(new Error('需同意隐私政策后才能更换头像'))
    });
  });
}

function pickImageFile(): Promise<string> {
  return ensurePrivacyAuthorized().then(
    () =>
      new Promise((resolve, reject) => {
        Taro.chooseImage({
          count: 1,
          sizeType: ['compressed'],
          sourceType: ['album', 'camera'],
          success: (res) => {
            const tempFilePath = res.tempFilePaths[0];
            if (!tempFilePath) {
              reject(new Error('未选择图片'));
              return;
            }
            resolve(tempFilePath);
          },
          fail: (err) => {
            const msg = err.errMsg || '';
            if (msg.includes('cancel') || msg.includes('取消')) {
              reject(new Error('取消选择'));
              return;
            }
            reject(new Error(msg || '无法打开相册'));
          }
        });
      })
  );
}

export function chooseAvatarImage(onPreview?: (tempPath: string) => void): Promise<string> {
  return pickImageFile().then(async (tempFilePath) => {
    onPreview?.(tempFilePath);
    return persistAvatarFile(tempFilePath);
  });
}
