import * as THREE from 'three';

export class DayCycle {
  constructor(scene, sun, ambient, durationSeconds = 240) {
    this.scene = scene;
    this.sun = sun;
    this.ambient = ambient;
    this.duration = durationSeconds;
    // Start in daylight so the first launch is clearly visible; the full cycle continues normally.\n    this.elapsed = durationSeconds * 0.25;
    this.skyDay = new THREE.Color(0x9eafba);
    this.skyNight = new THREE.Color(0x26384b);
    this.fogDay = new THREE.Color(0x9eafba);
    this.fogNight = new THREE.Color(0x293b4e);
    this.sunDay = new THREE.Color(0xffe4c2);
    this.sunNight = new THREE.Color(0x8aa6d8);
  }

  update(dt) {
    this.elapsed = (this.elapsed + dt) % this.duration;
    const phase = this.elapsed / this.duration;
    const daylight = THREE.MathUtils.smoothstep(Math.sin(phase * Math.PI * 2 - Math.PI / 2), -0.22, 0.18);
    const sky = this.skyNight.clone().lerp(this.skyDay, daylight);
    const fog = this.fogNight.clone().lerp(this.fogDay, daylight);
    this.scene.background.copy(sky);
    this.scene.fog.color.copy(fog);
    this.sun.color.copy(this.sunNight).lerp(this.sunDay, daylight);
    this.sun.intensity = 0.38 + daylight * 2.45;
    this.ambient.intensity = 0.82 + daylight * 1.28;
    this.sun.position.set(
      Math.cos(phase * Math.PI * 2) * 145,
      18 + daylight * 150,
      Math.sin(phase * Math.PI * 2) * 90
    );
    return { daylight, phase };
  }
}
