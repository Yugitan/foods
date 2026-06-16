import { useRef, useState, type ChangeEvent } from 'react';
import {
  isValidNickname,
  loadSelectedGoalMode,
  loadUserProfile,
  MAX_NICKNAME_LENGTH,
  normalizeNickname,
  refreshNutritionGoalsForProfile,
  saveUserAvatar,
  saveUserProfile
} from '../utils/userProfileStorage';
import { fileToAvatarDataUrl } from '../utils/avatarImage';
import { UserAvatar } from './UserAvatar';
import type { UserProfile } from '../utils/nutritionCalc';
import { ChevronLeft, Camera, User, Calendar as CalendarIcon, Weight, Ruler } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Slider } from './ui/slider';
import { Separator } from './ui/separator';

const MAX_AVATAR_SIZE_BYTES = 2 * 1024 * 1024;

interface UserSettingsPageProps {
  onBack: () => void;
  onSaved?: () => void;
}

export function UserSettingsPage({ onBack, onSaved }: UserSettingsPageProps) {
  const storedProfile = loadUserProfile();
  const [userInfo, setUserInfo] = useState({
    name: storedProfile.name,
    gender: storedProfile.gender || '女',
    age: storedProfile.age,
    weight: storedProfile.weight,
    height: storedProfile.height
  });
  const [avatarUrl, setAvatarUrl] = useState(storedProfile.avatarUrl ?? '');
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const [hasChanges, setHasChanges] = useState(false);
  const [nameError, setNameError] = useState('');
  const [avatarError, setAvatarError] = useState('');

  const handleChange = (field: string, value: string | number) => {
    if (field === 'name' && typeof value === 'string') {
      setNameError('');
    }
    setUserInfo({ ...userInfo, [field]: value });
    setHasChanges(true);
  };

  const handleSave = () => {
    const name = normalizeNickname(userInfo.name);
    if (!isValidNickname(name)) {
      setNameError(
        name.length === 0
          ? '昵称不能为空'
          : `昵称不能超过 ${MAX_NICKNAME_LENGTH} 个字符`
      );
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
    onSaved?.();
    onBack();
  };

  const handleAvatarPick = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setAvatarError('请选择图片文件');
      return;
    }
    if (file.size > MAX_AVATAR_SIZE_BYTES) {
      setAvatarError('图片大小不能超过 2MB');
      return;
    }

    try {
      const dataUrl = await fileToAvatarDataUrl(file);
      setAvatarUrl(dataUrl);
      setAvatarError('');
      saveUserAvatar(dataUrl);
      onSaved?.();
    } catch {
      setAvatarError('图片读取失败，请重试');
    }
  };

  // 计算BMI
  const bmi = userInfo.height > 0 ? (userInfo.weight / ((userInfo.height / 100) ** 2)).toFixed(1) : '0.0';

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
            <h1 className="text-2xl font-bold text-foreground">个人资料</h1>
            <p className="text-sm text-muted-foreground mt-1">管理你的个人信息</p>
          </div>
        </div>
      </div>

      <div className="px-6 space-y-6">
        {/* 头像设置 */}
        <Card className="backdrop-blur-lg bg-white/85 border-[#6B8E6F]/15 rounded-3xl p-6 shadow-lg">
          <div className="flex flex-col items-center gap-4">
            <div className="relative">
              <UserAvatar
                avatarUrl={avatarUrl}
                name={userInfo.name}
                className="size-24 border-4 border-primary/20"
              />
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                className="absolute bottom-0 right-0 size-10 rounded-full bg-transparent flex items-center justify-center p-0 border-0 shadow-none"
                aria-label="更换头像"
              >
                <Camera className="size-5 text-primary" />
              </button>
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={handleAvatarPick}
              />
            </div>
            <div className="text-center space-y-1">
              <p className="text-sm text-muted-foreground">点击相机图标更换头像</p>
              {avatarError ? <p className="text-xs text-destructive">{avatarError}</p> : null}
            </div>
          </div>
        </Card>

        {/* 基本信息 */}
        <Card className="backdrop-blur-lg bg-white/85 border-[#6B8E6F]/15 rounded-3xl p-6 shadow-lg space-y-6">
          <h3 className="font-bold text-lg flex items-center gap-2">
            <User className="size-5 text-primary" />
            基本信息
          </h3>

          <div className="space-y-5">
            {/* 昵称 */}
            <div className="space-y-2">
              <Label>昵称</Label>
              <Input
                value={userInfo.name}
                onChange={(e) => handleChange('name', e.target.value)}
                onBlur={() => setUserInfo((prev) => ({ ...prev, name: normalizeNickname(prev.name) }))}
                maxLength={MAX_NICKNAME_LENGTH}
                className={`h-12 rounded-xl bg-white/60 border-[#6B8E6F]/15 ${nameError ? 'border-destructive' : ''}`}
                placeholder="请输入昵称"
                aria-invalid={!!nameError}
              />
              <div className="flex items-center justify-between gap-2">
                {nameError ? (
                  <p className="text-xs text-destructive">{nameError}</p>
                ) : (
                  <p className="text-xs text-muted-foreground">保存后将在首页与「我的」中显示</p>
                )}
                <span className="text-xs text-muted-foreground shrink-0">
                  {normalizeNickname(userInfo.name).length}/{MAX_NICKNAME_LENGTH}
                </span>
              </div>
            </div>

            <Separator className="bg-border/50" />

            {/* 性别 */}
            <div className="space-y-3">
              <Label>性别</Label>
              <RadioGroup
                value={userInfo.gender}
                onValueChange={(value) => handleChange('gender', value)}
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

            <Separator className="bg-border/50" />

            {/* 年龄 */}
            <div className="space-y-3">
              <Label className="flex items-center justify-between">
                <span>年龄</span>
                <span className="text-xl font-bold text-primary">{userInfo.age} 岁</span>
              </Label>
              <Slider
                value={[userInfo.age]}
                onValueChange={(value) => handleChange('age', value[0])}
                min={10}
                max={100}
                step={1}
                className="w-full"
              />
            </div>

            <Separator className="bg-border/50" />

            {/* 身高 */}
            <div className="space-y-3">
              <Label className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Ruler className="size-4 text-primary" />
                  身高
                </span>
                <span className="text-xl font-bold text-primary">{userInfo.height} cm</span>
              </Label>
              <Slider
                value={[userInfo.height]}
                onValueChange={(value) => handleChange('height', value[0])}
                min={100}
                max={220}
                step={1}
                className="w-full"
              />
            </div>

            <Separator className="bg-border/50" />

            {/* 体重 */}
            <div className="space-y-3">
              <Label className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Weight className="size-4 text-primary" />
                  体重
                </span>
                <span className="text-xl font-bold text-primary">{userInfo.weight} kg</span>
              </Label>
              <Slider
                value={[userInfo.weight]}
                onValueChange={(value) => handleChange('weight', value[0])}
                min={30}
                max={150}
                step={0.1}
                className="w-full"
              />
            </div>
          </div>
        </Card>

        {/* BMI 预览 */}
        <Card className="backdrop-blur-lg bg-gradient-to-br from-primary/10 to-accent/10 border-primary/20 rounded-3xl p-6 shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">当前 BMI</p>
              <p className="text-4xl font-bold text-primary">{bmi}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground mb-1">健康状态</p>
              <p className="text-lg font-bold text-foreground">
                {parseFloat(bmi) < 18.5 ? '偏瘦' : parseFloat(bmi) < 23 ? '正常' : parseFloat(bmi) < 27.5 ? '偏重' : '肥胖'}
              </p>
            </div>
          </div>
          <div className="mt-4 p-3 bg-white/50 rounded-xl">
            <p className="text-xs text-muted-foreground">
              💡 亚洲BMI标准: 偏瘦 &lt; 18.5 · 正常 18.5-22.9 · 偏重 23.0-27.4 · 肥胖 ≥ 27.5
            </p>
          </div>
        </Card>
      </div>

      {/* 底部固定按钮 */}
      {hasChanges && (
        <div className="app-fixed-bottom p-6 bg-gradient-to-t from-[#FDFCF8] via-[#FDFCF8] to-transparent">
          <Button
            onClick={handleSave}
            className="w-full h-14 rounded-2xl text-lg font-medium bg-primary hover:bg-primary/90 shadow-lg"
          >
            保存修改
          </Button>
        </div>
      )}
    </div>
  );
}
