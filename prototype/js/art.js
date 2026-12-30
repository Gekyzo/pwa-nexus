// Draw original contour maps from a sampled height field. Each repository keeps its own terrain.
const AtlasArt = (() => {
  const covers = new Map();
  const colors = [
    ["#dce4c5", "#a2b584", "#264638"],
    ["#edcfbc", "#d5a390", "#744436"],
    ["#c4dbe2", "#94b6c1", "#2c5363"],
    ["#ded4e8", "#b9a5c9", "#564768"],
    ["#eddbad", "#c7b581", "#605234"],
    ["#d5e0d9", "#9eb7a7", "#315b4c"],
  ];
  function field(x, y, seed) {
    const t = seed * 0.89;
    return (
      Math.sin(x * 0.012 + y * 0.013 + t) +
      0.78 * Math.cos(y * 0.029 - x * 0.006 - t) +
      0.54 * Math.sin(x * 0.018 - y * 0.016 + Math.cos(x * 0.008 + t) * 2) +
      0.18 * Math.cos(y * 0.063 + Math.sin(x * 0.024 + t) * 2)
    );
  }
  function map(ctx, w, h, seed, line, spacing) {
    const step = 5,
      rows = Math.ceil(h / step) + 1,
      cols = Math.ceil(w / step) + 1;
    const values = Array.from({ length: rows }, (_, j) =>
      Array.from({ length: cols }, (_, i) => field(i * step, j * step, seed)),
    );
    ctx.strokeStyle = line;
    ctx.lineWidth = 0.85;
    for (let level = -2.6; level < 2.6; level += spacing) {
      ctx.beginPath();
      for (let j = 0; j < rows - 1; j++)
        for (let i = 0; i < cols - 1; i++) {
          const corners = [
            [i * step, j * step, values[j][i]],
            [(i + 1) * step, j * step, values[j][i + 1]],
            [(i + 1) * step, (j + 1) * step, values[j + 1][i + 1]],
            [i * step, (j + 1) * step, values[j + 1][i]],
          ];
          const pts = [];
          for (let k = 0; k < 4; k++) {
            const a = corners[k],
              b = corners[(k + 1) % 4];
            if (a[2] < level === b[2] < level) continue;
            const mix = (level - a[2]) / (b[2] - a[2]);
            pts.push([a[0] + (b[0] - a[0]) * mix, a[1] + (b[1] - a[1]) * mix]);
          }
          for (let k = 0; k + 1 < pts.length; k += 2) {
            ctx.moveTo(...pts[k]);
            ctx.lineTo(...pts[k + 1]);
          }
        }
      ctx.stroke();
    }
  }
  const glyphs = [
    "M4 10h24l-3 15H7z M10 10l5-7m7 7-5-7 M12 14l1 7m6-7-1 7",
    "M12 5l-8 5 4 7 4-2v12h10V15l3 2 4-7-8-5q-4 5-9 0z",
    "M5 25h23M8 21v-6h4v6m4 0V10h4v11m4 0V5h4v16",
    "M5 7h23v20H5z M5 13h23M11 4v6m10-6v6m-11 7h5m4 0h4m-13 5h5",
    "M4 24L12 6l7 18 7-18",
    "M4 11l12-6 12 6-12 6z M4 17l12 6 12-6 M4 22l12 6 12-6",
    "M5 15L16 5l11 10m-19-2v13h16V13m-10 13v-8h5v8",
    "M7 25h19V10L16 4 7 10z M12 14h8m-8 5h8",
    "M4 7q7-3 12 2 5-5 12-2v17q-7-3-12 2-5-5-12-2z M16 9v17",
    "M4 14v6m4-10v14m4-7h10m3-7v14m4-10v6",
    "M6 22q-5-16 21-18 2 21-18 20m-3 4 16-17",
    "M5 7h22v20H5z M10 4v6m12-6v6M5 13h22M11 20l3 3 7-7",
  ];
  function stamp(repo) {
    const i = Math.max(0, AtlasSim.repos.indexOf(repo));
    if (!covers.has(i)) {
      const c = document.createElement("canvas");
      c.width = 660;
      c.height = 204;
      const g = c.getContext("2d");
      g.scale(2, 2);
      const [bg, line, ink] = colors[i % colors.length];
      g.fillStyle = bg;
      g.fillRect(0, 0, 330, 102);
      map(g, 330, 102, i + 2, line, 0.19);
      g.save();
      g.translate(22, 21);
      g.fillStyle = bg;
      g.strokeStyle = ink;
      g.lineWidth = 1.3;
      g.fillRect(0, 0, 56, 56);
      g.strokeRect(0, 0, 56, 56);
      g.translate(8, 8);
      g.scale(1.25, 1.25);
      g.lineWidth = 1.65;
      g.lineJoin = "round";
      g.lineCap = "round";
      g.stroke(new Path2D(glyphs[i % glyphs.length]));
      g.restore();
      g.fillStyle = ink;
      g.font = "10px monospace";
      covers.set(i, c.toDataURL());
    }
    const img = new Image();
    img.className = "cover";
    img.src = covers.get(i);
    img.alt = "";
    return img;
  }
  return { stamp };
})();
