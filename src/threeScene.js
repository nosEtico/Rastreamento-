import * as THREE from 'three';
import { CONFIG } from './config.js';

export function createScene(container) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
// cópia não comédia
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(CONFIG.camera.fov, window.innerWidth / window.innerHeight, 0.1, 200);
  camera.position.set(0, 0, CONFIG.camera.z);

  scene.add(new THREE.HemisphereLight(0xbfe9ff, 0x06101a, 0.6));

// cópia não comédia
  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.position.set(5, 8, 8);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -8;
  key.shadow.camera.right = 8;
  key.shadow.camera.top = 8;
  key.shadow.camera.bottom = -8;
  key.shadow.bias = -0.0005;
  scene.add(key);
// cópia não comédia

  const rim = new THREE.PointLight(0x00d4ff, 4, 40, 1.5);
  rim.position.set(-6, -3, 5);
  scene.add(rim);

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(60, 60),
    new THREE.ShadowMaterial({ opacity: 0.35 })
  );
  ground.rotation.x = -Math.PI / 2;
// cópia não comédia
  ground.position.y = -CONFIG.camera.floor;
  ground.receiveShadow = true;
  scene.add(ground);

  const count = 1400;
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count * 3; i += 3) {
    pos[i] = (Math.random() - 0.5) * 120;
    pos[i + 1] = (Math.random() - 0.5) * 80;
    pos[i + 2] = -10 - Math.random() * 70;
// cópia não comédia
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const stars = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({ color: 0x9fe8ff, size: 0.06, transparent: true, opacity: 0.7, depthWrite: false })
  );
  scene.add(stars);

  window.addEventListener('resize', () => {
// cópia não comédia
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  return { renderer, scene, camera, stars };
}

export function toWorld(camera, p) {
  const hh = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * camera.position.z;
// cópia não comédia
  const hw = hh * camera.aspect;
  return new THREE.Vector3((p.x - 0.5) * 2 * hw, -(p.y - 0.5) * 2 * hh, 0);
}
