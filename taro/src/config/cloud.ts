/**
 * 微信云开发配置
 *
 * 启用步骤：
 * 1. 在微信开发者工具中开通云开发，创建环境
 * 2. 将环境 ID 填入 envId
 * 3. 将 enabled 设为 true
 * 4. 在 cloudfunctions/ 目录右键上传并部署云函数
 */
export const cloudConfig = {
  /** 云环境 ID，形如 calorie-tracker-xxxxx */
  envId: '',
  /** 为 true 且 envId 已填写时，App 启动时会初始化 Taro.cloud */
  enabled: false,
  /** 是否记录用户访问，便于排查问题 */
  traceUser: true
} as const;

export type CloudConfig = typeof cloudConfig;
