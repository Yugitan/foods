import { useRef, useState } from 'react';
import { View, Text, Input, Button, Slider, ScrollView } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import { Icon } from '../../components/icons';
import { UserAvatar } from '../../components/UserAvatar';
import { SecondaryHeader } from '../../components/SecondaryHeader';
import {
  isValidNickname,
  loadSelectedGoalMode,
  loadUserProfile,
  MAX_NICKNAME_LENGTH,
  normalizeNickname,
  refreshNutritionGoalsForProfile,
  saveUserAvatar,
  saveUserProfile
} from '../../utils/userProfileStorage';
import { calculateBMI, getBMIStatus, type UserProfile } from '../../utils/nutritionCalc';
import { chooseAvatarImage } from '../../utils/avatarImage';
import './index.scss';

export default function UserSettingsPage() {
  const storedProfile = loadUserProfile();
  const [userInfo, setUserInfo] = useState({
    name: storedProfile.name,
    gender: storedProfile.gender || '女',
    age: storedProfile.age,
    weight: storedProfile.weight,
    height: storedProfile.height
  });
  const [avatarUrl, setAvatarUrl] = useState(storedProfile.avatarUrl ?? '');
  const [hasChanges, setHasChanges] = useState(false);
  const [nameError, setNameError] = useState('');
  const [avatarError, setAvatarError] = useState('');
  const skipAvatarReloadRef = useRef(false);

  useDidShow(() => {
    const profile = loadUserProfile();
    setUserInfo({
      name: profile.name,
      gender: profile.gender || '女',
      age: profile.age,
      weight: profile.weight,
      height: profile.height
    });
    if (!skipAvatarReloadRef.current) {
      setAvatarUrl(profile.avatarUrl ?? '');
    }
    skipAvatarReloadRef.current = false;
    setHasChanges(false);
    setNameError('');
    setAvatarError('');
  });

  const handleChange = (field: string, value: string | number) => {
    if (field === 'name') setNameError('');
    setUserInfo({ ...userInfo, [field]: value });
    setHasChanges(true);
  };

  const handleSave = () => {
    const name = normalizeNickname(userInfo.name);
    if (!isValidNickname(name)) {
      setNameError(name.length === 0 ? '昵称不能为空' : `昵称不能超过 ${MAX_NICKNAME_LENGTH} 个字符`);
      return;
    }

    const currentProfile = loadUserProfile();
    const profile: UserProfile = {
      ...currentProfile,
      name,
      avatarUrl: avatarUrl || undefined,
      weight: userInfo.weight,
      height: userInfo.height,
      age: userInfo.age,
      gender: userInfo.gender as UserProfile['gender']
    };
    saveUserProfile(profile);
    refreshNutritionGoalsForProfile(profile, loadSelectedGoalMode());
    setUserInfo((prev) => ({ ...prev, name }));
    setNameError('');
    setHasChanges(false);
    Taro.eventCenter.trigger('userProfileUpdated');
    Taro.eventCenter.trigger('nutritionGoalsUpdated');
    Taro.navigateBack();
  };

  const handleAvatarPick = async () => {
    skipAvatarReloadRef.current = true;
    Taro.showLoading({ title: '上传中...', mask: true });
    try {
      const avatarPath = await chooseAvatarImage((previewPath) => {
        setAvatarUrl(`${previewPath}?v=${Date.now()}`);
      });
      setAvatarUrl(avatarPath);
      setAvatarError('');
      const saved = saveUserAvatar(avatarPath);
      if (!saved) {
        const msg = '头像保存失败，请重试';
        setAvatarError(msg);
        Taro.showToast({ title: msg, icon: 'none' });
        return;
      }
      Taro.eventCenter.trigger('userProfileUpdated');
      Taro.showToast({ title: '头像已更新', icon: 'success' });
    } catch (e) {
      const msg = e instanceof Error ? e.message : '图片读取失败';
      if (msg !== '取消选择') {
        setAvatarError(msg);
        Taro.showToast({ title: msg, icon: 'none' });
      }
    } finally {
      Taro.hideLoading();
    }
  };

  const bmi = calculateBMI(userInfo.weight, userInfo.height);

  return (
    <View className="settings page-gradient">
      <ScrollView scrollY className="settings-scroll">
        <SecondaryHeader title="个人资料" subtitle="管理你的个人信息" />
        <View className="glass-card avatar-card">
          <View className="avatar-wrap" onClick={handleAvatarPick}>
            <UserAvatar avatarUrl={avatarUrl} name={userInfo.name} className="settings-avatar" />
            <View
              className="camera-btn"
              catchClick={(e) => {
                e.stopPropagation();
                handleAvatarPick();
              }}
            >
              <Icon name="camera" size={32} color="#6B8E6F" />
            </View>
          </View>
          <Text className="text-muted avatar-hint">点击相机图标更换头像</Text>
          {avatarError ? <Text className="text-destructive avatar-error">{avatarError}</Text> : null}
        </View>

        <View className="glass-card form-card">
          <View className="form-title">
            <Icon name="user" size={36} />
            <Text>基本信息</Text>
          </View>

          <View className="field-block">
            <Text className="field-label">昵称</Text>
            <Input
              value={userInfo.name}
              maxlength={MAX_NICKNAME_LENGTH}
              onInput={(e) => handleChange('name', e.detail.value)}
              onBlur={() => setUserInfo((prev) => ({ ...prev, name: normalizeNickname(prev.name) }))}
              className={`input-field ${nameError ? 'error' : ''}`}
              placeholder="请输入昵称"
            />
            <View className="field-meta">
              {nameError ? (
                <Text className="text-destructive">{nameError}</Text>
              ) : (
                <Text className="text-muted">保存后将在首页与「我的」中显示</Text>
              )}
              <Text className="text-muted">
                {normalizeNickname(userInfo.name).length}/{MAX_NICKNAME_LENGTH}
              </Text>
            </View>
          </View>

          <View className="field-block">
            <Text className="field-label">性别</Text>
            <View className="gender-row">
              {['男', '女'].map((option) => (
                <View
                  key={option}
                  className={`gender-option ${userInfo.gender === option ? 'active' : ''}`}
                  onClick={() => handleChange('gender', option)}
                >
                  <Text>{option}</Text>
                </View>
              ))}
            </View>
          </View>

          <View className="slider-field">
            <View className="slider-label-row">
              <Text>年龄</Text>
              <Text className="text-primary slider-val">{userInfo.age} 岁</Text>
            </View>
            <Slider
              min={10}
              max={100}
              step={1}
              value={userInfo.age}
              activeColor="#6B8E6F"
              onChanging={(e) => handleChange('age', e.detail.value)}
              onChange={(e) => handleChange('age', e.detail.value)}
            />
          </View>

          <View className="slider-field">
            <View className="slider-label-row">
              <Text>身高</Text>
              <Text className="text-primary slider-val">{userInfo.height} cm</Text>
            </View>
            <Slider
              min={100}
              max={220}
              step={1}
              value={userInfo.height}
              activeColor="#6B8E6F"
              onChanging={(e) => handleChange('height', e.detail.value)}
              onChange={(e) => handleChange('height', e.detail.value)}
            />
          </View>

          <View className="slider-field">
            <View className="slider-label-row">
              <Text>体重</Text>
              <Text className="text-primary slider-val">{userInfo.weight} kg</Text>
            </View>
            <Slider
              min={30}
              max={150}
              step={1}
              value={userInfo.weight}
              activeColor="#6B8E6F"
              onChanging={(e) => handleChange('weight', e.detail.value)}
              onChange={(e) => handleChange('weight', e.detail.value)}
            />
          </View>
        </View>

        <View className="glass-card bmi-card">
          <View className="bmi-row">
            <View>
              <Text className="text-muted">当前 BMI</Text>
              <Text className="text-primary bmi-val">{bmi.toFixed(1)}</Text>
            </View>
            <View className="bmi-right">
              <Text className="text-muted">健康状态</Text>
              <Text className="bmi-status" style={{ color: getBMIStatus(bmi).color }}>
                {getBMIStatus(bmi).text}
              </Text>
            </View>
          </View>
          <View className="bmi-tip">
            <Text className="text-muted">
              亚洲BMI标准: 偏瘦 &lt; 18.5 · 正常 18.5-22.9 · 偏重 23.0-27.4 · 肥胖 ≥ 27.5
            </Text>
          </View>
        </View>
      </ScrollView>

      {hasChanges && (
        <View className="fixed-bottom-bar">
          <Button className="btn-primary save-btn" onClick={handleSave}>
            保存修改
          </Button>
        </View>
      )}
    </View>
  );
}
