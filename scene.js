import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

import { createMaterialLibrary, setGlobalOutlineScale } from './materials.js?v=20261212g';
import { buildBengaluruWorld, LANDMARKS } from './world.js?v=20261212g';
import { applyAnalogResponse, createHumanHero, createMinecraftCamera } from './player.js?v=20261212g';
import { createVehicleManager } from './vehicles.js?v=20261212g';
import { createNPCManager } from './npcs.js?v=20261212g';
import { createRadarAndGPS } from './radar.js?v=20261212g';
import { createMissionManager } from './missions.js?v=20261212g';
import { createHUDController } from './hud.js?v=20261212g';
import { createOpenVINOCopilot } from './openvino.js?v=20261212g';
import { createAudioEngine } from './audio.js?v=20261212g';
import { createAIVisionScanner } from './vision.js?v=20261212g';

/**
 * Full 24-hour cycle presets (default: Golden Sunset).
 */
const TIME_PRESETS = [
  {
    name: 'Morning',
    zenith: 0x3b7fd9,
    horizon: 0xf7cfa0,
    fog: 0xdbe7f5,
    fogDensity: 0.00033,
    sunDir: [0.68, 0.42, 0.6],
    sunColor: 0xffe4b8,
    sunIntensity: 2.45,
    hemiSky: 0xaad4ff,
    hemiGround: 0x5c5247,
    hemiIntensity: 1.08,
    windowGlow: 0.14,
    lampGlow: 0.15,
    exposure: 1.06,
    isNight: false,
  },
  {
    name: 'Afternoon',
    zenith: 0x1e6ed9,
    horizon: 0x9cd2ff,
    fog: 0xb7dbf7,
    fogDensity: 0.0003,
    sunDir: [0.35, 0.88, 0.32],
    sunColor: 0xfff5e4,
    sunIntensity: 2.75,
    hemiSky: 0x99d2ff,
    hemiGround: 0x625a4e,
    hemiIntensity: 1.18,
    windowGlow: 0.08,
    lampGlow: 0.1,
    exposure: 1.05,
    isNight: false,
  },
  {
    name: 'Golden Sunset',
    zenith: 0x2c3470,
    horizon: 0xff8d48,
    fog: 0xe68b5a,
    fogDensity: 0.00054,
    sunDir: [-0.76, 0.25, 0.59],
    sunColor: 0xffa458,
    sunIntensity: 2.55,
    hemiSky: 0xff9f68,
    hemiGround: 0x452d3c,
    hemiIntensity: 1.02,
    windowGlow: 0.68,
    lampGlow: 1.25,
    exposure: 1.08,
    isNight: false,
  },
  {
    name: 'Night',
    zenith: 0x0b122b,
    horizon: 0x243363,
    fog: 0x172140,
    fogDensity: 0.00062,
    sunDir: [0.48, 0.65, -0.58],
    sunColor: 0x8db4ff,
    sunIntensity: 0.95,
    hemiSky: 0x384d85,
    hemiGround: 0x181c2b,
    hemiIntensity: 0.72,
    windowGlow: 1.25,
    lampGlow: 1.9,
    exposure: 1.12,
    isNight: true,
  },
  {
    name: 'Midnight',
    zenith: 0x050814,
    horizon: 0x131b36,
    fog: 0x0e1429,
    fogDensity: 0.00068,
    sunDir: [-0.42, 0.75, -0.51],
    sunColor: 0x6c92e8,
    sunIntensity: 0.75,
    hemiSky: 0x243563,
    hemiGround: 0x101421,
    hemiIntensity: 0.58,
    windowGlow: 1.45,
    lampGlow: 2.2,
    exposure: 1.14,
    isNight: true,
  },
];

/**
 * Stylized GTA cover-art sky dome shader with sun halo.
 */
function createSkyDome() {
  const skyGeo = new THREE.SphereGeometry(1850, 32, 20);
  const skyMat = new THREE.ShaderMaterial({
    uniforms: {
      uZenith: { value: new THREE.Color(0x2c3470) },
      uHorizon: { value: new THREE.Color(0xff8d48) },
      uSunDir: { value: new THREE.Vector3(-0.76, 0.25, 0.59).normalize() },
      uSunColor: { value: new THREE.Color(0xffb86b) },
      uRainMix: { value: 0.0 },
    },
    vertexShader: `
      varying vec3 vWorldDir;
      void main() {
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uZenith;
      uniform vec3 uHorizon;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform float uRainMix;
      varying vec3 vWorldDir;

      void main() {
        float h = clamp(vWorldDir.y, 0.0, 1.0);
        vec3 baseSky = mix(uHorizon, uZenith, pow(h, 0.58));

        float sunDot = max(dot(normalize(vWorldDir), normalize(uSunDir)), 0.0);
        float halo = pow(sunDot, 12.0) * 0.45 + smoothstep(0.9965, 0.9992, sunDot) * 0.9;
        vec3 col = baseSky + uSunColor * halo * (1.0 - uRainMix * 0.75);

        vec3 rainTint = vec3(0.18, 0.24, 0.32);
        col = mix(col, rainTint, uRainMix * 0.55);

        gl_FragColor = vec4(col, 1.0);
      }
    `,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
  });

  const mesh = new THREE.Mesh(skyGeo, skyMat);
  mesh.frustumCulled = false;
  return { mesh, material: skyMat };
}

/**
 * Diagonal Monsoon Rain particle streaks centered around the player.
 */
function createMonsoonRain() {
  const dropCount = 1500;
  const positions = new Float32Array(dropCount * 6);
  const velocities = new Float32Array(dropCount);
  const spread = 125;
  const heightSpan = 58;

  for (let i = 0; i < dropCount; i++) {
    const x = (Math.random() - 0.5) * spread;
    const y = Math.random() * heightSpan;
    const z = (Math.random() - 0.5) * spread;
    velocities[i] = 38 + Math.random() * 18;

    const idx = i * 6;
    positions[idx + 0] = x;
    positions[idx + 1] = y;
    positions[idx + 2] = z;
    positions[idx + 3] = x - 0.35;
    positions[idx + 4] = y - 1.9;
    positions[idx + 5] = z - 0.2;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const mat = new THREE.LineBasicMaterial({
    color: 0xaad8ff,
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
  });

  const lines = new THREE.LineSegments(geo, mat);
  lines.visible = false;
  lines.frustumCulled = false;

  return {
    lines,
    update(dt, centerPos, active) {
      lines.visible = active;
      if (!active) return;

      lines.position.set(centerPos.x, Math.max(0, centerPos.y - 4), centerPos.z);
      const posAttr = geo.getAttribute('position');
      const arr = posAttr.array;

      for (let i = 0; i < dropCount; i++) {
        const idx = i * 6;
        const speed = velocities[i];
        arr[idx + 1] -= speed * dt;
        arr[idx + 4] -= speed * dt;
        arr[idx + 0] -= speed * 0.16 * dt;
        arr[idx + 3] -= speed * 0.16 * dt;

        if (arr[idx + 1] < 0) {
          const rx = (Math.random() - 0.5) * spread;
          const ry = heightSpan - Math.random() * 4;
          const rz = (Math.random() - 0.5) * spread;
          arr[idx + 0] = rx;
          arr[idx + 1] = ry;
          arr[idx + 2] = rz;
          arr[idx + 3] = rx - 0.35;
          arr[idx + 4] = ry - 1.9;
          arr[idx + 5] = rz - 0.2;
        }
      }
      posAttr.needsUpdate = true;
    },
  };
}

/**
 * Stuck-free multi-iteration sliding circle-vs-AABB / OBB / Circle collision resolver.
 * Supports buildings, walls, bridge piers/guardrails, parked & moving vehicles, and NPC capsules.
 */
function resolveSlidingCollision(pos, radius, colliders, actorHeight, vel2D, ignoreTag = null) {
  const bodyBottom = pos.y + 0.35;
  const bodyTop = pos.y + actorHeight;
  const activeList =
    typeof colliders.queryNearby === 'function'
      ? colliders.queryNearby(pos.x, pos.z, radius)
      : colliders;

  for (let iter = 0; iter < 5; iter++) {
    let adjusted = false;
    for (let i = 0; i < activeList.length; i++) {
      const c = activeList[i];
      if (c.active === false) continue;
      if (ignoreTag && c.tag === ignoreTag) continue;

      let nx = 0;
      let nz = 0;
      let pen = 0;

      if (c.type === 'obb') {
        const rx = pos.x - c.cx;
        const rz = pos.z - c.cz;
        const lx = rx * c.ux + rz * c.uz;
        const lz = rx * c.vx + rz * c.vz;

        if (Math.abs(lx) > c.halfW + radius || Math.abs(lz) > c.halfL + radius) continue;

        let minY;
        let maxY;
        if (c.minY !== undefined && c.maxY !== undefined) {
          minY = c.minY;
          maxY = c.maxY;
        } else {
          const t = c.halfL > 1e-5 ? THREE.MathUtils.clamp((lz + c.halfL) / (2 * c.halfL), 0, 1) : 0.5;
          const refY = THREE.MathUtils.lerp(c.y0, c.y1, t);
          minY =
            c.abutmentHeight !== undefined && refY <= c.abutmentHeight ? 0 : refY + c.bottomOff;
          maxY = refY + c.topOff;
        }
        if (bodyTop <= minY || bodyBottom >= maxY) continue;

        const clx = THREE.MathUtils.clamp(lx, -c.halfW, c.halfW);
        const clz = THREE.MathUtils.clamp(lz, -c.halfL, c.halfL);
        const dlx = lx - clx;
        const dlz = lz - clz;
        const distSq = dlx * dlx + dlz * dlz;
        if (distSq >= radius * radius) continue;

        let nlx = 0;
        let nlz = 0;
        if (distSq > 1e-8) {
          const dist = Math.sqrt(distSq);
          nlx = dlx / dist;
          nlz = dlz / dist;
          pen = radius - dist;
        } else {
          const penW = c.halfW - Math.abs(lx);
          const penL = c.halfL - Math.abs(lz);
          if (penW <= penL) {
            nlx = lx >= 0 ? 1 : -1;
            pen = penW + radius;
          } else {
            nlz = lz >= 0 ? 1 : -1;
            pen = penL + radius;
          }
        }
        nx = nlx * c.ux + nlz * c.vx;
        nz = nlx * c.uz + nlz * c.vz;
      } else if (c.type === 'circle') {
        if (bodyTop <= c.minY || bodyBottom >= c.maxY) continue;
        const dx = pos.x - c.cx;
        const dz = pos.z - c.cz;
        const sumR = radius + c.radius;
        const distSq = dx * dx + dz * dz;
        if (distSq >= sumR * sumR) continue;
        if (distSq > 1e-8) {
          const dist = Math.sqrt(distSq);
          nx = dx / dist;
          nz = dz / dist;
          pen = sumR - dist;
        } else {
          nx = 1;
          nz = 0;
          pen = sumR;
        }
      } else {
        if (bodyTop <= c.minY || bodyBottom >= c.maxY) continue;

        const closestX = THREE.MathUtils.clamp(pos.x, c.minX, c.maxX);
        const closestZ = THREE.MathUtils.clamp(pos.z, c.minZ, c.maxZ);
        const dx = pos.x - closestX;
        const dz = pos.z - closestZ;
        const distSq = dx * dx + dz * dz;
        if (distSq >= radius * radius) continue;

        if (distSq > 1e-8) {
          const dist = Math.sqrt(distSq);
          nx = dx / dist;
          nz = dz / dist;
          pen = radius - dist;
        } else {
          const leftPen = Math.abs(pos.x - c.minX);
          const rightPen = Math.abs(c.maxX - pos.x);
          const topPen = Math.abs(pos.z - c.minZ);
          const botPen = Math.abs(c.maxZ - pos.z);
          const minP = Math.min(leftPen, rightPen, topPen, botPen);
          if (minP === leftPen) {
            nx = -1;
            pen = leftPen + radius;
          } else if (minP === rightPen) {
            nx = 1;
            pen = rightPen + radius;
          } else if (minP === topPen) {
            nz = -1;
            pen = topPen + radius;
          } else {
            nz = 1;
            pen = botPen + radius;
          }
        }
      }

      pos.x += nx * pen;
      pos.z += nz * pen;
      if (vel2D) {
        const vn = vel2D.x * nx + vel2D.y * nz;
        if (vn < 0) {
          vel2D.x -= vn * nx;
          vel2D.y -= vn * nz;
        }
      }
      adjusted = true;
    }
    if (!adjusted) break;
  }
}

function init() {
  const canvas = document.getElementById('webgl-canvas');
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: false,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();

  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(renderer), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();
  } catch (err) {
    console.warn('PMREM environment skipped:', err);
  }

  const camera = new THREE.PerspectiveCamera(
    65,
    window.innerWidth / window.innerHeight,
    0.5,
    2400
  );

  const maxSamples =
    renderer.capabilities && renderer.capabilities.isWebGL2
      ? Math.min(2, renderer.capabilities.maxSamples || 0)
      : 0;
  const pr = renderer.getPixelRatio();
  const composerTarget = new THREE.WebGLRenderTarget(
    Math.max(1, Math.floor(window.innerWidth * pr)),
    Math.max(1, Math.floor(window.innerHeight * pr)),
    {
      type: THREE.HalfFloatType,
      samples: maxSamples,
    }
  );
  const composer = new EffectComposer(renderer, composerTarget);
  composer.addPass(new RenderPass(scene, camera));
  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(
      Math.max(1, Math.floor(window.innerWidth * 0.5)),
      Math.max(1, Math.floor(window.innerHeight * 0.5))
    ),
    0.22,
    0.42,
    0.88
  );
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());

  const sky = createSkyDome();
  scene.add(sky.mesh);
  scene.fog = new THREE.FogExp2(0xe68b5a, 0.00054);

  const hemiLight = new THREE.HemisphereLight(0xff9f68, 0x452d3c, 1.02);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xffa458, 2.55);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.near = 10;
  sunLight.shadow.camera.far = 380;
  const shadowSpan = 85;
  sunLight.shadow.camera.left = -shadowSpan;
  sunLight.shadow.camera.right = shadowSpan;
  sunLight.shadow.camera.top = shadowSpan;
  sunLight.shadow.camera.bottom = -shadowSpan;
  sunLight.shadow.bias = -0.0006;
  sunLight.shadow.normalBias = 0.04;
  scene.add(sunLight);
  scene.add(sunLight.target);

  // Build world, human hero, vehicles & monsoon rain
  const mats = createMaterialLibrary();
  const world = buildBengaluruWorld(scene, mats);

  // Fast O(1) analytical ground, flyover deck & sloped ramp height lookup (replaces Raycaster)
  function snapSurfaceY(x, currentY, z, maxStepUp = 2.8) {
    return world.getSurfaceHeight(x, currentY, z, maxStepUp);
  }

  const hero = createHumanHero(mats);
  scene.add(hero.mesh);

  const vehicleManager = createVehicleManager(scene, mats, {
    snapSurfaceY,
    resolveSlidingCollision,
  });

  const audio = createAudioEngine();

  const npcManager = createNPCManager(scene, mats, {
    snapSurfaceY,
    resolveSlidingCollision,
    onSpeak(mood) {
      audio.playVoiceBlip(mood);
    },
  });

  const radar = createRadarAndGPS(scene, {
    canvasEl: document.getElementById('radar-canvas'),
    targetLabelEl: document.getElementById('radar-target'),
    snapSurfaceY,
  });

  const mcCam = createMinecraftCamera(canvas, { mouseSensitivity: 0.0024 });

  // Atmosphere, Pause, Cinematic Intro & GPS Voice State
  let timeIndex = 2; // Default preset index; missions apply distinct sessions
  let isRaining = false;
  let hornPulseTimer = 0;
  let settingsPaused = false;
  let autoSprintEnabled = false;
  let lastGpsCueKey = '';
  let gpsVoiceCooldown = 0;
  const cinematicIntro = { timer: 0, duration: 2.0, targetX: 0, targetY: 0, targetZ: 0 };
  const cinematicLook = new THREE.Vector3();
  const cinematicPos = new THREE.Vector3();
  const sunDirection = new THREE.Vector3(-0.76, 0.25, 0.59).normalize();
  const speedLinesEl = document.getElementById('speed-lines');

  const visionScanner = createAIVisionScanner(scene, camera, mats);
  const landmarkScanList = Object.values(LANDMARKS);

  let missionManager = null;

  function toggleGreenCorridor(forceState) {
    const target =
      typeof forceState === 'boolean' ? forceState : !world.isGreenCorridorActive();
    const active = world.setGreenCorridor(target);
    hud.setGreenCorridorActive(active);
    audio.playGreenCorridorChime(active);
    hud.showToast(
      active
        ? 'OPENVINO GREEN CORRIDOR ACTIVE — TRAFFIC YIELDING'
        : 'GREEN CORRIDOR DEACTIVATED'
    );
    fireDispatch(
      active
        ? 'OpenVINO Co-Pilot: GREEN CORRIDOR ACTIVE — Junction signals overridden to GREEN, AI traffic clearing a lane!'
        : 'OpenVINO Co-Pilot: Green Corridor deactivated — normal Bengaluru signal phasing resumed.',
      { urgent: active, duration: 5.5 }
    );
    return active;
  }

  function toggleVisionScanner(forceState) {
    const active = visionScanner.toggle(forceState);
    hud.setVisionActive(active);
    audio.playScannerBeep(active);
    hud.showToast(
      active
        ? 'OPENVINO AR VISION DRONE LAUNCHED [V]'
        : 'AI RECON DRONE DOCKED'
    );
    return active;
  }

  function startCinematicPreview(spec, { forceLevelIntro = false } = {}) {
    if (!spec) return;
    const av = vehicleManager.getActiveVehicle();
    const actor = av ? av.mesh.position : hero.mesh.position;
    // Sweep around the landmark/crisis on level start or nearby stage transitions
    if (!forceLevelIntro && Math.hypot(spec.x - actor.x, spec.z - actor.z) > 140) {
      cinematicIntro.timer = 0;
      return;
    }
    cinematicIntro.targetX = spec.x;
    cinematicIntro.targetZ = spec.z;
    cinematicIntro.targetY = snapSurfaceY(spec.x, 12, spec.z, 14);
    cinematicIntro.duration = forceLevelIntro ? 2.0 : 1.5;
    cinematicIntro.timer = cinematicIntro.duration;
  }

  let usePostProcessing = false;

  function applyGraphicsQuality(quality = 'performance') {
    const isCin = quality === 'cinematic' || quality === 'ultra';
    const isBal = quality === 'balanced';
    usePostProcessing = isCin || isBal;

    const maxDpr = 1.5;
    const nextPr = Math.min(window.devicePixelRatio || 1, maxDpr);
    renderer.setPixelRatio(nextPr);
    renderer.setSize(window.innerWidth, window.innerHeight);

    const span = isCin ? 105 : isBal ? 92 : 85;
    sunLight.shadow.camera.left = -span;
    sunLight.shadow.camera.right = span;
    sunLight.shadow.camera.top = span;
    sunLight.shadow.camera.bottom = -span;
    sunLight.shadow.camera.updateProjectionMatrix();

    if (usePostProcessing) {
      composer.setPixelRatio(nextPr);
      composer.setSize(window.innerWidth, window.innerHeight);
      bloomPass.resolution.set(
        Math.max(1, Math.floor(window.innerWidth * 0.5)),
        Math.max(1, Math.floor(window.innerHeight * 0.5))
      );
      bloomPass.strength = isCin ? 0.3 : 0.2;
      bloomPass.radius = isCin ? 0.5 : 0.4;
    }
  }

  function positionQuickBikeNearHero(pos, yaw) {
    const bike = vehicleManager.vehicles.find((v) => v.type === 'bike');
    if (!bike || vehicleManager.getActiveVehicle() === bike) return;
    const dist = Math.hypot(bike.mesh.position.x - pos.x, bike.mesh.position.z - pos.z);
    if (dist < 140) return;
    const candPos = new THREE.Vector3(
      pos.x + Math.cos(yaw) * 6.5,
      pos.y + 1,
      pos.z - Math.sin(yaw) * 6.5
    );
    candPos.y = snapSurfaceY(candPos.x, pos.y + 2, candPos.z, 6);
    resolveSlidingCollision(candPos, 1.3, world.colliders, 1.5, null, bike.collider?.tag);
    bike.mesh.position.copy(candPos);
    bike.yaw = yaw;
    bike.mesh.rotation.y = yaw;
    bike.speed = 0;
    if (bike.collider) {
      bike.collider.cx = candPos.x;
      bike.collider.cz = candPos.z;
      bike.collider.minY = candPos.y;
      bike.collider.maxY = candPos.y + bike.collider._height;
    }
  }

  const hud = createHUDController({
    landmarksMeta: LANDMARKS,
    onCycleTime: cycleTimeOfDay,
    onToggleRain: toggleMonsoonRain,
    onCycleCamera: cycleCameraMode,
    onNextMission: () => missionManager && missionManager.nextMission(),
    onToggleAudio: handleToggleMute,
    onTeleport: (zoneKey) => teleportTo(zoneKey),
    onToggleGreenCorridor: () => toggleGreenCorridor(),
    onToggleVisionScan: () => toggleVisionScanner(),
    onStartLevel(levelNum) {
      if (!missionManager) return;
      const lvlSpec = missionManager.startLevel(levelNum, { notify: true });
      if (!lvlSpec) return;
      const camp = missionManager.getCampaignState();
      world.setUnlockedLevel(Math.max(camp.unlockedLevel, levelNum));
      teleportTo(lvlSpec.spawnZone, { forceUnlocked: true });
      positionQuickBikeNearHero(hero.mesh.position, hero.mesh.rotation.y);
      startCinematicPreview(missionManager.getActiveMission(), { forceLevelIntro: true });
      hud.showToast(`LEVEL ${lvlSpec.level} STARTED: ${lvlSpec.district.toUpperCase()}`);
    },
    onResetCampaign() {
      if (!missionManager) return;
      const lvlSpec = missionManager.resetCampaignProgress();
      world.setUnlockedLevel(1);
      teleportTo(lvlSpec.spawnZone, { forceUnlocked: true });
      hud.showToast('CAMPAIGN RESET TO LEVEL 1');
    },
    onSettingsToggle(isOpen) {
      settingsPaused = isOpen;
      mcCam.setPointerLockEnabled(!isOpen);
      if (isOpen) {
        keys.clear();
      } else {
        clock.getDelta();
      }
    },
    onAppearanceChange(app) {
      hero.setAppearance(app);
    },
    onControlsChange(ctrl) {
      mcCam.setSensitivity(ctrl.sensitivity);
      mcCam.setInvertY(ctrl.invertY);
      autoSprintEnabled = ctrl.autoSprint;
      if (camera.fov !== ctrl.fov) {
        camera.fov = ctrl.fov;
        camera.updateProjectionMatrix();
      }
    },
    onGraphicsAudioChange(gfx) {
      applyGraphicsQuality(gfx.quality);
      npcManager.setDensity(gfx.density);
      setGlobalOutlineScale(gfx.outlineThickness);
      audio.setMasterVolume(gfx.masterVolume);
      npcManager.setSubtitlesEnabled(gfx.subtitlesEnabled);
    },
  });

  // Apply persisted appearance, controls & graphics quality at boot
  const initCfg = hud.getInitialSettings();
  hero.setAppearance(initCfg.appearance);
  mcCam.setSensitivity(initCfg.controls.sensitivity);
  mcCam.setInvertY(initCfg.controls.invertY);
  autoSprintEnabled = initCfg.controls.autoSprint;
  if (camera.fov !== initCfg.controls.fov) {
    camera.fov = initCfg.controls.fov;
    camera.updateProjectionMatrix();
  }
  applyGraphicsQuality(initCfg.graphics.quality);
  npcManager.setDensity(initCfg.graphics.density);
  setGlobalOutlineScale(initCfg.graphics.outlineThickness);
  audio.setMasterVolume(initCfg.graphics.masterVolume);
  npcManager.setSubtitlesEnabled(initCfg.graphics.subtitlesEnabled);
  settingsPaused = hud.isSettingsOpen();
  mcCam.setPointerLockEnabled(!settingsPaused);

  function fireDispatch(text, { urgent = false, duration = 6.5 } = {}) {
    hud.triggerDispatch(text, { urgent, duration });
    audio.playRadioStaticChirp();
  }

  function applyMissionAtmosphere(spec, { allowAtmosphere = true } = {}) {
    if (!spec || !allowAtmosphere) return;
    if (spec.timePreset) {
      const idx = TIME_PRESETS.findIndex((p) => p.name === spec.timePreset);
      if (idx >= 0) timeIndex = idx;
    }
    if (typeof spec.rainDefault === 'boolean') {
      isRaining = spec.rainDefault;
    }
    applyAtmosphere({ instant: false });
  }

  missionManager = createMissionManager(scene, mats, {
    snapSurfaceY,
    radar,
    npcManager,
    hero,
    onProgressChange(progress) {
      hud.setMissionProgress(progress);
    },
    onMissionActivate(spec, meta = {}) {
      applyMissionAtmosphere(spec, meta);
      if (meta.allowPreview !== false && keys.size === 0) {
        startCinematicPreview(spec);
      }
      if (spec.dispatchMsg) {
        fireDispatch(spec.dispatchMsg, {
          urgent: Boolean(spec.rainDefault || spec.level >= 5),
          duration: 7.2,
        });
      }
    },
  });

  // Sync unlocked Bengaluru sectors from saved localStorage campaign progress
  const initialCamp = missionManager.getCampaignState();
  world.setUnlockedLevel(initialCamp.unlockedLevel);
  hud.renderCampaignDashboard(initialCamp);

  // Register vehicles, NPCs, and mission wreckage/structures in the unified spatial collider registry
  vehicleManager.registerColliders(world.colliders);
  npcManager.registerColliders(world.colliders);
  missionManager.registerColliders(world.colliders);

  const openvino = createOpenVINOCopilot({
    onRouteToHotspot(priorityZone) {
      // Respect activeLevel lock: only match unsolved tasks inside current level
      const matched = missionManager.focusMissionByZone(priorityZone);
      if (matched) {
        hud.showToast(`LEVEL ${missionManager.getActiveLevel()} ROUTE: ${matched.zone.toUpperCase()}`);
      } else {
        hud.showToast(
          `LEVEL ${missionManager.getActiveLevel()} ROUTE LOCKED — SWITCH LEVEL IN DASHBOARD [TAB]`
        );
      }
    },
    onGreenCorridorCommand(enabled) {
      if (world.isGreenCorridorActive() !== enabled) {
        toggleGreenCorridor(enabled);
      }
    },
  });

  const rain = createMonsoonRain();
  scene.add(rain.lines);

  const atmoTarget = {
    zenith: new THREE.Color(0x2c3470),
    horizon: new THREE.Color(0xff8d48),
    sunColor: new THREE.Color(0xffa458),
    sunDir: new THREE.Vector3(-0.76, 0.25, 0.59).normalize(),
    rainMix: 0,
    fogColor: new THREE.Color(0xe68b5a),
    fogDensity: 0.00054,
    sunIntensity: 2.55,
    hemiSky: new THREE.Color(0xff9f68),
    hemiGround: new THREE.Color(0x452d3c),
    hemiIntensity: 1.02,
    windowGlow: 0.68,
    lampGlow: 1.25,
    exposure: 1.08,
  };
  let curWindowGlow = 0.68;
  let curLampGlow = 1.25;

  function applyAtmosphere({ instant = false } = {}) {
    const preset = TIME_PRESETS[timeIndex];
    atmoTarget.zenith.setHex(preset.zenith);
    atmoTarget.horizon.setHex(preset.horizon);
    atmoTarget.sunColor.setHex(preset.sunColor);
    atmoTarget.sunDir.set(...preset.sunDir).normalize();
    atmoTarget.rainMix = isRaining ? 1.0 : 0.0;

    atmoTarget.fogColor.setHex(preset.fog);
    if (isRaining) {
      atmoTarget.fogColor.lerp(new THREE.Color(0x28364a), 0.52);
    }
    atmoTarget.fogDensity = preset.fogDensity + (isRaining ? 0.00046 : 0);
    atmoTarget.sunIntensity = preset.sunIntensity * (isRaining ? 0.62 : 1.0);
    atmoTarget.hemiSky.setHex(preset.hemiSky);
    atmoTarget.hemiGround.setHex(preset.hemiGround);
    atmoTarget.hemiIntensity = preset.hemiIntensity * (isRaining ? 0.85 : 1.0);
    atmoTarget.windowGlow = preset.windowGlow;
    atmoTarget.lampGlow = preset.lampGlow;
    atmoTarget.exposure = preset.exposure;

    if (instant) {
      sky.material.uniforms.uZenith.value.copy(atmoTarget.zenith);
      sky.material.uniforms.uHorizon.value.copy(atmoTarget.horizon);
      sky.material.uniforms.uSunColor.value.copy(atmoTarget.sunColor);
      sunDirection.copy(atmoTarget.sunDir);
      sky.material.uniforms.uSunDir.value.copy(sunDirection);
      sky.material.uniforms.uRainMix.value = atmoTarget.rainMix;
      scene.fog.color.copy(atmoTarget.fogColor);
      scene.fog.density = atmoTarget.fogDensity;
      sunLight.color.copy(atmoTarget.sunColor);
      sunLight.intensity = atmoTarget.sunIntensity;
      hemiLight.color.copy(atmoTarget.hemiSky);
      hemiLight.groundColor.copy(atmoTarget.hemiGround);
      hemiLight.intensity = atmoTarget.hemiIntensity;
      renderer.toneMappingExposure = atmoTarget.exposure;
      curWindowGlow = atmoTarget.windowGlow;
      curLampGlow = atmoTarget.lampGlow;
      mats.setNightEmission(curWindowGlow, curLampGlow);
    }

    mats.setRainWetness(isRaining);
    hud.setAtmosphereLabels({ timeName: preset.name, isRaining });
  }

  function updateAtmosphere(dt) {
    const k = 1 - Math.exp(-3.2 * dt);
    sky.material.uniforms.uZenith.value.lerp(atmoTarget.zenith, k);
    sky.material.uniforms.uHorizon.value.lerp(atmoTarget.horizon, k);
    sky.material.uniforms.uSunColor.value.lerp(atmoTarget.sunColor, k);
    sunDirection.lerp(atmoTarget.sunDir, k).normalize();
    sky.material.uniforms.uSunDir.value.copy(sunDirection);
    sky.material.uniforms.uRainMix.value = THREE.MathUtils.lerp(
      sky.material.uniforms.uRainMix.value,
      atmoTarget.rainMix,
      k
    );
    scene.fog.color.lerp(atmoTarget.fogColor, k);
    scene.fog.density = THREE.MathUtils.lerp(scene.fog.density, atmoTarget.fogDensity, k);
    sunLight.color.lerp(atmoTarget.sunColor, k);
    sunLight.intensity = THREE.MathUtils.lerp(sunLight.intensity, atmoTarget.sunIntensity, k);
    hemiLight.color.lerp(atmoTarget.hemiSky, k);
    hemiLight.groundColor.lerp(atmoTarget.hemiGround, k);
    hemiLight.intensity = THREE.MathUtils.lerp(hemiLight.intensity, atmoTarget.hemiIntensity, k);
    renderer.toneMappingExposure = THREE.MathUtils.lerp(
      renderer.toneMappingExposure,
      atmoTarget.exposure,
      k
    );
    curWindowGlow = THREE.MathUtils.lerp(curWindowGlow, atmoTarget.windowGlow, k);
    curLampGlow = THREE.MathUtils.lerp(curLampGlow, atmoTarget.lampGlow, k);
    mats.setNightEmission(curWindowGlow, curLampGlow);
  }

  function cycleTimeOfDay() {
    timeIndex = (timeIndex + 1) % TIME_PRESETS.length;
    applyAtmosphere();
  }

  function toggleMonsoonRain() {
    isRaining = !isRaining;
    applyAtmosphere();
  }

  function cycleCameraMode() {
    const mode = mcCam.cycleMode();
    hud.setCameraLabel(mode.label);
  }

  function handleToggleMute() {
    audio.unlock();
    const muted = audio.toggleMute();
    hud.setAudioMuted(muted);
  }

  // Player Movement State
  const keys = new Set();
  const clock = new THREE.Clock();
  const moveVec = new THREE.Vector3();
  const vel2D = new THREE.Vector2();
  const forwardVec = new THREE.Vector3();
  const rightVec = new THREE.Vector3();
  const shadowFocus = new THREE.Vector3();
  let velY = 0;
  let grounded = true;
  let turnBankSmoothed = 0;
  let landingCrouchTimer = 0;
  let forcedMissionAnim = null;

  function teleportTo(zoneKey, { forceUnlocked = false } = {}) {
    if (missionManager.isRepairing()) return;
    const lm = LANDMARKS[zoneKey];
    if (!lm) return;
    if (!forceUnlocked && (lm.minLevel || 1) > world.getUnlockedLevel()) {
      hud.showToast(`SECTOR LOCKED — UNLOCK LEVEL ${lm.minLevel} IN DASHBOARD [TAB]`);
      return;
    }

    if (vehicleManager.getActiveVehicle()) {
      vehicleManager.exitVehicle(hero, world.colliders);
    }

    hero.mesh.position.set(lm.x, lm.y, lm.z);
    const groundY = snapSurfaceY(lm.x, lm.y + 4, lm.z, 40);
    hero.mesh.position.y = groundY;
    hero.mesh.rotation.set(0, lm.yaw, 0);
    mcCam.setYaw(lm.yaw);
    cinematicIntro.timer = 0;
    vel2D.set(0, 0);
    velY = 0;
    grounded = true;
    hud.setActiveLandmark(zoneKey);

    mcCam.applyToCamera(camera, {
      focusPos: hero.mesh.position,
      activeVehicle: null,
      hero,
      dt: 1.0,
      snapSurfaceY,
    });
    const stats = missionManager.getStats();
    hud.updateFrame(0, {
      district: world.getZoneAt(hero.mesh.position.x, hero.mesh.position.z),
      focusPos: hero.mesh.position,
      speedMS: 0,
      activeVehicle: null,
      promptText: missionManager.getActivePrompt(hero.mesh.position, false),
      isRepairing: false,
      activeMission: missionManager.getActiveMission(),
      timeRemaining: missionManager.getTimerState().timeRemaining,
      impact: stats.impact,
    });
    radar.update({
      actorPos: hero.mesh.position,
      actorYaw: lm.yaw,
      camYaw: lm.yaw,
      vehicles: vehicleManager.vehicles,
      elapsed: clock ? clock.elapsedTime : 0,
      suppressBeacon: false,
      landmarks: landmarkScanList,
      unlockedLevel: world.getUnlockedLevel(),
    });
  }

  function handleEnterExitVehicle() {
    if (missionManager.isRepairing()) return;
    const active = vehicleManager.getActiveVehicle();
    if (active) {
      vehicleManager.exitVehicle(hero, world.colliders);
      mcCam.setYaw(active.yaw);
      velY = 0;
      grounded = true;
      return;
    }
    const nearest = vehicleManager.getNearestAvailable(hero.mesh.position, 5.8);
    if (nearest) {
      vehicleManager.enterVehicle(nearest, hero);
      mcCam.setYaw(nearest.yaw);
    }
  }

  function normalizeMoveCode(e) {
    if (e.code) return e.code;
    const k = String(e.key || '').toLowerCase();
    if (k === 'w') return 'KeyW';
    if (k === 'a') return 'KeyA';
    if (k === 's') return 'KeyS';
    if (k === 'd') return 'KeyD';
    if (k === ' ') return 'Space';
    return '';
  }

  window.addEventListener('keydown', (e) => {
    audio.unlock();
    const code = normalizeMoveCode(e);

    if (code === 'Escape' || code === 'Tab') {
      e.preventDefault();
      if (!e.repeat) hud.toggleSettings();
      return;
    }

    if (settingsPaused) return;
    if (!code) return;

    if (
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'ArrowLeft' ||
      code === 'ArrowRight' ||
      code === 'Space'
    ) {
      e.preventDefault();
    }

    keys.add(code);
    if (
      code === 'KeyW' ||
      code === 'KeyA' ||
      code === 'KeyS' ||
      code === 'KeyD' ||
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'ArrowLeft' ||
      code === 'ArrowRight' ||
      code === 'Space'
    ) {
      cinematicIntro.timer = 0;
    }
    if (code === 'F5') {
      e.preventDefault();
      if (!e.repeat) cycleCameraMode();
      return;
    }
    if (code === 'KeyT' && !e.repeat) cycleTimeOfDay();
    if (code === 'KeyR' && !e.repeat) toggleMonsoonRain();
    if (code === 'KeyC' && !e.repeat) cycleCameraMode();
    if (code === 'KeyM' && !e.repeat) handleToggleMute();
    if (code === 'KeyF' && !e.repeat) handleEnterExitVehicle();
    if (code === 'KeyE' && !e.repeat) {
      missionManager.startRepair(hero.mesh.position, Boolean(vehicleManager.getActiveVehicle()));
    }
    if (code === 'KeyN' && !e.repeat) {
      missionManager.nextMission();
    }
    if (code === 'KeyH' && !e.repeat) {
      vehicleManager.toggleSecondaryAction();
      hornPulseTimer = 0.6;
    }
    if (code === 'KeyG' && !e.repeat) {
      toggleGreenCorridor();
    }
    if (code === 'KeyV' && !e.repeat) {
      toggleVisionScanner();
    }
    if (
      code === 'Space' &&
      !vehicleManager.getActiveVehicle() &&
      !missionManager.isRepairing() &&
      grounded
    ) {
      cinematicIntro.timer = 0;
      velY = 10.5;
      grounded = false;
    }
  });

  window.addEventListener('keyup', (e) => {
    const code = normalizeMoveCode(e);
    if (code) keys.delete(code);
  });

  window.addEventListener('blur', () => {
    keys.clear();
  });

  canvas.addEventListener('pointerdown', () => {
    audio.unlock();
    if (canvas.focus) canvas.focus({ preventScroll: true });
  });

  window.addEventListener('resize', () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    if (usePostProcessing) {
      composer.setSize(w, h);
      bloomPass.resolution.set(Math.max(1, Math.floor(w * 0.5)), Math.max(1, Math.floor(h * 0.5)));
    }
  });

  applyAtmosphere({ instant: true });
  missionManager.initMissionBroadcast();
  hud.setCameraLabel(mcCam.getMode().label);
  teleportTo('cmrit', { forceUnlocked: true });
  sunLight.target.position.copy(hero.mesh.position);
  sunLight.position.copy(hero.mesh.position).addScaledVector(sunDirection, 220);

  // Expose clean integration hook for mission / HUD / OpenVINO controls
  window.DOOMBOTS_ENGINE = {
    scene,
    world,
    hero,
    vehicleManager,
    npcManager,
    radar,
    missionManager,
    hud,
    openvino,
    audio,
    teleportTo,
    nextMission() {
      return missionManager.nextMission();
    },
    setMissionHeroAnim(stateName) {
      forcedMissionAnim = stateName;
    },
    setMissionTarget(target) {
      radar.setMissionTarget(target);
    },
    setHazards(hazardsList) {
      npcManager.setHazards(hazardsList);
    },
    triggerMissionComplete(pos, radius = 55) {
      npcManager.celebrateNear(pos || this.getActorPosition(), radius);
    },
    getActorPosition() {
      const v = vehicleManager.getActiveVehicle();
      return v ? v.mesh.position : hero.mesh.position;
    },
  };

  window.__DOOMBOTS_READY = true;
  const loadingOverlayEl = document.getElementById('loading-overlay');
  if (loadingOverlayEl) {
    loadingOverlayEl.classList.add('hidden');
  }
  if (canvas.focus) canvas.focus({ preventScroll: true });
  requestAnimationFrame(() => {
    if (loadingOverlayEl) loadingOverlayEl.classList.add('hidden');
  });

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) clock.getDelta();
  });

  function readGamepadStick() {
    if (!navigator.getGamepads) return null;
    const pads = navigator.getGamepads();
    for (let i = 0; i < pads.length; i++) {
      const gp = pads[i];
      if (!gp || !gp.axes || gp.axes.length < 2) continue;
      if (Math.hypot(gp.axes[0], gp.axes[1]) > 0.05) {
        return { x: gp.axes[0], y: -gp.axes[1] };
      }
    }
    return null;
  }

  let frameErrorShown = false;
  let renderFrameCount = 0;
  let fpsAccumFrames = 0;
  let fpsLastCheck = performance.now();

  function renderFrame() {
    renderFrameCount++;
    if (renderFrameCount % 2 === 1) {
      renderer.shadowMap.needsUpdate = true;
    }
    if (usePostProcessing) {
      composer.render();
    } else {
      renderer.render(scene, camera);
    }

    fpsAccumFrames++;
    const now = performance.now();
    const spanMs = now - fpsLastCheck;
    if (spanMs >= 450) {
      hud.setFPS((fpsAccumFrames * 1000) / spanMs);
      fpsAccumFrames = 0;
      fpsLastCheck = now;
    }
  }

  function animate() {
    requestAnimationFrame(animate);
    if (document.hidden) return;
    try {
      const rawDt = Math.min(clock.getDelta(), 0.05);
      if (settingsPaused) {
        renderFrame();
        return;
      }

    const subSteps = Math.max(1, Math.ceil(rawDt / 0.033));
    const dt = Math.min(0.033, rawDt / subSteps);
    const elapsed = clock.elapsedTime;
    const preset = TIME_PRESETS[timeIndex];
    updateAtmosphere(rawDt);

    // Combine virtual joystick & gamepad axes through deadzone (0.12) + curve (mag^1.5)
    const gpStick = readGamepadStick();
    const joyStick = hud.getJoystickInput();
    const rawStickX = gpStick ? gpStick.x : joyStick.x;
    const rawStickY = gpStick ? gpStick.y : joyStick.y;
    const analog = applyAnalogResponse(rawStickX, rawStickY, 0.12, 1.5);
    if (analog.mag > 0.05) cinematicIntro.timer = 0;

    const camYaw = mcCam.getYaw();
    const isRepairing = missionManager.isRepairing();
    let activeVehicle = vehicleManager.getActiveVehicle();
    let displaySpeedMS = 0;
    let playerSprinting = false;
    let missionOutcome = null;

    const hornHeld = keys.has('KeyH');
    if (hornPulseTimer > 0) {
      hornPulseTimer = Math.max(0, hornPulseTimer - rawDt);
    }

    for (let step = 0; step < subSteps; step++) {
      const stepTime = elapsed - (subSteps - 1 - step) * dt;
      const preActorPos = activeVehicle ? activeVehicle.mesh.position : hero.mesh.position;

      // 1. Update world dynamic entities (foliage wind, metro, smart signals, 75-vehicle IDM traffic) & vehicles
      const sirenAlert = Boolean(hornHeld || hornPulseTimer > 0 || (activeVehicle && activeVehicle.sirenActive));
      world.updateWorld(dt, stepTime, preActorPos, isRaining, { camera, sirenAlert });
      vehicleManager.update(dt, stepTime, keys, world.colliders, preset.isNight, analog);
      activeVehicle = vehicleManager.getActiveVehicle();

      if (!activeVehicle && !isRepairing) {
        // Combine camera-relative keyboard input and curved analog joystick/gamepad input
        let keyForward = 0;
        let keyRight = 0;
        if (keys.has('KeyW') || keys.has('ArrowUp')) keyForward += 1;
        if (keys.has('KeyS') || keys.has('ArrowDown')) keyForward -= 1;
        if (keys.has('KeyD') || keys.has('ArrowRight')) keyRight += 1;
        if (keys.has('KeyA') || keys.has('ArrowLeft')) keyRight -= 1;

        let inputForward = THREE.MathUtils.clamp(keyForward + analog.y, -1, 1);
        let inputRight = THREE.MathUtils.clamp(keyRight + analog.x, -1, 1);
        const inputMag = Math.min(1, Math.hypot(inputForward, inputRight));

        const shiftSprint = autoSprintEnabled || keys.has('ShiftLeft') || keys.has('ShiftRight');
        const stickSprint = analog.mag > 0.78 && keyForward === 0 && keyRight === 0;
        const hasKeyDir = keyForward !== 0 || keyRight !== 0;
        const speedCap = shiftSprint ? 14.5 : stickSprint ? 14.2 : 6.8;
        const desiredSpeed = hasKeyDir ? speedCap : analog.mag * (analog.mag > 0.78 ? 14.2 : 7.2);

        forwardVec.set(-Math.sin(camYaw), 0, -Math.cos(camYaw));
        rightVec.set(Math.cos(camYaw), 0, -Math.sin(camYaw));

        moveVec.set(0, 0, 0);
        if (inputMag > 0.001) {
          moveVec.addScaledVector(forwardVec, inputForward / inputMag);
          moveVec.addScaledVector(rightVec, inputRight / inputMag);
          moveVec.normalize();
        }

        // Exponential velocity damping (smooth fluid acceleration, braking & turning)
        const targetVx = moveVec.x * desiredSpeed;
        const targetVz = moveVec.z * desiredSpeed;
        const dampAlpha = 1 - Math.exp(-(inputMag > 0.01 ? 11.5 : 13.5) * dt);
        vel2D.x = THREE.MathUtils.lerp(vel2D.x, targetVx, dampAlpha);
        vel2D.y = THREE.MathUtils.lerp(vel2D.y, targetVz, dampAlpha);

        const moveDist = Math.hypot(vel2D.x * dt, vel2D.y * dt);
        if (moveDist > 0.0005) {
          const hSteps = Math.max(1, Math.min(4, Math.ceil(moveDist / 0.22)));
          for (let hs = 0; hs < hSteps; hs++) {
            hero.mesh.position.x = THREE.MathUtils.clamp(
              hero.mesh.position.x + (vel2D.x * dt) / hSteps,
              -1165,
              1165
            );
            hero.mesh.position.z = THREE.MathUtils.clamp(
              hero.mesh.position.z + (vel2D.y * dt) / hSteps,
              -1165,
              1165
            );
            resolveSlidingCollision(hero.mesh.position, 0.5, world.colliders, 1.85, vel2D);
          }
        } else {
          vel2D.set(0, 0);
          resolveSlidingCollision(hero.mesh.position, 0.5, world.colliders, 1.85, null);
        }

        displaySpeedMS = Math.hypot(vel2D.x, vel2D.y);

        if (displaySpeedMS > 0.35 || inputMag > 0.05) {
          const lookX = inputMag > 0.05 ? moveVec.x : vel2D.x;
          const lookZ = inputMag > 0.05 ? moveVec.z : vel2D.y;
          const targetYaw = mcCam.isFirstPerson() ? camYaw : Math.atan2(-lookX, -lookZ);
          let diff = targetYaw - hero.mesh.rotation.y;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          const yawStep = diff * (1 - Math.exp(-12 * dt));
          hero.mesh.rotation.y += yawStep;
          const targetBank =
            THREE.MathUtils.clamp((yawStep / Math.max(0.004, dt)) * 0.055, -0.32, 0.32) *
            Math.min(1, displaySpeedMS / 6.5);
          turnBankSmoothed = THREE.MathUtils.lerp(turnBankSmoothed, targetBank, Math.min(1, dt * 10));
        } else {
          turnBankSmoothed = THREE.MathUtils.lerp(turnBankSmoothed, 0, Math.min(1, dt * 10));
          if (mcCam.isFirstPerson()) {
            hero.mesh.rotation.y = camYaw;
          }
        }

        // Analytical surface height & landing crouch-recovery trigger
        const surfaceY = snapSurfaceY(
          hero.mesh.position.x,
          hero.mesh.position.y,
          hero.mesh.position.z,
          2.4
        );
        if (!grounded || hero.mesh.position.y > surfaceY + 0.14) {
          velY -= 26 * dt;
          hero.mesh.position.y += velY * dt;
          if (hero.mesh.position.y <= surfaceY) {
            if (!grounded && velY < -3.2) {
              landingCrouchTimer = 0.24;
            }
            hero.mesh.position.y = surfaceY;
            velY = 0;
            grounded = true;
          }
        } else {
          hero.mesh.position.y = THREE.MathUtils.lerp(
            hero.mesh.position.y,
            surfaceY,
            Math.min(1, dt * 18)
          );
          velY = 0;
          grounded = true;
        }
        if (landingCrouchTimer > 0) {
          landingCrouchTimer = Math.max(0, landingCrouchTimer - dt);
        }
      } else if (activeVehicle) {
        vel2D.set(0, 0);
        displaySpeedMS = Math.abs(activeVehicle.speed);
      } else {
        vel2D.set(0, 0);
      }

      const stepFocusPos = activeVehicle ? activeVehicle.mesh.position : hero.mesh.position;
      playerSprinting = !activeVehicle && displaySpeedMS > 8.6;

      npcManager.update(dt, {
        actorPos: stepFocusPos,
        playerSprinting,
        activeVehicle,
        hornPulseActive: hornHeld || hornPulseTimer > 0,
        colliders: world.colliders,
      });

      const stepOutcome = missionManager.update(dt, stepTime, {
        greenCorridorActive: world.isGreenCorridorActive(),
      });
      if (stepOutcome?.finishedMission || stepOutcome?.stageAdvance || stepOutcome?.aiCrisis) {
        missionOutcome = stepOutcome;
      } else if (stepOutcome?.radioAlert && !missionOutcome) {
        missionOutcome = stepOutcome;
      }
    }

    // Update articulated human hero gait/pose once per visual frame
    if (!activeVehicle && !isRepairing) {
      let headLookDiff = camYaw - hero.mesh.rotation.y;
      while (headLookDiff > Math.PI) headLookDiff -= Math.PI * 2;
      while (headLookDiff < -Math.PI) headLookDiff += Math.PI * 2;
      const headLookYaw = THREE.MathUtils.clamp(headLookDiff * 0.45, -0.35, 0.35);
      const landingNorm = landingCrouchTimer / 0.24;

      if (displaySpeedMS > 0.35) {
        const isSprintGait = displaySpeedMS > 8.6;
        hero.update(rawDt, isSprintGait ? 'sprint' : 'walk', {
          speedRatio: displaySpeedMS / (isSprintGait ? 14.5 : 6.8),
          turnBank: turnBankSmoothed,
          landingCrouch: landingNorm,
          headLookYaw,
        });
      } else {
        hero.update(rawDt, forcedMissionAnim || 'idle', {
          landingCrouch: landingNorm,
          headLookYaw,
        });
      }
    } else if (activeVehicle) {
      hero.update(rawDt, 'vehicle', {
        vehicleType: activeVehicle.type,
        steerInput: activeVehicle.steerInput || activeVehicle.turnInput || 0,
      });
    }

    const focusPos = activeVehicle ? activeVehicle.mesh.position : hero.mesh.position;
    const focusYaw = activeVehicle ? activeVehicle.yaw : hero.mesh.rotation.y;

    // 2. Mission Toast & Audio Events + Circular Radar + 3D Road GPS + Voice Turn Cues
    if (missionOutcome?.levelComplete) {
      const lc = missionOutcome.levelComplete;
      world.setUnlockedLevel(lc.unlockedLevel);
      hud.renderCampaignDashboard(missionManager.getCampaignState());
      hud.showToast(`LEVEL ${lc.level} COMPLETE! ${'★'.repeat(lc.stars)}`);
      audio.playMissionComplete();
      if (missionOutcome.recruitedInfo) {
        fireDispatch(missionOutcome.recruitedInfo.msg, { urgent: false, duration: 7.5 });
      }
      hud.showCampaignResult({ type: 'complete', ...lc });
    } else if (missionOutcome?.levelExpired) {
      const le = missionOutcome.levelExpired;
      hud.showToast(`TIME EXPIRED ON LEVEL ${le.level}`);
      if (missionOutcome.radioAlert) {
        fireDispatch(missionOutcome.radioAlert.text, { urgent: true, duration: 6.5 });
      }
      hud.showCampaignResult({ type: 'expired', ...le });
    } else if (missionOutcome?.finishedMission) {
      const tag = missionOutcome.fastFinish ? 'FAST FINISH (+2% STABILITY)' : 'SOLVED';
      hud.showToast(`${tag}: ${missionOutcome.finishedMission.title.toUpperCase()}`);
      audio.playMissionComplete();
      if (missionOutcome.recruitedInfo) {
        fireDispatch(missionOutcome.recruitedInfo.msg, { urgent: false, duration: 7.5 });
      }
    } else if (missionOutcome?.stageAdvance) {
      hud.showToast(`STAGE 2: PROCEED TO ${missionOutcome.stageAdvance.zone.toUpperCase()}`);
      startCinematicPreview(missionOutcome.stageAdvance);
      if (missionOutcome.radioAlert) {
        fireDispatch(missionOutcome.radioAlert.text, {
          urgent: missionOutcome.radioAlert.urgent,
          duration: 6.2,
        });
      }
    } else if (missionOutcome?.radioAlert) {
      fireDispatch(missionOutcome.radioAlert.text, {
        urgent: missionOutcome.radioAlert.urgent,
        duration: 5.8,
      });
    }

    const currentUnlockedLvl = world.getUnlockedLevel();
    radar.update({
      actorPos: focusPos,
      actorYaw: focusYaw,
      camYaw,
      vehicles: vehicleManager.vehicles,
      elapsed,
      suppressBeacon: isRepairing,
      landmarks: landmarkScanList,
      unlockedLevel: currentUnlockedLvl,
    });

    if (gpsVoiceCooldown > 0) {
      gpsVoiceCooldown = Math.max(0, gpsVoiceCooldown - rawDt);
    }
    if (!isRepairing && cinematicIntro.timer <= 0) {
      const cue = radar.getTurnByTurnCue(focusPos);
      if (cue && cue.spoken && cue.key !== lastGpsCueKey && gpsVoiceCooldown <= 0) {
        lastGpsCueKey = cue.key;
        gpsVoiceCooldown = 14.0;
        audio.speakGpsCue(cue.spoken);
      }
    }

    const districtName = world.getZoneAt(focusPos.x, focusPos.z);
    const activeMissionSpec = missionManager.getActiveMission();
    const stats = missionManager.getStats();

    audio.update(rawDt, {
      isRaining,
      activeVehicle,
      repairingMission: missionManager.getRepairingMission(),
      hornHeld,
    });

    openvino.update(elapsed, {
      player_pos: {
        x: Math.round(focusPos.x),
        y: Number(focusPos.y.toFixed(1)),
        z: Math.round(focusPos.z),
      },
      district: districtName,
      vehicle: activeVehicle ? activeVehicle.label : 'ON_FOOT',
      stability: stats.stabilityPct,
      solved_count: stats.missionsSolved,
      weather: isRaining ? 'MONSOON RAIN' : 'CLEAR SKY',
      time_of_day: preset.name,
      ai_candidate_zone: activeMissionSpec ? activeMissionSpec.zone : 'Silk Board Junction',
      green_corridor: world.isGreenCorridorActive(),
      vision_scanner: visionScanner.isActive(),
      impact: stats.impact
        ? {
            commuters_rescued: stats.impact.commutersRescued,
            gridlock_hours_saved: stats.impact.gridlockHoursSaved,
            floodwater_drained_kl: stats.impact.floodwaterDrainedKL,
            co2_saved_kg: stats.impact.co2SavedKg,
            resilience_grade: stats.impact.resilienceGrade,
          }
        : {},
    });

    // 3. 2s Cinematic Mission Intro Cam, Repair Over-Shoulder, or Minecraft Camera
    const repairCam = missionManager.getRepairCameraPose();
    if (repairCam && !mcCam.isFirstPerson()) {
      cinematicIntro.timer = 0;
      hero.setFirstPersonMode(false);
      mcCam.setYaw(hero.mesh.rotation.y);
      camera.position.lerp(repairCam.position, Math.min(1, rawDt * 8));
      camera.lookAt(repairCam.lookAt);
    } else if (cinematicIntro.timer > 0) {
      hero.setFirstPersonMode(false);
      cinematicIntro.timer = Math.max(0, cinematicIntro.timer - rawDt);
      const dur = cinematicIntro.duration || 2.0;
      const progress = 1 - cinematicIntro.timer / dur;
      const sweepAngle = progress * 1.65 - 0.65;
      cinematicPos.set(
        cinematicIntro.targetX + Math.sin(sweepAngle) * 19.5,
        cinematicIntro.targetY + 7.2,
        cinematicIntro.targetZ + Math.cos(sweepAngle) * 19.5
      );
      cinematicLook.set(
        cinematicIntro.targetX,
        cinematicIntro.targetY + 1.5,
        cinematicIntro.targetZ
      );
      camera.position.lerp(cinematicPos, Math.min(1, rawDt * 4.8));
      camera.lookAt(cinematicLook);
    } else {
      mcCam.applyToCamera(camera, {
        focusPos,
        activeVehicle,
        hero,
        dt: rawDt,
        snapSurfaceY,
      });
    }

    // Update OpenVINO AI Vision Recon Drone & AR Bounding-Box HUD (after camera matrices settle)
    camera.updateMatrixWorld();
    visionScanner.update(rawDt, elapsed, {
      actorPos: focusPos,
      camYaw,
      scanSources: {
        missions: missionManager.instances.filter(
          (inst) => inst.spec.level === missionManager.getActiveLevel()
        ),
        npcs: npcManager.npcs,
        traffic: world.traffic,
        landmarks: landmarkScanList.filter((lm) => (lm.minLevel || 1) <= currentUnlockedLvl),
      },
      openvinoStats:
        typeof openvino.getStats === 'function'
          ? openvino.getStats()
          : { device: 'NPU', latency_ms: 4.3, connected: false },
    });

    // 3. Sky Dome & Shadow-Tracking Sun/Moon Light
    sky.mesh.position.copy(camera.position);
    shadowFocus.lerp(focusPos, 1 - Math.exp(-9 * rawDt));
    sunLight.target.position.copy(shadowFocus);
    sunLight.target.updateMatrixWorld();
    sunLight.position.copy(shadowFocus).addScaledVector(sunDirection, 220);

    // 4. Weather, Water, Shoreline Foam & High-Speed Camera Motion Lines
    mats.updateAnimated(elapsed, isRaining);
    rain.update(rawDt, focusPos, isRaining);
    if (speedLinesEl) {
      const speedNorm = THREE.MathUtils.clamp((displaySpeedMS - 12.5) / 20.0, 0, 1);
      speedLinesEl.style.opacity = (speedNorm * 0.52).toFixed(3);
    }

    // 5. Glassmorphic HUD & Contextual Action Prompt
    let promptText = missionManager.getActivePrompt(
      hero.mesh.position,
      Boolean(activeVehicle)
    );
    if (!promptText && activeVehicle) {
      if (activeVehicle.type === 'car') {
        promptText = `${activeVehicle.label} · [F] EXIT · [SPACE] DRIFT · [H] ${
          activeVehicle.sirenActive ? 'SIREN ON' : 'SIREN OFF'
        }`;
      } else if (activeVehicle.type === 'bike') {
        promptText = `${activeVehicle.label} · [F] DISMOUNT · LEAN INTO TURNS`;
      } else {
        promptText = `${activeVehicle.label} · [F] EXIT · [SPACE] ASCEND · [SHIFT] DESCEND · [H] ${
          activeVehicle.spotlightOn ? 'SPOT ON' : 'SPOT OFF'
        }`;
      }
    } else if (!promptText) {
      const near = vehicleManager.getNearestAvailable(hero.mesh.position, 5.8);
      if (near) {
        promptText = `PRESS [F] TO ENTER ${near.label}`;
      }
    }

    hud.updateFrame(rawDt, {
      district: districtName,
      focusPos,
      speedMS: displaySpeedMS,
      activeVehicle,
      promptText,
      isRepairing,
      activeMission: activeMissionSpec,
      timeRemaining: missionManager.getTimerState().timeRemaining,
      impact: stats.impact,
    });

      renderFrame();
    } catch (err) {
      console.error('Frame error:', err);
      if (!frameErrorShown) {
        frameErrorShown = true;
        const banner = document.getElementById('runtime-error-banner');
        if (banner) {
          banner.style.display = 'block';
          banner.textContent = `Runtime error: ${err?.message || err}`;
        }
      }
    }
  }

  animate();
}

try {
  init();
} catch (err) {
  console.error('DOOMBOTS init failed:', err);
  const statusEl = document.getElementById('loading-status');
  if (statusEl) {
    statusEl.textContent = `Init error: ${err?.message || err}`;
    statusEl.style.color = '#ff8a8a';
  }
}
