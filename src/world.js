import * as THREE from 'three';
import { createSurfaceTextures } from './textures.js';

export function buildWorld(scene) {
  const textures = createSurfaceTextures();
  textures.asphalt.repeat.set(4, 1800);
  textures.grass.repeat.set(180, 3600);
  textures.gravel.repeat.set(2, 1800);
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(900, 18000),
    new THREE.MeshStandardMaterial({ color: 0xffffff, map: textures.grass, roughness: 1 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.08;
  ground.receiveShadow = true;
  scene.add(ground);

  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(20, 18000),
    new THREE.MeshStandardMaterial({ color: 0xffffff, map: textures.asphalt, roughness: 0.96, bumpMap: textures.asphalt, bumpScale: 0.035 })
  );
  road.rotation.x = -Math.PI / 2;
  road.position.y = 0.005;
  scene.add(road);

  const shoulderMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: textures.gravel, roughness: 1 });
  for (const x of [-11.2, 11.2]) {
    const shoulder = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 18000), shoulderMat);
    shoulder.rotation.x = -Math.PI / 2;
    shoulder.position.set(x, 0.002, 0);
    scene.add(shoulder);
  }

  const paint = new THREE.MeshStandardMaterial({ color: 0xe9e1c5, roughness: 0.8 });
  // Batch all center-line dashes into one draw call for mobile GPUs.
  const dashGeometry = new THREE.PlaneGeometry(0.2, 5.4);
  const dashCount = 1500;
  const dashes = new THREE.InstancedMesh(dashGeometry, paint, dashCount);
  const dashMatrix = new THREE.Matrix4();
  for (let i = 0; i < dashCount; i++) {
    dashMatrix.makeRotationX(-Math.PI / 2);
    dashMatrix.setPosition(0, 0.025, -9000 + i * 12);
    dashes.setMatrixAt(i, dashMatrix);
  }
  dashes.instanceMatrix.needsUpdate = true;
  scene.add(dashes);
  for (const x of [-9.8, 9.8]) {
    const edge = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 18000), paint);
    edge.rotation.x = -Math.PI / 2;
    edge.position.set(x, 0.025, 0);
    scene.add(edge);
  }

  let seed = 8127;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  // A small roadside town with varied building silhouettes.
  const buildingMats = [0x9b9587, 0x777f82, 0xb5aa96, 0x666d72, 0x9b7966]
    .map(color => new THREE.MeshStandardMaterial({ color, roughness: 0.88 }));
  const windowMat = new THREE.MeshStandardMaterial({
    color: 0x9ec5d0, emissive: 0x304956, emissiveIntensity: 0.22,
    metalness: 0.25, roughness: 0.3
  });
  const windowGeo = new THREE.PlaneGeometry(0.72, 0.95);

  for (let side of [-1, 1]) {
    for (let i = 0; i < 34; i++) {
      const z = -8500 + i * 520 + (rand() - 0.5) * 90;
      const width = 8 + rand() * 8;
      const height = 9 + rand() * 29;
      const depth = 11 + rand() * 8;
      const x = side * (27 + rand() * 31);
      const building = new THREE.Group();
      const shell = new THREE.Mesh(
        new THREE.BoxGeometry(width, height, depth),
        buildingMats[Math.floor(rand() * buildingMats.length)]
      );
      shell.position.y = height / 2;
      shell.castShadow = true;
      shell.receiveShadow = true;
      building.add(shell);

      // Window panels are batched into one mesh per building.
      const matrix = new THREE.Matrix4();
      const positions = [];
      const floors = Math.max(2, Math.floor(height / 3.6));
      const columns = Math.max(2, Math.floor(width / 2.3));
      for (let floor = 0; floor < floors; floor++) {
        for (let col = 0; col < columns; col++) {
          const wx = -width / 2 + (col + 0.65) * width / (columns + 0.3);
          const wy = 2.1 + floor * (height - 3) / floors;
          positions.push([wx, wy, depth / 2 + 0.012]);
        }
      }
      const panels = new THREE.InstancedMesh(windowGeo, windowMat, positions.length);
      positions.forEach(([wx, wy, wz], index) => {
        matrix.makeTranslation(wx, wy, wz);
        panels.setMatrixAt(index, matrix);
      });
      panels.instanceMatrix.needsUpdate = true;
      building.add(panels);

      const roof = new THREE.Mesh(
        new THREE.BoxGeometry(width + 0.35, 0.45, depth + 0.35),
        buildingMats[3]
      );
      roof.position.y = height + 0.22;
      building.add(roof);
      building.position.set(x, 0, z);
      scene.add(building);
    }
  }

  // Instance roadside lights to keep draw calls low on mobile GPUs.
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x343a3d, metalness: 0.7, roughness: 0.4 });
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xffe6ad, emissive: 0xffbd66, emissiveIntensity: 0.7
  });
  const lampCount = Math.ceil(17800 / 48) * 2;
  const poles = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.09, 0.14, 7.5, 8), poleMat, lampCount);
  const arms = new THREE.InstancedMesh(new THREE.BoxGeometry(1.7, 0.11, 0.11), poleMat, lampCount);
  const bulbs = new THREE.InstancedMesh(new THREE.BoxGeometry(0.55, 0.18, 0.42), bulbMat, lampCount);
  const instanceMatrix = new THREE.Matrix4();
  let lampIndex = 0;
  for (let z = -8900; z < 8900; z += 48) {
    for (const side of [-1, 1]) {
      const x = side * 13.2;
      instanceMatrix.makeTranslation(x, 3.75, z);
      poles.setMatrixAt(lampIndex, instanceMatrix);
      instanceMatrix.makeTranslation(x - side * 0.75, 7.25, z);
      arms.setMatrixAt(lampIndex, instanceMatrix);
      instanceMatrix.makeTranslation(x - side * 1.45, 7.12, z);
      bulbs.setMatrixAt(lampIndex, instanceMatrix);
      lampIndex++;
    }
  }
  poles.instanceMatrix.needsUpdate = true;
  arms.instanceMatrix.needsUpdate = true;
  bulbs.instanceMatrix.needsUpdate = true;
  scene.add(poles, arms, bulbs);

  // Batch hundreds of roadside trees into two instanced meshes.
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x57412c });
  const leaves = [0x334c39, 0x405c42, 0x526b49]
    .map(color => new THREE.MeshStandardMaterial({ color, roughness: 1 }));
  const trunkGeo = new THREE.CylinderGeometry(0.18, 0.28, 2.4, 7);
  const crownGeo = new THREE.ConeGeometry(1.45, 3.7, 8);
  const treeCount = 320;
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCount);
  const crowns = leaves.map(material => new THREE.InstancedMesh(crownGeo, material, treeCount));
  const treePosition = new THREE.Vector3();
  const treeScale = new THREE.Vector3();
  const treeRotation = new THREE.Quaternion();
  const treeMatrix = new THREE.Matrix4();
  const crownCounts = [0, 0, 0];
  for (let i = 0; i < treeCount; i++) {
    const side = i % 2 ? 1 : -1;
    const z = -8800 + rand() * 17600;
    const x = side * (82 + rand() * 105);
    const scale = 0.7 + rand() * 0.9;
    const yaw = rand() * Math.PI;
    treeRotation.setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
    treeScale.setScalar(scale);
    treePosition.set(x, 1.2 * scale, z);
    treeMatrix.compose(treePosition, treeRotation, treeScale);
    trunks.setMatrixAt(i, treeMatrix);
    treePosition.set(x, 3.6 * scale, z);
    treeMatrix.compose(treePosition, treeRotation, treeScale);
    const crownIndex = i % 3;
    crowns[crownIndex].setMatrixAt(crownCounts[crownIndex]++, treeMatrix);
  }
  trunks.instanceMatrix.needsUpdate = true;
  crowns.forEach((mesh, index) => {
    mesh.count = crownCounts[index];
    mesh.instanceMatrix.needsUpdate = true;
  });
  scene.add(trunks, ...crowns);

  const mountainMat = new THREE.MeshStandardMaterial({ color: 0x78877e, roughness: 1 });
  for (let i = 0; i < 26; i++) {
    const mountain = new THREE.Mesh(
      new THREE.ConeGeometry(32 + rand() * 25, 55 + rand() * 45, 5),
      mountainMat
    );
    mountain.position.set((i % 2 ? 1 : -1) * (190 + rand() * 170), 20, -8500 + i * 680);
    mountain.rotation.y = rand() * 2;
    scene.add(mountain);
  }
}
