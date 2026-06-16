import { useState } from 'react';
import { View, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { Icon } from '../../components/icons';
import { SecondaryHeader } from '../../components/SecondaryHeader';
import { EmptyState } from '../../components/EmptyState';
import { MEAL_COLORS, MEAL_ICONS, MEAL_LABELS } from '../../utils/mealTime';
import { scaleNutrients } from '../../utils/nutritionCalc';
import { useShoppingCart } from '../../hooks/useShoppingCart';
import { TemplateCard, type Template } from './TemplateCard';
import './index.scss';

const INITIAL_TEMPLATES: Template[] = [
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
      { name: '沙拉', weight: 200, calories: 50 }
    ],
    totalCalories: 258
  }
];

export default function TemplatesPage() {
  const [templates, setTemplates] = useState<Template[]>(INITIAL_TEMPLATES);
  const [appliedTemplate, setAppliedTemplate] = useState<string | null>(null);
  const shoppingCart = useShoppingCart();

  const handleApply = async (template: Template) => {
    setAppliedTemplate(template.id);
    const repo = await import('../../data/foodRepository');

    const missed: string[] = [];

    template.items.forEach((item) => {
      const food = repo.resolveFoodByName(item.name);
      if (food) {
        const nutrients = scaleNutrients(food, item.weight);
        shoppingCart.addCartItem({
          id: `${food.id}-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
          name: food.name,
          weight: item.weight,
          meal: template.meal,
          ...nutrients
        });
      } else {
        missed.push(item.name);
      }
    });
    Taro.eventCenter.trigger('shoppingCartUpdated');
    if (missed.length > 0) {
      setAppliedTemplate(null);
      Taro.showToast({ title: `${missed.join('、')} 未在食材库中找到`, icon: 'none' });
      return;
    }
    Taro.showToast({ title: '已添加到购物车', icon: 'success' });
    setTimeout(() => setAppliedTemplate(null), 1500);
  };

  return (
    <View className="templates page-gradient page-secondary">
      <SecondaryHeader title="饮食模板" subtitle="快速记录常用搭配" />

      <View className="templates-scroll">
        <View className="secondary-page-body">
        {templates.length === 0 ? (
          <EmptyState
            icon="coffee"
            title="还没有模板"
            description="创建饮食模板，下次可以一键套用，节省记录时间"
          />
        ) : (
          templates.map((template) => (
            <TemplateCard
              key={template.id}
              template={template}
              mealLabel={MEAL_LABELS[template.meal]}
              mealIcon={MEAL_ICONS[template.meal]}
              mealColor={MEAL_COLORS[template.meal]}
              applied={appliedTemplate === template.id}
              onApply={handleApply}
              onDelete={(id) => setTemplates(templates.filter((t) => t.id !== id))}
            />
          ))
        )}
        </View>
      </View>

      {templates.length > 0 && (
        <View className="fixed-fab">
          <Button className="fab-btn">
            <Icon name="plus" size={40} color="#fff" />
          </Button>
        </View>
      )}
    </View>
  );
}
