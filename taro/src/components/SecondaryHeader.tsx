import { useState } from 'react';
import type { CSSProperties } from 'react';
import { View, Text } from '@tarojs/components';
import Taro, { useDidShow, useReady } from '@tarojs/taro';
import { Icon } from './icons';
import { getSecondaryHeaderStyle } from '../utils/capsuleLayout';

interface SecondaryHeaderProps {
  title: string;
  subtitle: string;
  onBack?: () => void;
}

export function SecondaryHeader({ title, subtitle, onBack }: SecondaryHeaderProps) {
  const [layoutStyle, setLayoutStyle] = useState<CSSProperties>(() => getSecondaryHeaderStyle());

  const syncLayout = () => setLayoutStyle(getSecondaryHeaderStyle());
  useReady(syncLayout);
  useDidShow(syncLayout);

  return (
    <View className="secondary-header" style={layoutStyle}>
      <View className="header-row">
        <View className="back-round" onClick={onBack ?? (() => Taro.navigateBack())}>
          <Icon name="chevron-left" size={40} />
        </View>
        <View className="header-text">
          <Text className="page-title">{title}</Text>
          <Text className="text-muted page-sub">{subtitle}</Text>
        </View>
      </View>
    </View>
  );
}
