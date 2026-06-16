const AVATAR_MAX_EDGE = 256;
const AVATAR_JPEG_QUALITY = 0.82;

/** 压缩图片为适合本地存储的头像 data URL */
export function fileToAvatarDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      try {
        const maxEdge = Math.max(img.width, img.height);
        const scale = maxEdge > AVATAR_MAX_EDGE ? AVATAR_MAX_EDGE / maxEdge : 1;
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('无法处理图片'));
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', AVATAR_JPEG_QUALITY));
      } catch {
        reject(new Error('图片处理失败'));
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('图片加载失败'));
    };

    img.src = objectUrl;
  });
}
