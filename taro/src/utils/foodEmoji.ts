import type { FoodItem } from '../types/food';

/** 分类默认 emoji（数据库未填 emoji 时的兜底） */
const CATEGORY_EMOJI: Record<string, string> = {
  主食: '🍚',
  肉类: '🥩',
  海鲜: '🐟',
  蔬菜: '🥬',
  水果: '🍎',
  蛋类: '🥚',
  豆制品: '🫘',
  乳制品: '🥛',
  坚果: '🥜',
  饮品: '🥤',
  快餐: '🍔',
  甜点: '🍰',
  汤羹: '🍲',
  小吃: '🥟',
  轻食: '🥗',
  油脂调料: '🫒',
};

/** 名称关键词 → emoji（长词优先） */
const KEYWORD_EMOJI: [string, string][] = [
  ['鸡胸肉', '🍗'],
  ['鸡腿', '🍗'],
  ['炸鸡', '🍗'],
  ['烤鸡', '🍗'],
  ['宫保鸡丁', '🍗'],
  ['咖喱鸡', '🍛'],
  ['鸡肉', '🍗'],
  ['三文鱼刺身', '🐟'],
  ['三文鱼', '🐟'],
  ['刺身', '🍣'],
  ['寿司', '🍣'],
  ['金枪鱼', '🐟'],
  ['鳕鱼', '🐟'],
  ['虾仁', '🦐'],
  ['龙虾', '🦞'],
  ['螃蟹', '🦀'],
  ['生蚝', '🦪'],
  ['炸鱼', '🐟'],
  ['西冷牛排', '🥩'],
  ['瘦牛肉', '🥩'],
  ['牛排', '🥩'],
  ['牛肉', '🥩'],
  ['羊排', '🐑'],
  ['羊肉串', '🐑'],
  ['羊肉', '🐑'],
  ['猪里脊', '🥓'],
  ['培根', '🥓'],
  ['香肠', '🌭'],
  ['热狗', '🌭'],
  ['汉堡', '🍔'],
  ['披萨', '🍕'],
  ['薯条', '🍟'],
  ['西兰花', '🥦'],
  ['菠菜', '🥬'],
  ['番茄', '🍅'],
  ['黄瓜', '🥒'],
  ['胡萝卜', '🥕'],
  ['土豆', '🥔'],
  ['红薯', '🍠'],
  ['茄子', '🍆'],
  ['蘑菇', '🍄'],
  ['牛油果', '🥑'],
  ['泡菜', '🥬'],
  ['沙拉', '🥗'],
  ['香蕉', '🍌'],
  ['苹果', '🍎'],
  ['橙子', '🍊'],
  ['葡萄', '🍇'],
  ['草莓', '🍓'],
  ['蓝莓', '🫐'],
  ['芒果', '🥭'],
  ['菠萝', '🍍'],
  ['西瓜', '🍉'],
  ['榴莲', '🥭'],
  ['荔枝', '🍒'],
  ['鸡蛋', '🥚'],
  ['蛋白', '🥚'],
  ['蛋白粉', '💪'],
  ['米糊', '🥣'],
  ['肌酸', '💪'],
  ['增肌粉', '💪'],
  ['氮泵', '🥤'],
  ['豆腐', '🫘'],
  ['全脂牛奶', '🥛'],
  ['豆浆', '🥛'],
  ['牛奶', '🥛'],
  ['酸奶', '🥛'],
  ['奶酪', '🧀'],
  ['芝士', '🧀'],
  ['黄油', '🧈'],
  ['杏仁', '🌰'],
  ['核桃', '🌰'],
  ['花生', '🥜'],
  ['腰果', '🥜'],
  ['咖啡', '☕'],
  ['绿茶', '🍵'],
  ['茶', '🍵'],
  ['啤酒', '🍺'],
  ['葡萄酒', '🍷'],
  ['橙汁', '🧃'],
  ['椰子水', '🥥'],
  ['糙米饭', '🍚'],
  ['白米饭', '🍚'],
  ['米饭', '🍚'],
  ['糙米', '🍚'],
  ['面包', '🍞'],
  ['法棍', '🥖'],
  ['意面', '🍝'],
  ['拉面', '🍜'],
  ['乌冬', '🍜'],
  ['河粉', '🍜'],
  ['水饺', '🥟'],
  ['饺子', '🥟'],
  ['煎饺', '🥟'],
  ['春卷', '🥟'],
  ['炒饭', '🍚'],
  ['饭团', '🍙'],
  ['燕麦片', '🥣'],
  ['燕麦', '🥣'],
  ['藜麦', '🥣'],
  ['玉米饼', '🌮'],
  ['塔可', '🌮'],
  ['卷饼', '🌯'],
  ['三明治', '🥪'],
  ['方便面', '🍜'],
  ['巧克力', '🍫'],
  ['冰淇淋', '🍦'],
  ['蛋糕', '🍰'],
  ['提拉米苏', '🍰'],
  ['可颂', '🥐'],
  ['甜甜圈', '🍩'],
  ['麻婆豆腐', '🌶️'],
  ['冬阴功', '🍲'],
  ['味噌', '🍲'],
  ['罗宋汤', '🍲'],
  ['咖喱', '🍛'],
  ['香饭', '🍚'],
  ['拌饭', '🍚'],
  ['炸豆丸', '🧆'],
  ['沙威玛', '🥙'],
  ['蜂蜜', '🍯'],
  ['酱油', '🫙'],
  ['橄榄油', '🫒'],
  ['花生酱', '🥜'],
  ['虾', '🦐'],
  ['鱼', '🐟'],
  ['鸭', '🦆'],
  ['猪', '🥓'],
  ['牛', '🥩'],
  ['羊', '🐑'],
  ['鸡', '🍗'],
  ['蛋', '🥚'],
  ['米', '🍚'],
  ['面', '🍜'],
  ['汤', '🍲'],
  ['酒', '🍷'],
  ['奶', '🥛'],
  ['豆', '🫘'],
  ['菜', '🥬'],
  ['果', '🍎'],
];

const SLUG_EMOJI: Record<string, string> = {
  'chicken-breast': '🍗',
  broccoli: '🥦',
  'brown-rice': '🍚',
  'white-rice': '🍚',
  egg: '🥚',
  salmon: '🐟',
  oats: '🥣',
  milk: '🥛',
  banana: '🍌',
  'sweet-potato': '🍠',
  beef: '🥩',
  tofu: '🫘',
  spinach: '🥬',
};

const SORTED_KEYWORDS = [...KEYWORD_EMOJI].sort((a, b) => b[0].length - a[0].length);

function slugFromImageKey(imageKey: string): string {
  return imageKey.replace(/^foods\//, '').replace(/\.webp$/i, '');
}

function matchKeyword(name: string): string | undefined {
  for (const [keyword, emoji] of SORTED_KEYWORDS) {
    if (name.includes(keyword)) return emoji;
  }
  return undefined;
}

/** 根据名称、分类、imageKey 推断 emoji（供 build:foods 脚本与新增数据使用） */
export function inferFoodEmoji(
  input: Pick<FoodItem, 'name' | 'category' | 'imageKey'>
): string {
  const fromName = matchKeyword(input.name);
  if (fromName) return fromName;

  const slug = slugFromImageKey(input.imageKey);
  if (SLUG_EMOJI[slug]) return SLUG_EMOJI[slug];

  return CATEGORY_EMOJI[input.category] ?? '🍽️';
}

/** 解析展示 emoji：优先数据库已烘焙字段 */
export function resolveFoodEmoji(
  food: Pick<FoodItem, 'emoji' | 'name' | 'category' | 'imageKey'>
): string {
  const trimmed = food.emoji?.trim();
  if (trimmed) return trimmed;
  return inferFoodEmoji(food);
}
