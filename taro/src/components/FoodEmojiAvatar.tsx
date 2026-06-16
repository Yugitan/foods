import { Text, View } from '@tarojs/components';
import type { FoodItem } from '../types/food';
import './FoodEmojiAvatar.scss';

const CATEGORY_EMOJI: Record<string, string> = {
  主食: '🍚',
  肉类: '🥩',
  海鲜: '🐟',
  蔬菜: '🥬',
  水果: '🍎',
  蛋类: '🥚',
  豆制品: '🫘',
  乳制品: '🥛',
  坚果: '🥜',
  饮品: '🥤',
  快餐: '🍔',
  甜点: '🍰',
  汤羹: '🍲',
  小吃: '🥟',
  油脂调料: '🫒'
};

interface FoodEmojiAvatarProps {
  food: Pick<FoodItem, 'emoji' | 'name' | 'category' | 'imageKey'>;
  size?: 'card' | 'compact';
  className?: string;
}

export function FoodEmojiAvatar({ food, size = 'card', className = '' }: FoodEmojiAvatarProps) {
  const emoji = food.emoji?.trim() || CATEGORY_EMOJI[food.category] || '🍽️';

  return (
    <View className={`food-emoji ${size} ${className}`}>
      <Text className="food-emoji__char">{emoji}</Text>
    </View>
  );
}
