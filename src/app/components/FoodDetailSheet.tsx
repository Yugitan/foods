import { Flame, Wheat, Drumstick, Droplet, X } from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from './ui/sheet';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import type { FoodItem } from '../types/food';

interface FoodDetailSheetProps {
  food: FoodItem | null;
  open: boolean;
  onClose: () => void;
  onAddToCart: (food: FoodItem) => void;
}

export function FoodDetailSheet({ food, open, onClose, onAddToCart }: FoodDetailSheetProps) {
  if (!food) return null;

  const nutrients = [
    {
      name: '热量',
      value: food.calories,
      unit: 'kcal',
      icon: Flame,
      color: 'text-primary',
      bgColor: 'bg-primary/10',
      target: 600
    },
    {
      name: '碳水',
      value: food.carbs,
      unit: 'g',
      icon: Wheat,
      color: 'text-[#8FBC8F]',
      bgColor: 'bg-[#8FBC8F]/10',
      target: 50
    },
    {
      name: '蛋白质',
      value: food.protein,
      unit: 'g',
      icon: Drumstick,
      color: 'text-[#9ECFD9]',
      bgColor: 'bg-[#9ECFD9]/10',
      target: 27
    },
    {
      name: '脂肪',
      value: food.fat,
      unit: 'g',
      icon: Droplet,
      color: 'text-[#A68A64]',
      bgColor: 'bg-[#A68A64]/10',
      target: 17
    }
  ];

  return (
    <Sheet
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose();
      }}
    >
      <SheetContent
        side="bottom"
        className="flex h-auto max-h-[min(72dvh,560px)] flex-col gap-0 rounded-t-3xl border-[#6B8E6F]/20 p-0 overflow-hidden [&>button]:hidden"
      >
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="relative shrink-0 px-5 pt-5 pb-3 border-b border-[#6B8E6F]/10 bg-background">
            <button
              type="button"
              onClick={onClose}
              className="absolute right-4 top-4 size-8 rounded-full bg-muted/50 hover:bg-muted flex items-center justify-center transition-colors"
              aria-label="关闭"
            >
              <X className="size-4 text-foreground" />
            </button>
            <SheetHeader className="gap-1.5 p-0 pr-10 text-left sm:text-left">
              <SheetTitle className="text-xl font-bold text-[#2D3A2E] leading-tight">
                {food.name}
              </SheetTitle>
              <SheetDescription asChild>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 bg-[#E8F0E3] text-[#3A4A3D] border border-[#6B8E6F]/15 rounded-full text-xs font-medium">
                    {food.category}
                  </span>
                  <span className="text-xs text-muted-foreground">每 100g 营养</span>
                </div>
              </SheetDescription>
            </SheetHeader>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-background px-5 py-3 space-y-3">
            <div className="grid grid-cols-2 gap-2.5">
              {nutrients.map((nutrient) => {
                const Icon = nutrient.icon;
                const percentage = Math.round((nutrient.value / nutrient.target) * 100);

                return (
                  <div
                    key={nutrient.name}
                    className="rounded-xl bg-white/70 border border-[#6B8E6F]/10 p-3"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <div
                        className={`size-7 rounded-lg ${nutrient.bgColor} flex items-center justify-center shrink-0`}
                      >
                        <Icon className={`size-3.5 ${nutrient.color}`} />
                      </div>
                      <span className="text-xs font-medium text-muted-foreground truncate">
                        {nutrient.name}
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between gap-1 mb-1.5">
                      <span className={`text-lg font-bold leading-none ${nutrient.color}`}>
                        {nutrient.value}
                        <span className="text-[10px] font-normal text-muted-foreground ml-0.5">
                          {nutrient.unit}
                        </span>
                      </span>
                      <span className="text-[10px] text-muted-foreground shrink-0">
                        {percentage}%
                      </span>
                    </div>
                    <Progress value={Math.min(percentage, 100)} className="h-1" />
                  </div>
                );
              })}
            </div>

            <p className="text-xs text-muted-foreground text-center px-1">
              建议每次{' '}
              <span className="text-primary font-semibold">{food.defaultWeight}g</span>
              ，可按个人需求调整
            </p>
          </div>

          <div className="shrink-0 px-5 py-4 border-t border-[#6B8E6F]/10 bg-white/95 backdrop-blur-sm">
            <Button
              onClick={() => {
                onAddToCart(food);
                onClose();
              }}
              className="w-full h-12 rounded-2xl text-base font-medium bg-primary hover:bg-primary/90 shadow-md"
            >
              添加到购物车
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
