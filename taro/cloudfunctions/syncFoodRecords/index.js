const cloud = require('wx-server-sdk');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

const db = cloud.database();
const FOOD_RECORDS = 'food_records';

/**
 * 同步饮食记录
 * event: { records: FoodRecord[], mode?: 'replace' | 'merge' }
 */
exports.main = async (event) => {
  const wxContext = cloud.getWXContext();
  const openid = wxContext.OPENID;
  const { records = [], mode = 'replace' } = event || {};

  if (!Array.isArray(records)) {
    return { ok: false, message: 'records must be an array' };
  }

  const updatedAt = Date.now();
  const docId = openid;

  if (mode === 'replace') {
    await db.collection(FOOD_RECORDS).doc(docId).set({
      data: { openid, records, updatedAt }
    }).catch(async () => {
      await db.collection(FOOD_RECORDS).add({ data: { _id: docId, openid, records, updatedAt } });
    });
  } else {
    // merge 逻辑预留
    const existing = await db.collection(FOOD_RECORDS).doc(docId).get().catch(() => null);
    const merged = existing?.data?.records
      ? [...existing.data.records, ...records]
      : records;
    await db.collection(FOOD_RECORDS).doc(docId).set({
      data: { openid, records: merged, updatedAt }
    }).catch(async () => {
      await db.collection(FOOD_RECORDS).add({ data: { _id: docId, openid, records: merged, updatedAt } });
    });
  }

  return { ok: true, count: records.length, updatedAt };
};
