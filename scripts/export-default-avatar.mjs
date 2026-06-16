/**
 * 导出首页默认用户头像（树叶 fallback）为 JPG
 * 配色与 UserAvatar 默认头像 + HomePage 按钮样式一致
 */
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(__dirname, '../src/assets');
const SIZE = 512;
const PRIMARY = '#6B8E6F';
const PRIMARY_20 = 'rgba(107, 142, 111, 0.2)';
const BORDER_WIDTH = Math.round((SIZE / 40) * 2);

const LEAF_PATHS = [
  'M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z',
  'M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12',
];

const iconSize = Math.round((SIZE / 40) * 20);
const iconX = (SIZE - iconSize) / 2;
const iconY = (SIZE - iconSize) / 2;
const radius = SIZE / 2 - BORDER_WIDTH / 2;

const svg = `
<svg width="${SIZE}" height="${SIZE}" xmlns="http://www.w3.org/2000/svg">
  <circle cx="${SIZE / 2}" cy="${SIZE / 2}" r="${radius}" fill="${PRIMARY_20}" />
  <circle
    cx="${SIZE / 2}"
    cy="${SIZE / 2}"
    r="${radius}"
    fill="none"
    stroke="${PRIMARY_20}"
    stroke-width="${BORDER_WIDTH}"
  />
  <svg x="${iconX}" y="${iconY}" width="${iconSize}" height="${iconSize}" viewBox="0 0 24 24" fill="none">
    ${LEAF_PATHS.map(
      (d) =>
        `<path d="${d}" stroke="${PRIMARY}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />`
    ).join('\n    ')}
  </svg>
</svg>`;

const outPath = join(OUT_DIR, 'default-avatar.jpg');

await sharp(Buffer.from(svg), { background: PRIMARY_20 })
  .flatten({ background: { r: 214, g: 227, b: 215 } })
  .jpeg({ quality: 95, mozjpeg: true })
  .toFile(outPath);

console.log(`已导出: ${outPath}`);
