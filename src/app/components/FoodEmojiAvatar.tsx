import { cn } from './ui/utils';
import { resolveFoodEmoji } from '../utils/foodEmoji';
import type { FoodItem } from '../types/food';

interface FoodEmojiAvatarProps {
  food: Pick<FoodItem, 'emoji' | 'name' | 'category' | 'imageKey'>;
  className?: string;
  /** 卡片内大图 / 列表小图 */
  size?: 'card' | 'compact';
}

/**
 * Apple 风格彩色 emoji 展示（系统原生 Emoji 字体，非图片）
 */
export function FoodEmojiAvatar({ food, className, size = 'card' }: FoodEmojiAvatarProps) {
  const emoji = resolveFoodEmoji(food);

  return (
    <div
      className={cn(
        'flex items-center justify-center w-full h-full select-none',
        'bg-gradient-to-br from-[#E8F0E3] via-[#F0F5EC] to-[#F5F1E8]',
        size === 'card' && 'relative overflow-hidden',
        className
      )}
      aria-hidden
    >
      {size === 'card' && (
        <div
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            background:
              'radial-gradient(ellipse 70% 55% at 32% 28%, rgba(255,255,255,0.85) 0%, transparent 65%)',
          }}
        />
      )}
      <span
        role="img"
        aria-label={food.name}
        className={cn(
          'relative leading-none',
          size === 'card' ? 'text-[4.25rem] sm:text-[4.75rem]' : 'text-3xl',
          '[text-shadow:0_2px_12px_rgba(107,142,111,0.18)]'
        )}
        style={{
          fontFamily:
            '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", emoji, sans-serif',
        }}
      >
        {emoji}
      </span>
    </div>
  );
}
