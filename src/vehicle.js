import * as THREE from 'three';
import { createSurfaceTextures } from './textures.js';

export class Vehicle {
  constructor(scene) {
    this.root = new THREE.Group();
    this.root.position.set(0, 0, 10);
    scene.add(this.root);
    this.speed = 0;
    this.steer = 0;
    this.wheels = [];
    this.nitro = 100;
    this.nitroActive = false;
    this.damage = 0;
    this.selectedCar = 0;
    this.carPresets = [
      { name: 'COUPE RS', color: 0xb51f2b, maxSpeed: 52, acceleration: 18, steering: 0.9 },
      { name: 'TRACK GT', color: 0x1767a5, maxSpeed: 61, acceleration: 20, steering: 0.82 },
      { name: 'STREET XR', color: 0xd4a52c, maxSpeed: 48, acceleration: 23, steering: 1.02 }
    ];
    const surfaceTextures = createSurfaceTextures();
    this.paint = new THREE.MeshPhysicalMaterial({ color: 0xb51f2b, metalness: 0.72, roughness: 0.24, clearcoat: 0.9, clearcoatRoughness: 0.18 });
    this.applyPreset(0);
    const glass = new THREE.MeshPhysicalMaterial({ color: 0x172b3a, metalness: 0.32, roughness: 0.16, transparent: true, opacity: 0.92, clearcoat: 1 });
    const tire = new THREE.MeshStandardMaterial({ color: 0xffffff, map: surfaceTextures.rubber, roughness: 0.94 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.62, 4.35), this.paint);
    body.position.y = 0.78; body.castShadow = true; body.receiveShadow = true; this.root.add(body);
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.72, 1.95), glass);
    cabin.position.set(0, 1.38, -0.2); cabin.castShadow = true; this.root.add(cabin);
    const hood = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.15, 1.05), this.paint);
    hood.position.set(0, 1.02, 1.42); this.root.add(hood);

    for (const x of [-1, 1]) for (const z of [-1.42, 1.42]) {
      const pivot = new THREE.Group();
      pivot.position.set(x, 0.43, z);
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.39, 0.25, 24), tire);
      wheel.rotation.z = Math.PI / 2;
      wheel.castShadow = true;
      pivot.add(wheel);
      this.root.add(pivot);
      this.wheels.push({ pivot, wheel, front: z > 0 });
    }
    const lampMat = new THREE.MeshBasicMaterial({ color: 0xffe8bd });
    this.headlights = [];
    for (const x of [-0.68, 0.68]) {
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.14, 0.05), lampMat);
      lamp.position.set(x, 0.88, 2.19); this.root.add(lamp);
      const beam = new THREE.SpotLight(0xffe8c7, 0, 62, 0.43, 0.58, 1.4);
      beam.position.set(x, 0.82, 2.12);
      const target = new THREE.Object3D();
      target.position.set(x * 1.8, -0.12, 27);
      this.root.add(beam, target);
      beam.target = target;
      this.headlights.push(beam);
    }
    this.brakeLamps = [];
    const brakeMat = new THREE.MeshBasicMaterial({ color: 0x5b0808 });
    for (const x of [-0.68, 0.68]) {
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.14, 0.05), brakeMat);
      lamp.position.set(x, 0.88, -2.19); this.root.add(lamp); this.brakeLamps.push(lamp);
    }
  }

  update(dt, input) {
    const gas = input.down('ArrowUp', 'KeyW');
    const brake = input.down('ArrowDown', 'KeyS');
    const left = input.down('ArrowLeft', 'KeyA');
    const right = input.down('ArrowRight', 'KeyD');
    const boost = input.down('Space');
    this.nitroActive = boost && gas && this.nitro > 0.5;
    if (this.nitroActive) this.nitro = Math.max(0, this.nitro - 34 * dt);
    else this.nitro = Math.min(100, this.nitro + 10 * dt);

    const preset = this.carPresets[this.selectedCar];
    const maxSpeed = this.nitroActive ? preset.maxSpeed * 1.3 : preset.maxSpeed;
    const acceleration = this.nitroActive ? preset.acceleration * 1.7 : preset.acceleration;
    if (gas) this.speed += acceleration * dt;
    if (brake) this.speed -= (this.speed > 1 ? 30 : 10) * dt;
    if (!gas && !brake) this.speed *= Math.pow(0.992, dt * 60);
    this.speed = THREE.MathUtils.clamp(this.speed, -9, maxSpeed);

    const steeringInput = (left ? 1 : 0) - (right ? 1 : 0);
    const speedFactor = THREE.MathUtils.clamp(Math.abs(this.speed) / 12, 0, 1);
    this.steer = THREE.MathUtils.damp(this.steer, steeringInput, 8, dt);
    const steeringGrip = THREE.MathUtils.lerp(preset.steering, preset.steering * 0.53, speedFactor);
    // Positive input means left; with the car facing +Z, left is negative yaw.
    this.root.rotation.y -= this.steer * speedFactor * steeringGrip * dt * 0.9 * Math.sign(this.speed || 1);

    const forward = new THREE.Vector3(0, 0, 1).applyQuaternion(this.root.quaternion);
    this.root.position.addScaledVector(forward, this.speed * dt);
    this.root.position.x = THREE.MathUtils.clamp(this.root.position.x, -8.1, 8.1);
    this.root.position.z = THREE.MathUtils.clamp(this.root.position.z, -8800, 8800);

    for (const item of this.wheels) {
      item.wheel.rotation.x += this.speed * dt / 0.39;
      if (item.front) item.pivot.rotation.y = -this.steer * 0.42;
    }
    for (const lamp of this.brakeLamps) lamp.material.color.setHex(brake ? 0xff2018 : 0x5b0808);
  }

  applyPreset(index) {
    this.selectedCar = THREE.MathUtils.clamp(index, 0, this.carPresets.length - 1);
    const preset = this.carPresets[this.selectedCar];
    this.paint.color.setHex(preset.color);
    this.damage = 0;
  }

  repair() {
    this.damage = 0;
    this.paint.color.setHex(this.carPresets[this.selectedCar].color);
  }

  hit(strength = 1) {
    this.damage = Math.min(100, this.damage + strength * 12);
    this.speed *= -0.18;
    const base = this.carPresets[this.selectedCar].color;
    this.paint.color.setHex(this.damage > 65 ? 0x484848 : this.damage > 30 ? 0x777777 : base);
  }
}
