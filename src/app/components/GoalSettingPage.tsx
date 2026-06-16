import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, Target, Check } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from './ui/alert-dialog';
import {
  calculateCaloriesFromMacros,
  calculateMacrosFromCalories,
  scaleMacrosToCalories,
  type GoalMode,
  type NutritionGoals
} from '../utils/nutritionCalc';
import {
  buildPresetGoalValues,
  loadNutritionGoals,
  loadNutritionGoalsCustom,
  loadSelectedGoalMode,
  loadUserProfile,
  saveNutritionGoals,
  saveSelectedGoalMode
} from '../utils/userProfileStorage';

interface GoalSettingPageProps {
  onBack: () => void;
  profileVersion?: number;
}

type Goals = NutritionGoals;

const PRESET_MODE_META = [
  {
    id: 'maintain' as const,
    icon: '🌿',
    name: '保持',
    desc: '维持当前体重',
    color: 'from-[#A8B89D] to-[#8FBC8F]'
  },
  {
    id: 'loss' as const,
    icon: '🔥',
    name: '减脂',
    desc: '健康减重',
    color: 'from-[#FF8B6B] to-[#FF9500]'
  },
  {
    id: 'gain' as const,
    icon: '📈',
    name: '增重',
    desc: '增加体重',
    color: 'from-[#9ECFD9] to-[#7B8FB5]'
  },
  {
    id: 'muscle' as const,
    icon: '💪',
    name: '增肌',
    desc: '增加肌肉',
    color: 'from-[#6B8E6F] to-[#34C759]'
  }
];

export function GoalSettingPage({ onBack, profileVersion = 0 }: GoalSettingPageProps) {
  const [profile, setProfile] = useState(() => loadUserProfile());
  const presetGoalValues = useMemo(() => buildPresetGoalValues(profile), [profile]);

  const initialMode = loadSelectedGoalMode();
  const initialGoals =
    loadNutritionGoals() ?? presetGoalValues[initialMode];

  const [selectedMode, setSelectedMode] = useState<GoalMode>(initialMode);
  const [customMode, setCustomMode] = useState(() => loadNutritionGoalsCustom());
  const [goals, setGoals] = useState<Goals>(initialGoals);
  const [restoreDialogOpen, setRestoreDialogOpen] = useState(false);

  useEffect(() => {
    const freshProfile = loadUserProfile();
    const freshPresets = buildPresetGoalValues(freshProfile);
    const mode = loadSelectedGoalMode();
    const storedGoals = loadNutritionGoals();
    const presetForMode = freshPresets[mode];
    const isCustom = loadNutritionGoalsCustom();
    const goalsToShow = isCustom && storedGoals ? storedGoals : presetForMode;

    setProfile(freshProfile);
    setSelectedMode(mode);
    setGoals(goalsToShow);
    setCustomMode(isCustom);
  }, [profileVersion]);

  const presetModes = useMemo(
    () =>
      PRESET_MODE_META.map((meta) => ({
        ...meta,
        values: presetGoalValues[meta.id]
      })),
    [presetGoalValues]
  );

  const handleModeSelect = (mode: (typeof presetModes)[0]) => {
    setSelectedMode(mode.id);
    setGoals(mode.values);
    setCustomMode(false);
  };

  const handleSave = () => {
    saveNutritionGoals(goals, { custom: customMode });
    saveSelectedGoalMode(selectedMode);
    onBack();
  };

  const confirmRestoreDefault = () => {
    const freshProfile = loadUserProfile();
    const freshPresets = buildPresetGoalValues(freshProfile);
    const restored = freshPresets.maintain;

    setProfile(freshProfile);
    setSelectedMode('maintain');
    setGoals(restored);
    setCustomMode(false);
    saveNutritionGoals(restored, { custom: false });
    saveSelectedGoalMode('maintain');
    setRestoreDialogOpen(false);
  };

  const handleGoalInput = (key: keyof Goals, raw: string) => {
    if (raw !== '' && !/^\d+$/.test(raw)) return;
    const value = raw === '' ? 0 : Number(raw);

    if (key === 'calories') {
      const currentCalories = calculateCaloriesFromMacros(goals);
      const macros =
        currentCalories > 0
          ? scaleMacrosToCalories(value, goals)
          : calculateMacrosFromCalories(value, profile.weight, selectedMode);
      setGoals({ calories: value, ...macros });
    } else {
      const next = { ...goals, [key]: value };
      setGoals({
        ...next,
        calories: calculateCaloriesFromMacros(next)
      });
    }
    setCustomMode(true);
  };

  const goalFields = [
    { key: 'calories' as const, label: '每日热量', unit: 'kcal' },
    { key: 'carbs' as const, label: '碳水化合物', unit: 'g' },
    { key: 'protein' as const, label: '蛋白质', unit: 'g' },
    { key: 'fat' as const, label: '脂肪', unit: 'g' }
  ];

  const macroTotal = goals.carbs * 4 + goals.protein * 4 + goals.fat * 9;

  return (
    <div className="min-h-dvh bg-gradient-to-br from-[#E8F0E3] via-[#FDFCF8] to-[#F5F1E8]">
      {/* 头部 */}
      <div className="px-6 pt-8 pb-6 sticky top-0 bg-gradient-to-b from-[#FDFCF8] to-transparent backdrop-blur-sm z-10">
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={onBack}
            className="size-10 rounded-full bg-white/60 backdrop-blur-sm flex items-center justify-center hover:bg-white/80 transition-all"
          >
            <ChevronLeft className="size-6 text-foreground" />
          </button>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-foreground">目标计划</h1>
            <p className="text-sm text-muted-foreground mt-1">
              基于 BMR/TDEE 公式，按体重 {profile.weight}kg 计算
            </p>
          </div>
        </div>
      </div>

      <div className="px-6 space-y-6 pb-[var(--page-save-bottom-padding)]">
        {/* 预设模式 */}
        <div className="grid grid-cols-2 gap-3 overflow-visible">
          {presetModes.map((mode) => (
            <button
              key={mode.id}
              onClick={() => handleModeSelect(mode)}
              className={`relative overflow-visible rounded-3xl p-5 transition-all duration-300 ${
                selectedMode === mode.id && !customMode
                  ? 'scale-105 shadow-2xl'
                  : 'shadow-md hover:shadow-lg'
              }`}
              style={{
                background: `linear-gradient(135deg, ${mode.color.split(' ')[0].replace('from-', '')} 0%, ${mode.color.split(' ')[1].replace('to-', '')} 100%)`
              }}
            >
              {selectedMode === mode.id && !customMode && (
                <div className="absolute top-3 right-3 z-10 size-8 rounded-full bg-white flex items-center justify-center shadow-lg ring-2 ring-white/80">
                  <Check className="size-5 text-primary" />
                </div>
              )}
              <div className="text-4xl mb-3">{mode.icon}</div>
              <div className="text-left text-white space-y-1 [text-shadow:0_1px_3px_rgba(0,0,0,0.35),0_3px_8px_rgba(0,0,0,0.25)]">
                <h3 className="font-bold text-lg">{mode.name}</h3>
                <p className="text-2xl font-bold">{mode.values.calories}</p>
                <p className="text-xs opacity-90">kcal / 日</p>
              </div>
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-4">
          {/* 自定义模式 */}
          <Card className="gap-4 backdrop-blur-lg bg-white/85 border-[#6B8E6F]/15 rounded-3xl p-5 shadow-lg">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="size-10 shrink-0 rounded-full bg-primary/20 flex items-center justify-center">
                  <Target className="size-5 text-primary" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-medium text-base">自定义目标</h3>
                  <p className="text-xs text-muted-foreground">精准设定营养参数</p>
                </div>
              </div>
              {customMode && (
                <div className="size-8 shrink-0 rounded-full bg-primary flex items-center justify-center">
                  <Check className="size-5 text-white" />
                </div>
              )}
            </div>

            <div className="space-y-3">
              {goalFields.map((field) => (
                <div key={field.key} className="flex items-center gap-3">
                  <Label className="w-20 shrink-0 text-sm font-medium text-muted-foreground">
                    {field.label}
                  </Label>
                  <div className="relative flex-1 min-w-0">
                    <Input
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      value={goals[field.key] === 0 ? '' : String(goals[field.key])}
                      onChange={(e) => handleGoalInput(field.key, e.target.value)}
                      onPaste={(e) => {
                        const text = e.clipboardData.getData('text');
                        if (text !== '' && !/^\d+$/.test(text)) e.preventDefault();
                      }}
                      className="h-10 pr-12 text-base rounded-lg bg-white/60 border-[#6B8E6F]/15 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                      {field.unit}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* 营养比例可视化 */}
          <Card className="gap-4 backdrop-blur-lg bg-white/85 border-[#6B8E6F]/15 rounded-3xl p-5 shadow-lg flex flex-col">
            <h3 className="font-medium text-base">营养比例</h3>
            <div className="space-y-4 flex-1">
              {[
                { name: '碳水', value: goals.carbs * 4, color: 'bg-[#8FBC8F]' },
                { name: '蛋白质', value: goals.protein * 4, color: 'bg-[#9ECFD9]' },
                { name: '脂肪', value: goals.fat * 9, color: 'bg-[#A68A64]' }
              ].map((nutrient) => {
                const percentage =
                  macroTotal > 0
                    ? ((nutrient.value / macroTotal) * 100).toFixed(0)
                    : '0';
                return (
                  <div key={nutrient.name} className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">{nutrient.name}</span>
                      <span className="text-muted-foreground">{percentage}%</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className={`h-full ${nutrient.color} transition-all duration-500`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>

      {/* 底部固定按钮 */}
      <div className="app-fixed-bottom p-6 bg-gradient-to-t from-[#FDFCF8] via-[#FDFCF8] to-transparent">
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={() => setRestoreDialogOpen(true)}
            className="flex-1 h-14 rounded-2xl border-2 border-[#6B8E6F]/20 bg-white/60 backdrop-blur-sm hover:bg-white/80"
          >
            恢复默认
          </Button>
          <Button
            onClick={handleSave}
            className="flex-1 h-14 rounded-2xl text-lg font-medium bg-primary hover:bg-primary/90 shadow-lg"
          >
            保存目标
          </Button>
        </div>
      </div>

      <AlertDialog open={restoreDialogOpen} onOpenChange={setRestoreDialogOpen}>
        <AlertDialogContent className="z-[100] rounded-2xl max-w-sm">
          <AlertDialogHeader>
            <AlertDialogTitle>恢复默认目标？</AlertDialogTitle>
            <AlertDialogDescription>
              将清空自定义目标，并切换为「保持」模式，按当前体重（{profile.weight}
              kg）与 BMR/TDEE 公式重新计算推荐摄入。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-row gap-2 sm:justify-end">
            <AlertDialogCancel className="flex-1 rounded-xl">取消</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmRestoreDefault}
              className="flex-1 rounded-xl bg-primary hover:bg-primary/90"
            >
              确定恢复
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
