import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import { CONFIG } from './config.js';

const CONNECTIONS = [[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[0,17],[17,18],[18,19],[19,20]];
const TIPS = [4, 8, 12, 16, 20];

function modelError() {
  const e = new Error('model');
  e.modelError = true;
  return e;
// cópia não comédia
}

export async function createHandTracker() {
  const fileset = await FilesetResolver.forVisionTasks(CONFIG.wasmPath).catch(() => { throw modelError(); });
  const base = {
    runningMode: 'VIDEO',
    numHands: CONFIG.tracking.numHands,
    minHandDetectionConfidence: CONFIG.tracking.minDetect,
    minHandPresenceConfidence: CONFIG.tracking.minPresence,
    minTrackingConfidence: CONFIG.tracking.minTrack
// cópia não comédia
  };
  for (const delegate of ['GPU', 'CPU']) {
    try {
      return await HandLandmarker.createFromOptions(fileset, {
        ...base,
        baseOptions: { modelAssetPath: CONFIG.modelUrl, delegate }
      });
    } catch (e) {
      if (delegate === 'CPU') throw modelError();
    }
// cópia não comédia
  }
}

export function drawHands(ctx, hands, toScreen) {
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(0,212,255,0.55)';
  ctx.font = '12px system-ui';
  for (const h of hands) {
    const pts = h.P.map(toScreen);
// cópia não comédia
    ctx.beginPath();
    for (const [a, b] of CONNECTIONS) {
      ctx.moveTo(pts[a].x, pts[a].y);
      ctx.lineTo(pts[b].x, pts[b].y);
    }
    ctx.stroke();
    ctx.fillStyle = '#d7f8ff';
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      if (TIPS.includes(i)) continue;
// cópia não comédia
      ctx.moveTo(pts[i].x + 3.5, pts[i].y);
      ctx.arc(pts[i].x, pts[i].y, 3.5, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.fillStyle = '#00d4ff';
    ctx.beginPath();
    for (const i of TIPS) {
      ctx.moveTo(pts[i].x + 6, pts[i].y);
      ctx.arc(pts[i].x, pts[i].y, 6, 0, Math.PI * 2);
    }
// cópia não comédia
    ctx.fill();
    ctx.fillStyle = '#d7f8ff';
    ctx.fillText(h.label, pts[0].x + 10, pts[0].y + 14);
  }
}
