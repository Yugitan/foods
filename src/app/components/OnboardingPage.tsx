import { useMemo, useState } from 'react';
import { ChevronLeft, Leaf, Check } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Checkbox } from './ui/checkbox';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Slider } from './ui/slider';
import {
  markUserLoggedIn,
  saveNutritionGoals,
  saveSelectedGoalMode,
  saveUserProfile
} from '../utils/userProfileStorage';
import {
  calculateNutritionGoals,
  DEFAULT_USER_PROFILE,
  getDefaultHeightByGender,
  type GoalMode
} from '../utils/nutritionCalc';

interface OnboardingPageProps {
  onComplete: () => void;
}

const DEFAULT_ONBOARDING_USER_INFO = {
  age: 25,
  gender: '男',
  weight: 65
};

export function OnboardingPage({ onComplete }: OnboardingPageProps) {
  const [step, setStep] = useState(1);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [userInfo, setUserInfo] = useState(DEFAULT_ONBOARDING_USER_INFO);
  const [selectedGoal, setSelectedGoal] = useState('');

  const profile = useMemo(
    () => ({
      weight: userInfo.weight,
      height: getDefaultHeightByGender(userInfo.gender as '男' | '女' | '保密' | ''),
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

  const buildProfileFromUserInfo = (info = userInfo) => {
    const gender = (info.gender || '男') as '男' | '女' | '保密' | '';
    return {
      ...DEFAULT_USER_PROFILE,
      weight: info.weight,
      height: getDefaultHeightByGender(gender),
      age: info.age,
      gender,
      activityLevel: 'light' as const
    };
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

  const handleNext = () => {
    if (step === 2) {
      saveUserProfile(buildProfileFromUserInfo());
    }
    if (step === 3 && selectedGoal) {
      persistGoalSelection(selectedGoal as GoalMode);
    }
    if (step < 4) {
      setStep(step + 1);
    } else {
      persistUserData();
      onComplete();
    }
  };

  const handleSkip = () => {
    if (step === 2) {
      setUserInfo(DEFAULT_ONBOARDING_USER_INFO);
      saveUserProfile(buildProfileFromUserInfo(DEFAULT_ONBOARDING_USER_INFO));
      setStep(3);
      return;
    }
    if (step === 3) {
      const mode: GoalMode = selectedGoal ? (selectedGoal as GoalMode) : 'loss';
      setSelectedGoal(mode);
      persistGoalSelection(mode);
      setStep(4);
      return;
    }
    if (step < 4) {
      setStep(step + 1);
    } else {
      persistUserData();
      onComplete();
    }
  };

  const canProceed = () => {
    if (step === 1) return agreedToTerms;
    if (step === 3) return selectedGoal !== '';
    return true;
  };

  return (
    <div className="min-h-dvh bg-gradient-to-br from-[#E8F0E3] via-[#FDFCF8] to-[#F5F1E8] flex flex-col">
      {/* 头部 */}
      <div className="px-6 pt-8 pb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {step > 1 && (
            <button
              onClick={() => setStep(step - 1)}
              className="size-8 rounded-full bg-white/60 backdrop-blur-sm flex items-center justify-center hover:bg-white/80 transition-all"
            >
              <ChevronLeft className="size-5 text-foreground" />
            </button>
          )}
          <span className="text-sm text-muted-foreground">{step} / 4</span>
        </div>
        {step > 1 && step < 4 && (
          <button
            onClick={handleSkip}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            跳过
          </button>
        )}
      </div>

      {/* 内容区域 */}
      <div className="flex-1 px-6 flex flex-col justify-between pb-8">
        {step === 1 && (
          <div className="space-y-8">
            <div className="text-center space-y-4">
              <div className="size-20 mx-auto rounded-full bg-primary/20 flex items-center justify-center mb-6">
                <Leaf className="size-10 text-primary" />
              </div>
              <h1 className="text-3xl font-bold text-foreground">热量记录</h1>
              <p className="text-muted-foreground">轻松管理您的健康饮食</p>
            </div>

            <Card className="backdrop-blur-lg bg-white/85 border-[#6B8E6F]/15 rounded-3xl p-6 shadow-lg">
              <h2 className="font-medium mb-4">隐私政策 & 用户协议</h2>
              <div className="h-48 overflow-y-auto text-sm text-muted-foreground space-y-3 mb-6 pr-2">
                <p>欢迎使用热量记录小程序。我们重视并保护您的隐私。</p>
                <p>1. 数据收集：我们仅收集您主动提供的饮食记录、体重等健康数据，用于为您提供个性化服务。</p>
                <p>2. 数据使用：您的数据仅用于本地计算和云端备份，不会与第三方共享。</p>
                <p>3. 数据安全：我们采用加密技术保护您的数据安全。</p>
                <p>4. 用户权利：您有权随时查看、修改或删除您的个人数据。</p>
                <p>5. 免责声明：本应用提供的营养建议仅供参考，不构成医疗建议。</p>
              </div>

              <label className="flex items-start gap-3 cursor-pointer group">
                <Checkbox
                  checked={agreedToTerms}
                  onCheckedChange={(checked) => setAgreedToTerms(checked as boolean)}
                  className="mt-0.5"
                />
                <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">
                  我已阅读并同意隐私政策和用户协议
                </span>
              </label>
            </Card>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-8">
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-foreground">了解你的基本情况</h2>
              <p className="text-muted-foreground">帮助我们为您提供更精准的营养建议</p>
            </div>

            <div className="space-y-6">
              <Card className="backdrop-blur-lg bg-white/85 border-[#6B8E6F]/15 rounded-3xl p-6 shadow-lg space-y-6">
                <div className="space-y-3">
                  <Label>年龄</Label>
                  <div className="flex items-center gap-4">
                    <Slider
                      value={[userInfo.age]}
                      onValueChange={(value) => setUserInfo({ ...userInfo, age: value[0] })}
                      min={10}
                      max={100}
                      step={1}
                      className="flex-1"
                    />
                    <span className="text-2xl font-bold text-primary w-16 text-right">
                      {userInfo.age}
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  <Label>性别</Label>
                  <RadioGroup
                    value={userInfo.gender}
                    onValueChange={(value) => setUserInfo({ ...userInfo, gender: value })}
                    className="flex gap-3"
                  >
                    {['男', '女'].map((option) => (
                      <label
                        key={option}
                        className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-2xl border-2 cursor-pointer transition-all ${
                          userInfo.gender === option
                            ? 'border-primary bg-primary/10'
                            : 'border-border bg-white/50'
                        }`}
                      >
                        <RadioGroupItem value={option} className="sr-only" />
                        <span className="font-medium">{option}</span>
                      </label>
                    ))}
                  </RadioGroup>
                </div>

                <div className="space-y-3">
                  <Label>体重 (kg)</Label>
                  <div className="flex items-center gap-4">
                    <Slider
                      value={[userInfo.weight]}
                      onValueChange={(value) => setUserInfo({ ...userInfo, weight: value[0] })}
                      min={30}
                      max={150}
                      step={1}
                      className="flex-1"
                    />
                    <span className="text-2xl font-bold text-primary w-16 text-right">
                      {userInfo.weight}
                    </span>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-8">
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-foreground">你的目标是什么?</h2>
              <p className="text-muted-foreground">选择一个目标,我们将为您推荐合适的营养计划</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {goals.map((goal) => (
                <button
                  key={goal.id}
                  onClick={() => setSelectedGoal(goal.id)}
                  className={`relative p-6 rounded-3xl border-2 transition-all duration-300 ${
                    selectedGoal === goal.id
                      ? 'border-primary bg-primary/10 shadow-lg scale-105'
                      : 'border-border bg-white/70 hover:border-primary/50'
                  }`}
                >
                  {selectedGoal === goal.id && (
                    <div className="absolute -top-2 -right-2 size-8 rounded-full bg-primary flex items-center justify-center shadow-lg">
                      <Check className="size-5 text-white" />
                    </div>
                  )}
                  <div className="text-4xl mb-3">{goal.icon}</div>
                  <div className="text-left space-y-1">
                    <h3 className="font-bold text-lg">{goal.name}</h3>
                    <p className="text-primary font-medium">{goal.calories} kcal</p>
                    <p className="text-xs text-muted-foreground">{goal.desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="flex-1 flex flex-col items-center justify-center space-y-8 -mt-20">
            <div className="relative">
              <div className="size-32 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-2xl">
                <Check className="size-16 text-white" />
              </div>
              <div className="absolute -inset-4 rounded-full bg-primary/20 animate-ping" />
            </div>
            <div className="text-center space-y-3">
              <h2 className="text-3xl font-bold text-foreground">一切准备就绪!</h2>
              <p className="text-muted-foreground">开始记录你的健康饮食之旅</p>
            </div>
          </div>
        )}

        {/* 底部按钮 */}
        <div className="pt-8">
          <Button
            onClick={handleNext}
            disabled={!canProceed()}
            className="w-full h-14 rounded-2xl text-lg font-medium bg-primary hover:bg-primary/90 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {step === 4 ? '开始使用' : '继续'}
          </Button>
        </div>
      </div>
    </div>
  );
}
