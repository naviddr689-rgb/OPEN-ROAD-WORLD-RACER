import * as THREE from 'three';
export class Vehicle{
 constructor(scene){this.root=new THREE.Group();this.root.position.set(0,0,10);scene.add(this.root);this.speed=0;this.steer=0;this.wheels=[];
 const paint=new THREE.MeshStandardMaterial({color:0xb51f2b,metalness:.68,roughness:.27}),glass=new THREE.MeshStandardMaterial({color:0x172b3a,metalness:.35,roughness:.2}),tire=new THREE.MeshStandardMaterial({color:0x101317,roughness:.9});
 const body=new THREE.Mesh(new THREE.BoxGeometry(2.05,.62,4.35),paint);body.position.y=.78;body.castShadow=true;this.root.add(body);
 const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.66,.72,1.95),glass);cabin.position.set(0,1.38,-.2);cabin.castShadow=true;this.root.add(cabin);
 const hood=new THREE.Mesh(new THREE.BoxGeometry(1.9,.15,1.05),paint);hood.position.set(0,1.02,1.42);this.root.add(hood);
 for(const x of [-1,1])for(const z of [-1.42,1.42]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.39,.39,.25,24),tire);w.rotation.z=Math.PI/2;w.position.set(x,.43,z);w.castShadow=true;this.root.add(w);this.wheels.push(w);}
 const lampMat=new THREE.MeshBasicMaterial({color:0xffe8bd});for(const x of [-.68,.68]){const l=new THREE.Mesh(new THREE.BoxGeometry(.34,.14,.05),lampMat);l.position.set(x,.88,2.19);this.root.add(l);}}
 update(dt,input){const gas=input.down('ArrowUp','KeyW'),brake=input.down('ArrowDown','KeyS'),left=input.down('ArrowLeft','KeyA'),right=input.down('ArrowRight','KeyD');
 if(gas)this.speed+=18*dt;if(brake)this.speed-=(this.speed>1?28:9)*dt;if(!gas&&!brake)this.speed*=Math.pow(.986,dt*60);
 this.speed=THREE.MathUtils.clamp(this.speed,-9,55);this.steer=THREE.MathUtils.damp(this.steer,(left?1:0)-(right?1:0),7,dt);
 this.root.rotation.y+=this.steer*THREE.MathUtils.clamp(Math.abs(this.speed)/10,0,1.2)*dt*.72*Math.sign(this.speed||1);
 const forward=new THREE.Vector3(0,0,1).applyQuaternion(this.root.quaternion);this.root.position.addScaledVector(forward,this.speed*dt);
 this.root.position.x=THREE.MathUtils.clamp(this.root.position.x,-380,380);this.root.position.z=THREE.MathUtils.clamp(this.root.position.z,-410,410);
 for(const w of this.wheels)w.rotation.x+=this.speed*dt/.39;}
}