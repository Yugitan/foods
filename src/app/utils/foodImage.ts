/** 开发阶段占位图，接入云存储后可删除 */
const DEV_IMAGE_FALLBACKS: Record<string, string> = {
  'foods/chicken-breast.webp': 'https://images.unsplash.com/photo-1587334274328-64186a80aeee',
  'foods/broccoli.webp': 'https://images.unsplash.com/photo-1684722938218-849f3fb5ddea',
  'foods/brown-rice.webp': 'https://images.unsplash.com/photo-1603799502728-ba79d8d67023',
  'foods/egg.webp': 'https://images.unsplash.com/photo-1760123662234-fed96ff421d4',
  'foods/salmon.webp': 'https://images.unsplash.com/photo-1587334274328-64186a80aeee',
  'foods/oats.webp': 'https://images.unsplash.com/photo-1603799502728-ba79d8d67023',
  'foods/milk.webp': 'https://images.unsplash.com/photo-1587334274328-64186a80aeee',
  'foods/banana.webp': 'https://images.unsplash.com/photo-1760123662234-fed96ff421d4',
  'foods/sweet-potato.webp': 'https://images.unsplash.com/photo-1603799502728-ba79d8d67023',
  'foods/beef.webp': 'https://images.unsplash.com/photo-1587334274328-64186a80aeee',
  'foods/tofu.webp': 'https://images.unsplash.com/photo-1684722938218-849f3fb5ddea',
  'foods/spinach.webp': 'https://images.unsplash.com/photo-1684722938218-849f3fb5ddea'
};

/**
 * 将 imageKey 解析为可访问的图片 URL。
 * 配置 VITE_FOOD_IMAGE_CDN_BASE 后，会从云存储 CDN 拼接完整地址。
 */
export function resolveFoodImageUrl(imageKey: string): string {
  if (/^https?:\/\//.test(imageKey)) {
    return imageKey;
  }

  const base = import.meta.env.VITE_FOOD_IMAGE_CDN_BASE?.replace(/\/$/, '');
  if (base) {
    return `${base}/${imageKey.replace(/^\//, '')}`;
  }

  return DEV_IMAGE_FALLBACKS[imageKey] ?? '';
}
