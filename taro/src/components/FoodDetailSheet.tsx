import { View, Text } from '@tarojs/components';
import { Modal } from './Modal';
import { Icon } from './icons';
import { ProgressBar } from './ProgressBar';
import type { FoodItem } from '../types/food';
import {
  buildNutrientDisplayItems,
  formatCaloriesText,
  formatNutrientGramsText,
  type NutritionGoals
} from '../utils/nutritionCalc';
import './FoodDetailSheet.scss';

interface FoodDetailSheetProps {
  food: FoodItem;
  open: boolean;
  dailyGoals: NutritionGoals;
  onClose: () => void;
  onAddToCart: (food: FoodItem) => void;
}

export function FoodDetailSheet({ food, open, dailyGoals, onClose, onAddToCart }: FoodDetailSheetProps) {
  if (!open) return null;

  const nutrients = buildNutrientDisplayItems(
    {
      calories: food.calories,
      carbs: food.carbs,
      protein: food.protein,
      fat: food.fat
    },
    dailyGoals
  );

  return (
    <Modal open={open} onClose={onClose} placement="bottom">
      <View className="food-detail-sheet" key={food.id}>
        <View className="sheet-header">
          <View className="sheet-close" onClick={onClose}>
            <Icon name="x" size={32} />
          </View>
          <Text className="sheet-title">{food.name}</Text>
          <View className="sheet-meta">
            {food.category ? <Text className="category-badge">{food.category}</Text> : null}
            <Text className="text-muted meta-sub">每 100g 营养 · 占比指占每日目标</Text>
          </View>
          <Text className="text-muted sheet-per100">
            {formatCaloriesText(food.calories)} kcal · 碳水{formatNutrientGramsText(food.carbs)}g · 蛋白质
            {formatNutrientGramsText(food.protein)}g · 脂肪{formatNutrientGramsText(food.fat)}g
          </Text>
        </View>

        <View className="sheet-body">
          <View className="nutrient-cards">
            {nutrients.map((n) => (
              <View key={n.key} className="detail-nutrient-card">
                <View className="detail-nutrient-head">
                  {n.icon ? <Icon name={n.icon} size={28} /> : null}
                  <Text className="text-muted detail-label">{n.name}</Text>
                </View>
                <View className="detail-value-row">
                  <Text className={`detail-value ${n.colorClass}`}>
                    {n.display}
                    <Text className="detail-unit">{n.unit}</Text>
                  </Text>
                  <Text className="text-muted pct">占每日 {n.dailyPercentText}%</Text>
                </View>
                <ProgressBar value={n.progressPercent} colorClass={n.fillClass} />
              </View>
            ))}
          </View>
          <Text className="hint text-muted">
            建议每次 <Text className="text-primary hint-bold">{food.defaultWeight}g</Text>
            ，可按个人需求调整
          </Text>
        </View>

        <View className="sheet-footer">
          <View
            className="btn-primary footer-btn"
            onClick={() => {
              onAddToCart(food);
              onClose();
            }}
          >
            <Text>添加到购物车</Text>
          </View>
          <View className="sheet-bottom-spacer" />
        </View>
      </View>
    </Modal>
  );
}
