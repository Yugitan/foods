import { useEffect, useMemo, useState } from 'react';
import { View, Text, Input, Button } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import { Icon } from '../../components/icons';
import { FoodEmojiAvatar } from '../../components/FoodEmojiAvatar';
import { FoodWeightDialog } from '../../components/FoodWeightDialog';
import { FoodDetailSheet } from '../../components/FoodDetailSheet';
import { ShoppingCart } from '../../components/ShoppingCart';
import { WeekHeader } from './WeekHeader';
import { CalorieStatsCard } from './CalorieStatsCard';
import { getDisplayName, loadNutritionGoals, loadUserProfile } from '../../utils/userProfileStorage';
import {
  getFeaturedFoods,
  getFoodById,
  searchFoods,
  SEARCH_RESULT_LIMIT
} from '../../data/foodRepository';
import { useFoodRecords } from '../../hooks/useFoodRecords';
import { useShoppingCart } from '../../hooks/useShoppingCart';
import { useDebounce } from '../../hooks/useDebounce';
import { getMealByTime, type MealType } from '../../utils/mealTime';
import {
  formatCaloriesText,
  formatNutrientGramsText,
  resolveDailyGoals,
  roundNutrientGrams,
  scaleNutrients
} from '../../utils/nutritionCalc';
import type { FoodItem } from '../../types/food';
import './index.scss';

const FEATURED_FOOD_COUNT = 12;

function formatToday(): string {
  const date = new Date();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function foodFromCartItem(item: {
  id: string;
  name: string;
  weight: number;
  calories: number;
  carbs: number;
  protein: number;
  fat: number;
}): FoodItem {
  const per100gFactor = 100 / item.weight;

  return {
    id: item.id.split('-')[0] ?? item.id,
    name: item.name,
    calories: Math.round(item.calories * per100gFactor),
    carbs: Math.round(item.carbs * per100gFactor * 10) / 10,
    protein: Math.round(item.protein * per100gFactor * 10) / 10,
    fat: Math.round(item.fat * per100gFactor * 10) / 10,
    defaultWeight: item.weight,
    imageKey: '',
    category: ''
  };
}

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [profileVersion, setProfileVersion] = useState(0);
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogInitialMeal, setDialogInitialMeal] = useState<MealType | undefined>();
  const [dialogInitialWeight, setDialogInitialWeight] = useState<number | undefined>();
  const [editingCartItemId, setEditingCartItemId] = useState<string | null>(null);
  const [detailSheetOpen, setDetailSheetOpen] = useState(false);
  const [searchResults, setSearchResults] = useState<FoodItem[] | null>(null);

  const foodRecords = useFoodRecords();
  const shoppingCart = useShoppingCart();

  useDidShow(() => {
    setProfileVersion((v) => v + 1);
    shoppingCart.reload();
  });

  useEffect(() => {
    const onCartUpdated = () => shoppingCart.reload();
    const onProfileUpdated = () => setProfileVersion((v) => v + 1);
    const onGoalsUpdated = () => setProfileVersion((v) => v + 1);
    Taro.eventCenter.on('shoppingCartUpdated', onCartUpdated);
    Taro.eventCenter.on('userProfileUpdated', onProfileUpdated);
    Taro.eventCenter.on('nutritionGoalsUpdated', onGoalsUpdated);
    return () => {
      Taro.eventCenter.off('shoppingCartUpdated', onCartUpdated);
      Taro.eventCenter.off('userProfileUpdated', onProfileUpdated);
      Taro.eventCenter.off('nutritionGoalsUpdated', onGoalsUpdated);
    };
  }, [shoppingCart.reload]);

  const debouncedSearch = useDebounce(searchQuery, 200);

  useEffect(() => {
    const query = debouncedSearch.trim();
    if (!query) {
      setSearchResults(null);
      return;
    }
    setSearchResults(searchFoods(query, SEARCH_RESULT_LIMIT));
  }, [debouncedSearch]);

  const filteredFoods = useMemo(() => {
    if (!debouncedSearch.trim()) return getFeaturedFoods(FEATURED_FOOD_COUNT);
    return searchResults ?? [];
  }, [debouncedSearch, searchResults]);

  const isSearching = debouncedSearch.trim().length > 0;
  const searchTotalHint =
    isSearching && searchResults && searchResults.length >= SEARCH_RESULT_LIMIT
      ? `（显示前 ${SEARCH_RESULT_LIMIT} 条）`
      : '';

  const nutritionGoals = useMemo(() => loadNutritionGoals(), [profileVersion]);
  const dailyGoals = useMemo(() => resolveDailyGoals(nutritionGoals), [nutritionGoals]);
  const userProfile = useMemo(() => loadUserProfile(), [profileVersion]);
  const displayName = useMemo(() => getDisplayName(userProfile), [userProfile]);
  const todayStats = foodRecords.getTodayStats();
  const calories = {
    consumed: Math.round(todayStats.calories),
    target: dailyGoals.calories,
    percentage: dailyGoals.calories > 0 ? (todayStats.calories / dailyGoals.calories) * 100 : 0
  };

  const nutrients = [
    {
      name: '碳水',
      value: roundNutrientGrams(todayStats.carbs),
      target: dailyGoals.carbs,
      fill: 'fill-leaf'
    },
    {
      name: '蛋白质',
      value: roundNutrientGrams(todayStats.protein),
      target: dailyGoals.protein,
      fill: 'fill-sky'
    },
    {
      name: '脂肪',
      value: roundNutrientGrams(todayStats.fat),
      target: dailyGoals.fat,
      fill: 'fill-earth'
    }
  ];

  const today = new Date();
  const currentDayOfWeek = today.getDay() === 0 ? 6 : today.getDay() - 1;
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

  const formattedDate = (() => {
    const weekDayNames = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    return `${today.getMonth() + 1}月${today.getDate()}日 · ${weekDayNames[today.getDay()]}`;
  })();

  const greeting = (() => {
    const hour = today.getHours();
    if (hour < 6) return '夜深了';
    if (hour < 9) return '早上好';
    if (hour < 12) return '上午好';
    if (hour < 14) return '中午好';
    if (hour < 18) return '下午好';
    if (hour < 22) return '晚上好';
    return '夜深了';
  })();

  const openFoodDetail = (food: FoodItem) => {
    const resolved = getFoodById(food.id) ?? food;
    setSelectedFood(resolved);
    setDetailSheetOpen(true);
  };

  const closeFoodDetail = () => {
    setDetailSheetOpen(false);
  };

  const handleAddToCart = (food: FoodItem) => {
    const resolved = getFoodById(food.id) ?? food;
    setEditingCartItemId(null);
    setSelectedFood(resolved);
    setDialogInitialMeal(getMealByTime());
    setDialogInitialWeight(resolved.defaultWeight);
    setDialogOpen(true);
  };

  const handleConfirmWeight = (food: FoodItem, weight: number, meal: MealType) => {
    const actualNutrients = scaleNutrients(food, weight);

    if (editingCartItemId) {
      shoppingCart.updateCartItem(editingCartItemId, { name: food.name, weight, meal, ...actualNutrients });
      setEditingCartItemId(null);
      return;
    }

    shoppingCart.addCartItem({
      id: `${food.id}-${Date.now()}`,
      name: food.name,
      weight,
      meal,
      ...actualNutrients
    });
  };

  const handleClearCart = () => {
    shoppingCart.clearCart();
  };

  const handleSubmitCart = () => {
    const todayStr = formatToday();
    foodRecords.addRecords(
      shoppingCart.cartItems.map((item) => ({
        name: item.name,
        weight: item.weight,
        calories: item.calories,
        carbs: item.carbs,
        protein: item.protein,
        fat: item.fat,
        meal: item.meal ?? getMealByTime(),
        date: todayStr
      }))
    );
    shoppingCart.clearCart();
  };

  const handleEditCartItem = (id: string) => {
    const item = shoppingCart.cartItems.find((i) => i.id === id);
    if (!item) return;

    setEditingCartItemId(id);
    setSelectedFood(foodFromCartItem(item));
    setDialogInitialMeal(item.meal);
    setDialogInitialWeight(item.weight);
    setDialogOpen(true);
  };

  return (
    <View className="home page-gradient">
      <View className={`home-scroll page-scroll${shoppingCart.cartItems.length > 0 ? ' has-cart' : ''}`}>
        <WeekHeader
          formattedDate={formattedDate}
          greeting={greeting}
          displayName={displayName}
          userProfile={userProfile}
          weekDays={weekDays}
        />

        <CalorieStatsCard calories={calories} nutrients={nutrients} />

        <View className="search-wrap">
          <View className="search-box">
            <Icon name="search" size={36} className="search-icon" />
            <Input
              className="search-input"
              placeholder="搜索食材..."
              value={searchQuery}
              onInput={(e) => setSearchQuery(e.detail.value)}
            />
            {searchQuery.trim() && (
              <View className="search-clear" onClick={() => setSearchQuery('')}>
                <Icon name="x" size={28} />
              </View>
            )}
          </View>
        </View>

        <View className="section">
          <Text className="section-title">
            {isSearching
              ? `搜索结果 (${filteredFoods.length})${searchTotalHint}`
              : '精选食材'}
          </Text>
          {filteredFoods.length === 0 && isSearching ? (
            <View className="empty-search">
              <Text className="text-muted">未找到相关食材</Text>
              <Text className="text-muted empty-sub">试试其他关键词</Text>
            </View>
          ) : (
            <View className="food-grid">
              {filteredFoods.map((food) => (
                <View
                  key={food.id}
                  className="food-card glass-card-sm"
                  onClick={() => openFoodDetail(food)}
                >
                  <View className="food-img">
                    <FoodEmojiAvatar food={food} size="card" />
                  </View>
                  <Text className="food-name">{food.name}</Text>
                  <Text className="text-muted food-meta">
                    {formatCaloriesText(food.calories)}kcal · 蛋白质{formatNutrientGramsText(food.protein)}g
                  </Text>
                  <Button
                    className="add-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAddToCart(food);
                    }}
                  >
                    + 加入
                  </Button>
                </View>
              ))}
            </View>
          )}
        </View>
      </View>

      {detailSheetOpen && selectedFood ? (
        <FoodDetailSheet
          key={selectedFood.id}
          food={selectedFood}
          open={detailSheetOpen}
          dailyGoals={dailyGoals}
          onClose={closeFoodDetail}
          onAddToCart={handleAddToCart}
        />
      ) : null}
      <FoodWeightDialog
        food={selectedFood}
        open={dialogOpen}
        dailyGoals={dailyGoals}
        key={dialogOpen && selectedFood ? `weight-${selectedFood.id}` : 'weight-closed'}
        initialMeal={dialogInitialMeal}
        initialWeight={dialogInitialWeight}
        onClose={() => {
          setDialogOpen(false);
          setEditingCartItemId(null);
          setDialogInitialWeight(undefined);
        }}
        onConfirm={handleConfirmWeight}
      />
      <ShoppingCart
        items={shoppingCart.cartItems}
        onRemoveItem={shoppingCart.removeCartItem}
        onClearCart={handleClearCart}
        onSubmit={handleSubmitCart}
        onEditItem={handleEditCartItem}
      />
    </View>
  );
}
