import { useState, useMemo, useRef, useEffect } from 'react';
import { Search, Plus, X } from 'lucide-react';
import { UserAvatar } from './UserAvatar';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { FoodWeightDialog } from './FoodWeightDialog';
import { ShoppingCart } from './ShoppingCart';
import { FoodDetailSheet } from './FoodDetailSheet';
import { getDisplayName, loadNutritionGoals, loadUserProfile } from '../utils/userProfileStorage';
import {
  getFeaturedFoods,
  getFoodByName,
  searchFoods,
} from '../data/foodRepository';
import { FoodEmojiAvatar } from './FoodEmojiAvatar';
import type { CartItem } from '../hooks/useShoppingCart';
import type { FoodItem } from '../types/food';
import { getMealByTime, type MealType } from '../utils/mealTime';
import { cn } from './ui/utils';

interface DailyStats {
  calories: number;
  carbs: number;
  protein: number;
  fat: number;
}

interface FoodRecordItem {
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

interface HomePageProps {
  profileVersion?: number;
  onNavigateToProfile: () => void;
  todayStats: DailyStats;
  onAddRecords: (records: any[]) => void;
  todayRecords: FoodRecordItem[];
  cartItems: CartItem[];
  onAddCartItem: (item: CartItem) => void;
  onRemoveCartItem: (id: string) => void;
  onUpdateCartItem: (id: string, patch: Partial<Omit<CartItem, 'id'>>) => void;
  onClearCart: () => void;
}

export function HomePage({
  profileVersion = 0,
  onNavigateToProfile,
  todayStats,
  onAddRecords,
  todayRecords: todayRecordsData,
  cartItems,
  onAddCartItem,
  onRemoveCartItem,
  onUpdateCartItem,
  onClearCart,
}: HomePageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const searchSentinelRef = useRef<HTMLDivElement>(null);
  const [searchPinned, setSearchPinned] = useState(false);

  useEffect(() => {
    const sentinel = searchSentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      ([entry]) => setSearchPinned(!entry.isIntersecting),
      { threshold: [0, 1] }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogInitialMeal, setDialogInitialMeal] = useState<MealType | undefined>();
  const [dialogInitialWeight, setDialogInitialWeight] = useState<number | undefined>();
  const [editingCartItemId, setEditingCartItemId] = useState<string | null>(null);
  const [detailSheetOpen, setDetailSheetOpen] = useState(false);

  const FEATURED_FOOD_COUNT = 12;

  // 无搜索时展示精选 12 条；搜索时查完整食物库（600+ 条，按相关度排序）
  const filteredFoods = useMemo(() => {
    if (!searchQuery.trim()) {
      return getFeaturedFoods(FEATURED_FOOD_COUNT);
    }
    return searchFoods(searchQuery);
  }, [searchQuery]);

  const nutritionGoals = useMemo(() => loadNutritionGoals(), [profileVersion]);
  const userProfile = useMemo(() => loadUserProfile(), [profileVersion]);
  const displayName = useMemo(() => getDisplayName(userProfile), [userProfile]);
  const caloriesTarget = nutritionGoals?.calories ?? 1800;

  const calories = {
    consumed: Math.round(todayStats.calories),
    target: caloriesTarget,
    percentage: caloriesTarget > 0 ? (todayStats.calories / caloriesTarget) * 100 : 0
  };

  const nutrients = [
    {
      name: '碳水',
      value: Math.round(todayStats.carbs),
      target: nutritionGoals?.carbs ?? 150,
      color: 'bg-[#8FBC8F]',
      unit: 'g'
    },
    {
      name: '蛋白质',
      value: Math.round(todayStats.protein),
      target: nutritionGoals?.protein ?? 80,
      color: 'bg-[#9ECFD9]',
      unit: 'g'
    },
    {
      name: '脂肪',
      value: Math.round(todayStats.fat),
      target: nutritionGoals?.fat ?? 50,
      color: 'bg-[#A68A64]',
      unit: 'g'
    }
  ];

  // 获取本周日期数据
  const today = new Date();
  const currentDayOfWeek = today.getDay() === 0 ? 6 : today.getDay() - 1; // 周日是0，转换为6

  // 计算本周一到周日的日期
  const weekDays = useMemo(() => {
    const days = [];
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - currentDayOfWeek);

    for (let i = 0; i < 7; i++) {
      const day = new Date(startOfWeek);
      day.setDate(startOfWeek.getDate() + i);
      days.push({
        label: ['一', '二', '三', '四', '五', '六', '日'][i],
        date: day.getDate(),
        isToday: i === currentDayOfWeek
      });
    }
    return days;
  }, [currentDayOfWeek]);

  // 格式化当前日期
  const formattedDate = useMemo(() => {
    const weekDayNames = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    const month = today.getMonth() + 1;
    const date = today.getDate();
    const weekDay = weekDayNames[today.getDay()];
    return `${month}月${date}日 · ${weekDay}`;
  }, []);

  // 获取问候语
  const greeting = useMemo(() => {
    const hour = today.getHours();
    if (hour < 6) return '夜深了';
    if (hour < 9) return '早上好';
    if (hour < 12) return '上午好';
    if (hour < 14) return '中午好';
    if (hour < 18) return '下午好';
    if (hour < 22) return '晚上好';
    return '夜深了';
  }, []);

  // 按餐段分组今日记录
  const mealLabels: Record<string, string> = {
    breakfast: '早餐',
    lunch: '午餐',
    dinner: '晚餐',
    snack: '加餐'
  };

  const todayRecordsByMeal = useMemo(() => {
    const grouped: Record<string, FoodRecordItem[]> = {
      breakfast: [],
      lunch: [],
      dinner: [],
      snack: []
    };

    todayRecordsData.forEach((record) => {
      if (grouped[record.meal]) {
        grouped[record.meal].push(record);
      }
    });

    return Object.entries(grouped)
      .filter(([_, items]) => items.length > 0)
      .map(([meal, items]) => ({
        meal: mealLabels[meal],
        mealType: meal as 'breakfast' | 'lunch' | 'dinner' | 'snack',
        items: items,
        total: items.reduce((sum, item) => sum + item.calories, 0)
      }));
  }, [todayRecordsData]);

  const mealColors: Record<string, string> = {
    breakfast: '#FF8B6B',
    lunch: '#34C759',
    dinner: '#7B8FB5',
    snack: '#FF9500'
  };

  // 处理添加食物到购物车
  const handleAddToCart = (food: FoodItem) => {
    setEditingCartItemId(null);
    setSelectedFood(food);
    setDialogInitialMeal(getMealByTime());
    setDialogInitialWeight(food.defaultWeight);
    setDialogOpen(true);
  };

  const closeWeightDialog = () => {
    setDialogOpen(false);
    setEditingCartItemId(null);
    setDialogInitialWeight(undefined);
  };

  const handleConfirmWeight = (food: FoodItem, weight: number, meal: MealType) => {
    const actualNutrients = {
      calories: Math.round((food.calories * weight) / 100),
      carbs: parseFloat(((food.carbs * weight) / 100).toFixed(1)),
      protein: parseFloat(((food.protein * weight) / 100).toFixed(1)),
      fat: parseFloat(((food.fat * weight) / 100).toFixed(1)),
    };

    if (editingCartItemId) {
      onUpdateCartItem(editingCartItemId, {
        name: food.name,
        weight,
        meal,
        ...actualNutrients,
      });
      setEditingCartItemId(null);
      return;
    }

    onAddCartItem({
      id: `${food.id}-${Date.now()}`,
      name: food.name,
      weight,
      meal,
      ...actualNutrients,
    });
  };

  const handleRemoveFromCart = (id: string) => {
    onRemoveCartItem(id);
  };

  const handleClearCart = () => {
    if (confirm('确定要清空购物车吗?')) {
      onClearCart();
    }
  };

  const handleSubmitCart = () => {
    const today = new Date().toISOString().split('T')[0];
    const newRecords = cartItems.map((item) => ({
      name: item.name,
      weight: item.weight,
      calories: item.calories,
      carbs: item.carbs,
      protein: item.protein,
      fat: item.fat,
      meal: item.meal ?? getMealByTime(),
      date: today
    }));

    onAddRecords(newRecords);
    onClearCart();
  };

  const handleEditCartItem = (id: string) => {
    const item = cartItems.find((i) => i.id === id);
    if (!item) return;

    const originalFood = getFoodByName(item.name);
    if (!originalFood) return;

    setEditingCartItemId(id);
    setSelectedFood(originalFood);
    setDialogInitialMeal(item.meal);
    setDialogInitialWeight(item.weight);
    setDialogOpen(true);
  };

  return (
    <div className="min-h-full bg-gradient-to-br from-[#E8F0E3] via-[#FDFCF8] to-[#F5F1E8] pb-6">
      {/* 头部 */}
      <div className="px-6 pt-8 pb-4">
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-sm text-muted-foreground">{formattedDate}</p>
            <h1 className="text-2xl font-medium text-foreground mt-1">
              {greeting}，{displayName}
            </h1>
          </div>
          <button
            type="button"
            onClick={onNavigateToProfile}
            className="size-10 shrink-0 rounded-full p-0 overflow-hidden border-2 border-primary/20 hover:border-primary/40 transition-colors flex items-center justify-center bg-primary/20"
            aria-label="进入我的"
          >
            <UserAvatar
              key={userProfile.avatarUrl ?? 'default'}
              avatarUrl={userProfile.avatarUrl}
              name={userProfile.name}
              className="size-full"
            />
          </button>
        </div>

        {/* 周历 */}
        <div className="flex justify-between mb-6 min-w-0">
          {weekDays.map((day, index) => (
            <div
              key={index}
              className={`flex flex-col items-center gap-1.5 ${
                day.isToday ? 'text-primary' : 'text-muted-foreground'
              }`}
            >
              <span className="text-xs font-medium">{day.label}</span>
              <div
                className={`size-7 rounded-full flex items-center justify-center text-xs font-medium transition-all ${
                  day.isToday
                    ? 'bg-primary text-white'
                    : 'bg-transparent'
                }`}
              >
                {day.date}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 热量进度主卡片 */}
      <div className="px-6 mb-6">
        <Card className="backdrop-blur-lg bg-white/85 border-[#6B8E6F]/15 shadow-lg rounded-3xl p-6 relative overflow-hidden">
          {/* 背景装饰 */}
          <div className="absolute -right-10 -top-10 size-32 rounded-full bg-[#8FBC8F]/10 blur-3xl" />
          <div className="absolute -left-8 -bottom-8 size-28 rounded-full bg-[#9ECFD9]/10 blur-3xl" />

          <div className="relative">
            <div className="flex items-center justify-between mb-6">
              <div className="flex-1">
                <p className="text-sm text-muted-foreground mb-1">今日摄入</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-bold text-primary">{calories.consumed}</span>
                  <span className="text-lg text-muted-foreground">/ {calories.target}</span>
                  <span className="text-sm text-muted-foreground">kcal</span>
                </div>
                <Badge variant="secondary" className="mt-2 bg-[#8FBC8F]/20 text-[#3A4A3D] border-none">
                  正常范围
                </Badge>
              </div>

              {/* 进度环 */}
              <div className="relative size-24">
                <svg className="size-full -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="42"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="8"
                    className="text-muted/30"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="42"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 42}`}
                    strokeDashoffset={`${2 * Math.PI * 42 * (1 - calories.percentage / 100)}`}
                    className="text-primary transition-all duration-500"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-lg font-bold text-primary">{Math.round(calories.percentage)}%</span>
                </div>
              </div>
            </div>

            {/* 三大营养素 */}
            <div className="grid grid-cols-3 gap-3">
              {nutrients.map((nutrient) => (
                <div key={nutrient.name} className="space-y-2">
                  <div className="flex items-center gap-1.5">
                    <div className={`size-2 rounded-full ${nutrient.color}`} />
                    <span className="text-xs text-muted-foreground">{nutrient.name}</span>
                  </div>
                  <div className="text-sm font-medium">
                    {nutrient.value}<span className="text-xs text-muted-foreground">/{nutrient.target}{nutrient.unit}</span>
                  </div>
                  <Progress
                    value={(nutrient.value / nutrient.target) * 100}
                    className="h-1.5 bg-muted"
                  />
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* 搜索：吸顶时增加与顶部的间距 */}
      <div ref={searchSentinelRef} className="h-px w-full -mb-px pointer-events-none" aria-hidden />
      <div
        className={cn(
          'px-6 mb-6 sticky z-10 pb-4 transition-[padding,top] duration-200',
          searchPinned ? 'top-4 pt-3' : 'top-0 pt-0'
        )}
      >
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-5 text-muted-foreground z-10 pointer-events-none" />
          <Input
            placeholder="搜索食材..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={cn(
              'pl-12 h-12 rounded-2xl bg-white/75 backdrop-blur-md border-[#6B8E6F]/15 shadow-sm',
              searchQuery.trim() && 'pr-11'
            )}
          />
          {searchQuery.trim() && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 z-10 flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-[#6B8E6F]/10 hover:text-foreground"
              aria-label="清空搜索"
            >
              <X className="size-4" />
            </button>
          )}
        </div>
      </div>

      {/* 食材列表 */}
      <div className="px-6 mb-6">
        <h3 className="text-sm font-medium text-foreground mb-3">
          {searchQuery ? `搜索结果 (${filteredFoods.length})` : '精选食材'}
        </h3>
        {filteredFoods.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-2">未找到相关食材</p>
            <p className="text-xs text-muted-foreground">试试其他关键词</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {filteredFoods.map((food) => (
              <Card
                key={food.id}
                onClick={() => {
                  setSelectedFood(food);
                  setDetailSheetOpen(true);
                }}
                className="backdrop-blur-sm bg-white/70 border-[#6B8E6F]/10 rounded-2xl p-4 hover:shadow-md transition-all duration-300 hover:scale-[1.02] cursor-pointer"
              >
                <div className="aspect-square rounded-xl mb-3 overflow-hidden ring-1 ring-[#6B8E6F]/8">
                  <FoodEmojiAvatar food={food} size="card" />
                </div>
                <h4 className="font-medium text-sm mb-1">{food.name}</h4>
                <p className="text-xs text-muted-foreground mb-2">
                  {food.calories}kcal · 蛋白质{food.protein}g
                </p>
                <Button
                  size="sm"
                  className="w-full rounded-xl bg-primary/10 hover:bg-primary/20 text-primary border-none h-8"
                  variant="outline"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleAddToCart(food);
                  }}
                >
                  <Plus className="size-4 mr-1" />
                  加入
                </Button>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* 今日记录 */}
      <div className="px-6">
        <h3 className="text-sm font-medium text-foreground mb-3">今日饮食</h3>
        {todayRecordsByMeal.length === 0 ? (
          <Card className="backdrop-blur-sm bg-white/70 border-[#6B8E6F]/10 rounded-2xl p-8 text-center">
            <p className="text-muted-foreground text-sm">今天还没有饮食记录</p>
            <p className="text-xs text-muted-foreground mt-1">添加食材到购物车并提交后可查看</p>
          </Card>
        ) : (
          <div className="space-y-3">
            {todayRecordsByMeal.map((record, index) => (
              <Card key={index} className="backdrop-blur-sm bg-white/70 border-[#6B8E6F]/10 rounded-2xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div
                      className="size-2 rounded-full"
                      style={{ backgroundColor: mealColors[record.mealType] }}
                    />
                    <span className="font-medium text-sm">{record.meal}</span>
                  </div>
                  <span className="text-sm font-medium text-primary">{Math.round(record.total)} kcal</span>
                </div>
                {record.items.map((item) => (
                  <div key={item.id} className="flex items-center justify-between text-sm py-2">
                    <span className="text-muted-foreground">{item.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {item.weight}g · {Math.round(item.calories)}kcal
                    </span>
                  </div>
                ))}
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* 食材详情预览 */}
      <FoodDetailSheet
        food={selectedFood}
        open={detailSheetOpen}
        onClose={() => setDetailSheetOpen(false)}
        onAddToCart={handleAddToCart}
      />

      {/* 食物重量录入弹窗 */}
      <FoodWeightDialog
        food={selectedFood}
        open={dialogOpen}
        initialMeal={dialogInitialMeal}
        initialWeight={dialogInitialWeight}
        onClose={closeWeightDialog}
        onConfirm={handleConfirmWeight}
      />

      {/* 购物车悬浮组件 */}
      <ShoppingCart
        items={cartItems}
        onRemoveItem={handleRemoveFromCart}
        onClearCart={handleClearCart}
        onSubmit={handleSubmitCart}
        onEditItem={handleEditCartItem}
      />
    </div>
  );
}
