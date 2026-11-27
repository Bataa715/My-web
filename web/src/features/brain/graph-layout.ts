/**
 * Small deterministic force layout (no randomness, so the map does not jump
 * between renders): nodes start on a circle, repel each other, edges pull.
 * Output fits roughly inside a 700×500 box centred on 0,0.
 */
export function layoutGraph(ids: string[], edges: [string, string][], iterations = 220) {
  const n = ids.length;
  const pos = ids.map((_, i) => {
    const a = (i / Math.max(1, n)) * Math.PI * 2;
    const r = 120 + 60 * (i % 3);
    return { x: Math.cos(a) * r, y: Math.sin(a) * r };
  });
  const index = new Map(ids.map((id, i) => [id, i]));
  const pairs = edges.map(([a, b]) => [index.get(a), index.get(b)]).filter((p): p is [number, number] => p[0] !== undefined && p[1] !== undefined);

  for (let it = 0; it < iterations; it++) {
    const cool = 1 - it / iterations;
    const force = pos.map(() => ({ x: 0, y: 0 }));
    for (let i = 0; i < n; i++)
      for (let j = i + 1; j < n; j++) {
        const dx = pos[i].x - pos[j].x;
        const dy = pos[i].y - pos[j].y;
        const d2 = Math.max(dx * dx + dy * dy, 25);
        const f = 3000 / d2;
        const d = Math.sqrt(d2);
        force[i].x += (dx / d) * f;
        force[i].y += (dy / d) * f;
        force[j].x -= (dx / d) * f;
        force[j].y -= (dy / d) * f;
      }
    for (const [a, b] of pairs) {
      const dx = pos[b].x - pos[a].x;
      const dy = pos[b].y - pos[a].y;
      const d = Math.max(Math.hypot(dx, dy), 1);
      const f = (d - 90) * 0.04;
      force[a].x += (dx / d) * f;
      force[a].y += (dy / d) * f;
      force[b].x -= (dx / d) * f;
      force[b].y -= (dy / d) * f;
    }
    for (let i = 0; i < n; i++) {
      // gentle pull to the centre keeps islands on screen
      force[i].x -= pos[i].x * 0.01;
      force[i].y -= pos[i].y * 0.01;
      const step = Math.min(12, Math.hypot(force[i].x, force[i].y)) * cool;
      const len = Math.hypot(force[i].x, force[i].y) || 1;
      pos[i].x += (force[i].x / len) * step;
      pos[i].y += (force[i].y / len) * step;
    }
  }

  // Fit into the view box.
  const maxX = Math.max(1, ...pos.map(p => Math.abs(p.x)));
  const maxY = Math.max(1, ...pos.map(p => Math.abs(p.y)));
  const s = Math.min(1, 340 / maxX, 250 / maxY);
  return new Map(ids.map((id, i) => [id, { x: pos[i].x * s, y: pos[i].y * s }]));
}
