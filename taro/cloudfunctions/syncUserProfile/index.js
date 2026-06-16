const cloud = require('wx-server-sdk');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

const db = cloud.database();
const USERS = 'users';

/**
 * 同步用户资料与营养目标
 * event: { profile, nutritionGoals?, selectedGoalMode? }
 */
exports.main = async (event) => {
  const wxContext = cloud.getWXContext();
  const openid = wxContext.OPENID;
  const { profile, nutritionGoals, selectedGoalMode } = event || {};

  if (!profile) {
    return { ok: false, message: 'profile is required' };
  }

  const updatedAt = Date.now();
  const doc = {
    openid,
    profile,
    nutritionGoals: nutritionGoals || null,
    selectedGoalMode: selectedGoalMode || null,
    updatedAt
  };

  // 预留：按 openid upsert 用户文档
  await db.collection(USERS).doc(openid).set({
    data: doc
  }).catch(async () => {
    await db.collection(USERS).add({ data: { _id: openid, ...doc } });
  });

  return { ok: true, updatedAt };
};
