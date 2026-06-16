import { View, Text } from '@tarojs/components';
import {
  buildNutrientDisplayItems,
  type NutrientValues,
  type NutritionGoals
} from '../utils/nutritionCalc';

interface NutrientPreviewGridProps {
  nutrients: NutrientValues;
  dailyGoals: NutritionGoals;
  showDailyPercent?: boolean;
}

export function NutrientPreviewGrid({
  nutrients,
  dailyGoals,
  showDailyPercent = true
}: NutrientPreviewGridProps) {
  const items = buildNutrientDisplayItems(nutrients, dailyGoals);

  return (
    <View className="nutrient-grid">
      {items.map((item) => (
        <View key={item.key} className="nutrient-cell">
          <Text className="text-muted cell-label">{item.name}</Text>
          <Text className={`cell-value ${item.key === 'calories' ? 'text-primary' : item.colorClass}`}>
            {item.display}
          </Text>
          <Text className="text-muted cell-unit">{item.unit}</Text>
          {showDailyPercent ? (
            <Text className="text-muted cell-pct">占每日 {item.dailyPercentText}%</Text>
          ) : null}
        </View>
      ))}
    </View>
  );
}
