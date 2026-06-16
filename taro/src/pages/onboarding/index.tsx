import { useMemo, useState } from 'react';
import { View, Text, Button, Checkbox, Slider, ScrollView, Input } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import { Icon } from '../../components/icons';
import {
  isOnboardingMarkedComplete,
  isValidNickname,
  markUserLoggedIn,
  MAX_NICKNAME_LENGTH,
  normalizeNickname,
  saveNutritionGoals,
  saveSelectedGoalMode,
  saveUserProfile
} from '../../utils/userProfileStorage';
import { persistAvatarFile } from '../../utils/avatarImage';
import { UserAvatar } from '../../components/UserAvatar';
import {
  calculateNutritionGoals,
  DEFAULT_USER_PROFILE,
  getDefaultHeightByGender,
  type GoalMode
} from '../../utils/nutritionCalc';
import './index.scss';

const DEFAULT_ONBOARDING_USER_INFO = {
  age: 25,
  gender: '男',
  weight: 65,
  height: getDefaultHeightByGender('男')
};

export default function OnboardingPage() {
  useDidShow(() => {
    if (isOnboardingMarkedComplete()) {
      Taro.switchTab({ url: '/pages/home/index' });
    }
  });

  const [step, setStep] = useState(1);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [userInfo, setUserInfo] = useState(DEFAULT_ONBOARDING_USER_INFO);
  const [profileBasics, setProfileBasics] = useState({ name: '', avatarUrl: '' });
  const [nameError, setNameError] = useState('');
  const [selectedGoal, setSelectedGoal] = useState('');

  const profile = useMemo(
    () => ({
      weight: userInfo.weight,
      height: userInfo.height,
      age: userInfo.age,
      gender: userInfo.gender as '男' | '女' | '保密' | '',
      activityLevel: 'light' as const
    }),
    [userInfo]
  );

  const goals = useMemo(
    () =>
      (
        [
          { id: 'maintain' as const, icon: '🌿', name: '保持', desc: '维持当前体重' },
          { id: 'loss' as const, icon: '🔥', name: '减脂', desc: '健康减重' },
          { id: 'gain' as const, icon: '📈', name: '增重', desc: '增加体重' },
          { id: 'muscle' as const, icon: '💪', name: '增肌', desc: '增加肌肉' }
        ] as const
      ).map((goal) => ({
        ...goal,
        calories: calculateNutritionGoals(profile, goal.id).calories
      })),
    [profile]
  );

  const buildProfileFromUserInfo = (info = userInfo, basics = profileBasics) => {
    const gender = (info.gender || '男') as '男' | '女' | '保密' | '';
    const name = normalizeNickname(basics.name) || DEFAULT_USER_PROFILE.name;
    return {
      ...DEFAULT_USER_PROFILE,
      name,
      avatarUrl: basics.avatarUrl || undefined,
      weight: info.weight,
      height: info.height || getDefaultHeightByGender(gender),
      age: info.age,
      gender,
      activityLevel: 'light' as const
    };
  };

  const handleChooseAvatar = async (e: { detail: { avatarUrl?: string } }) => {
    const tempPath = e.detail.avatarUrl;
    if (!tempPath) return;

    Taro.showLoading({ title: '处理中...', mask: true });
    try {
      const savedPath = await persistAvatarFile(tempPath);
      setProfileBasics((prev) => ({ ...prev, avatarUrl: savedPath }));
    } catch {
      Taro.showToast({ title: '头像保存失败', icon: 'none' });
    } finally {
      Taro.hideLoading();
    }
  };

  const persistGoalSelection = (mode: GoalMode) => {
    saveSelectedGoalMode(mode);
    saveNutritionGoals(calculateNutritionGoals(buildProfileFromUserInfo(), mode), { custom: false });
  };

  const persistUserData = () => {
    const normalizedProfile = buildProfileFromUserInfo();
    saveUserProfile(normalizedProfile);
    const mode = (selectedGoal || 'loss') as GoalMode;
    saveSelectedGoalMode(mode);
    saveNutritionGoals(calculateNutritionGoals(normalizedProfile, mode), { custom: false });
    markUserLoggedIn();
  };

  const finishOnboarding = () => {
    persistUserData();
    Taro.switchTab({ url: '/pages/home/index' });
  };

  const handleNext = () => {
    if (step === 2) {
      const name = normalizeNickname(profileBasics.name);
      if (!isValidNickname(name)) {
        setNameError(
          name.length === 0 ? '请填写昵称' : `昵称不能超过 ${MAX_NICKNAME_LENGTH} 个字符`
        );
        return;
      }
      setProfileBasics((prev) => ({ ...prev, name }));
      setNameError('');
    }
    if (step === 3) saveUserProfile(buildProfileFromUserInfo());
    if (step === 4 && selectedGoal) persistGoalSelection(selectedGoal as GoalMode);
    if (step < 5) {
      setStep(step + 1);
    } else {
      finishOnboarding();
    }
  };

  const handleSkip = () => {
    if (step === 2) {
      setProfileBasics({ name: DEFAULT_USER_PROFILE.name, avatarUrl: '' });
      setNameError('');
      setStep(3);
      return;
    }
    if (step === 4) {
      const mode: GoalMode = selectedGoal ? (selectedGoal as GoalMode) : 'loss';
      setSelectedGoal(mode);
      persistGoalSelection(mode);
      setStep(5);
      return;
    }
    if (step < 5) {
      setStep(step + 1);
    } else {
      finishOnboarding();
    }
  };

  const canProceed = () => {
    if (step === 1) return agreedToTerms;
    if (step === 2) return isValidNickname(normalizeNickname(profileBasics.name));
    if (step === 4) return selectedGoal !== '';
    return true;
  };

  return (
    <View className="onboarding page-gradient">
      <ScrollView scrollY className="onboarding-body">
        <View className="onboarding-header">
          <View className="header-left">
            {step > 1 && (
              <View className="back-round" onClick={() => setStep(step - 1)}>
                <Icon name="chevron-left" size={36} />
              </View>
            )}
            <Text className="text-muted step-indicator">{step} / 5</Text>
          </View>
          {(step === 2 || step === 4) && (
            <Text className="text-muted skip-btn" onClick={handleSkip}>
              跳过
            </Text>
          )}
        </View>
        {step === 1 && (
          <View className="step-content">
            <View className="hero">
              <UserAvatar className="hero-brand-avatar" />
              <Text className="hero-title">卡律-热量记录</Text>
              <Text className="text-muted hero-sub">轻松管理您的健康饮食</Text>
            </View>

            <View className="glass-card policy-card">
              <Text className="policy-title">隐私政策 & 用户协议</Text>
              <View className="policy-text-wrap">
                <Text className="text-muted policy-text">欢迎使用热量记录小程序。我们重视并保护您的隐私。</Text>
                <Text className="text-muted policy-text">1. 数据收集：我们仅收集您主动提供的饮食记录、体重等健康数据，用于为您提供个性化服务。</Text>
                <Text className="text-muted policy-text">2. 数据使用：您的数据仅用于本地计算和云端备份，不会与第三方共享。</Text>
                <Text className="text-muted policy-text">3. 数据安全：我们采用加密技术保护您的数据安全。</Text>
                <Text className="text-muted policy-text">4. 用户权利：您有权随时查看、修改或删除您的个人数据。</Text>
                <Text className="text-muted policy-text">5. 免责声明：本应用提供的营养建议仅供参考，不构成医疗建议。</Text>
              </View>
              <View className="agree-row" onClick={() => setAgreedToTerms(!agreedToTerms)}>
                <Checkbox checked={agreedToTerms} />
                <Text className="text-muted agree-text">我已阅读并同意隐私政策和用户协议</Text>
              </View>
            </View>
          </View>
        )}

        {step === 2 && (
          <View className="step-content">
            <Text className="step-title">设置你的头像和昵称</Text>
            <Text className="text-muted step-desc">使用微信头像与昵称，个性化你的个人资料</Text>
            <View className="glass-card profile-card">
              <View className="profile-avatar-wrap">
                <Button
                  className="avatar-choose-btn"
                  openType="chooseAvatar"
                  onChooseAvatar={handleChooseAvatar}
                >
                  <UserAvatar
                    avatarUrl={profileBasics.avatarUrl}
                    name={profileBasics.name}
                    className="onboarding-avatar"
                  />
                </Button>
                <Text className="text-muted profile-avatar-hint">点击头像，选择微信头像</Text>
              </View>
              <View className="profile-name-field">
                <Text className="field-label">昵称</Text>
                <Input
                  type="nickname"
                  className={`profile-name-input ${nameError ? 'error' : ''}`}
                  placeholder="点击输入微信昵称"
                  value={profileBasics.name}
                  maxlength={MAX_NICKNAME_LENGTH}
                  onInput={(e) => {
                    setNameError('');
                    setProfileBasics({ ...profileBasics, name: e.detail.value });
                  }}
                  onBlur={() =>
                    setProfileBasics((prev) => ({ ...prev, name: normalizeNickname(prev.name) }))
                  }
                />
                <View className="profile-name-meta">
                  {nameError ? (
                    <Text className="text-destructive">{nameError}</Text>
                  ) : (
                    <Text className="text-muted">将显示在首页与「我的」</Text>
                  )}
                  <Text className="text-muted">
                    {normalizeNickname(profileBasics.name).length}/{MAX_NICKNAME_LENGTH}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        )}

        {step === 3 && (
          <View className="step-content">
            <Text className="step-title">了解你的基本情况</Text>
            <Text className="text-muted step-desc">填写身高、体重与年龄，用于计算专属营养计划</Text>
            <View className="glass-card form-card">
              <View className="slider-field">
                <Text className="field-label">年龄</Text>
                <View className="slider-row">
                  <Slider
                    min={10}
                    max={100}
                    step={1}
                    value={userInfo.age}
                    activeColor="#6B8E6F"
                    onChanging={(e) => setUserInfo({ ...userInfo, age: e.detail.value })}
                    onChange={(e) => setUserInfo({ ...userInfo, age: e.detail.value })}
                    className="slider-flex"
                  />
                  <Text className="slider-value text-primary">{userInfo.age}</Text>
                </View>
              </View>
              <View className="slider-field">
                <Text className="field-label">性别</Text>
                <View className="gender-row">
                  {['男', '女'].map((option) => (
                    <View
                      key={option}
                      className={`gender-option ${userInfo.gender === option ? 'active' : ''}`}
                      onClick={() =>
                        setUserInfo({
                          ...userInfo,
                          gender: option,
                          height: getDefaultHeightByGender(option as '男' | '女')
                        })
                      }
                    >
                      <Text>{option}</Text>
                    </View>
                  ))}
                </View>
              </View>
              <View className="slider-field">
                <Text className="field-label">身高 (cm)</Text>
                <View className="slider-row">
                  <Slider
                    min={100}
                    max={220}
                    step={1}
                    value={userInfo.height}
                    activeColor="#6B8E6F"
                    onChanging={(e) => setUserInfo({ ...userInfo, height: e.detail.value })}
                    onChange={(e) => setUserInfo({ ...userInfo, height: e.detail.value })}
                    className="slider-flex"
                  />
                  <Text className="slider-value text-primary">{userInfo.height}</Text>
                </View>
              </View>
              <View className="slider-field">
                <Text className="field-label">体重 (kg)</Text>
                <View className="slider-row">
                  <Slider
                    min={30}
                    max={150}
                    step={1}
                    value={userInfo.weight}
                    activeColor="#6B8E6F"
                    onChanging={(e) => setUserInfo({ ...userInfo, weight: e.detail.value })}
                    onChange={(e) => setUserInfo({ ...userInfo, weight: e.detail.value })}
                    className="slider-flex"
                  />
                  <Text className="slider-value text-primary">{userInfo.weight}</Text>
                </View>
              </View>
            </View>
          </View>
        )}

        {step === 4 && (
          <View className="step-content">
            <Text className="step-title">你的目标是什么?</Text>
            <Text className="text-muted step-desc">根据你的资料，推荐合适的每日营养计划</Text>
            <View className="goal-grid">
              {goals.map((goal) => (
                <View
                  key={goal.id}
                  className={`goal-card ${selectedGoal === goal.id ? 'active' : ''}`}
                  onClick={() => setSelectedGoal(goal.id)}
                >
                  {selectedGoal === goal.id && (
                    <View className="goal-check">
                      <Icon name="check" size={28} color="#fff" />
                    </View>
                  )}
                  <Text className="goal-emoji">{goal.icon}</Text>
                  <Text className="goal-name">{goal.name}</Text>
                  <Text className="text-primary goal-kcal">{goal.calories} kcal</Text>
                  <Text className="text-muted goal-desc">{goal.desc}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {step === 5 && (
          <View className="step-done">
            <View className="done-icon-wrap">
              <View className="done-icon">
                <Icon name="check" size={96} color="#fff" />
              </View>
            </View>
            <Text className="done-title">一切准备就绪!</Text>
            <Text className="text-muted done-sub">开始记录你的健康饮食之旅</Text>
          </View>
        )}
      </ScrollView>

      <View className="onboarding-footer">
        <Button className="btn-primary next-btn" disabled={!canProceed()} onClick={handleNext}>
          {step === 5 ? '开始使用' : '继续'}
        </Button>
      </View>
    </View>
  );
}
