import * as THREE from 'three';
export class ChaseCamera{
 constructor(camera,vehicle){this.camera=camera;this.vehicle=vehicle;this.pos=new THREE.Vector3();this.look=new THREE.Vector3();}
 update(dt){const car=this.vehicle.root,desired=new THREE.Vector3(0,5.2,-10.8).applyQuaternion(car.quaternion).add(car.position);
 this.pos.lerp(desired,1-Math.exp(-4.3*dt));this.camera.position.copy(this.pos);
 this.look.lerp(car.position.clone().add(new THREE.Vector3(0,1,0)),1-Math.exp(-6*dt));this.camera.lookAt(this.look);}
}