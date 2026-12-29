# OPEN ROAD: WORLD RACER

A browser-based 3D driving game prototype built with Three.js and Vite.

## Run locally
```bash
npm install
npm run dev
```

## Production build
```bash
npm run build
npm run preview
```

## Controls
- Keyboard: WASD or arrow keys to drive, Space + throttle for nitro.
- Keyboard: 1 / 2 / 3 to switch vehicle presets; R to repair while stopped.
- Touch: steering, brake, throttle, nitro, vehicle selection and repair buttons.

## Implemented systems
- Three.js 3D scene, fog, lighting, shadows and adaptive pixel ratio on mobile.
- Long procedural road, lane markings, roadside buildings, forest, streetlights and distant mountains.
- Three vehicle performance and paint presets.
- Acceleration, braking, steering, wheel rotation, nitro, damage and repair.
- Traffic vehicles with basic proximity collision detection.
- Dynamic day/night lighting and sky cycle.
- Third-person chase camera and live speed, gear, nitro, damage and vehicle HUD.
- GitHub Actions production build and GitHub Pages deployment workflows.

## Current status
This is an evolving playable prototype, not yet a finished commercial-scale open-world racing game. The build and Pages deployment are checked through GitHub Actions; real-device performance and gameplay still require testing on target phones.
