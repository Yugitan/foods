import { useState } from 'react';
import { View, Text } from '@tarojs/components';
import Taro, { useDidShow, useReady } from '@tarojs/taro';
import { UserAvatar } from '../../components/UserAvatar';
import { getHomeAvatarLayout } from '../../utils/capsuleLayout';
import type { UserProfile } from '../../utils/nutritionCalc';

interface WeekDay {
  label: string;
  date: number;
  isToday: boolean;
}

interface WeekHeaderProps {
  formattedDate: string;
  greeting: string;
  displayName: string;
  userProfile: UserProfile;
  weekDays: WeekDay[];
}

export function WeekHeader({
  formattedDate,
  greeting,
  displayName,
  userProfile,
  weekDays
}: WeekHeaderProps) {
  const [layout, setLayout] = useState(() => getHomeAvatarLayout());

  const syncLayout = () => setLayout(getHomeAvatarLayout());
  useReady(syncLayout);
  useDidShow(syncLayout);

  return (
    <View className="home-header" style={{ paddingRight: layout.headerPaddingRight }}>
      <View className="header-top">
        <View>
          <Text className="text-muted date-text">{formattedDate}</Text>
          <Text className="greeting">
            {greeting}，{displayName}
          </Text>
        </View>
      </View>

      <View
        className="avatar-btn home-avatar-btn"
        style={layout.avatarStyle}
        onClick={() => Taro.switchTab({ url: '/pages/profile/index' })}
      >
        <UserAvatar avatarUrl={userProfile.avatarUrl} name={userProfile.name} className="header-avatar" />
      </View>

      <View className="week-row">
        {weekDays.map((day, index) => (
          <View key={index} className={`week-day ${day.isToday ? 'today' : ''}`}>
            <Text className="week-label">{day.label}</Text>
            <View className={`week-num ${day.isToday ? 'active' : ''}`}>
              <Text>{day.date}</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}
