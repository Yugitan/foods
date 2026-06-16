import { useCallback, useEffect, useState } from 'react';
import { useDidShow } from '@tarojs/taro';
import { format } from 'date-fns';
import { getMealByTime, type MealType } from '../utils/mealTime';
import { roundNutrientGrams } from '../utils/nutritionCalc';
import { storage } from '../utils/storage';

function normalizeCartItem(item: CartItem): CartItem {
  return {
    ...item,
    calories: Math.round(item.calories),
    carbs: roundNutrientGrams(item.carbs),
    protein: roundNutrientGrams(item.protein),
    fat: roundNutrientGrams(item.fat)
  };
}

export interface CartItem {
  id: string;
  name: string;
  weight: number;
  calories: number;
  carbs: number;
  protein: number;
  fat: number;
  meal: MealType;
}

const STORAGE_KEY = 'shopping_cart';

function getTodayKey(): string {
  return format(new Date(), 'yyyy-MM-dd');
}

function loadCartItems(): CartItem[] {
  try {
    const stored = storage.getItem(STORAGE_KEY);
    if (!stored) return [];
    const parsed = JSON.parse(stored) as { date: string; items: CartItem[] };
    if (parsed.date !== getTodayKey()) {
      storage.removeItem(STORAGE_KEY);
      return [];
    }
    return Array.isArray(parsed.items)
      ? parsed.items.map((item) =>
          normalizeCartItem({
            ...item,
            meal: item.meal ?? getMealByTime()
          })
        )
      : [];
  } catch {
    return [];
  }
}

function saveCartItems(items: CartItem[]): void {
  try {
    if (items.length === 0) {
      storage.removeItem(STORAGE_KEY);
      return;
    }
    storage.setItem(STORAGE_KEY, JSON.stringify({ date: getTodayKey(), items }));
  } catch (error) {
    console.error('Failed to save cart:', error);
  }
}

export function useShoppingCart() {
  const [cartItems, setCartItems] = useState<CartItem[]>(() => loadCartItems());

  const reload = useCallback(() => {
    setCartItems(loadCartItems());
  }, []);

  useDidShow(() => {
    reload();
  });

  useEffect(() => {
    saveCartItems(cartItems);
  }, [cartItems]);

  const addCartItem = useCallback((item: CartItem) => {
    setCartItems((prev) => [...prev, normalizeCartItem(item)]);
  }, []);

  const removeCartItem = useCallback((id: string) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const updateCartItem = useCallback((id: string, patch: Partial<Omit<CartItem, 'id'>>) => {
    setCartItems((prev) =>
      prev.map((item) => (item.id === id ? normalizeCartItem({ ...item, ...patch }) : item))
    );
  }, []);

  const clearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  return {
    cartItems,
    reload,
    addCartItem,
    removeCartItem,
    updateCartItem,
    clearCart,
    setCartItems
  };
}
