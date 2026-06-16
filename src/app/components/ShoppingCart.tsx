import { useState } from 'react';
import { ShoppingCart as CartIcon, X, Trash2, ChevronDown, Check } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Separator } from './ui/separator';
import { motion, AnimatePresence } from 'motion/react';
import {
  formatCaloriesText,
  formatNutrientGramsText,
  sumNutrientTotals
} from '../utils/nutritionCalc';

interface CartItem {
  id: string;
  name: string;
  weight: number;
  calories: number;
  carbs: number;
  protein: number;
  fat: number;
}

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

  if (items.length === 0) return null;

  const totalStats = sumNutrientTotals(items);

  const handleSubmit = () => {
    setIsSubmitting(true);
    setTimeout(() => {
      onSubmit();
      setIsSubmitting(false);
      setIsExpanded(false);
    }, 800);
  };

  return (
    <>
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsExpanded(false)}
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
          />
        )}
      </AnimatePresence>

      <div
        className="fixed z-50 px-4"
        style={{
          bottom: 'var(--shopping-cart-bottom)',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '100%',
          maxWidth: 'var(--app-max-width)'
        }}
      >
        <Card className="flex flex-col-reverse backdrop-blur-xl bg-white/95 border-[#6B8E6F]/20 rounded-t-3xl shadow-2xl overflow-hidden max-h-[70dvh]">
          <div
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex shrink-0 items-center justify-between p-4 cursor-pointer active:bg-muted/20 transition-colors border-t border-[#6B8E6F]/10"
          >
            <div className="flex items-center gap-3">
              <div className="size-12 rounded-2xl bg-primary flex items-center justify-center relative">
                <CartIcon className="size-6 text-white" />
                <span className="absolute -top-1 -right-1 size-5 bg-[#FF8B6B] text-white text-xs rounded-full flex items-center justify-center font-bold">
                  {items.length}
                </span>
              </div>
              <div>
                <h3 className="font-bold text-foreground">预选清单</h3>
                <p className="text-xs text-muted-foreground">{items.length} 项食材</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-right">
                <div className="text-xl font-bold text-primary">{formatCaloriesText(totalStats.calories)}</div>
                <div className="text-xs text-muted-foreground">kcal</div>
              </div>
              <motion.div
                animate={{ rotate: isExpanded ? 180 : 0 }}
                transition={{ duration: 0.2 }}
              >
                <ChevronDown className="size-5 text-muted-foreground" />
              </motion.div>
            </div>
          </div>

          <AnimatePresence initial={false}>
            {isExpanded && (
              <motion.div
                key="cart-expanded"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25, ease: 'easeInOut' }}
                className="overflow-hidden flex flex-col min-h-0 overflow-x-hidden"
              >
                <Separator className="bg-border/50" />

                <div className="p-4 bg-gradient-to-br from-[#E8F0E3] to-[#F5F1E8] shrink-0">
                  <p className="text-xs text-muted-foreground mb-3">营养总计</p>
                  <div className="grid grid-cols-4 gap-3">
                    <div className="text-center">
                      <div className="text-lg font-bold text-primary">{formatCaloriesText(totalStats.calories)}</div>
                      <div className="text-xs text-muted-foreground">kcal</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-bold text-[#8FBC8F]">{formatNutrientGramsText(totalStats.carbs)}</div>
                      <div className="text-xs text-muted-foreground">碳水 g</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-bold text-[#9ECFD9]">{formatNutrientGramsText(totalStats.protein)}</div>
                      <div className="text-xs text-muted-foreground">蛋白质 g</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-bold text-[#A68A64]">{formatNutrientGramsText(totalStats.fat)}</div>
                      <div className="text-xs text-muted-foreground">脂肪 g</div>
                    </div>
                  </div>
                </div>

                <Separator className="bg-border/50" />

                <div className="max-h-[40dvh] overflow-y-auto overflow-x-hidden hide-scrollbar">
                  {items.map((item, index) => (
                    <div key={item.id}>
                      <div className="flex min-w-0 items-center gap-3 p-4 transition-colors hover:bg-muted/20">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onRemoveItem(item.id);
                          }}
                          className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-destructive/10 transition-colors hover:bg-destructive/20"
                          aria-label={`删除${item.name}`}
                        >
                          <X className="size-4 text-destructive" />
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            onEditItem(item.id);
                            setIsExpanded(false);
                          }}
                          className="min-w-0 flex-1 cursor-pointer text-left"
                        >
                          <div className="mb-1 truncate font-medium text-foreground">{item.name}</div>
                          <div className="break-words text-xs text-muted-foreground">
                            {item.weight}g · 碳水{formatNutrientGramsText(item.carbs)}g · 蛋白质{formatNutrientGramsText(item.protein)}g · 脂肪{formatNutrientGramsText(item.fat)}g
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            onEditItem(item.id);
                            setIsExpanded(false);
                          }}
                          className="shrink-0 text-right"
                        >
                          <div className="font-bold text-primary">{formatCaloriesText(item.calories)}</div>
                          <div className="text-xs text-muted-foreground">kcal</div>
                        </button>
                      </div>
                      {index < items.length - 1 && <Separator className="mx-4 bg-border/50" />}
                    </div>
                  ))}
                </div>

                <Separator className="bg-border/50 shrink-0" />

                <div className="p-4 space-y-3 shrink-0">
                  <div className="flex gap-3">
                    <Button
                      variant="outline"
                      onClick={onClearCart}
                      className="flex-1 h-12 rounded-2xl border-2 border-destructive/20 text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="size-4 mr-2" />
                      清空
                    </Button>
                    <Button
                      onClick={handleSubmit}
                      disabled={isSubmitting}
                      className="flex-[2] h-12 rounded-2xl text-base font-medium bg-primary hover:bg-primary/90 shadow-lg"
                    >
                      {isSubmitting ? (
                        <>
                          <Check className="size-5 mr-2" />
                          已确认
                        </>
                      ) : (
                        '确认记录'
                      )}
                    </Button>
                  </div>
                  <p className="text-xs text-center text-muted-foreground">
                    点击食材可修改重量，确认后将计入今日记录
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </Card>
      </div>
    </>
  );
}
