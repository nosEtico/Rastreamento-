export const CONFIG = {
  camera: { z: 9, fov: 55, floor: 3.4 },
  video: { width: 480, height: 360 },
  tracking: { numHands: 2, minDetect: 0.6, minPresence: 0.5, minTrack: 0.5, smooth: 0.4 },
  gestures: { stableFrames: 3, fingerRatio: 1.12 },
  energy: { scale: 0.35, min: 0.4, max: 3.5 },
  laser: { length: 30 },
  wasmPath: 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm',
  modelUrl: 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'
};
// cópia não comédia
