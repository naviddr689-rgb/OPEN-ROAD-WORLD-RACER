import * as THREE from 'three';
import { buildWorld } from './world.js';
import { Vehicle } from './vehicle.js';
import { ChaseCamera } from './camera.js';
import { Input } from './input.js';
import { Traffic } from './traffic.js';
import { DayCycle } from './environment.js';
import './style.css';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9eafba);
scene.fog = new THREE.FogExp2(0x9eafba, 0.00155);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
const mobileDevice = matchMedia('(max-width: 700px)').matches || /Android|iPhone|iPad/i.test(navigator.userAgent);
renderer.setPixelRatio(Math.min(devicePixelRatio, mobileDevice ? 1.25 : 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.16;
document.body.prepend(renderer.domElement);

const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.1, 1600);
const ambient = new THREE.HemisphereLight(0xe6f1ff, 0x75816a, 2.0);
scene.add(ambient);
const sun = new THREE.DirectionalLight(0xffe4c2, 2.7);
sun.position.set(-110, 160, 80);
sun.castShadow = true;
sun.shadow.mapSize.set(mobileDevice ? 1024 : 2048, mobileDevice ? 1024 : 2048);
Object.assign(sun.shadow.camera, { left: -150, right: 150, top: 150, bottom: -150, near: 1, far: 420 });
scene.add(sun);

buildWorld(scene);
const dayCycle = new DayCycle(scene, sun, ambient, 240);
const input = new Input();
const car = new Vehicle(scene);
const traffic = new Traffic(scene, car, 12);
const chase = new ChaseCamera(camera, car);
const clock = new THREE.Clock();
const speed = document.querySelector('#speed');
const gear = document.querySelector('#gear');
const alert = document.querySelector('#event-message');
const timeLabel = document.querySelector('#world-time');
const nitroFill = document.querySelector('#nitro-fill');
const nitroValue = document.querySelector('#nitro-value');
const damageFill = document.querySelector('#damage-fill');
const damageValue = document.querySelector('#damage-value');
const carName = document.querySelector('#car-name');
let alertTimer = 0;

function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(clock.getDelta(), 0.04);
  const sky = dayCycle.update(dt);
  const headlightLevel = THREE.MathUtils.smoothstep(0.42 - sky.daylight, 0.02, 0.34);
  for (const light of car.headlights) light.intensity = headlightLevel * 34;
  car.update(dt, input);
  const collision = traffic.update(dt);
  if (input.justPressed('KeyR') && Math.abs(car.speed) < 1) car.repair();
  if (input.justPressed('Digit1')) car.applyPreset(0);
  if (input.justPressed('Digit2')) car.applyPreset(1);
  if (input.justPressed('Digit3')) car.applyPreset(2);
  if (collision) {
    car.hit(1);
    alert.textContent = 'COLLISION · VEHICLE DAMAGED';
    alert.classList.add('visible');
    alertTimer = 1.1;
  }
  if (alertTimer > 0) {
    alertTimer -= dt;
    if (alertTimer <= 0) alert.classList.remove('visible');
  }
  chase.update(dt);
  speed.textContent = String(Math.round(Math.abs(car.speed) * 3.6)).padStart(3, '0');
  gear.textContent = car.speed > 0.5 ? 'D' : car.speed < -0.5 ? 'R' : 'N';
  timeLabel.textContent = sky.daylight > 0.55 ? 'DAY' : sky.daylight > 0.18 ? 'DUSK' : 'NIGHT';
  nitroFill.style.width = car.nitro + '%';
  damageFill.style.width = car.damage + '%';
  damageValue.textContent = Math.round(car.damage) + '%';
  carName.textContent = car.carPresets[car.selectedCar].name;
  nitroValue.textContent = Math.round(car.nitro) + '%';
  nitroFill.classList.toggle('active', car.nitroActive);
  renderer.render(scene, camera);
  input.endFrame();
}
frame();
setTimeout(() => document.querySelector('#loading')?.classList.add('off'), 900);
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
