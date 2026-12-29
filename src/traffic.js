import * as THREE from 'three';

function makeTrafficCar(color) {
  const car = new THREE.Group();
  const paint = new THREE.MeshStandardMaterial({ color, metalness: 0.55, roughness: 0.32 });
  const glass = new THREE.MeshStandardMaterial({ color: 0x182b39, metalness: 0.25, roughness: 0.2 });
  const rubber = new THREE.MeshStandardMaterial({ color: 0x111315, roughness: 0.95 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.62, 4.0), paint);
  body.position.y = 0.72; body.castShadow = true; car.add(body);
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.65, 1.8), glass);
  cabin.position.set(0, 1.32, -0.12); cabin.castShadow = true; car.add(cabin);
  for (const x of [-0.95, 0.95]) for (const z of [-1.3, 1.3]) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.2, 16), rubber);
    wheel.rotation.z = Math.PI / 2; wheel.position.set(x, 0.36, z); car.add(wheel);
  }
  return car;
}

export class Traffic {
  constructor(scene, player, count = 10) {
    this.player = player;
    this.cars = [];
    this.cooldown = 0;
    const colors = [0x315c87, 0xd4d0c4, 0x25282c, 0xb58a3b, 0x526c59, 0x8c3030];
    for (let i = 0; i < count; i++) {
      const direction = i % 3 === 0 ? -1 : 1;
      const lane = direction > 0 ? -3.2 : 3.2;
      const car = makeTrafficCar(colors[i % colors.length]);
      car.position.set(lane, 0, player.root.position.z + 55 + i * 31);
      if (direction < 0) car.rotation.y = Math.PI;
      scene.add(car);
      this.cars.push({ mesh: car, direction, speed: direction > 0 ? 13 + (i % 4) * 2 : 16 + (i % 3) * 3, lane });
    }
  }

  update(dt) {
    this.cooldown = Math.max(0, this.cooldown - dt);
    const player = this.player.root;
    for (const item of this.cars) {
      item.mesh.position.z += item.direction * item.speed * dt;
      const relative = item.mesh.position.z - player.position.z;
      if (relative < -95) item.mesh.position.z = player.position.z + 180 + Math.random() * 100;
      if (relative > 280) item.mesh.position.z = player.position.z - 120 - Math.random() * 80;
      if (this.cooldown === 0 &&
          Math.abs(item.mesh.position.z - player.position.z) < 3.6 &&
          Math.abs(item.mesh.position.x - player.position.x) < 2.0) {
        this.player.speed *= -0.18;
        this.cooldown = 1.15;
        return true;
      }
    }
    return false;
  }
}
