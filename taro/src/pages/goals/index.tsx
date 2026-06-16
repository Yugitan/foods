import { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, Input, Button } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import { Icon } from '../../components/icons';
import { Modal } from '../../components/Modal';
import { SecondaryHeader } from '../../components/SecondaryHeader';
import {
  calculateCaloriesFromMacros,
  calculateMacrosFromCalories,
  scaleMacrosToCalories,
  type GoalMode,
  type NutritionGoals
} from '../../utils/nutritionCalc';
import {
  buildPresetGoalValues,
  loadNutritionGoals,
  loadNutritionGoalsCustom,
  loadSelectedGoalMode,
  loadUserProfile,
  saveNutritionGoals,
  saveSelectedGoalMode
} from '../../utils/userProfileStorage';
import './index.scss';

const PRESET_MODE_META = [
  { id: 'maintain' as const, icon: '🌿', name: '保持', from: '#A8B89D', to: '#8FBC8F' },
  { id: 'loss' as const, icon: '🔥', name: '减脂', from: '#FF8B6B', to: '#FF9500' },
  { id: 'gain' as const, icon: '📈', name: '增重', from: '#9ECFD9', to: '#7B8FB5' },
  { id: 'muscle' as const, icon: '💪', name: '增肌', from: '#6B8E6F', to: '#34C759' }
];

export default function GoalSettingPage() {
  const [profile, setProfile] = useState(() => loadUserProfile());
  const presetGoalValues = useMemo(() => buildPresetGoalValues(profile), [profile]);
  const initialMode = loadSelectedGoalMode();
  const initialGoals = loadNutritionGoals() ?? presetGoalValues[initialMode];

  const [selectedMode, setSelectedMode] = useState<GoalMode>(initialMode);
  const [customMode, setCustomMode] = useState(() => loadNutritionGoalsCustom());
  const [goals, setGoals] = useState<NutritionGoals>(initialGoals);
  const [restoreDialogOpen, setRestoreDialogOpen] = useState(false);

  const syncFromStorage = useCallback(() => {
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
  }, []);

  useDidShow(syncFromStorage);

  useEffect(() => {
    Taro.eventCenter.on('userProfileUpdated', syncFromStorage);
    Taro.eventCenter.on('nutritionGoalsUpdated', syncFromStorage);
    return () => {
      Taro.eventCenter.off('userProfileUpdated', syncFromStorage);
      Taro.eventCenter.off('nutritionGoalsUpdated', syncFromStorage);
    };
  }, [syncFromStorage]);

  const presetModes = useMemo(
    () => PRESET_MODE_META.map((meta) => ({ ...meta, values: presetGoalValues[meta.id] })),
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
    Taro.eventCenter.trigger('nutritionGoalsUpdated');
    Taro.navigateBack();
  };

  const confirmRestoreDefault = () => {
    const freshProfile = loadUserProfile();
    const freshPresets = buildPresetGoalValues(freshProfile);
    const restored = freshPresets.maintain;
    setSelectedMode('maintain');
    setGoals(restored);
    setCustomMode(false);
    saveNutritionGoals(restored, { custom: false });
    saveSelectedGoalMode('maintain');
    Taro.eventCenter.trigger('nutritionGoalsUpdated');
    setRestoreDialogOpen(false);
  };

  const handleGoalInput = (key: keyof NutritionGoals, raw: string) => {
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
      setGoals({ ...next, calories: calculateCaloriesFromMacros(next) });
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
    <View className="goals page-gradient page-secondary">
      <SecondaryHeader title="目标计划" subtitle={`基于 BMR/TDEE 公式，按体重 ${profile.weight}kg 计算`} />

      <View className="goals-scroll">
        <View className="secondary-page-body">
        <View className="preset-grid">
          {presetModes.map((mode) => (
            <View
              key={mode.id}
              className={`preset-card ${selectedMode === mode.id && !customMode ? 'active' : ''}`}
              style={{ background: `linear-gradient(135deg, ${mode.from}, ${mode.to})` }}
              onClick={() => handleModeSelect(mode)}
            >
              {selectedMode === mode.id && !customMode && (
                <View className="preset-check">
                  <Icon name="check" size={28} color="#6B8E6F" />
                </View>
              )}
              <Text className="preset-emoji">{mode.icon}</Text>
              <Text className="preset-name">{mode.name}</Text>
              <Text className="preset-kcal">{mode.values.calories}</Text>
              <Text className="preset-unit">kcal / 日</Text>
            </View>
          ))}
        </View>

        <View className="glass-card custom-card">
          <View className="custom-head">
            <Icon name="target" size={40} />
            <View className="custom-meta">
              <Text className="custom-title">自定义目标</Text>
              <Text className="text-muted">精准设定营养参数</Text>
            </View>
            {customMode && (
              <View className="custom-check">
                <Icon name="check" size={28} color="#fff" />
              </View>
            )}
          </View>
          {goalFields.map((field) => (
            <View key={field.key} className="goal-field">
              <Text className="field-label">{field.label}</Text>
              <View className="field-input-wrap">
                <Input
                  type="number"
                  value={goals[field.key] === 0 ? '' : String(goals[field.key])}
                  onInput={(e) => handleGoalInput(field.key, e.detail.value)}
                  className="field-input"
                />
                <Text className="text-muted field-unit">{field.unit}</Text>
              </View>
            </View>
          ))}
        </View>

        <View className="glass-card ratio-card">
          <Text className="ratio-title">营养比例</Text>
          {[
            { name: '碳水', value: goals.carbs * 4, color: '#8FBC8F' },
            { name: '蛋白质', value: goals.protein * 4, color: '#9ECFD9' },
            { name: '脂肪', value: goals.fat * 9, color: '#A68A64' }
          ].map((nutrient) => {
            const percentage = macroTotal > 0 ? ((nutrient.value / macroTotal) * 100).toFixed(0) : '0';
            return (
              <View key={nutrient.name} className="ratio-row">
                <View className="ratio-head">
                  <Text>{nutrient.name}</Text>
                  <Text className="text-muted">{percentage}%</Text>
                </View>
                <View className="ratio-track">
                  <View className="ratio-fill" style={{ width: `${percentage}%`, background: nutrient.color }} />
                </View>
              </View>
            );
          })}
        </View>
        </View>
      </View>

      <View className="fixed-bottom-bar">
        <Button className="btn-outline bottom-btn" onClick={() => setRestoreDialogOpen(true)}>
          恢复默认
        </Button>
        <Button className="btn-primary bottom-btn" onClick={handleSave}>
          保存目标
        </Button>
      </View>

      <Modal open={restoreDialogOpen} onClose={() => setRestoreDialogOpen(false)}>
        <View className="restore-dialog">
          <Text className="restore-title">恢复默认目标？</Text>
          <Text className="text-muted restore-desc">
            将清空自定义目标，并切换为「保持」模式，按当前体重（{profile.weight}kg）与 BMR/TDEE 公式重新计算推荐摄入。
          </Text>
          <View className="restore-actions">
            <Button className="btn-outline restore-btn" onClick={() => setRestoreDialogOpen(false)}>
              取消
            </Button>
            <Button className="btn-primary restore-btn" onClick={confirmRestoreDefault}>
              确定恢复
            </Button>
          </View>
        </View>
      </Modal>
    </View>
  );
}
