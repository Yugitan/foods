import { View, Text, Button } from '@tarojs/components';
import { Icon, type IconName } from './icons';

interface EmptyStateProps {
  icon: IconName;
  title: string;
  description: string;
  action?: { label: string; onClick: () => void };
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <View className="empty-state">
      <View className="empty-icon">
        <Icon name={icon} size={80} />
      </View>
      <Text className="empty-title">{title}</Text>
      <Text className="text-muted empty-desc">{description}</Text>
      {action && (
        <Button className="btn-primary create-btn" onClick={action.onClick}>
          {action.label}
        </Button>
      )}
    </View>
  );
}
