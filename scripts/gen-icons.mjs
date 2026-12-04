// Generates the PWA icons (monochrome "doc" mark) into public/.
// Usage: node scripts/gen-icons.mjs

import sharp from 'sharp';
import { writeFile } from 'node:fs/promises';

// Pure-shape SVG (no fonts): black rounded square, white card with a 3D
// offset outline behind it, three text lines on the card.
function iconSvg(size, scale = 1) {
  const u = (n) => (n * size * scale) / 512;
  const card = { x: u(126), y: u(116), w: u(240), h: u(280), r: u(24) };
  const off = u(28);
  const line = (y, w) =>
    `<rect x="${card.x + u(36)}" y="${card.y + u(y)}" width="${u(w)}" height="${u(26)}" rx="${u(13)}" fill="#111"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" rx="${u(96)}" fill="#111"/>
  <rect x="${card.x + off}" y="${card.y + off}" width="${card.w}" height="${card.h}" rx="${card.r}" fill="none" stroke="#fff" stroke-width="${u(14)}"/>
  <rect x="${card.x}" y="${card.y}" width="${card.w}" height="${card.h}" rx="${card.r}" fill="#fff"/>
  ${line(56, 130)}
  ${line(116, 168)}
  ${line(176, 100)}
</svg>`;
}

const targets = [
  { file: 'public/icon-192.png', size: 192, scale: 1 },
  { file: 'public/icon-512.png', size: 512, scale: 1 },
  { file: 'public/icon-maskable-512.png', size: 512, scale: 0.78 },
  { file: 'public/apple-touch-icon.png', size: 180, scale: 1 },
];

for (const t of targets) {
  const buf = await sharp(Buffer.from(iconSvg(t.size, t.scale))).png().toBuffer();
  await writeFile(t.file, buf);
  console.log(`+ ${t.file} (${buf.length} B)`);
}
