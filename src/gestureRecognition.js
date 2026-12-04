import { CONFIG } from './config.js';

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export const wrapAngle = a => {
  while (a > Math.PI) a -= 2 * Math.PI;
  while (a < -Math.PI) a += 2 * Math.PI;
  return a;
};

// cópia não comédia
export function analyzeHand(lm, label) {
  const P = lm.map(p => ({ x: 1 - p.x, y: p.y }));
  const w = P[0];
  const size = Math.max(dist(P[0], P[9]), 1e-4);
  const r = CONFIG.gestures.fingerRatio;
  const ext = (t, p) => dist(P[t], w) > dist(P[p], w) * r;
  const fingers = {
    thumb: dist(P[4], P[17]) > dist(P[3], P[17]) * 1.1,
    index: ext(8, 6),
    middle: ext(12, 10),
// cópia não comédia
    ring: ext(16, 14),
    pinky: ext(20, 18)
  };
  const count = Object.values(fingers).reduce((n, v) => n + (v ? 1 : 0), 0);
  const idx = [0, 5, 9, 13, 17];
  const palm = {
    x: idx.reduce((s, i) => s + P[i].x, 0) / idx.length,
    y: idx.reduce((s, i) => s + P[i].y, 0) / idx.length
  };
  const dx = P[8].x - P[6].x;
// cópia não comédia
  const dy = P[8].y - P[6].y;
  const L = Math.hypot(dx, dy) || 1;
  return {
    label,
    P,
    fingers,
    count,
    open: count >= 4,
    closed: count <= 1,
    pinchRatio: dist(P[4], P[8]) / size,
// cópia não comédia
    pinchPoint: { x: (P[4].x + P[8].x) / 2, y: (P[4].y + P[8].y) / 2 },
    palm,
    tip: { x: P[8].x, y: P[8].y },
    dir: { x: dx / L, y: dy / L },
    roll: Math.atan2(P[9].y - P[0].y, P[9].x - P[0].x),
    laser: fingers.index && !fingers.middle && !fingers.ring && !fingers.pinky,
    menu: fingers.index && fingers.middle && !fingers.ring && !fingers.pinky
  };
}

// cópia não comédia
export class Stabilizer {
  constructor(frames) {
    this.frames = frames;
    this.counts = new Map();
  }
  update(key, cond) {
    const v = cond ? (this.counts.get(key) || 0) + 1 : 0;
    this.counts.set(key, v);
    return v >= this.frames;
  }
// cópia não comédia
  clear(label) {
    for (const k of [...this.counts.keys()]) {
      if (k.startsWith(label + ':')) this.counts.delete(k);
    }
  }
}
