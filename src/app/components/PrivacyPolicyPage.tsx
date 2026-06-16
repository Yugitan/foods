import { ChevronLeft, Shield, Lock, Eye, Database, AlertCircle } from 'lucide-react';
import { Card } from './ui/card';
import { Separator } from './ui/separator';

interface PrivacyPolicyPageProps {
  onBack: () => void;
}

export function PrivacyPolicyPage({ onBack }: PrivacyPolicyPageProps) {
  const sections = [
    {
      icon: Database,
      title: '数据收集',
      color: 'text-primary',
      bgColor: 'bg-primary/10',
      content: [
        '我们仅收集您主动提供的饮食记录、体重、身高等健康数据',
        '不会收集您的通讯录、位置信息等无关数据',
        '所有数据均加密存储在本地设备'
      ]
    },
    {
      icon: Lock,
      title: '数据使用',
      color: 'text-[#8FBC8F]',
      bgColor: 'bg-[#8FBC8F]/10',
      content: [
        '您的数据仅用于本地计算和个性化服务',
        '不会与第三方共享或出售您的个人数据',
        '匿名统计数据可能用于改进产品功能'
      ]
    },
    {
      icon: Shield,
      title: '数据安全',
      color: 'text-[#9ECFD9]',
      bgColor: 'bg-[#9ECFD9]/10',
      content: [
        '采用行业标准加密技术保护您的数据',
        '数据存储在您的本地设备，您拥有完全控制权',
        '定期进行安全审计和漏洞修复'
      ]
    },
    {
      icon: Eye,
      title: '用户权利',
      color: 'text-[#A68A64]',
      bgColor: 'bg-[#A68A64]/10',
      content: [
        '您有权随时查看、修改或删除您的个人数据',
        '您可以要求我们停止处理您的数据'
      ]
    }
  ];

  return (
    <div className="min-h-dvh bg-gradient-to-br from-[#E8F0E3] via-[#FDFCF8] to-[#F5F1E8] pb-8">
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
            <h1 className="text-2xl font-bold text-foreground">隐私政策</h1>
            <p className="text-sm text-muted-foreground mt-1">我们重视并保护您的隐私</p>
          </div>
        </div>
      </div>

      <div className="px-6 space-y-6">
        {/* 概述卡片 */}
        <Card className="backdrop-blur-lg bg-gradient-to-br from-primary/10 to-accent/10 border-primary/20 rounded-3xl p-6 shadow-lg">
          <div className="flex items-start gap-4">
            <div className="size-12 rounded-2xl bg-primary flex items-center justify-center flex-shrink-0">
              <Shield className="size-6 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-lg mb-2">我们的承诺</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                热量记录小程序严格遵守相关法律法规，致力于保护您的个人隐私。我们采用业界领先的安全技术，确保您的数据安全。
              </p>
            </div>
          </div>
        </Card>

        {/* 详细条款 */}
        {sections.map((section, index) => {
          const Icon = section.icon;
          return (
            <Card
              key={section.title}
              className="backdrop-blur-lg bg-white/85 border-[#6B8E6F]/15 rounded-3xl p-6 shadow-lg"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className={`size-12 rounded-2xl ${section.bgColor} flex items-center justify-center`}>
                  <Icon className={`size-6 ${section.color}`} />
                </div>
                <div>
                  <h3 className="font-bold text-lg">{section.title}</h3>
                  <p className="text-xs text-muted-foreground">第 {index + 1} 条</p>
                </div>
              </div>

              <Separator className="mb-4 bg-border/50" />

              <ul className="space-y-3">
                {section.content.map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className={`mt-1.5 size-1.5 rounded-full ${section.color.replace('text-', 'bg-')} flex-shrink-0`} />
                    <span className="text-sm text-muted-foreground leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </Card>
          );
        })}

        {/* 免责声明 */}
        <Card className="backdrop-blur-lg bg-[#FF9500]/10 border-[#FF9500]/20 rounded-3xl p-5 shadow-lg">
          <div className="flex items-start gap-3">
            <AlertCircle className="size-5 text-[#FF9500] flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h4 className="font-medium text-sm mb-2">免责声明</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                本应用提供的营养建议和热量计算仅供参考，不构成医疗建议。如有特殊健康需求，请咨询专业医疗人员。我们不对因使用本应用导致的任何健康问题承担责任。
              </p>
            </div>
          </div>
        </Card>

        {/* 联系方式 */}
        <Card className="backdrop-blur-lg bg-white/85 border-[#6B8E6F]/15 rounded-3xl p-6 shadow-lg">
          <h3 className="font-bold text-lg mb-4">联系我们</h3>
          <div className="space-y-3 text-sm text-muted-foreground">
            <p>
              如对本隐私政策有任何疑问，或需要行使您的权利，请通过以下方式联系我们：
            </p>
            <div className="p-4 bg-muted/30 rounded-xl space-y-2">
              <div className="flex items-center gap-2">
                <span className="font-medium text-foreground">邮箱:</span>
                <span>tanjiaxi158@gmail.com</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-medium text-foreground">更新日期:</span>
                <span>2026年05月24日</span>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
