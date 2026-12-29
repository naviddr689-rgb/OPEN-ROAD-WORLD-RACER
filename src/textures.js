import * as THREE from 'three';

function makeNoiseTexture({ base, variation, seed = 1, flecks = 0, streaks = false }) {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d', { alpha: false });
  const image = ctx.createImageData(size, size);
  let state = seed >>> 0;
  const random = () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const n = (random() - 0.5) * variation;
      const i = (y * size + x) * 4;
      image.data[i] = Math.max(0, Math.min(255, base[0] + n));
      image.data[i + 1] = Math.max(0, Math.min(255, base[1] + n));
      image.data[i + 2] = Math.max(0, Math.min(255, base[2] + n));
      image.data[i + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);

  // Fine aggregate and mineral specks give the surface a non-flat response.
  for (let i = 0; i < flecks; i++) {
    const x = random() * size;
    const y = random() * size;
    const alpha = 0.035 + random() * 0.12;
    const radius = 0.35 + random() * (streaks ? 1.1 : 1.8);
    ctx.fillStyle = random() > 0.5
      ? `rgba(255,255,255,${alpha})`
      : `rgba(0,0,0,${alpha * 1.25})`;
    if (streaks) {
      ctx.fillRect(x, y, radius * 0.45, 1 + random() * 5);
    } else {
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function createSurfaceTextures() {
  const asphalt = makeNoiseTexture({
    base: [43, 47, 49], variation: 19, seed: 8127, flecks: 14500, streaks: true
  });
  const grass = makeNoiseTexture({
    base: [83, 105, 66], variation: 38, seed: 9271, flecks: 22000
  });
  const gravel = makeNoiseTexture({
    base: [112, 108, 96], variation: 34, seed: 4419, flecks: 18000
  });
  const rubber = makeNoiseTexture({
    base: [19, 22, 24], variation: 13, seed: 7013, flecks: 7000, streaks: true
  });
  return { asphalt, grass, gravel, rubber };
}
