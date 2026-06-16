import { useState } from 'react';
import { View, Text, Button } from '@tarojs/components';
import { Icon, type IconName } from '../../components/icons';
import './TemplateCard.scss';

export interface TemplateItem {
  name: string;
  weight: number;
  calories: number;
}

export interface Template {
  id: string;
  name: string;
  meal: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  items: TemplateItem[];
  totalCalories: number;
}

interface TemplateCardProps {
  template: Template;
  mealLabel: string;
  mealIcon: IconName;
  mealColor: string;
  applied: boolean;
  onApply: (template: Template) => void;
  onDelete: (id: string) => void;
}

export function TemplateCard({
  template,
  mealLabel,
  mealIcon,
  mealColor,
  applied,
  onApply,
  onDelete
}: TemplateCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <View className={`template-card glass-card${applied ? ' applied' : ''}`}>
      <View
        className={`template-head${expanded ? ' template-head--expanded' : ''}`}
        hoverClass="template-head--active"
        onClick={() => setExpanded((value) => !value)}
      >
        <View className="template-left">
          <View className="meal-icon" style={{ background: mealColor }}>
            <Icon name={mealIcon} size={32} color="#fff" />
          </View>
          <View className="template-meta">
            <Text className="template-name">{template.name}</Text>
            <Text className="meal-badge">{mealLabel}</Text>
          </View>
        </View>
        <View className="template-right">
          <View className="template-kcal">
            <Text className="text-primary kcal-num">{template.totalCalories}</Text>
            <Text className="text-muted kcal-unit">kcal</Text>
          </View>
          <View className={`template-chevron-wrap${expanded ? ' template-chevron-wrap--expanded' : ''}`}>
            <Icon name="chevron-down" size={24} className="template-chevron" />
          </View>
        </View>
      </View>

      {expanded ? (
        <View className="template-body template-body--enter">
          <View className="divider" />

          {template.items.map((item, index) => (
            <View key={index} className="template-item">
              <Text className="item-name">{item.name}</Text>
              <Text className="text-muted item-detail">
                {item.weight}g · {item.calories}kcal
              </Text>
            </View>
          ))}

          <View className="template-actions">
            <Button
              className="btn-primary apply-btn"
              disabled={applied}
              onClick={(e) => {
                e.stopPropagation();
                onApply(template);
              }}
            >
              {applied ? '已套用' : '套用模板'}
            </Button>
            <Button className="btn-outline icon-btn" onClick={(e) => e.stopPropagation()}>
              <Icon name="edit" size={32} />
            </Button>
            <Button
              className="btn-outline icon-btn destructive"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(template.id);
              }}
            >
              <Icon name="trash" size={32} color="#C77C5A" />
            </Button>
          </View>
        </View>
      ) : null}
    </View>
  );
}
