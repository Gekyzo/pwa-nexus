// Writes the PNG icons of the PWA from the art of icons/source.png. No dependencies.
// Run: npm run icons
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { encodePng, decodePng } from './png.mjs';

const CHANNELS = [0, 1, 2];
const SAMPLES = 4;

const outDir = new URL('../icons/', import.meta.url);
const art = decodePng(readFileSync(new URL('source.png', outDir)));

// Crop Horizon's transparent padding. Extend the cream sky and olive hill
// into the maskable margins using the outermost solid pixels of each row.
const crop = { left: 58, top: 72, size: 1120 };
const edges = Array.from({ length: crop.size }, (_, row) => {
  const opaque = (x) => art.rgba[((row + crop.top) * art.width + x) * 4 + 3] >= 240;
  let left = crop.left;
  let right = left + crop.size - 1;
  while (left < right && !opaque(left)) left++;
  while (right > left && !opaque(right)) right--;
  return { left: left + 4, right: right - 4 };
});

const sampleArt = (u, v) => {
  const row = Math.max(0, Math.min(crop.size - 1, v * crop.size - 0.5));
  const { left, right } = edges[Math.round(row)];
  const x = Math.max(left, Math.min(right, crop.left + u * crop.size - 0.5));
  const y = crop.top + row;
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const x1 = Math.min(art.width - 1, x0 + 1);
  const y1 = Math.min(art.height - 1, y0 + 1);
  const pixel = (px, py, c) => art.rgba[(py * art.width + px) * 4 + c];
  return CHANNELS.map((c) => {
    const top = pixel(x0, y0, c) + (pixel(x1, y0, c) - pixel(x0, y0, c)) * (x - x0);
    const bottom = pixel(x0, y1, c) + (pixel(x1, y1, c) - pixel(x0, y1, c)) * (x - x0);
    return top + (bottom - top) * (y - y0);
  });
};

const insideRoundedSquare = (x, y, radius) => {
  const cx = Math.max(radius, Math.min(1 - radius, x));
  const cy = Math.max(radius, Math.min(1 - radius, y));
  return Math.hypot(x - cx, y - cy) <= radius;
};

// `radius` rounds the background; `scale` is the side of the art as a part of the icon.
const drawIcon = (size, { radius, scale }) => {
  const rgba = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let alpha = 0;
      const sum = [0, 0, 0];
      for (let sy = 0; sy < SAMPLES; sy++) {
        for (let sx = 0; sx < SAMPLES; sx++) {
          const u = (x + (sx + 0.5) / SAMPLES) / size;
          const v = (y + (sy + 0.5) / SAMPLES) / size;
          if (!insideRoundedSquare(u, v, radius)) continue;
          alpha++;
          sampleArt((u - 0.5) / scale + 0.5, (v - 0.5) / scale + 0.5).forEach((value, c) => (sum[c] += value));
        }
      }
      const offset = (y * size + x) * 4;
      for (let c = 0; c < 3; c++) rgba[offset + c] = alpha ? Math.round(sum[c] / alpha) : 0;
      rgba[offset + 3] = Math.round((alpha / SAMPLES ** 2) * 255);
    }
  }
  return encodePng(size, rgba);
};

mkdirSync(outDir, { recursive: true });

// Keep the satellite inside the maskable safe circle.
const ICONS = [
  ['logo.png', 288, { radius: 0.22, scale: 1 }],
  ['icon-192.png', 192, { radius: 0.22, scale: 1 }],
  ['icon-512.png', 512, { radius: 0.22, scale: 1 }],
  ['icon-maskable-512.png', 512, { radius: 0, scale: 0.74 }],
];

ICONS.forEach(([name, size, options]) => {
  writeFileSync(new URL(name, outDir), drawIcon(size, options));
  console.log(`icons/${name}`);
});
