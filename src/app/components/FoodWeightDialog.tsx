import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Tabs, TabsList, TabsTrigger } from './ui/tabs';
import { getMealByTime, type MealType } from '../utils/mealTime';
import type { FoodItem } from '../types/food';

interface FoodWeightDialogProps {
  food: FoodItem | null;
  open: boolean;
  onClose: () => void;
  initialMeal?: MealType;
  /** 编辑购物车项时传入当前克数 */
  initialWeight?: number;
  onConfirm: (food: FoodItem, weight: number, meal: MealType) => void;
}

export function FoodWeightDialog({
  food,
  open,
  onClose,
  initialMeal,
  initialWeight,
  onConfirm,
}: FoodWeightDialogProps) {
  const [weight, setWeight] = useState(100);
  const [selectedMeal, setSelectedMeal] = useState<MealType>(getMealByTime);

  const defaultMeal = initialMeal ?? getMealByTime();
  const tabsKey = open && food ? `${food.id}-${defaultMeal}-${initialWeight ?? ''}` : 'closed';

  useEffect(() => {
    if (open && food) {
      setWeight(initialWeight ?? food.defaultWeight);
      setSelectedMeal(initialMeal ?? getMealByTime());
    }
  }, [open, food, initialWeight, initialMeal]);

  if (!food) return null;

  const quickWeights = [50, 100, 150, 200];

  // 计算实际营养值
  const actualNutrients = {
    calories: Math.round((food.calories * weight) / 100),
    carbs: parseFloat(((food.carbs * weight) / 100).toFixed(1)),
    protein: parseFloat(((food.protein * weight) / 100).toFixed(1)),
    fat: parseFloat(((food.fat * weight) / 100).toFixed(1))
  };

  const handleConfirm = () => {
    if (weight >= 1 && weight <= 9999) {
      onConfirm(food, weight, selectedMeal);
      onClose();
    }
  };

  const handleWeightChange = (value: string) => {
    const num = parseInt(value) || 0;
    setWeight(Math.min(9999, Math.max(0, num)));
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose();
      }}
    >
      <DialogContent className="backdrop-blur-xl bg-white/95 border-[#6B8E6F]/20 rounded-3xl p-0 max-w-sm shadow-2xl [&>button]:hidden">
        {/* 头部 */}
        <DialogHeader className="relative p-6 pb-4 text-center">
          <button
            onClick={onClose}
            className="absolute right-6 top-6 size-8 rounded-full bg-muted/50 hover:bg-muted flex items-center justify-center transition-colors"
          >
            <X className="size-5 text-foreground" />
          </button>
          <DialogTitle className="text-2xl font-bold text-foreground mb-2">
            {food.name}
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            {food.calories} kcal / 100g
          </DialogDescription>
        </DialogHeader>

        <div className="px-6 pb-6 space-y-6">
          {/* 餐段选择 */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">选择餐段</Label>
            <Tabs
              key={tabsKey}
              value={selectedMeal}
              onValueChange={(v) => setSelectedMeal(v as MealType)}
              className="w-full"
            >
              <TabsList className="w-full h-12 bg-white/60 backdrop-blur-sm rounded-2xl p-1 border border-[#6B8E6F]/10">
                <TabsTrigger
                  value="breakfast"
                  className="flex-1 rounded-xl text-xs sm:text-sm data-[state=active]:bg-primary data-[state=active]:text-white"
                >
                  早餐
                </TabsTrigger>
                <TabsTrigger
                  value="lunch"
                  className="flex-1 rounded-xl text-xs sm:text-sm data-[state=active]:bg-primary data-[state=active]:text-white"
                >
                  午餐
                </TabsTrigger>
                <TabsTrigger
                  value="dinner"
                  className="flex-1 rounded-xl text-xs sm:text-sm data-[state=active]:bg-primary data-[state=active]:text-white"
                >
                  晚餐
                </TabsTrigger>
                <TabsTrigger
                  value="snack"
                  className="flex-1 rounded-xl text-xs sm:text-sm data-[state=active]:bg-primary data-[state=active]:text-white"
                >
                  加餐
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          {/* 克重输入 */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">输入重量</Label>
            <div className="relative">
              <Input
                type="number"
                value={weight}
                onChange={(e) => handleWeightChange(e.target.value)}
                onFocus={(e) => e.target.select()}
                className="h-16 text-3xl font-bold text-center rounded-2xl bg-primary/5 border-2 border-primary/20 focus:border-primary pr-12"
                min={1}
                max={9999}
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xl text-muted-foreground">
                g
              </span>
            </div>
          </div>

          {/* 快捷克重 */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">快捷选择</Label>
            <div className="grid grid-cols-4 gap-2">
              {quickWeights.map((w) => (
                <button
                  key={w}
                  onClick={() => setWeight(w)}
                  className={`h-12 rounded-xl font-medium transition-all ${
                    weight === w
                      ? 'bg-primary text-white shadow-md scale-105'
                      : 'bg-muted/50 text-foreground hover:bg-muted'
                  }`}
                >
                  {w}g
                </button>
              ))}
            </div>
          </div>

          {/* 营养预览 */}
          <div className="rounded-2xl bg-gradient-to-br from-[#E8F0E3] to-[#F5F1E8] p-4 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">营养预览</span>
              <span className="text-xs text-muted-foreground">按 {weight}g 计算</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white/80 rounded-xl p-3">
                <div className="text-xs text-muted-foreground mb-1">热量</div>
                <div className="text-xl font-bold text-primary">{actualNutrients.calories}</div>
                <div className="text-xs text-muted-foreground">kcal</div>
              </div>
              <div className="bg-white/80 rounded-xl p-3">
                <div className="text-xs text-muted-foreground mb-1">碳水</div>
                <div className="text-xl font-bold text-[#8FBC8F]">{actualNutrients.carbs}</div>
                <div className="text-xs text-muted-foreground">g</div>
              </div>
              <div className="bg-white/80 rounded-xl p-3">
                <div className="text-xs text-muted-foreground mb-1">蛋白质</div>
                <div className="text-xl font-bold text-[#9ECFD9]">{actualNutrients.protein}</div>
                <div className="text-xs text-muted-foreground">g</div>
              </div>
              <div className="bg-white/80 rounded-xl p-3">
                <div className="text-xs text-muted-foreground mb-1">脂肪</div>
                <div className="text-xl font-bold text-[#A68A64]">{actualNutrients.fat}</div>
                <div className="text-xs text-muted-foreground">g</div>
              </div>
            </div>
          </div>

          {/* 操作按钮 */}
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={onClose}
              className="flex-1 h-14 rounded-2xl border-2 border-[#6B8E6F]/20 bg-white/60"
            >
              取消
            </Button>
            <Button
              onClick={handleConfirm}
              disabled={weight < 1 || weight > 9999}
              className="flex-1 h-14 rounded-2xl text-lg font-medium bg-primary hover:bg-primary/90 shadow-lg disabled:opacity-50"
            >
              确认添加
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
