import { View, Text } from '@tarojs/components';
import './icons.scss';

export type IconName =
  | 'chevron-left'
  | 'chevron-right'
  | 'chevron-down'
  | 'search'
  | 'plus'
  | 'x'
  | 'check'
  | 'leaf'
  | 'trash'
  | 'edit'
  | 'calendar'
  | 'settings'
  | 'target'
  | 'file'
  | 'user'
  | 'cart'
  | 'coffee'
  | 'utensils'
  | 'moon'
  | 'cookie'
  | 'play'
  | 'camera'
  | 'shield'
  | 'lock'
  | 'eye'
  | 'database'
  | 'alert'
  | 'flame'
  | 'wheat'
  | 'drumstick'
  | 'droplet'
  | 'book'
  | 'weight'
  | 'ruler';

const ICON_CHARS: Record<IconName, string> = {
  'chevron-left': '‹',
  'chevron-right': '›',
  'chevron-down': '⌄',
  search: '⌕',
  plus: '+',
  x: '×',
  check: '✓',
  leaf: '🌿',
  trash: '🗑',
  edit: '✎',
  calendar: '📅',
  settings: '⚙',
  target: '◎',
  file: '📄',
  user: '👤',
  cart: '🛒',
  coffee: '☕',
  utensils: '🍽',
  moon: '🌙',
  cookie: '🍪',
  play: '▶',
  camera: '📷',
  shield: '🛡',
  lock: '🔒',
  eye: '👁',
  database: '💾',
  alert: '⚠',
  flame: '🔥',
  wheat: '🌾',
  drumstick: '🍗',
  droplet: '💧',
  book: '📋',
  weight: '⚖',
  ruler: '📏'
};

interface IconProps {
  name: IconName;
  size?: number;
  className?: string;
  color?: string;
}

export function Icon({ name, size = 40, className = '', color }: IconProps) {
  return (
    <Text
      className={`app-icon ${className}`}
      style={{
        fontSize: `${size}rpx`,
        color: color || 'inherit',
        lineHeight: 1
      }}
    >
      {ICON_CHARS[name]}
    </Text>
  );
}

interface IconBoxProps extends IconProps {
  bg?: string;
}

export function IconBox({ name, size = 36, bg, className = '' }: IconBoxProps) {
  return (
    <View className={`icon-box ${className}`} style={bg ? { background: bg } : undefined}>
      <Icon name={name} size={size} />
    </View>
  );
}
