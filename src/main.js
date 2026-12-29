import * as THREE from 'three';
import { buildWorld } from './world.js';
import { Vehicle } from './vehicle.js';
import { ChaseCamera } from './camera.js';
import { Input } from './input.js';
import './style.css';

const scene=new THREE.Scene();
scene.background=new THREE.Color(0x9eafba);
scene.fog=new THREE.FogExp2(0x9eafba,.00155);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
document.body.prepend(renderer.domElement);
const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,1600);
scene.add(new THREE.HemisphereLight(0xdcecff,0x59604d,1.8));
const sun=new THREE.DirectionalLight(0xffe4c2,2.7);sun.position.set(-110,160,80);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-150,right:150,top:150,bottom:-150,near:1,far:420});scene.add(sun);
buildWorld(scene);
const input=new Input(),car=new Vehicle(scene),chase=new ChaseCamera(camera,car),clock=new THREE.Clock();
const speed=document.querySelector('#speed'),gear=document.querySelector('#gear');
function frame(){requestAnimationFrame(frame);const dt=Math.min(clock.getDelta(),.04);car.update(dt,input);chase.update(dt);
speed.textContent=String(Math.round(Math.abs(car.speed)*3.6)).padStart(3,'0');gear.textContent=car.speed>.5?'D':car.speed<-.5?'R':'N';renderer.render(scene,camera);}
frame();setTimeout(()=>document.querySelector('#loading')?.classList.add('off'),900);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
