import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.dirname(fileURLToPath(import.meta.url));
const src = path.join(root, '../src/app/data/foods.json');
const dest = path.join(root, '../taro/src/data/foods.json');
const featuredDest = path.join(root, '../taro/src/data/featured-foods.json');

fs.mkdirSync(path.dirname(dest), { recursive: true });
fs.copyFileSync(src, dest);

const bundle = JSON.parse(fs.readFileSync(dest, 'utf8'));
const featuredIds = bundle.meta?.featuredIds ?? [];
const foodsById = new Map(bundle.foods.map((food) => [food.id, food]));
const featuredFoods = featuredIds
  .map((id) => foodsById.get(id))
  .filter(Boolean)
  .slice(0, 12);

fs.writeFileSync(featuredDest, JSON.stringify(featuredFoods, null, 2));
console.log('Synced foods.json to taro/src/data/');
console.log(`Generated featured-foods.json (${featuredFoods.length} items)`);
