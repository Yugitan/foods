/**
 * 合并 docs 源数据 + 精选覆盖，预填 emoji，输出运行时 foods.json
 * 用法: node scripts/build-food-db.mjs
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { inferFoodEmoji } from './foodEmojiInfer.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');

const SOURCE_PATH = path.join(root, 'docs/foods-world-common.json');
const OUT_PATH = path.join(root, 'src/app/data/foods.json');

/** 精选食材：优先保留 id 1–12，与历史记录兼容 */
const FEATURED_OVERRIDES = [
  { id: '1', name: '鸡胸肉', calories: 165, carbs: 0, protein: 31, fat: 3.6, defaultWeight: 150, imageKey: 'foods/chicken-breast.webp', category: '肉类', emoji: '🍗' },
  { id: '2', name: '西兰花', calories: 34, carbs: 7, protein: 2.8, fat: 0.4, defaultWeight: 150, imageKey: 'foods/broccoli.webp', category: '蔬菜', emoji: '🥦' },
  { id: '3', name: '糙米饭', calories: 111, carbs: 23, protein: 2.6, fat: 0.9, defaultWeight: 150, imageKey: 'foods/brown-rice.webp', category: '主食', emoji: '🍚' },
  { id: '4', name: '鸡蛋', calories: 155, carbs: 1.1, protein: 13, fat: 11, defaultWeight: 100, imageKey: 'foods/egg.webp', category: '蛋类', emoji: '🥚' },
  { id: '5', name: '三文鱼', calories: 208, carbs: 0, protein: 20, fat: 13, defaultWeight: 120, imageKey: 'foods/salmon.webp', category: '海鲜', emoji: '🐟' },
  { id: '6', name: '燕麦', calories: 389, carbs: 66, protein: 17, fat: 7, defaultWeight: 50, imageKey: 'foods/oats.webp', category: '主食', emoji: '🥣' },
  { id: '7', name: '牛奶', calories: 63, carbs: 5, protein: 3.2, fat: 3.3, defaultWeight: 250, imageKey: 'foods/milk.webp', category: '饮品', emoji: '🥛' },
  { id: '8', name: '香蕉', calories: 89, carbs: 23, protein: 1.1, fat: 0.3, defaultWeight: 100, imageKey: 'foods/banana.webp', category: '水果', emoji: '🍌' },
  { id: '9', name: '红薯', calories: 86, carbs: 20, protein: 1.6, fat: 0.1, defaultWeight: 150, imageKey: 'foods/sweet-potato.webp', category: '主食', emoji: '🍠' },
  { id: '10', name: '牛肉', calories: 250, carbs: 0, protein: 26, fat: 15, defaultWeight: 150, imageKey: 'foods/beef.webp', category: '肉类', emoji: '🥩' },
  { id: '11', name: '豆腐', calories: 76, carbs: 1.9, protein: 8.1, fat: 4.8, defaultWeight: 150, imageKey: 'foods/tofu.webp', category: '豆制品', emoji: '🫘' },
  { id: '12', name: '菠菜', calories: 23, carbs: 3.6, protein: 2.9, fat: 0.4, defaultWeight: 150, imageKey: 'foods/spinach.webp', category: '蔬菜', emoji: '🥬' },
];

const round1 = (n) => Math.round(n * 10) / 10;

/** 别名 →  canonical 名称（便于模板/搜索短名匹配） */
const FOOD_ALIAS_TARGETS = [
  ['沙拉', '蔬菜沙拉'],
  ['轻食沙拉', '蔬菜沙拉'],
  ['混合沙拉', '蔬菜沙拉'],
  ['燕麦片', '即食燕麦片'],
  ['蛋白粉', '乳清蛋白粉'],
  ['Whey蛋白粉', '乳清蛋白粉'],
  ['分离蛋白粉', '分离乳清蛋白粉'],
  ['分离蛋白', '分离乳清蛋白粉'],
  ['米糊粉', '米糊'],
  ['健身米糊粉', '健身米糊'],
  ['酵母蛋白', '酵母蛋白粉'],
  ['肌酸', '一水肌酸'],
  ['谷氨酰胺', '谷氨酰胺粉'],
  ['支链氨基酸', '支链氨基酸粉'],
  ['BCAA', '支链氨基酸粉'],
  ['氮泵', '氮泵冲剂'],
  ['代餐粉', '代餐粉(健身)'],
  ['碳水补充剂', '碳水粉'],
  ['麦芽糊精粉', '麦芽糊精'],
  ['左旋肉碱', '左旋肉碱粉'],
  ['HMB', 'HMB粉'],
  ['即饮蛋白', '即饮蛋白饮'],
  ['蛋清', '盒装蛋清液'],
  ['蛋白饮', '即饮蛋白饮'],
  ['能量胶', '运动能量胶'],
  ['EAA', 'EAA氨基酸粉'],
  ['MCT', 'MCT椰子油粉'],
  ['鱼油', '鱼油(健身)'],
  ['全麦意面', '全麦意面(干)'],
  ['全麦面包片', '全麦面包'],
  ['酸奶', '原味酸奶'],
  ['黑咖啡', '美式咖啡'],
  ['咖啡', '美式咖啡'],
  ['米饭', '白米饭'],
  ['大米饭', '白米饭'],
  ['瘦猪肉', '猪里脊'],
  ['猪瘦肉', '猪里脊'],
  ['牛排', '牛排(西冷)'],
  ['西冷牛排', '牛排(西冷)'],
  ['意面', '意面(熟)'],
  ['意大利面', '意面(熟)'],
  ['乌冬面', '乌冬面(熟)'],
  ['荞麦面', '荞麦面(熟)'],
  ['河粉', '河粉(熟)'],
  ['米粉', '米粉(熟)'],
  ['豆浆无糖', '豆浆(无糖)'],
  ['无糖豆浆', '豆浆(无糖)'],
];

function applyAliases(foods) {
  const byName = new Map(foods.map((f) => [f.name, f]));

  for (const [alias, targetName] of FOOD_ALIAS_TARGETS) {
    const target = byName.get(targetName);
    if (!target) continue;
    if (!target.aliases) target.aliases = [];
    if (!target.aliases.includes(alias)) {
      target.aliases.push(alias);
    }
  }
}

function normalizeRow(row) {
  const imageKey =
    row.imageKey ||
    (row.imageSlug ? `foods/${row.imageSlug}.webp` : `foods/${row.id.replace(/^food-/, '')}.webp`);

  const item = {
    id: row.id,
    name: row.name.trim(),
    calories: round1(row.calories),
    carbs: round1(row.carbs),
    protein: round1(row.protein),
    fat: round1(row.fat),
    defaultWeight: Math.round(row.defaultWeight),
    imageKey,
    category: row.category.trim(),
    emoji:
      (typeof row.emoji === 'string' && row.emoji.trim()) ||
      inferFoodEmoji({ name: row.name, category: row.category, imageKey }),
  };

  if (Array.isArray(row.aliases) && row.aliases.length > 0) {
    item.aliases = row.aliases.map((a) => String(a).trim()).filter(Boolean);
  }

  return item;
}

function build() {
  const source = JSON.parse(fs.readFileSync(SOURCE_PATH, 'utf8'));
  const byName = new Map();

  for (const row of FEATURED_OVERRIDES) {
    const item = normalizeRow(row);
    byName.set(item.name, item);
  }

  for (const row of source.foods) {
    if (byName.has(row.name)) continue;
    byName.set(row.name, normalizeRow(row));
  }

  const foods = Array.from(byName.values()).sort((a, b) => {
    const aFeatured = /^[1-9]$|^1[0-2]$/.test(a.id);
    const bFeatured = /^[1-9]$|^1[0-2]$/.test(b.id);
    if (aFeatured && !bFeatured) return -1;
    if (!aFeatured && bFeatured) return 1;
    return a.name.localeCompare(b.name, 'zh-CN');
  });

  applyAliases(foods);

  const featuredIds = FEATURED_OVERRIDES.map((f) => f.id);
  const categories = [...new Set(foods.map((f) => f.category))].sort((a, b) =>
    a.localeCompare(b, 'zh-CN')
  );

  const output = {
    meta: {
      version: '2.0.0',
      generatedAt: new Date().toISOString().slice(0, 10),
      total: foods.length,
      featuredIds,
      categories,
      unit: 'per_100g',
    },
    foods,
  };

  fs.writeFileSync(OUT_PATH, `${JSON.stringify(output, null, 2)}\n`, 'utf8');
  console.log(`✓ ${foods.length} foods → ${path.relative(root, OUT_PATH)}`);
  console.log(`  categories: ${categories.length}, featured: ${featuredIds.length}`);
}

build();
