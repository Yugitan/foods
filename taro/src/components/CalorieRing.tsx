import { View, Text } from '@tarojs/components';
import './CalorieRing.scss';

interface CalorieRingProps {
  percentage: number;
  sizeRpx?: number;
}

const PROGRESS_COLOR = '#6b8e6f';
const TRACK_COLOR = '#f5f1e8';
const CENTER_COLOR = '#fdfcf8';
const RING_WIDTH_RPX = 16;

export function CalorieRing({ percentage, sizeRpx = 192 }: CalorieRingProps) {
  const clamped = Math.min(100, Math.max(0, percentage));
  const holeSize = sizeRpx - RING_WIDTH_RPX * 2;

  return (
    <View
      className="calorie-ring"
      style={{
        width: `${sizeRpx}rpx`,
        height: `${sizeRpx}rpx`
      }}
    >
      <View
        className="calorie-ring__gradient"
        style={{
          background: `conic-gradient(from 0deg, ${PROGRESS_COLOR} 0%, ${PROGRESS_COLOR} ${clamped}%, ${TRACK_COLOR} ${clamped}%, ${TRACK_COLOR} 100%)`
        }}
      />
      <View
        className="calorie-ring__hole"
        style={{
          width: `${holeSize}rpx`,
          height: `${holeSize}rpx`,
          background: CENTER_COLOR
        }}
      />
      <Text className="text-primary calorie-ring__pct">{Math.round(clamped)}%</Text>
    </View>
  );
}
