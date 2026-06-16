import { useMemo, useState, useEffect } from 'react';
import { View, Text, Button } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import { Icon } from '../../components/icons';
import { UserAvatar } from '../../components/UserAvatar';
import { Modal } from '../../components/Modal';
import { getLoginDays, loadUserProfile, clearUserSession } from '../../utils/userProfileStorage';
import { useFoodRecords } from '../../hooks/useFoodRecords';
import { useShoppingCart } from '../../hooks/useShoppingCart';
import { storage } from '../../utils/storage';
import { calculateBMI, getBMIStatus } from '../../utils/nutritionCalc';
import './index.scss';

export default function ProfilePage() {
  const [clearDialogOpen, setClearDialogOpen] = useState(false);
  const [profileVersion, setProfileVersion] = useState(0);
  const foodRecords = useFoodRecords();
  const shoppingCart = useShoppingCart();

  useDidShow(() => setProfileVersion((v) => v + 1));

  useEffect(() => {
    const onProfileUpdated = () => setProfileVersion((v) => v + 1);
    Taro.eventCenter.on('userProfileUpdated', onProfileUpdated);
    return () => {
      Taro.eventCenter.off('userProfileUpdated', onProfileUpdated);
    };
  }, []);

  const userProfile = useMemo(() => loadUserProfile(), [profileVersion]);
  const todayStats = foodRecords.getTodayStats();
  const bmi = calculateBMI(userProfile.weight, userProfile.height);
  const bmiStatus = getBMIStatus(bmi);
  const loginDays = useMemo(() => getLoginDays(), [profileVersion]);

  const handleClearData = () => {
    foodRecords.clearAllRecords();
    shoppingCart.clearCart();
    storage.removeItem('food_records');
    clearUserSession();
    setClearDialogOpen(false);
    Taro.reLaunch({ url: '/pages/onboarding/index' });
  };

  const menuSections = [
    {
      title: '账户',
      items: [
        { icon: 'user' as const, label: '个人资料', desc: '昵称、性别、身高体重', url: '/pages/settings/index' }
      ]
    },
    {
      title: '计划与模板',
      items: [
        { icon: 'target' as const, label: '目标计划', desc: '设定营养目标', url: '/pages/goals/index' },
        { icon: 'book' as const, label: '饮食模板', desc: '快速记录常用搭配', url: '/pages/templates/index' }
      ]
    },
    {
      title: '数据与隐私',
      items: [
        { icon: 'file' as const, label: '隐私政策', desc: '查看隐私条款', url: '/pages/privacy/index' },
        { icon: 'trash' as const, label: '清除数据', desc: '删除所有记录', action: () => setClearDialogOpen(true), destructive: true }
      ]
    }
  ];

  return (
    <View className="profile page-gradient">
      <View className="profile-scroll page-scroll">
        <View className="profile-header">
          <Text className="page-title">我的</Text>
          <Text className="text-muted page-sub">个人概况与饮食计划</Text>
        </View>

        <View className="user-card glass-card">
          <View className="user-row">
            <View className="avatar-touch" onClick={() => Taro.navigateTo({ url: '/pages/settings/index' })}>
              <UserAvatar avatarUrl={userProfile.avatarUrl} name={userProfile.name} className="profile-avatar" />
            </View>
            <View className="user-info">
              <Text className="user-name">{userProfile.name}</Text>
              <Text className="text-muted user-meta">登录 {loginDays} 天</Text>
            </View>
            <View className="back-round" onClick={() => Taro.navigateTo({ url: '/pages/settings/index' })}>
              <Icon name="settings" size={36} />
            </View>
          </View>
          <View className="stats-row">
            <View className="stat-box">
              <Text className="text-primary stat-val">{Math.round(todayStats.calories)}</Text>
              <Text className="text-muted stat-lbl">今日摄入</Text>
            </View>
            <View className="stat-box">
              <Text className="stat-val leaf">{foodRecords.getTotalDays()}</Text>
              <Text className="text-muted stat-lbl">记录天数</Text>
            </View>
            <View className="stat-box">
              <Text className="stat-val" style={{ color: bmiStatus.color }}>
                {bmi.toFixed(1)}
              </Text>
              <Text className="stat-lbl" style={{ color: bmiStatus.color }}>
                {bmiStatus.text}
              </Text>
              <Text className="text-muted stat-lbl">BMI指数</Text>
            </View>
          </View>
        </View>

        {menuSections.map((section) => (
          <View key={section.title} className="menu-section">
            <Text className="text-muted menu-section-title">{section.title}</Text>
            <View className="menu-card glass-card">
              {section.items.map((item, index) => (
                <View key={item.label}>
                  <View
                    className="menu-item"
                    onClick={() => {
                      if ('action' in item && item.action) item.action();
                      else if ('url' in item && item.url) Taro.navigateTo({ url: item.url });
                    }}
                  >
                    <View className={`menu-icon ${item.destructive ? 'destructive' : ''}`}>
                      <Icon name={item.icon} size={40} color={item.destructive ? '#C77C5A' : '#6B8E6F'} />
                    </View>
                    <View className="menu-text">
                      <Text className={`menu-label ${item.destructive ? 'text-destructive' : ''}`}>{item.label}</Text>
                      <Text className="text-muted menu-desc">{item.desc}</Text>
                    </View>
                    <Icon name="chevron-right" size={32} className="text-muted" />
                  </View>
                  {index < section.items.length - 1 && <View className="menu-divider" />}
                </View>
              ))}
            </View>
          </View>
        ))}

        <View className="version-info">
          <Text className="text-muted">卡律-热量记录 v1.0.0</Text>
          <Text className="text-muted version-sub">自然健康，从记录开始</Text>
        </View>
      </View>

      <Modal open={clearDialogOpen} onClose={() => setClearDialogOpen(false)}>
        <View className="clear-dialog">
          <Text className="clear-title">清除所有数据</Text>
          <Text className="text-muted clear-desc">
            此操作将永久删除所有饮食记录、个人设置和历史数据。此操作不可撤销，请谨慎操作。
          </Text>
          <View className="clear-actions">
            <Button className="btn-outline clear-btn" onClick={() => setClearDialogOpen(false)}>
              取消
            </Button>
            <Button className="btn-primary clear-btn destructive-btn" onClick={handleClearData}>
              确认清除
            </Button>
          </View>
        </View>
      </Modal>
    </View>
  );
}
