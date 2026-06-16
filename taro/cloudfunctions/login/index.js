const cloud = require('wx-server-sdk');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

/**
 * 云登录：返回 openid，供后续数据隔离与鉴权
 * 客户端：import { cloudLogin } from '@/cloud'
 */
exports.main = async () => {
  const wxContext = cloud.getWXContext();

  return {
    openid: wxContext.OPENID,
    appid: wxContext.APPID,
    unionid: wxContext.UNIONID || undefined
  };
};
