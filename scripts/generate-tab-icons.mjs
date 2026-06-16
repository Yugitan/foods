import sharp from 'sharp';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, '../taro/src/assets/tab');

const icons = [
  { name: 'home', color: '#6B7264', active: '#6B8E6F' },
  { name: 'records', color: '#6B7264', active: '#6B8E6F' },
  { name: 'profile', color: '#6B7264', active: '#6B8E6F' }
];

async function createCirclePng(color, outPath) {
  const svg = `<svg width="81" height="81" xmlns="http://www.w3.org/2000/svg">
    <circle cx="40.5" cy="40.5" r="18" fill="${color}"/>
  </svg>`;
  await sharp(Buffer.from(svg)).png().toFile(outPath);
}

for (const icon of icons) {
  await createCirclePng(icon.color, path.join(outDir, `${icon.name}.png`));
  await createCirclePng(icon.active, path.join(outDir, `${icon.name}-active.png`));
}

console.log('Tab icons created');
