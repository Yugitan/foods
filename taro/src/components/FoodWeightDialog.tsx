import { useEffect, useState } from 'react';
import { View, Text, Input } from '@tarojs/components';
import { Modal } from './Modal';
import { Icon } from './icons';
import { getMealByTime, MEAL_LABELS, type MealType } from '../utils/mealTime';
import {
  formatCaloriesText,
  QUICK_WEIGHTS,
  scaleNutrients,
  type NutritionGoals
} from '../utils/nutritionCalc';
import { NutrientPreviewGrid } from './NutrientPreviewGrid';
import type { FoodItem } from '../types/food';
import './FoodWeightDialog.scss';

interface FoodWeightDialogProps {
  food: FoodItem | null;
  open: boolean;
  onClose: () => void;
  initialMeal?: MealType;
  initialWeight?: number;
  dailyGoals: NutritionGoals;
  onConfirm: (food: FoodItem, weight: number, meal: MealType) => void;
}

const MEALS: MealType[] = ['breakfast', 'lunch', 'dinner', 'snack'];

export function FoodWeightDialog({
  food,
  open,
  onClose,
  initialMeal,
  initialWeight,
  dailyGoals,
  onConfirm
}: FoodWeightDialogProps) {
  const [weight, setWeight] = useState(100);
  const [selectedMeal, setSelectedMeal] = useState<MealType>(getMealByTime());

  useEffect(() => {
    if (open && food) {
      setWeight(initialWeight ?? food.defaultWeight);
      setSelectedMeal(initialMeal ?? getMealByTime());
    }
  }, [open, food, initialWeight, initialMeal]);

  if (!food) return null;

  const actualNutrients = scaleNutrients(food, weight);

  const handleConfirm = () => {
    if (weight >= 1 && weight <= 9999) {
      onConfirm(food, weight, selectedMeal);
      onClose();
    }
  };

  return (
    <Modal open={open} onClose={onClose} placement="bottom">
      <View className="weight-dialog">
        <View className="weight-dialog__header">
          <View className="weight-dialog__close" onClick={onClose}>
            <Icon name="x" size={36} />
          </View>
          <Text className="weight-dialog__title">{food.name}</Text>
          <Text className="text-muted">{formatCaloriesText(food.calories)} kcal / 100g</Text>
        </View>

        <View className="weight-dialog__body">
          <Text className="section-title">选择餐段</Text>
          <View className="meal-tabs">
            {MEALS.map((meal) => (
              <View
                key={meal}
                className={`meal-tab ${selectedMeal === meal ? 'active' : ''}`}
                onClick={() => setSelectedMeal(meal)}
              >
                <Text>{MEAL_LABELS[meal]}</Text>
              </View>
            ))}
          </View>

          <Text className="section-title">输入重量</Text>
          <View className="weight-input-wrap">
            <Input
              type="number"
              value={String(weight)}
              onInput={(e) => {
                const num = parseInt(e.detail.value) || 0;
                setWeight(Math.min(9999, Math.max(0, num)));
              }}
              className="weight-input"
            />
            <Text className="weight-unit">g</Text>
          </View>

          <Text className="section-title">快捷选择</Text>
          <View className="quick-grid">
            {QUICK_WEIGHTS.map((w) => (
              <View
                key={w}
                className={`quick-btn ${weight === w ? 'active' : ''}`}
                onClick={() => setWeight(w)}
              >
                <Text>{w}g</Text>
              </View>
            ))}
          </View>

            <View className="nutrient-preview">
              <View className="nutrient-preview__head">
                <Text className="text-muted">营养预览</Text>
                <Text className="text-muted preview-sub">按 {weight}g 计算 · 占比指占每日目标</Text>
              </View>
              <NutrientPreviewGrid nutrients={actualNutrients} dailyGoals={dailyGoals} />
            </View>
        </View>

        <View className="weight-dialog__footer">
          <View className="dialog-actions">
            <View className="btn-outline action-btn" onClick={onClose}>
              <Text>取消</Text>
            </View>
            <View
              className={`btn-primary action-btn ${weight < 1 || weight > 9999 ? 'is-disabled' : ''}`}
              onClick={() => {
                if (weight >= 1 && weight <= 9999) handleConfirm();
              }}
            >
              <Text>确认添加</Text>
            </View>
          </View>
          <View className="weight-dialog__bottom-spacer" />
        </View>
      </View>
    </Modal>
  );
}
