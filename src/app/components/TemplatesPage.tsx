import { useState } from 'react';
import { ChevronLeft, Plus, Coffee, Utensils, Moon, Cookie, Play, Edit, Trash2, Check } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';

interface TemplatesPageProps {
  onBack: () => void;
}

interface Template {
  id: string;
  name: string;
  meal: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  items: Array<{ name: string; weight: number; calories: number }>;
  totalCalories: number;
}

export function TemplatesPage({ onBack }: TemplatesPageProps) {
  const [templates, setTemplates] = useState<Template[]>([
    {
      id: '1',
      name: '健身早餐',
      meal: 'breakfast',
      items: [
        { name: '燕麦粥', weight: 200, calories: 120 },
        { name: '鸡蛋', weight: 100, calories: 155 },
        { name: '牛奶', weight: 250, calories: 158 }
      ],
      totalCalories: 433
    },
    {
      id: '2',
      name: '减脂午餐',
      meal: 'lunch',
      items: [
        { name: '鸡胸肉', weight: 150, calories: 248 },
        { name: '西兰花', weight: 150, calories: 51 },
        { name: '糙米饭', weight: 150, calories: 166 }
      ],
      totalCalories: 465
    },
    {
      id: '3',
      name: '轻晚餐',
      meal: 'dinner',
      items: [
        { name: '三文鱼', weight: 120, calories: 208 },
        { name: '沙拉', weight: 200, calories: 45 }
      ],
      totalCalories: 253
    }
  ]);

  const [appliedTemplate, setAppliedTemplate] = useState<string | null>(null);

  const mealConfig = {
    breakfast: { icon: Coffee, label: '早餐', color: 'bg-[#FF8B6B]' },
    lunch: { icon: Utensils, label: '午餐', color: 'bg-[#34C759]' },
    dinner: { icon: Moon, label: '晚餐', color: 'bg-[#7B8FB5]' },
    snack: { icon: Cookie, label: '加餐', color: 'bg-[#FF9500]' }
  };

  const handleApply = (templateId: string) => {
    setAppliedTemplate(templateId);
    setTimeout(() => {
      console.log('模板已应用到购物车');
      setAppliedTemplate(null);
    }, 1500);
  };

  const handleDelete = (templateId: string) => {
    setTemplates(templates.filter((t) => t.id !== templateId));
  };

  return (
    <div className="min-h-dvh bg-gradient-to-br from-[#E8F0E3] via-[#FDFCF8] to-[#F5F1E8] pb-[var(--page-save-bottom-padding)]">
      {/* 头部 */}
      <div className="px-6 pt-8 pb-6 sticky top-0 bg-gradient-to-b from-[#FDFCF8] to-transparent backdrop-blur-sm z-10">
        <div className="flex items-center gap-4 mb-4">
          <button
            onClick={onBack}
            className="size-10 rounded-full bg-white/60 backdrop-blur-sm flex items-center justify-center hover:bg-white/80 transition-all"
          >
            <ChevronLeft className="size-6 text-foreground" />
          </button>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-foreground">饮食模板</h1>
            <p className="text-sm text-muted-foreground mt-1">快速记录常用搭配</p>
          </div>
        </div>
      </div>

      {/* 内容区域 */}
      <div className="px-6">
        {templates.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="size-24 rounded-full bg-primary/10 flex items-center justify-center mb-6">
              <Coffee className="size-12 text-primary" />
            </div>
            <h3 className="text-lg font-medium text-foreground mb-2">还没有模板</h3>
            <p className="text-sm text-muted-foreground text-center mb-8 max-w-xs">
              创建饮食模板，下次可以一键套用，节省记录时间
            </p>
            <Button className="rounded-2xl bg-primary hover:bg-primary/90">
              <Plus className="size-5 mr-2" />
              创建第一个模板
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {templates.map((template) => {
              const mealInfo = mealConfig[template.meal];
              const MealIcon = mealInfo.icon;

              return (
                <Card
                  key={template.id}
                  className={`backdrop-blur-lg bg-white/85 border-[#6B8E6F]/15 rounded-3xl shadow-lg overflow-hidden transition-all duration-300 ${
                    appliedTemplate === template.id ? 'scale-105 shadow-2xl' : ''
                  }`}
                >
                  <div className="p-5">
                    {/* 模板头部 */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <div className={`size-10 rounded-xl ${mealInfo.color} flex items-center justify-center`}>
                            <MealIcon className="size-5 text-white" />
                          </div>
                          <div>
                            <h3 className="font-bold text-lg text-foreground">{template.name}</h3>
                            <Badge variant="secondary" className="mt-1 text-xs bg-muted/50">
                              {mealInfo.label}
                            </Badge>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-primary">
                          {template.totalCalories}
                        </div>
                        <div className="text-xs text-muted-foreground">kcal</div>
                      </div>
                    </div>

                    <Separator className="my-4 bg-border/50" />

                    {/* 食材列表 */}
                    <div className="space-y-2 mb-4">
                      {template.items.map((item, index) => (
                        <div key={index} className="flex items-center justify-between text-sm py-2">
                          <div className="flex items-center gap-2">
                            <div className="size-1.5 rounded-full bg-primary/40" />
                            <span className="text-foreground">{item.name}</span>
                          </div>
                          <span className="text-muted-foreground">
                            {item.weight}g · {item.calories}kcal
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* 操作按钮 */}
                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleApply(template.id)}
                        disabled={appliedTemplate === template.id}
                        className="flex-1 h-11 rounded-xl bg-primary hover:bg-primary/90"
                      >
                        {appliedTemplate === template.id ? (
                          <>
                            <Check className="size-4 mr-2" />
                            已套用
                          </>
                        ) : (
                          <>
                            <Play className="size-4 mr-2" />
                            套用模板
                          </>
                        )}
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        className="size-11 rounded-xl border-2 border-[#6B8E6F]/20 bg-white/60 hover:bg-white/80"
                      >
                        <Edit className="size-5" />
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => handleDelete(template.id)}
                        className="size-11 rounded-xl border-2 border-destructive/20 bg-white/60 hover:bg-destructive/10 text-destructive"
                      >
                        <Trash2 className="size-5" />
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* 底部固定按钮 */}
      {templates.length > 0 && (
        <div className="app-fixed-fab">
          <Button
            size="lg"
            className="rounded-full size-16 shadow-2xl bg-primary hover:bg-primary/90"
          >
            <Plus className="size-6" />
          </Button>
        </div>
      )}
    </div>
  );
}
