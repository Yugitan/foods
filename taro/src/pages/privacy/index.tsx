import { View, Text } from '@tarojs/components';
import { Icon } from '../../components/icons';
import { SecondaryHeader } from '../../components/SecondaryHeader';
import './index.scss';

const SECTIONS = [
  {
    icon: 'database' as const,
    title: '数据收集',
    color: '#6B8E6F',
    content: [
      '我们仅收集您主动提供的饮食记录、体重、身高等健康数据',
      '不会收集您的通讯录、位置信息等无关数据',
      '所有数据均加密存储在本地设备'
    ]
  },
  {
    icon: 'lock' as const,
    title: '数据使用',
    color: '#8FBC8F',
    content: [
      '您的数据仅用于本地计算和个性化服务',
      '不会与第三方共享或出售您的个人数据',
      '匿名统计数据可能用于改进产品功能'
    ]
  },
  {
    icon: 'shield' as const,
    title: '数据安全',
    color: '#9ECFD9',
    content: [
      '采用行业标准加密技术保护您的数据',
      '数据存储在您的本地设备，您拥有完全控制权',
      '定期进行安全审计和漏洞修复'
    ]
  },
  {
    icon: 'eye' as const,
    title: '用户权利',
    color: '#A68A64',
    content: [
      '您有权随时查看、修改或删除您的个人数据',
      '您可以要求我们停止处理您的数据'
    ]
  }
];

export default function PrivacyPolicyPage() {
  return (
    <View className="privacy page-gradient page-secondary">
      <SecondaryHeader title="隐私政策" subtitle="我们重视并保护您的隐私" />

      <View className="privacy-scroll">
        <View className="privacy-body secondary-page-body">
          <View className="intro-card glass-card">
            <View className="intro-icon">
              <Icon name="shield" size={40} color="#fff" />
            </View>
            <View className="intro-body">
              <Text className="intro-title">我们的承诺</Text>
              <Text className="text-muted intro-text">
                热量记录小程序严格遵守相关法律法规，致力于保护您的个人隐私。我们采用业界领先的安全技术，确保您的数据安全。
              </Text>
            </View>
          </View>

          {SECTIONS.map((section, index) => (
            <View key={section.title} className="section-card glass-card">
              <View className="section-head">
                <View className="section-icon" style={{ background: `${section.color}1A` }}>
                  <Icon name={section.icon} size={40} color={section.color} />
                </View>
                <View className="section-meta">
                  <Text className="section-title">{section.title}</Text>
                  <Text className="text-muted section-num">第 {index + 1} 条</Text>
                </View>
              </View>
              <View className="divider" />
              {section.content.map((item, i) => (
                <View key={i} className="bullet-item">
                  <View className="bullet" style={{ background: section.color }} />
                  <Text className="text-muted bullet-text">{item}</Text>
                </View>
              ))}
            </View>
          ))}

          <View className="warning-card">
            <Icon name="alert" size={32} color="#FF9500" />
            <View className="warning-body">
              <Text className="warning-title">免责声明</Text>
              <Text className="text-muted warning-text">
                本应用提供的营养建议和热量计算仅供参考，不构成医疗建议。如有特殊健康需求，请咨询专业医疗人员。我们不对因使用本应用导致的任何健康问题承担责任。
              </Text>
            </View>
          </View>

          <View className="contact-card glass-card">
            <Text className="contact-title">联系我们</Text>
            <Text className="text-muted contact-intro">
              如对本隐私政策有任何疑问，或需要行使您的权利，请通过以下方式联系我们：
            </Text>
            <View className="contact-box">
              <Text className="text-muted">邮箱: tanjiaxi158@gmail.com</Text>
              <Text className="text-muted">更新日期: 2026年05月24日</Text>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}
