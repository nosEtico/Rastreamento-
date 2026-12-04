import * as THREE from 'three';
import { CONFIG } from './config.js';
import { createHandTracker, drawHands } from './handTracking.js';
import { analyzeHand, Stabilizer, wrapAngle } from './gestureRecognition.js';
import { createScene, toWorld } from './threeScene.js';
import { EnergySphere, Laser } from './objectController.js';

const $ = id => document.getElementById(id);
const video = $('video');
const overlay = $('overlay');
// cópia não comédia
const octx = overlay.getContext('2d');
const ui = {
  camera: $('btnCamera'), tracking: $('btnTracking'), sphere: $('btnSphere'), laser: $('btnLaser'),
  fullscreen: $('btnFullscreen'), count: $('handCount'), gestures: $('gestures'), info: $('handInfo'),
  dot: $('statusDot'), text: $('statusText'), toast: $('toast')
};

const GESTURES = [
  ['sphere', 'Duas mãos abertas: esfera de energia'],
  ['laser', 'Indicador levantado: laser']
// cópia não comédia
];
ui.gestures.innerHTML = GESTURES.map(([id, label]) => `<li data-id="${id}">${label}</li>`).join('');
const gestureEls = Object.fromEntries([...ui.gestures.querySelectorAll('li')].map(li => [li.dataset.id, li]));

const { renderer, scene, camera, stars } = createScene($('stage'));
const sphere = new EnergySphere(scene);
const laser = new Laser(scene);
const stab = new Stabilizer(CONFIG.gestures.stableFrames);
const smooth = new Map();
const toggles = { sphere: true, laser: true };
// cópia não comédia

let stream = null;
let tracker = null;
let trackerReady = false;
let trackingOn = false;
let lastVideoTime = -1;
let lastFrame = performance.now();
let lastInfo = '';
let screenMap = null;

// cópia não comédia
function toast(msg) {
  ui.toast.textContent = msg;
  ui.toast.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => ui.toast.classList.remove('show'), 3000);
}

function setStatus(text, on) {
  ui.text.textContent = text;
  ui.dot.classList.toggle('on', !!on);
// cópia não comédia
}

function resizeOverlay() {
  overlay.width = window.innerWidth;
  overlay.height = window.innerHeight;
}
window.addEventListener('resize', resizeOverlay);
resizeOverlay();

function coverMap() {
// cópia não comédia
  const vw = video.videoWidth || CONFIG.video.width;
  const vh = video.videoHeight || CONFIG.video.height;
  const s = Math.max(window.innerWidth / vw, window.innerHeight / vh);
  return { vw, vh, s, ox: (window.innerWidth - vw * s) / 2, oy: (window.innerHeight - vh * s) / 2 };
}

function toScreen(p) {
  return { x: screenMap.ox + p.x * screenMap.vw * screenMap.s, y: screenMap.oy + p.y * screenMap.vh * screenMap.s };
}

// cópia não comédia
function lerpPt(a, b, k) {
  a.x += (b.x - a.x) * k;
  a.y += (b.y - a.y) * k;
}

function updateGestureUI(ids, list) {
  GESTURES.forEach(([id]) => gestureEls[id].classList.toggle('on', ids.has(id)));
  ui.count.textContent = list.length;
  const html = list.length
    ? list.map(h => {
// cópia não comédia
        const name = h.label === 'Left' ? 'Esquerda' : h.label === 'Right' ? 'Direita' : h.label;
        const state = h.open ? 'aberta' : h.closed ? 'fechada' : 'parcial';
        return `<div class="hand"><strong>${name}</strong><span>dedos: ${h.count}</span><span>${state}</span></div>`;
      }).join('')
    : '<p class="muted">Nenhuma mão detectada</p>';
  if (html !== lastInfo) {
    ui.info.innerHTML = html;
    lastInfo = html;
  }
}
// cópia não comédia

function processHands(list) {
  const seen = new Set(list.map(h => h.label));
  for (const k of [...smooth.keys()]) {
    if (!seen.has(k)) {
      smooth.delete(k);
      stab.clear(k);
    }
  }

// cópia não comédia
  list.forEach(h => {
    let s = smooth.get(h.label);
    const k = CONFIG.tracking.smooth;
    if (!s) {
      s = { palm: { ...h.palm }, tip: { ...h.tip }, dir: { ...h.dir } };
      smooth.set(h.label, s);
    } else {
      lerpPt(s.palm, h.palm, k);
      lerpPt(s.tip, h.tip, k);
      lerpPt(s.dir, h.dir, k);
// cópia não comédia
    }
    h.s = s;
    h.flags = {
      open: stab.update(h.label + ':open', h.open),
      laser: stab.update(h.label + ':laser', h.laser)
    };
  });

  const bothOpen = toggles.sphere && list.length === 2 && list.every(h => h.flags.open);

// cópia não comédia
  if (bothOpen) {
    const a = toWorld(camera, list[0].s.palm);
    const b = toWorld(camera, list[1].s.palm);
    const r = THREE.MathUtils.clamp(a.distanceTo(b) * CONFIG.energy.scale, CONFIG.energy.min, CONFIG.energy.max);
    sphere.setActive(true, a.add(b).multiplyScalar(0.5), r);
  } else {
    sphere.setActive(false);
  }

  const lh = toggles.laser && !bothOpen ? list.find(h => h.flags.laser) : undefined;
// cópia não comédia
  let laserOn = false;
  if (lh) {
    const dir = new THREE.Vector3(lh.s.dir.x, -lh.s.dir.y, 0);
    if (dir.lengthSq() > 1e-6) {
      dir.normalize();
      laser.show(toWorld(camera, lh.s.tip), dir, CONFIG.laser.length, true);
      laserOn = true;
    }
  }
  if (!laserOn) laser.show(null, null, 0, false);
// cópia não comédia

  const ids = new Set();
  if (bothOpen) ids.add('sphere');
  if (laserOn) ids.add('laser');
  updateGestureUI(ids, list);
}

function errorMessage(err) {
  if (err.modelError) return 'Não foi possível carregar o modelo de mãos. Verifique a conexão e tente de novo.';
  switch (err.name) {
// cópia não comédia
    case 'NotAllowedError':
    case 'SecurityError':
      return 'Permissão da câmera negada. Libere o acesso à câmera no navegador.';
    case 'NotFoundError':
    case 'OverconstrainedError':
      return 'Nenhuma câmera compatível foi encontrada.';
    case 'NotReadableError':
      return 'A câmera está sendo usada por outro aplicativo.';
    default:
      return 'Erro ao abrir a câmera: ' + err.message;
// cópia não comédia
  }
}

async function ensureTracker() {
  if (trackerReady) return;
  setStatus('Carregando modelo…', false);
  tracker = await createHandTracker();
  trackerReady = true;
}

// cópia não comédia
function setTracking(on) {
  trackingOn = on;
  ui.tracking.textContent = on ? 'Rastreamento ligado' : 'Rastreamento pausado';
  ui.tracking.classList.toggle('active', on);
  if (!on) {
    processHands([]);
    octx.clearRect(0, 0, overlay.width, overlay.height);
  }
  setStatus(on ? 'Rastreando' : stream ? 'Pausado' : 'Desligado', on);
}
// cópia não comédia

function stopCamera() {
  if (stream) stream.getTracks().forEach(t => t.stop());
  stream = null;
  video.srcObject = null;
  setTracking(false);
  ui.tracking.disabled = true;
  ui.camera.textContent = 'Ativar câmera';
  document.body.classList.remove('cam-on');
}
// cópia não comédia

async function startCamera() {
  ui.camera.disabled = true;
  try {
    await ensureTracker();
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: CONFIG.video.width }, height: { ideal: CONFIG.video.height }, frameRate: { ideal: 60 } },
      audio: false
    });
    video.srcObject = stream;
// cópia não comédia
    await video.play();
    document.body.classList.add('cam-on');
    ui.camera.textContent = 'Desativar câmera';
    ui.tracking.disabled = false;
    setTracking(true);
  } catch (err) {
    stopCamera();
    toast(errorMessage(err));
  } finally {
    ui.camera.disabled = false;
// cópia não comédia
  }
}

ui.camera.addEventListener('click', () => (stream ? stopCamera() : startCamera()));
ui.tracking.addEventListener('click', () => {
  if (stream) setTracking(!trackingOn);
});
ui.sphere.addEventListener('click', () => {
  toggles.sphere = !toggles.sphere;
  ui.sphere.classList.toggle('active', toggles.sphere);
// cópia não comédia
  ui.sphere.textContent = toggles.sphere ? 'Esfera ligada' : 'Esfera desligada';
  if (!toggles.sphere) sphere.setActive(false);
});
ui.laser.addEventListener('click', () => {
  toggles.laser = !toggles.laser;
  ui.laser.classList.toggle('active', toggles.laser);
  ui.laser.textContent = toggles.laser ? 'Laser ligado' : 'Laser desligado';
  if (!toggles.laser) laser.show(null, null, 0, false);
});
ui.fullscreen.addEventListener('click', () => {
// cópia não comédia
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen?.().catch(() => toast('Tela cheia não disponível'));
  } else {
    document.exitFullscreen?.();
  }
});

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min((now - lastFrame) / 1000, 0.05);
// cópia não comédia
  lastFrame = now;
  if (trackingOn && trackerReady && video.readyState >= 2 && video.currentTime !== lastVideoTime) {
    lastVideoTime = video.currentTime;
    const res = tracker.detectForVideo(video, now);
    const list = (res.landmarks || []).map((lm, i) =>
      analyzeHand(lm, res.handedness?.[i]?.[0]?.categoryName || `Mão ${i + 1}`)
    );
    processHands(list);
    screenMap = coverMap();
    drawHands(octx, list, toScreen);
// cópia não comédia
  }
  sphere.update(dt);
  stars.rotation.y += dt * 0.02;
  renderer.render(scene, camera);
}
requestAnimationFrame(animate);
