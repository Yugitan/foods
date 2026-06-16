import type { CSSProperties } from 'react';
import { useRef, useState } from 'react';
import { View, Text } from '@tarojs/components';
import { useDidShow, useReady } from '@tarojs/taro';
import { format } from 'date-fns';
import { Icon } from '../../components/icons';
import { getCapsuleAdjacentIconSize, getCapsuleAdjacentStyle } from '../../utils/capsuleLayout';
import { DatePickerSheet } from '../../components/DatePickerSheet';
import { EditFoodDialog } from '../../components/EditFoodDialog';
import { EmptyState } from '../../components/EmptyState';
import { useFoodRecords, type FoodRecord } from '../../hooks/useFoodRecords';
import { MEAL_COLORS, MEAL_ICONS, MEAL_LABELS } from '../../utils/mealTime';
import { scaleNutrients, sumNutrientTotals, formatCaloriesText, formatNutrientGramsText } from '../../utils/nutritionCalc';
import { MealRecordCard } from './MealRecordCard';
import './index.scss';

export default function RecordsPage() {
  const foodRecords = useFoodRecords();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [editingFood, setEditingFood] = useState<FoodRecord | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [calendarStyle, setCalendarStyle] = useState<CSSProperties>(() => getCapsuleAdjacentStyle());
  const [calendarIconSize, setCalendarIconSize] = useState(() => getCapsuleAdjacentIconSize());
  const [cardResetKey, setCardResetKey] = useState(0);
  const isFirstShow = useRef(true);

  const syncCalendarNav = () => {
    setCalendarStyle(getCapsuleAdjacentStyle());
    setCalendarIconSize(getCapsuleAdjacentIconSize());
  };

  useReady(syncCalendarNav);
  useDidShow(() => {
    syncCalendarNav();
    if (isFirstShow.current) {
      isFirstShow.current = false;
      return;
    }
    setCardResetKey((key) => key + 1);
  });

  const dateStr = format(selectedDate, 'yyyy-MM-dd');
  const dateRecords = foodRecords.records.filter((r) => r.date === dateStr);

  const groupedRecords = ['breakfast', 'lunch', 'dinner', 'snack']
    .map((meal) => ({
      meal: meal as FoodRecord['meal'],
      items: dateRecords.filter((r) => r.meal === meal)
    }))
    .filter((group) => group.items.length > 0);

  const getMealTotal = (items: FoodRecord[]) => sumNutrientTotals(items);

  const totalStats = sumNutrientTotals(groupedRecords.flatMap((record) => record.items));

  const handleUpdateRecord = (id: string, newWeight: number) => {
    const record = foodRecords.records.find((r) => r.id === id);
    if (!record) return;
    const per100g = {
      calories: (record.calories / record.weight) * 100,
      carbs: (record.carbs / record.weight) * 100,
      protein: (record.protein / record.weight) * 100,
      fat: (record.fat / record.weight) * 100
    };
    const nutrients = scaleNutrients(per100g, newWeight);
    foodRecords.updateRecord(id, {
      weight: newWeight,
      calories: nutrients.calories,
      carbs: nutrients.carbs,
      protein: nutrients.protein,
      fat: nutrients.fat
    });
  };

  return (
    <View className="records page-gradient">
      <View
        className="capsule-calendar-btn glass-card"
        style={calendarStyle}
        onClick={() => setDatePickerOpen(true)}
      >
        <Icon name="calendar" size={calendarIconSize} />
      </View>

      <View className="records-scroll page-scroll">
        <View className="records-header">
          <View className="header-row">
            <View>
              <Text className="page-title">饮食记录</Text>
              <Text className="text-muted page-sub">查看和管理你的记录</Text>
            </View>
          </View>
          <View className="date-row glass-card" onClick={() => setDatePickerOpen(true)}>
            <View className="back-round date-row-icon">
              <Icon name="calendar" size={32} />
            </View>
            <Text className="date-label">{format(selectedDate, 'yyyy年MM月dd日')}</Text>
            <Icon name="chevron-right" size={28} className="date-chevron" />
          </View>
        </View>

        <View className="stats-card glass-card">
          <View className="stats-head">
            <Text className="text-muted">今日摄入总计</Text>
            <Text className="count-badge">
              已记录 {groupedRecords.reduce((acc, r) => acc + r.items.length, 0)} 项
            </Text>
          </View>
          <View className="stats-grid">
            <View className="stat-cell">
              <Text className="text-primary stat-num">{formatCaloriesText(totalStats.calories)}</Text>
              <Text className="text-muted stat-label">热量 (kcal)</Text>
            </View>
            <View className="stat-cell">
              <Text className="stat-num leaf">{formatNutrientGramsText(totalStats.carbs)}</Text>
              <Text className="text-muted stat-label">碳水 (g)</Text>
            </View>
            <View className="stat-cell">
              <Text className="stat-num sky">{formatNutrientGramsText(totalStats.protein)}</Text>
              <Text className="text-muted stat-label">蛋白质 (g)</Text>
            </View>
            <View className="stat-cell">
              <Text className="stat-num earth">{formatNutrientGramsText(totalStats.fat)}</Text>
              <Text className="text-muted stat-label">脂肪 (g)</Text>
            </View>
          </View>
        </View>

        {groupedRecords.length === 0 ? (
          <EmptyState icon="coffee" title="今日还没有记录" description="去首页添加食材，开始记录你的饮食吧" />
        ) : (
          groupedRecords.map((record) => {
            const mealLabel = MEAL_LABELS[record.meal];
            const mealIcon = MEAL_ICONS[record.meal];
            const mealColor = MEAL_COLORS[record.meal];
            const mealTotal = getMealTotal(record.items);
            return (
              <MealRecordCard
                key={`${record.meal}-${cardResetKey}`}
                mealLabel={mealLabel}
                mealIcon={mealIcon}
                mealColor={mealColor}
                items={record.items}
                mealTotal={mealTotal}
                onEdit={(item) => {
                  setEditingFood(item);
                  setEditDialogOpen(true);
                }}
                onDelete={foodRecords.deleteRecord}
              />
            );
          })
        )}
      </View>

      <DatePickerSheet
        open={datePickerOpen}
        onClose={() => setDatePickerOpen(false)}
        selectedDate={selectedDate}
        onSelectDate={setSelectedDate}
      />
      <EditFoodDialog
        food={editingFood}
        open={editDialogOpen}
        onClose={() => setEditDialogOpen(false)}
        onConfirm={handleUpdateRecord}
      />
    </View>
  );
}
