import { View } from '@tarojs/components';
import './ProgressBar.scss';

interface ProgressBarProps {
  value: number;
  colorClass?: string;
}

export function ProgressBar({ value, colorClass = 'fill-primary' }: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, value));
  return (
    <View className="progress-track">
      <View className={`progress-fill ${colorClass}`} style={{ width: `${clamped}%` }} />
    </View>
  );
}
