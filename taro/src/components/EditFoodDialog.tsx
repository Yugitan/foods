import { useEffect, useState } from 'react';
import { View, Text, Input, Button } from '@tarojs/components';
import { Modal } from './Modal';
import { Icon } from './icons';
import { formatCaloriesText, QUICK_WEIGHTS, resolveDailyGoals, scaleNutrients } from '../utils/nutritionCalc';
import { NutrientPreviewGrid } from './NutrientPreviewGrid';
import { loadNutritionGoals } from '../utils/userProfileStorage';
import type { FoodRecord } from '../hooks/useFoodRecords';
import './EditFoodDialog.scss';

interface EditFoodDialogProps {
  food: FoodRecord | null;
  open: boolean;
  onClose: () => void;
  onConfirm: (id: string, newWeight: number) => void;
}

export function EditFoodDialog({ food, open, onClose, onConfirm }: EditFoodDialogProps) {
  const [weight, setWeight] = useState(100);

  useEffect(() => {
    if (food) setWeight(food.weight);
  }, [food]);

  if (!food) return null;

  const per100g = {
    calories: (food.calories / food.weight) * 100,
    carbs: (food.carbs / food.weight) * 100,
    protein: (food.protein / food.weight) * 100,
    fat: (food.fat / food.weight) * 100
  };

  const actualNutrients = scaleNutrients(per100g, weight);
  const dailyGoals = resolveDailyGoals(loadNutritionGoals());

  const handleConfirm = () => {
    if (weight >= 1 && weight <= 9999 && weight !== food.weight) {
      onConfirm(food.id, weight);
      onClose();
    } else if (weight === food.weight) {
      onClose();
    }
  };

  return (
    <Modal open={open} onClose={onClose}>
      <View className="edit-dialog">
        <View className="edit-header">
          <View>
            <Text className="edit-title">编辑 {food.name}</Text>
            <Text className="text-muted edit-sub">
              当前: {food.weight}g · {formatCaloriesText(food.calories)} kcal
            </Text>
          </View>
          <View className="edit-close" onClick={onClose}>
            <Icon name="x" size={36} />
          </View>
        </View>

        <View className="edit-body">
          <Text className="section-title">修改重量</Text>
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
              <Text className="text-muted">修改后的营养</Text>
              <Text className="text-muted preview-sub">按 {weight}g 计算 · 占比指占每日目标</Text>
            </View>
            <NutrientPreviewGrid nutrients={actualNutrients} dailyGoals={dailyGoals} />
          </View>

          {weight !== food.weight && (
            <View className="diff-hint">
              <Text className="text-muted">热量变化</Text>
              <Text
                className={`diff-value ${actualNutrients.calories > food.calories ? 'up' : 'down'}`}
              >
                {actualNutrients.calories > food.calories ? '+' : ''}
                {formatCaloriesText(actualNutrients.calories - food.calories)} kcal
              </Text>
            </View>
          )}

          <View className="dialog-actions">
            <Button className="btn-outline action-btn" onClick={onClose}>
              取消
            </Button>
            <Button
              className="btn-primary action-btn"
              disabled={weight < 1 || weight > 9999}
              onClick={handleConfirm}
            >
              {weight === food.weight ? '关闭' : '确认修改'}
            </Button>
          </View>
        </View>
      </View>
    </Modal>
  );
}
