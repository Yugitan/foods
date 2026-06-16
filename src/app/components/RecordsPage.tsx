import { useState } from 'react';
import { Coffee, Utensils, Moon, Cookie, Trash2, Edit2, Calendar } from 'lucide-react';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Separator } from './ui/separator';
import { format } from 'date-fns';
import { DatePickerSheet } from './DatePickerSheet';
import { EditFoodDialog } from './EditFoodDialog';

interface FoodRecord {
  id: string;
  name: string;
  weight: number;
  calories: number;
  carbs: number;
  protein: number;
  fat: number;
  meal: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  date: string;
  timestamp: number;
}

interface MealRecord {
  meal: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  items: FoodRecord[];
}

interface RecordsPageProps {
  records: FoodRecord[];
  onDeleteRecord: (id: string) => void;
  onUpdateRecord: (id: string, newWeight: number) => void;
}

export function RecordsPage({ records: allRecords, onDeleteRecord, onUpdateRecord }: RecordsPageProps) {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [editingFood, setEditingFood] = useState<FoodRecord | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);

  // 过滤选中日期的记录
  const dateStr = selectedDate.toISOString().split('T')[0];
  const dateRecords = allRecords.filter((r) => r.date === dateStr);

  // 按餐段分组
  const groupedRecords: MealRecord[] = [
    'breakfast',
    'lunch',
    'dinner',
    'snack'
  ].map((meal) => ({
    meal: meal as 'breakfast' | 'lunch' | 'dinner' | 'snack',
    items: dateRecords.filter((r) => r.meal === meal)
  })).filter((group) => group.items.length > 0);


  const mealConfig = {
    breakfast: { icon: Coffee, label: '早餐', color: '#FF8B6B', bgColor: 'bg-[#FF8B6B]' },
    lunch: { icon: Utensils, label: '午餐', color: '#34C759', bgColor: 'bg-[#34C759]' },
    dinner: { icon: Moon, label: '晚餐', color: '#7B8FB5', bgColor: 'bg-[#7B8FB5]' },
    snack: { icon: Cookie, label: '加餐', color: '#FF9500', bgColor: 'bg-[#FF9500]' }
  };

  const getMealTotal = (items: FoodRecord[]) => {
    return items.reduce(
      (acc, item) => ({
        calories: acc.calories + item.calories,
        carbs: acc.carbs + item.carbs,
        protein: acc.protein + item.protein,
        fat: acc.fat + item.fat
      }),
      { calories: 0, carbs: 0, protein: 0, fat: 0 }
    );
  };

  const getTotalStats = () => {
    return groupedRecords.reduce(
      (acc, record) => {
        const mealTotal = getMealTotal(record.items);
        return {
          calories: acc.calories + mealTotal.calories,
          carbs: acc.carbs + mealTotal.carbs,
          protein: acc.protein + mealTotal.protein,
          fat: acc.fat + mealTotal.fat
        };
      },
      { calories: 0, carbs: 0, protein: 0, fat: 0 }
    );
  };

  const handleDeleteItem = (mealIndex: number, itemId: string) => {
    onDeleteRecord(itemId);
  };

  const handleEditItem = (food: FoodRecord) => {
    setEditingFood(food);
    setEditDialogOpen(true);
  };

  const handleConfirmEdit = (id: string, newWeight: number) => {
    onUpdateRecord(id, newWeight);
  };

  const totalStats = getTotalStats();

  return (
    <div className="min-h-full bg-gradient-to-br from-[#E8F0E3] via-[#FDFCF8] to-[#F5F1E8] pb-6">
      {/* 头部 */}
      <div className="px-6 pt-8 pb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">饮食记录</h1>
            <p className="text-sm text-muted-foreground mt-1">查看和管理你的记录</p>
          </div>
          <button
            onClick={() => setDatePickerOpen(true)}
            className="size-10 rounded-full bg-white/60 backdrop-blur-sm flex items-center justify-center hover:bg-white/80 transition-all"
          >
            <Calendar className="size-5 text-foreground" />
          </button>
        </div>

        {/* 日期显示 */}
        <div className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground">
            {format(selectedDate, 'yyyy年MM月dd日')}
          </span>
        </div>
      </div>

      {/* 今日统计卡片 */}
      <div className="px-6 mb-6">
        <Card className="backdrop-blur-lg bg-white/85 border-[#6B8E6F]/15 shadow-lg rounded-3xl p-6 relative overflow-hidden">
          {/* 背景装饰 */}
          <div className="absolute -right-10 -top-10 size-32 rounded-full bg-[#8FBC8F]/10 blur-3xl" />
          <div className="absolute -left-8 -bottom-8 size-28 rounded-full bg-[#9ECFD9]/10 blur-3xl" />

          <div className="relative">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm text-muted-foreground">今日摄入总计</h3>
              <Badge variant="secondary" className="bg-primary/10 text-primary border-none">
                已记录 {groupedRecords.reduce((acc, r) => acc + r.items.length, 0)} 项
              </Badge>
            </div>

            <div className="grid grid-cols-4 gap-2 sm:gap-4">
              <div className="text-center">
                <div className="text-xl sm:text-2xl font-bold text-primary mb-1">{totalStats.calories}</div>
                <div className="text-xs text-muted-foreground">热量 (kcal)</div>
              </div>
              <div className="text-center">
                <div className="text-xl sm:text-2xl font-bold text-[#8FBC8F] mb-1">{totalStats.carbs}</div>
                <div className="text-xs text-muted-foreground">碳水 (g)</div>
              </div>
              <div className="text-center">
                <div className="text-xl sm:text-2xl font-bold text-[#9ECFD9] mb-1">{totalStats.protein}</div>
                <div className="text-xs text-muted-foreground">蛋白质 (g)</div>
              </div>
              <div className="text-center">
                <div className="text-xl sm:text-2xl font-bold text-[#A68A64] mb-1">{totalStats.fat}</div>
                <div className="text-xs text-muted-foreground">脂肪 (g)</div>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* 记录列表 */}
      <div className="px-6 space-y-4">
        {groupedRecords.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="size-24 rounded-full bg-primary/10 flex items-center justify-center mb-6">
              <Coffee className="size-12 text-primary" />
            </div>
            <h3 className="text-lg font-medium text-foreground mb-2">今日还没有记录</h3>
            <p className="text-sm text-muted-foreground text-center max-w-xs">
              去首页添加食材，开始记录你的饮食吧
            </p>
          </div>
        ) : (
          groupedRecords.map((record, mealIndex) => {
            const config = mealConfig[record.meal];
            const MealIcon = config.icon;
            const mealTotal = getMealTotal(record.items);

            return (
              <Card
                key={`${record.meal}-${mealIndex}`}
                className="backdrop-blur-lg bg-white/85 border-[#6B8E6F]/15 rounded-3xl shadow-lg overflow-hidden"
              >
                <div className="p-5">
                  {/* 餐段头部 */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={`size-12 rounded-2xl ${config.bgColor} flex items-center justify-center`}
                      >
                        <MealIcon className="size-6 text-white" />
                      </div>
                      <div>
                        <h3 className="font-bold text-lg text-foreground">{config.label}</h3>
                        <p className="text-xs text-muted-foreground">
                          {record.items.length} 项食材
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-primary">{mealTotal.calories}</div>
                      <div className="text-xs text-muted-foreground">kcal</div>
                    </div>
                  </div>

                  <Separator className="my-4 bg-border/50" />

                  {/* 食材列表 */}
                  <div className="space-y-3">
                    {record.items.map((item) => (
                      <div key={item.id} className="flex items-start justify-between py-2">
                        <div className="flex-1">
                          <div className="font-medium text-foreground mb-1">{item.name}</div>
                          <div className="text-xs text-muted-foreground">
                            {item.weight}g · 碳水{item.carbs}g · 蛋白质{item.protein}g · 脂肪
                            {item.fat}g
                          </div>
                        </div>
                        <div className="flex items-center gap-2 ml-4">
                          <div className="text-right">
                            <div className="font-bold text-primary">{item.calories}</div>
                            <div className="text-xs text-muted-foreground">kcal</div>
                          </div>
                          {/* 操作按钮 */}
                          <div className="flex gap-1">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleEditItem(item)}
                              className="size-8 p-0 rounded-lg hover:bg-primary/10"
                            >
                              <Edit2 className="size-4 text-primary" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleDeleteItem(mealIndex, item.id)}
                              className="size-8 p-0 rounded-lg hover:bg-destructive/10"
                            >
                              <Trash2 className="size-4 text-destructive" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* 餐段小计 */}
                  <div className="mt-4 pt-3 border-t border-border/50">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">本餐小计</span>
                      <div className="flex items-center gap-3 text-xs">
                        <span className="text-[#8FBC8F] font-medium">
                          碳水 {Math.round(mealTotal.carbs)}g
                        </span>
                        <span className="text-[#9ECFD9] font-medium">
                          蛋白质 {Math.round(mealTotal.protein)}g
                        </span>
                        <span className="text-[#A68A64] font-medium">
                          脂肪 {Math.round(mealTotal.fat)}g
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })
        )}
      </div>

      {/* 日期选择器 */}
      <DatePickerSheet
        open={datePickerOpen}
        onClose={() => setDatePickerOpen(false)}
        selectedDate={selectedDate}
        onSelectDate={setSelectedDate}
      />

      {/* 编辑食物对话框 */}
      <EditFoodDialog
        food={editingFood}
        open={editDialogOpen}
        onClose={() => setEditDialogOpen(false)}
        onConfirm={handleConfirmEdit}
      />
    </div>
  );
}
