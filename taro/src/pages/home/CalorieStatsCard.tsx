import { View, Text } from '@tarojs/components';
import { CalorieRing } from '../../components/CalorieRing';
import { ProgressBar } from '../../components/ProgressBar';
import {
  clampProgressPercent,
  formatCaloriesText,
  formatNutrientGramsText
} from '../../utils/nutritionCalc';

interface NutrientInfo {
  name: string;
  value: number;
  target: number;
  fill: string;
}

interface CalorieStatsCardProps {
  calories: {
    consumed: number;
    target: number;
    percentage: number;
  };
  nutrients: NutrientInfo[];
}

export function CalorieStatsCard({ calories, nutrients }: CalorieStatsCardProps) {
  return (
    <View className="stats-card glass-card">
      <View className="stats-main">
        <View className="stats-left">
          <Text className="text-muted stats-label">今日摄入</Text>
          <View className="kcal-row">
            <Text className="text-primary kcal-big">{formatCaloriesText(calories.consumed)}</Text>
            <Text className="text-muted kcal-target">/ {formatCaloriesText(calories.target)}</Text>
            <Text className="text-muted kcal-unit">kcal</Text>
          </View>
          <Text className="range-badge">正常范围</Text>
        </View>
        <CalorieRing percentage={calories.percentage} />
      </View>
      <View className="macro-row">
        {nutrients.map((n) => (
          <View key={n.name} className="macro-cell">
            <Text className="text-muted macro-name">{n.name}</Text>
            <Text className="macro-val">
              {formatNutrientGramsText(n.value)}
              <Text className="text-muted macro-target">/{formatNutrientGramsText(n.target)}g</Text>
            </Text>
            <ProgressBar
              value={n.target > 0 ? clampProgressPercent((n.value / n.target) * 100) : 0}
              colorClass={n.fill}
            />
          </View>
        ))}
      </View>
    </View>
  );
}
