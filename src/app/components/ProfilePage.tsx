import { useMemo, useState } from 'react';
import { getLoginDays, loadUserProfile } from '../utils/userProfileStorage';
import type { DailyStats } from '../hooks/useFoodRecords';
import { Target, BookTemplate, Settings, FileText, Trash2, ChevronRight } from 'lucide-react';
import { Card } from './ui/card';
import { cn } from './ui/utils';
import { Button } from './ui/button';
import { UserAvatar } from './UserAvatar';
import { Separator } from './ui/separator';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from './ui/alert-dialog';

interface ProfilePageProps {
  profileVersion?: number;
  todayStats: DailyStats;
  totalRecordDays: number;
  onNavigateToGoals: () => void;
  onNavigateToTemplates: () => void;
  onNavigateToSettings: () => void;
  onNavigateToPrivacy: () => void;
  onClearData: () => void;
}

export function ProfilePage({
  profileVersion = 0,
  todayStats,
  totalRecordDays,
  onNavigateToGoals,
  onNavigateToTemplates,
  onNavigateToSettings,
  onNavigateToPrivacy,
  onClearData
}: ProfilePageProps) {
  const [clearDialogOpen, setClearDialogOpen] = useState(false);

  const userProfile = useMemo(() => loadUserProfile(), [profileVersion]);
  const userInfo = {
    name: userProfile.name,
    avatarUrl: userProfile.avatarUrl,
    weight: userProfile.weight,
    height: userProfile.height
  };

  // 计算BMI
  const bmi = (userInfo.weight / ((userInfo.height / 100) ** 2)).toFixed(1);
  const getBMIStatus = () => {
    const bmiValue = parseFloat(bmi);
    if (bmiValue < 18.5) return { text: '偏瘦', color: 'text-[#9ECFD9]' };
    if (bmiValue < 23) return { text: '正常', color: 'text-[#8FBC8F]' };
    if (bmiValue < 27.5) return { text: '偏重', color: 'text-[#FF9500]' };
    return { text: '肥胖', color: 'text-[#FF3B30]' };
  };

  const bmiStatus = getBMIStatus();
  const loginDays = useMemo(() => getLoginDays(), [profileVersion]);

  const userStats = useMemo(
    () => [
      {
        label: '今日摄入',
        value: String(Math.round(todayStats.calories)),
        color: 'text-primary'
      },
      {
        label: '记录天数',
        value: String(totalRecordDays),
        color: 'text-[#8FBC8F]'
      },
      {
        label: 'BMI指数',
        value: bmi,
        subLabel: bmiStatus.text,
        color: bmiStatus.color
      }
    ],
    [todayStats.calories, totalRecordDays, bmi, bmiStatus]
  );

  const glassCardClass =
    '!bg-transparent backdrop-blur-2xl bg-gradient-to-br from-white/30 via-white/12 to-white/5 border border-white/55 shadow-[0_8px_32px_rgba(107,142,111,0.1)] ring-1 ring-inset ring-white/45';

  const menuSections = [
    {
      title: '计划与模板',
      items: [
        {
          icon: Target,
          label: '目标计划',
          desc: '设定营养目标',
          color: 'text-primary',
          bgColor: 'bg-primary/10',
          onClick: onNavigateToGoals
        },
        {
          icon: BookTemplate,
          label: '饮食模板',
          desc: '快速记录常用搭配',
          color: 'text-[#8FBC8F]',
          bgColor: 'bg-[#8FBC8F]/10',
          onClick: onNavigateToTemplates
        }
      ]
    },
    {
      title: '数据与隐私',
      items: [
        {
          icon: FileText,
          label: '隐私政策',
          desc: '查看隐私条款',
          color: 'text-muted-foreground',
          bgColor: 'bg-white/30 backdrop-blur-sm',
          onClick: onNavigateToPrivacy
        },
        {
          icon: Trash2,
          label: '清除数据',
          desc: '删除所有记录',
          color: 'text-destructive',
          bgColor: 'bg-destructive/10',
          onClick: () => setClearDialogOpen(true)
        }
      ]
    }
  ];

  return (
    <div className="min-h-full bg-gradient-to-br from-[#E8F0E3] via-[#FDFCF8] to-[#F5F1E8] pb-6">
      {/* 头部 */}
      <div className="px-6 pt-8 pb-6">
        <h1 className="text-2xl font-bold text-foreground mb-2">我的</h1>
        <p className="text-sm text-muted-foreground">个人概况与饮食计划</p>
      </div>

      {/* 用户信息卡片 */}
      <div className="px-6 mb-6">
        <Card className={cn(glassCardClass, 'rounded-3xl p-6 relative overflow-hidden')}>
          {/* 背景装饰 */}
          <div className="absolute -right-10 -top-10 size-32 rounded-full bg-[#8FBC8F]/10 blur-3xl" />
          <div className="absolute -left-8 -bottom-8 size-28 rounded-full bg-[#9ECFD9]/10 blur-3xl" />

          <div className="relative">
            <div className="flex items-center gap-4 mb-6">
              <button
                type="button"
                onClick={onNavigateToSettings}
                className="size-16 shrink-0 rounded-full p-0 overflow-hidden border-2 border-primary/20 hover:border-primary/40 hover:opacity-90 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                aria-label="编辑个人资料"
              >
                <UserAvatar
                  key={userInfo.avatarUrl ?? 'default'}
                  avatarUrl={userInfo.avatarUrl}
                  name={userInfo.name}
                  className="size-full"
                />
              </button>
              <div className="flex-1">
                <h2 className="text-xl font-bold text-foreground">{userInfo.name}</h2>
                <p className="text-sm text-muted-foreground">登录 {loginDays} 天</p>
              </div>
              <button
                onClick={onNavigateToSettings}
                className="size-10 rounded-full bg-white/25 backdrop-blur-md border border-white/50 flex items-center justify-center hover:bg-white/40 transition-all"
              >
                <Settings className="size-5 text-foreground" />
              </button>
            </div>

            {/* 统计数据 */}
            <div className="grid grid-cols-3 gap-4">
              {userStats.map((stat) => (
                <div key={stat.label} className="text-center space-y-1">
                  <div className={`text-2xl font-bold ${stat.color}`}>
                    {stat.value}
                  </div>
                  {stat.subLabel ? (
                    <div className={`text-xs font-medium ${stat.color}`}>{stat.subLabel}</div>
                  ) : null}
                  <div className="text-xs text-muted-foreground">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* 菜单列表 */}
      <div className="px-6 space-y-6">
        {menuSections.map((section, sectionIndex) => (
          <div key={section.title}>
            <h3 className="text-sm font-medium text-muted-foreground mb-3 px-2">
              {section.title}
            </h3>
            <Card className={cn(glassCardClass, 'gap-0 rounded-3xl overflow-hidden')}>
              {section.items.map((item, index) => (
                <div key={item.label}>
                  <button
                    onClick={item.onClick}
                    className="w-full px-5 py-4 flex items-center gap-4 hover:bg-white/25 transition-all active:scale-[0.98]"
                  >
                    <div className={`size-12 rounded-2xl ${item.bgColor} flex items-center justify-center`}>
                      <item.icon className={`size-6 ${item.color}`} />
                    </div>
                    <div className="flex-1 text-left">
                      <div className="font-medium text-foreground">{item.label}</div>
                      <div className="text-xs text-muted-foreground">{item.desc}</div>
                    </div>
                    <ChevronRight className="size-5 text-muted-foreground" />
                  </button>
                  {index < section.items.length - 1 && (
                    <Separator className="mx-5 bg-white/35" />
                  )}
                </div>
              ))}
            </Card>
          </div>
        ))}
      </div>

      {/* 版本信息 */}
      <div className="px-6 mt-8 text-center">
        <p className="text-xs text-muted-foreground">卡律-热量记录 v1.0.0</p>
        <p className="text-xs text-muted-foreground mt-1">自然健康，从记录开始</p>
      </div>

      {/* 清除数据确认对话框 */}
      <AlertDialog open={clearDialogOpen} onOpenChange={setClearDialogOpen}>
        <AlertDialogContent className="backdrop-blur-xl bg-white/95 border-[#6B8E6F]/20 rounded-3xl max-w-sm">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl font-bold flex items-center gap-3">
              <div className="size-12 rounded-2xl bg-destructive/10 flex items-center justify-center">
                <Trash2 className="size-6 text-destructive" />
              </div>
              <span>清除所有数据</span>
            </AlertDialogTitle>
            <AlertDialogDescription className="text-base leading-relaxed pt-4">
              此操作将永久删除所有饮食记录、个人设置和历史数据。此操作<span className="text-destructive font-bold">不可撤销</span>，请谨慎操作。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="pt-4">
            <AlertDialogCancel className="rounded-2xl border-2 border-[#6B8E6F]/20 h-12">
              取消
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                onClearData();
                setClearDialogOpen(false);
              }}
              className="rounded-2xl bg-destructive hover:bg-destructive/90 h-12"
            >
              确认清除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
