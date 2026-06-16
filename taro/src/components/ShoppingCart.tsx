import { useEffect, useRef, useState } from 'react';
import { View, Text, Button } from '@tarojs/components';
import { Icon } from './icons';
import { showConfirm } from '../utils/storage';
import type { CartItem } from '../hooks/useShoppingCart';
import {
  formatCaloriesText,
  formatNutrientGramsText,
  sumNutrientTotals
} from '../utils/nutritionCalc';
import './ShoppingCart.scss';

interface ShoppingCartProps {
  items: CartItem[];
  onRemoveItem: (id: string) => void;
  onClearCart: () => void;
  onSubmit: () => void;
  onEditItem: (id: string) => void;
}

export function ShoppingCart({
  items,
  onRemoveItem,
  onClearCart,
  onSubmit,
  onEditItem
}: ShoppingCartProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitTimerRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    return () => {
      if (submitTimerRef.current) clearTimeout(submitTimerRef.current);
    };
  }, []);

  if (items.length === 0) return null;

  const totalStats = sumNutrientTotals(items);

  const handleSubmit = () => {
    setIsSubmitting(true);
    submitTimerRef.current = setTimeout(() => {
      onSubmit();
      setIsSubmitting(false);
      setIsExpanded(false);
    }, 800);
  };

  const handleClear = async () => {
    const ok = await showConfirm('确定要清空购物车吗?');
    if (ok) onClearCart();
  };

  return (
    <>
      {isExpanded && <View className="overlay-mask cart-mask" onClick={() => setIsExpanded(false)} />}

      <View className="shopping-cart-wrap">
        <View className="shopping-cart cart-glass">
          {isExpanded && (
            <View className="cart-expanded">
              <View className="cart-totals">
                <Text className="text-muted totals-label">营养总计</Text>
                <View className="totals-grid">
                  <View className="total-cell">
                    <Text className="text-primary total-num">{formatCaloriesText(totalStats.calories)}</Text>
                    <Text className="text-muted total-unit">kcal</Text>
                  </View>
                  <View className="total-cell">
                    <Text className="total-num leaf">{formatNutrientGramsText(totalStats.carbs)}</Text>
                    <Text className="text-muted total-unit">碳水 g</Text>
                  </View>
                  <View className="total-cell">
                    <Text className="total-num sky">{formatNutrientGramsText(totalStats.protein)}</Text>
                    <Text className="text-muted total-unit">蛋白质 g</Text>
                  </View>
                  <View className="total-cell">
                    <Text className="total-num earth">{formatNutrientGramsText(totalStats.fat)}</Text>
                    <Text className="text-muted total-unit">脂肪 g</Text>
                  </View>
                </View>
              </View>

              <View className="cart-items-scroll">
                {items.map((item, index) => (
                  <View key={item.id}>
                    <View className="cart-item">
                      <View
                        className="cart-remove"
                        onClick={(e) => {
                          e.stopPropagation();
                          onRemoveItem(item.id);
                        }}
                      >
                        <Icon name="x" size={28} color="#C77C5A" />
                      </View>
                      <View
                        className="cart-item-main"
                        onClick={() => {
                          onEditItem(item.id);
                          setIsExpanded(false);
                        }}
                      >
                        <Text className="cart-item-name">{item.name}</Text>
                        <Text className="text-muted cart-item-meta">
                          {item.weight}g · 碳水{formatNutrientGramsText(item.carbs)}g · 蛋白质{formatNutrientGramsText(item.protein)}g · 脂肪{formatNutrientGramsText(item.fat)}g
                        </Text>
                      </View>
                      <View
                        className="cart-item-kcal"
                        onClick={() => {
                          onEditItem(item.id);
                          setIsExpanded(false);
                        }}
                      >
                        <Text className="text-primary kcal-num">{formatCaloriesText(item.calories)}</Text>
                        <Text className="text-muted kcal-unit">kcal</Text>
                      </View>
                    </View>
                    {index < items.length - 1 && <View className="cart-divider" />}
                  </View>
                ))}
              </View>

              <View className="cart-actions">
                <Button className="btn-destructive-outline clear-btn" onClick={handleClear}>
                  清空
                </Button>
                <Button className="btn-primary submit-btn" disabled={isSubmitting} onClick={handleSubmit}>
                  {isSubmitting ? '已确认' : '确认记录'}
                </Button>
              </View>
              <Text className="cart-hint text-muted">点击食材可修改重量，确认后将计入今日记录</Text>
            </View>
          )}

          <View className="cart-bar" onClick={() => setIsExpanded(!isExpanded)}>
            <View className="cart-bar-left">
              <View className="cart-icon-wrap">
                <Icon name="cart" size={40} color="#fff" />
                <Text className="cart-badge">{items.length}</Text>
              </View>
              <View>
                <Text className="cart-title">预选清单</Text>
                <Text className="text-muted cart-sub">{items.length} 项食材</Text>
              </View>
            </View>
            <View className="cart-bar-right">
              <View className="cart-kcal-wrap">
                <Text className="text-primary cart-kcal">{formatCaloriesText(totalStats.calories)}</Text>
                <Text className="text-muted cart-kcal-unit">kcal</Text>
              </View>
              <Icon name="chevron-down" size={32} className={isExpanded ? 'rotated' : ''} />
            </View>
          </View>
        </View>
      </View>
    </>
  );
}
