// Local, deterministic contour illustrations. A repository's cover stays recognizable if its label changes.
import { DEFAULT_PROJECTS } from '#projects';
const palettes = [
  ['#dce4c5', '#a2b584', '#264638'], ['#edcfbc', '#d5a390', '#744436'],
  ['#c4dbe2', '#94b6c1', '#2c5363'], ['#ded4e8', '#b9a5c9', '#564768'],
  ['#eddbad', '#c7b581', '#605234'], ['#d5e0d9', '#9eb7a7', '#315b4c'],
];
const glyphs = [
  'M4 10h24l-3 15H7z M10 10l5-7m7 7-5-7 M12 14l1 7m6-7-1 7',
  'M12 5l-8 5 4 7 4-2v12h10V15l3 2 4-7-8-5q-4 5-9 0z',
  'M5 25h23M8 21v-6h4v6m4 0V10h4v11m4 0V5h4v16',
  'M5 7h23v20H5z M5 13h23M11 4v6m10-6v6m-11 7h5m4 0h4',
  'M4 24L12 6l7 18 7-18',
  'M4 11l12-6 12 6-12 6z M4 17l12 6 12-6 M4 22l12 6 12-6',
  'M5 15L16 5l11 10m-19-2v13h16V13m-10 13v-8h5v8',
  'M7 25h19V10L16 4 7 10z M12 14h8m-8 5h8',
  'M4 7q7-3 12 2 5-5 12-2v17q-7-3-12 2-5-5-12-2z M16 9v17',
  'M4 14v6m4-10v14m4-7h10m3-7v14m4-10v6',
  'M6 22q-5-16 21-18 2 21-18 20m-3 4 16-17',
];
export const seedOf = (repo) => {
  const known = DEFAULT_PROJECTS.findIndex((project) => project.repo.toLowerCase() === repo.toLowerCase());
  if (known >= 0) return known;
  let hash = 2166136261;
  for (const char of repo.toLowerCase()) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  return hash >>> 0;
};
const field = (x, y, seed) => Math.sin(x * .012 + y * .013 + seed * .89)
  + .78 * Math.cos(y * .029 - x * .006 - seed * .89)
  + .54 * Math.sin(x * .018 - y * .016 + Math.cos(x * .008 + seed) * 2)
  + .18 * Math.cos(y * .063 + Math.sin(x * .024 + seed) * 2);
const contours = (ctx, width, height, seed, color, spacing) => {
  const step = 5, cols = Math.ceil(width / step) + 1, rows = Math.ceil(height / step) + 1;
  const values = Array.from({ length: rows }, (_, y) => Array.from({ length: cols }, (_, x) => field(x * step, y * step, seed)));
  ctx.strokeStyle = color;
  ctx.lineWidth = .85;
  for (let level = -2.6; level < 2.6; level += spacing) {
    ctx.beginPath();
    for (let y = 0; y < rows - 1; y++) for (let x = 0; x < cols - 1; x++) {
      const points = [
        [x * step, y * step, values[y][x]], [(x + 1) * step, y * step, values[y][x + 1]],
        [(x + 1) * step, (y + 1) * step, values[y + 1][x + 1]], [x * step, (y + 1) * step, values[y + 1][x]],
      ];
      const hits = [];
      for (let edge = 0; edge < 4; edge++) {
        const a = points[edge], b = points[(edge + 1) % 4];
        if ((a[2] < level) === (b[2] < level)) continue;
        const mix = (level - a[2]) / (b[2] - a[2]);
        hits.push([a[0] + (b[0] - a[0]) * mix, a[1] + (b[1] - a[1]) * mix]);
      }
      for (let n = 0; n + 1 < hits.length; n += 2) { ctx.moveTo(...hits[n]); ctx.lineTo(...hits[n + 1]); }
    }
    ctx.stroke();
  }
};
const coverCache = new Map();
export const coverOf = (repo) => {
  if (!coverCache.has(repo)) {
    const seed = seedOf(repo), canvas = document.createElement('canvas');
    canvas.width = 660; canvas.height = 204;
    const ctx = canvas.getContext('2d');
    ctx.scale(2, 2);
    const [ground, line, ink] = palettes[seed % palettes.length];
    ctx.fillStyle = ground; ctx.fillRect(0, 0, 330, 102);
    contours(ctx, 330, 102, (seed % 31) + 2, line, .19);
    ctx.save(); ctx.translate(22, 21);
    ctx.fillStyle = ground; ctx.strokeStyle = ink; ctx.lineWidth = 1.3;
    ctx.fillRect(0, 0, 56, 56); ctx.strokeRect(0, 0, 56, 56);
    ctx.translate(8, 8); ctx.scale(1.25, 1.25); ctx.lineWidth = 1.65;
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.stroke(new Path2D(glyphs[seed % glyphs.length]));
    ctx.restore();
    coverCache.set(repo, canvas.toDataURL());
  }
  const image = new Image(); image.setAttribute('class', 'cover'); image.src = coverCache.get(repo); image.alt = '';
  return image;
};
export const drawTerrain = (canvas) => {
  canvas.width = 1000; canvas.height = 420;
  const ctx = canvas.getContext('2d'); ctx.scale(2, 2);
  ctx.fillStyle = '#214d40'; ctx.fillRect(0, 0, 500, 210);
  contours(ctx, 500, 210, 7, '#56806a', .106);
  ctx.strokeStyle = '#d5f07c'; ctx.lineWidth = 2; ctx.setLineDash([4, 4]);
  const points = [[75, 158], [128, 146], [166, 107], [224, 120], [266, 84], [314, 96], [352, 62], [401, 49]];
  ctx.beginPath(); points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.setLineDash([]);
  for (const index of [0, 3, 7]) { const [x, y] = points[index]; ctx.fillStyle = '#d5f07c'; ctx.beginPath(); ctx.arc(x, y, 4.5, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(x, y, 9, 0, 7); ctx.stroke(); }
};
