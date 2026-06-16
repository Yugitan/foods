import { useState } from 'react';
import { View, Text, Button } from '@tarojs/components';
import { Icon, type IconName } from '../../components/icons';
import { formatCaloriesText, formatNutrientGramsText } from '../../utils/nutritionCalc';
import type { FoodRecord } from '../../hooks/useFoodRecords';
import './MealRecordCard.scss';

interface MealRecordCardProps {
  mealLabel: string;
  mealIcon: IconName;
  mealColor: string;
  items: FoodRecord[];
  mealTotal: {
    calories: number;
    carbs: number;
    protein: number;
    fat: number;
  };
  onEdit: (item: FoodRecord) => void;
  onDelete: (id: string) => void;
}

export function MealRecordCard({
  mealLabel,
  mealIcon,
  mealColor,
  items,
  mealTotal,
  onEdit,
  onDelete
}: MealRecordCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <View className="meal-card glass-card">
      <View
        className={`meal-head${expanded ? ' meal-head--expanded' : ''}`}
        hoverClass="meal-head--active"
        onClick={() => setExpanded((value) => !value)}
      >
        <View className="meal-left">
          <View className="meal-icon" style={{ background: mealColor }}>
            <Icon name={mealIcon} size={32} color="#fff" />
          </View>
          <View className="meal-meta">
            <Text className="meal-title">{mealLabel}</Text>
            <Text className="text-muted meal-count">{items.length} 项食材</Text>
          </View>
        </View>
        <View className="meal-right">
          <View className="meal-kcal">
            <Text className="text-primary meal-kcal-num">{formatCaloriesText(mealTotal.calories)}</Text>
            <Text className="text-muted meal-kcal-unit">kcal</Text>
          </View>
          <View className={`meal-chevron-wrap${expanded ? ' meal-chevron-wrap--expanded' : ''}`}>
            <Icon name="chevron-down" size={24} className="meal-chevron" />
          </View>
        </View>
      </View>

      {expanded ? (
        <View className="meal-body meal-body--enter">
          <View className="divider" />

          {items.map((item) => (
            <View key={item.id} className="record-item">
              <View className="item-info">
                <Text className="item-name">{item.name}</Text>
                <Text className="text-muted item-detail">
                  {item.weight}g · 碳水{formatNutrientGramsText(item.carbs)}g · 蛋白质
                  {formatNutrientGramsText(item.protein)}g · 脂肪{formatNutrientGramsText(item.fat)}g
                </Text>
              </View>
              <View className="item-actions">
                <View className="item-kcal">
                  <Text className="text-primary">{formatCaloriesText(item.calories)}</Text>
                  <Text className="text-muted kcal-sm">kcal</Text>
                </View>
                <Button
                  className="icon-action"
                  onClick={(e) => {
                    e.stopPropagation();
                    onEdit(item);
                  }}
                >
                  <Icon name="edit" size={28} color="#6B8E6F" />
                </Button>
                <Button
                  className="icon-action"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(item.id);
                  }}
                >
                  <Icon name="trash" size={28} color="#C77C5A" />
                </Button>
              </View>
            </View>
          ))}

          <View className="meal-footer">
            <Text className="text-muted footer-label">本餐小计</Text>
            <View className="footer-macros">
              <Text className="leaf">碳水 {formatNutrientGramsText(mealTotal.carbs)}g</Text>
              <Text className="sky">蛋白质 {formatNutrientGramsText(mealTotal.protein)}g</Text>
              <Text className="earth">脂肪 {formatNutrientGramsText(mealTotal.fat)}g</Text>
            </View>
          </View>
        </View>
      ) : null}
    </View>
  );
}
