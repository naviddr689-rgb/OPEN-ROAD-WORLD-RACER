import * as THREE from 'three';
export function buildWorld(scene){
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(900,900),new THREE.MeshStandardMaterial({color:0x65775b,roughness:1}));
 ground.rotation.x=-Math.PI/2;ground.position.y=-.08;ground.receiveShadow=true;scene.add(ground);
 const road=new THREE.Mesh(new THREE.PlaneGeometry(18,850),new THREE.MeshStandardMaterial({color:0x252a2e,roughness:.95}));
 road.rotation.x=-Math.PI/2;road.position.y=.005;scene.add(road);
 const paint=new THREE.MeshBasicMaterial({color:0xe9e1c5});
 for(let z=-420;z<430;z+=12){const d=new THREE.Mesh(new THREE.PlaneGeometry(.2,5.4),paint);d.rotation.x=-Math.PI/2;d.position.set(0,.025,z);scene.add(d);}
 for(const x of [-8.5,8.5]){const e=new THREE.Mesh(new THREE.PlaneGeometry(.13,850),paint);e.rotation.x=-Math.PI/2;e.position.set(x,.02,0);scene.add(e);}
 const trunkMat=new THREE.MeshStandardMaterial({color:0x57412c}),leaves=[0x334c39,0x405c42,0x526b49].map(color=>new THREE.MeshStandardMaterial({color,roughness:1}));
 const trunkGeo=new THREE.CylinderGeometry(.18,.28,2.4,7),crownGeo=new THREE.ConeGeometry(1.45,3.7,8);let seed=8127;
 const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 for(let i=0;i<240;i++){const side=i%2?1:-1,z=-410+rand()*820,x=side*(19+rand()*100),tree=new THREE.Group();
 const t=new THREE.Mesh(trunkGeo,trunkMat);t.position.y=1.2;tree.add(t);const c=new THREE.Mesh(crownGeo,leaves[i%3]);c.position.y=3.6;tree.add(c);
 tree.position.set(x,0,z);tree.rotation.y=rand()*Math.PI;tree.scale.setScalar(.7+rand()*.9);tree.traverse(o=>{if(o.isMesh)o.castShadow=true;});scene.add(tree);}
 const mountainMat=new THREE.MeshStandardMaterial({color:0x78877e,roughness:1});
 for(let i=0;i<26;i++){const m=new THREE.Mesh(new THREE.ConeGeometry(32+rand()*25,55+rand()*45,5),mountainMat);m.position.set((i%2?1:-1)*(170+rand()*170),20,-390+i*32);m.rotation.y=rand()*2;scene.add(m);}
}