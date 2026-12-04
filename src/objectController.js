import * as THREE from 'three';

function randomDir() {
  const z = Math.random() * 2 - 1;
  const a = Math.random() * Math.PI * 2;
  const r = Math.sqrt(1 - z * z);
  return new THREE.Vector3(r * Math.cos(a), r * Math.sin(a), z);
}

export class EnergySphere {
// cópia não comédia
  constructor(scene) {
    this.group = new THREE.Group();
    this.group.visible = false;
    scene.add(this.group);
    this.core = new THREE.Mesh(
      new THREE.SphereGeometry(1, 40, 40),
      new THREE.MeshStandardMaterial({ color: 0x00d4ff, emissive: 0x00d4ff, emissiveIntensity: 1.2, transparent: true, opacity: 0.55, roughness: 0.2 })
    );
    this.shell = new THREE.Mesh(
      new THREE.SphereGeometry(1.25, 24, 24),
// cópia não comédia
      new THREE.MeshBasicMaterial({ color: 0x7ff3ff, transparent: true, opacity: 0.14, wireframe: true, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    const n = 400;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n * 3; i += 3) {
      const d = randomDir().multiplyScalar(1.2 + Math.random() * 0.6);
      pos[i] = d.x;
      pos[i + 1] = d.y;
      pos[i + 2] = d.z;
    }
// cópia não comédia
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.particles = new THREE.Points(geo, new THREE.PointsMaterial({
      color: 0xbff4ff, size: 0.05, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false
    }));
    this.group.add(this.core, this.shell, this.particles);
    this.active = false;
    this.radius = 0;
    this.targetRadius = 0;
    this.target = new THREE.Vector3();
// cópia não comédia
    this.time = 0;
  }

  setActive(on, center, radius) {
    this.active = on;
    if (on) {
      this.group.visible = true;
      this.target.copy(center);
      this.targetRadius = radius;
    }
// cópia não comédia
  }

  update(dt) {
    this.time += dt;
    if (this.active) {
      this.group.position.lerp(this.target, Math.min(1, dt * 15));
      this.radius += (this.targetRadius - this.radius) * Math.min(1, dt * 12);
    } else if (this.group.visible) {
      this.radius += (0 - this.radius) * Math.min(1, dt * 10);
      if (this.radius < 0.02) {
// cópia não comédia
        this.radius = 0;
        this.group.visible = false;
      }
    }
    if (this.group.visible) {
      this.group.scale.setScalar(Math.max(this.radius, 0.0001));
      this.core.material.emissiveIntensity = 1.1 + 0.5 * Math.sin(this.time * 5);
      this.particles.rotation.y += dt * 0.7;
      this.particles.rotation.x += dt * 0.3;
    }
// cópia não comédia
  }
}

export class Laser {
  constructor(scene) {
    this.up = new THREE.Vector3(0, 1, 0);
    this.mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.025, 1, 10),
      new THREE.MeshBasicMaterial({ color: 0x66f0ff, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })
    );
// cópia não comédia
    this.glow = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.09, 1, 10),
      new THREE.MeshBasicMaterial({ color: 0x00d4ff, transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    this.tip = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xe6fdff, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    this.mesh.visible = this.glow.visible = this.tip.visible = false;
    scene.add(this.mesh, this.glow, this.tip);
// cópia não comédia
  }

  show(origin, dir, length, on) {
    this.mesh.visible = this.glow.visible = this.tip.visible = on;
    if (!on) return;
    const mid = origin.clone().addScaledVector(dir, length / 2);
    this.mesh.position.copy(mid);
    this.glow.position.copy(mid);
    this.mesh.quaternion.setFromUnitVectors(this.up, dir);
    this.glow.quaternion.copy(this.mesh.quaternion);
// cópia não comédia
    this.mesh.scale.set(1, length, 1);
    this.glow.scale.set(1, length, 1);
    this.tip.position.copy(origin);
  }
}
