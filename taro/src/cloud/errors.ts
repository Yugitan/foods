export class CloudNotEnabledError extends Error {
  constructor(message = '云开发未启用，请在 src/config/cloud.ts 中配置 envId 并开启 enabled') {
    super(message);
    this.name = 'CloudNotEnabledError';
  }
}

export class CloudCallError extends Error {
  constructor(
    public readonly functionName: string,
    message: string
  ) {
    super(message);
    this.name = 'CloudCallError';
  }
}
