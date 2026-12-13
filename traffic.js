import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { createHullOutlineMaterial } from './materials.js?v=20261212g';

// Pre-allocated scratch math objects (zero per-frame heap allocations)
const _obj = new THREE.Object3D();
const _mat4 = new THREE.Matrix4();
const _sphere = new THREE.Sphere(new THREE.Vector3(), 6.5);
const _frustum = new THREE.Frustum();
const _projScreenMat = new THREE.Matrix4();

function prepGeo(geo, tx = 0, ty = 0, tz = 0, rx = 0, ry = 0, rz = 0) {
  let g = geo.index ? geo.toNonIndexed() : geo;
  if (rx !== 0) g.rotateX(rx);
  if (ry !== 0) g.rotateY(ry);
  if (rz !== 0) g.rotateZ(rz);
  if (tx !== 0 || ty !== 0 || tz !== 0) g.translate(tx, ty, tz);
  if (!g.attributes.uv) {
    const count = g.attributes.position.count;
    g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * 2), 2));
  }
  for (const key of Object.keys(g.attributes)) {
    if (key !== 'position' && key !== 'normal' && key !== 'uv') {
      g.deleteAttribute(key);
    }
  }
  return g;
}

function mergeParts(parts) {
  const prepped = parts.map(([geo, tx = 0, ty = 0, tz = 0, rx = 0, ry = 0, rz = 0]) =>
    prepGeo(geo, tx, ty, tz, rx, ry, rz)
  );
  const merged = mergeGeometries(prepped, false);
  for (const g of prepped) g.dispose();
  return merged;
}

/**
 * Builds merged static geometries for each of the 5 Bengaluru traffic archetypes
 * oriented facing +Z forward (yaw = 0 faces +Z).
 */
function createArchetypeGeometries() {
  const wheelGeo = (r, w) => prepGeo(new THREE.CylinderGeometry(r, r, w, 10), 0, 0, 0, 0, 0, Math.PI * 0.5);

  // 1. Hatchback / Sedan
  const carBody = mergeParts([
    [new THREE.BoxGeometry(1.94, 0.66, 4.28), 0, 0.62, 0],
    [new THREE.BoxGeometry(1.66, 0.54, 2.06), 0, 1.18, -0.18],
  ]);
  const carTrim = mergeParts([
    [new THREE.BoxGeometry(1.7, 0.42, 2.12), 0, 1.18, -0.18],
    [wheelGeo(0.36, 0.24), -0.92, 0.36, 1.32],
    [wheelGeo(0.36, 0.24), 0.92, 0.36, 1.32],
    [wheelGeo(0.36, 0.24), -0.92, 0.36, -1.32],
    [wheelGeo(0.36, 0.24), 0.92, 0.36, -1.32],
  ]);
  const carHead = mergeParts([
    [new THREE.BoxGeometry(0.42, 0.16, 0.08), -0.64, 0.64, 2.14],
    [new THREE.BoxGeometry(0.42, 0.16, 0.08), 0.64, 0.64, 2.14],
  ]);
  const carTail = mergeParts([
    [new THREE.BoxGeometry(0.44, 0.16, 0.08), -0.64, 0.66, -2.14],
    [new THREE.BoxGeometry(0.44, 0.16, 0.08), 0.64, 0.66, -2.14],
  ]);

  // 2. Yellow-Green Auto-Rickshaw
  const autoBody = mergeParts([
    [new THREE.BoxGeometry(1.36, 0.68, 2.26), 0, 0.56, 0],
    [new THREE.BoxGeometry(1.2, 0.54, 0.58), 0, 0.9, 0.66],
  ]);
  const autoCanopy = mergeParts([
    [new THREE.BoxGeometry(1.34, 0.72, 1.56), 0, 1.24, -0.22],
    [wheelGeo(0.26, 0.18), 0, 0.26, 0.92],
    [wheelGeo(0.26, 0.18), -0.62, 0.26, -0.78],
    [wheelGeo(0.26, 0.18), 0.62, 0.26, -0.78],
  ]);
  const autoHead = mergeParts([[new THREE.BoxGeometry(0.34, 0.2, 0.08), 0, 0.62, 1.15]]);
  const autoTail = mergeParts([
    [new THREE.BoxGeometry(0.24, 0.14, 0.08), -0.45, 0.55, -1.15],
    [new THREE.BoxGeometry(0.24, 0.14, 0.08), 0.45, 0.55, -1.15],
  ]);

  // 3. Blue / Orange BMTC Volvo Bus
  const busBody = mergeParts([
    [new THREE.BoxGeometry(2.58, 2.48, 9.15), 0, 1.62, 0],
  ]);
  const busTrim = mergeParts([
    [new THREE.BoxGeometry(2.64, 0.78, 8.75), 0, 2.02, 0.05],
    [new THREE.BoxGeometry(1.65, 0.34, 3.2), 0, 3.03, -0.35],
    [wheelGeo(0.48, 0.32), -1.2, 0.48, 2.85],
    [wheelGeo(0.48, 0.32), 1.2, 0.48, 2.85],
    [wheelGeo(0.48, 0.32), -1.2, 0.48, -2.85],
    [wheelGeo(0.48, 0.32), 1.2, 0.48, -2.85],
  ]);
  const busHead = mergeParts([
    [new THREE.BoxGeometry(0.55, 0.22, 0.08), -0.92, 0.85, 4.58],
    [new THREE.BoxGeometry(0.55, 0.22, 0.08), 0.92, 0.85, 4.58],
    [new THREE.BoxGeometry(1.45, 0.22, 0.08), 0, 2.66, 4.58],
  ]);
  const busTail = mergeParts([
    [new THREE.BoxGeometry(0.46, 0.32, 0.08), -0.96, 0.92, -4.58],
    [new THREE.BoxGeometry(0.46, 0.32, 0.08), 0.96, 0.92, -4.58],
  ]);

  // 4. Delivery Two-Wheeler (Scooter + Rear Delivery Crate + Rider Silhouette)
  const bikeBody = mergeParts([
    [new THREE.BoxGeometry(0.44, 0.48, 1.68), 0, 0.56, 0],
    [new THREE.BoxGeometry(0.52, 0.46, 0.54), 0, 1.06, -0.58], // Insulated delivery crate
  ]);
  const bikeTrim = mergeParts([
    [new THREE.CylinderGeometry(0.2, 0.24, 0.58, 7), 0, 1.15, 0.08], // Rider torso
    [new THREE.SphereGeometry(0.16, 8, 6), 0, 1.56, 0.1], // Helmet
    [new THREE.BoxGeometry(0.68, 0.08, 0.14), 0, 1.02, 0.55], // Handlebar
    [wheelGeo(0.28, 0.12), 0, 0.28, 0.65],
    [wheelGeo(0.28, 0.12), 0, 0.28, -0.65],
  ]);
  const bikeHead = mergeParts([[new THREE.BoxGeometry(0.2, 0.14, 0.08), 0, 0.84, 0.86]]);
  const bikeTail = mergeParts([[new THREE.BoxGeometry(0.18, 0.12, 0.08), 0, 0.72, -0.86]]);

  // 5. Hoysala Bengaluru City Police Patrol SUV
  const hoysalaBody = mergeParts([
    [new THREE.BoxGeometry(2.02, 0.72, 4.42), 0, 0.68, 0],
    [new THREE.BoxGeometry(1.76, 0.6, 2.55), 0, 1.32, -0.35],
  ]);
  const hoysalaTrim = mergeParts([
    [new THREE.BoxGeometry(1.82, 0.44, 2.58), 0, 1.32, -0.35],
    [wheelGeo(0.39, 0.26), -0.96, 0.39, 1.38],
    [wheelGeo(0.39, 0.26), 0.96, 0.39, 1.38],
    [wheelGeo(0.39, 0.26), -0.96, 0.39, -1.38],
    [wheelGeo(0.39, 0.26), 0.96, 0.39, -1.38],
  ]);
  const hoysalaHead = mergeParts([
    [new THREE.BoxGeometry(0.45, 0.16, 0.08), -0.68, 0.72, 2.22],
    [new THREE.BoxGeometry(0.45, 0.16, 0.08), 0.68, 0.72, 2.22],
    [new THREE.BoxGeometry(0.55, 0.16, 0.24), 0.3, 1.69, -0.1], // Blue strobe pod
  ]);
  const hoysalaTail = mergeParts([
    [new THREE.BoxGeometry(0.46, 0.16, 0.08), -0.68, 0.74, -2.22],
    [new THREE.BoxGeometry(0.46, 0.16, 0.08), 0.68, 0.74, -2.22],
    [new THREE.BoxGeometry(0.55, 0.16, 0.24), -0.3, 1.69, -0.1], // Red strobe pod
  ]);

  return {
    car: { body: carBody, trim: carTrim, head: carHead, tail: carTail, length: 4.3, halfW: 1.06, halfL: 2.2, maxY: 1.75 },
    auto: { body: autoBody, trim: autoCanopy, head: autoHead, tail: autoTail, length: 2.35, halfW: 0.76, halfL: 1.25, maxY: 1.75 },
    bus: { body: busBody, trim: busTrim, head: busHead, tail: busTail, length: 9.2, halfW: 1.38, halfL: 4.65, maxY: 3.25 },
    bike: { body: bikeBody, trim: bikeTrim, head: bikeHead, tail: bikeTail, length: 1.75, halfW: 0.45, halfL: 0.95, maxY: 1.65 },
    hoysala: { body: hoysalaBody, trim: hoysalaTrim, head: hoysalaHead, tail: hoysalaTail, length: 4.5, halfW: 1.1, halfL: 2.3, maxY: 1.85 },
  };
}

/**
 * Multi-lane Bengaluru road network corridors for ~75 IDM rush-hour vehicles.
 */
const TRAFFIC_LANES = [
  // ORR Multi-Lane Corridor (Eastbound + Westbound x 2 lanes each)
  { id: 'ORR_E_OUTER', axis: 'x', dir: 1, laneCoord: 10.6, minS: -1080, maxS: 1080, speedLimit: 18, yHint: 0.1 },
  { id: 'ORR_E_INNER', axis: 'x', dir: 1, laneCoord: 5.2, minS: -1080, maxS: 1080, speedLimit: 22, yHint: 0.1 },
  { id: 'ORR_W_INNER', axis: 'x', dir: -1, laneCoord: -5.2, minS: -1080, maxS: 1080, speedLimit: 21, yHint: 0.1 },
  { id: 'ORR_W_OUTER', axis: 'x', dir: -1, laneCoord: -10.6, minS: -1080, maxS: 1080, speedLimit: 17, yHint: 0.1 },
  // Silk Board Level-1 Elevated East-West Ramp Corridor
  { id: 'SB_FLY_E', axis: 'x', dir: 1, laneCoord: 4.4, minS: -630, maxS: -10, speedLimit: 19, yHint: 7.4 },
  { id: 'SB_FLY_W', axis: 'x', dir: -1, laneCoord: -4.4, minS: -630, maxS: -10, speedLimit: 19, yHint: 7.4 },
  // Hosur Rd / Silk Board Multi-Lane North-South
  { id: 'HOSUR_S_1', axis: 'z', dir: 1, laneCoord: -314.2, minS: -980, maxS: 980, speedLimit: 18, yHint: 0.1 },
  { id: 'HOSUR_S_2', axis: 'z', dir: 1, laneCoord: -309.2, minS: -980, maxS: 980, speedLimit: 15, yHint: 0.1 },
  { id: 'HOSUR_N_1', axis: 'z', dir: -1, laneCoord: -325.8, minS: -980, maxS: 980, speedLimit: 18, yHint: 0.1 },
  { id: 'HOSUR_N_2', axis: 'z', dir: -1, laneCoord: -330.8, minS: -980, maxS: 980, speedLimit: 15, yHint: 0.1 },
  // Marathahalli Bridge N/S Corridor
  { id: 'MARA_S', axis: 'z', dir: 1, laneCoord: 565.5, minS: -880, maxS: 880, speedLimit: 17, yHint: 0.1 },
  { id: 'MARA_N', axis: 'z', dir: -1, laneCoord: 554.5, minS: -880, maxS: 880, speedLimit: 17, yHint: 0.1 },
  // AECS Layout & CMRIT Corridor
  { id: 'AECS_E', axis: 'x', dir: 1, laneCoord: -454.8, minS: -320, maxS: 880, speedLimit: 15, yHint: 0.1 },
  { id: 'AECS_W', axis: 'x', dir: -1, laneCoord: -465.2, minS: -320, maxS: 880, speedLimit: 15, yHint: 0.1 },
  // MG Road / Trinity Metro Corridor
  { id: 'MG_E', axis: 'x', dir: 1, laneCoord: -304.8, minS: -460, maxS: 540, speedLimit: 16, yHint: 0.1 },
  { id: 'MG_W', axis: 'x', dir: -1, laneCoord: -315.2, minS: -460, maxS: 540, speedLimit: 16, yHint: 0.1 },
  // Vidhana Soudha / Majestic & Koramangala Avenues
  { id: 'VIDHANA_E', axis: 'x', dir: 1, laneCoord: -475.0, minS: -910, maxS: -335, speedLimit: 14, yHint: 0.1 },
  { id: 'VIDHANA_W', axis: 'x', dir: -1, laneCoord: -485.0, minS: -910, maxS: -335, speedLimit: 14, yHint: 0.1 },
  { id: 'KORA_E', axis: 'x', dir: 1, laneCoord: 420.0, minS: -440, maxS: 50, speedLimit: 15, yHint: 0.1 },
  { id: 'KORA_W', axis: 'x', dir: -1, laneCoord: 410.0, minS: -440, maxS: 50, speedLimit: 15, yHint: 0.1 },
];

/**
 * Junction stop-lines matching smartSignals & key Bengaluru rush-hour intersections.
 */
const SIGNAL_STOPS = [
  { axis: 'x', x: -302, z: 0, sigIdx: 0, dir: -1, stopAt: -282 },
  { axis: 'x', x: -302, z: 0, sigIdx: 0, dir: 1, stopAt: -352 },
  { axis: 'z', x: -320, z: 0, sigIdx: 0, dir: 1, stopAt: -26, invertSignal: true },
  { axis: 'z', x: -320, z: 0, sigIdx: 0, dir: -1, stopAt: 26, invertSignal: true },
  { axis: 'x', x: 544, z: 0, sigIdx: 1, dir: 1, stopAt: 528 },
  { axis: 'x', x: 544, z: 0, sigIdx: 1, dir: -1, stopAt: 592 },
  { axis: 'x', x: 345, z: 0, sigIdx: 2, dir: -1, stopAt: 372 },
  { axis: 'x', x: 345, z: 0, sigIdx: 2, dir: 1, stopAt: 318 },
  { axis: 'z', x: -320, z: -265, sigIdx: 3, dir: 1, stopAt: -286 },
  { axis: 'z', x: -320, z: -265, sigIdx: 3, dir: -1, stopAt: -244 },
];

const CAR_PALETTE = [0xe84a43, 0xf2b729, 0x2b8be6, 0xdfe6f0, 0x23b5a4, 0x9b59b6, 0xf97316];
const AUTO_PALETTE = [0x1a8f49, 0x168544, 0x219c53];
const BUS_PALETTE = [0x1d6fd6, 0x2574db, 0xf26b29, 0xe85d1a];
const BIKE_PALETTE = [0xff5500, 0xe23744, 0x1bc5bd, 0xffb300];
const HOYSALA_PALETTE = [0xf1f5f9, 0xe2e8f0];

export function createBengaluruTrafficSystem(worldGroup, mats, { smartSignals, getSurfaceHeight }) {
  const geoms = createArchetypeGeometries();
  const outlineMat = createHullOutlineMaterial(0.04, 0x10131d);

  const bodyToonMat = mats.makeToon({ color: 0xffffff, rimStrength: 0.14 });
  const darkTrimMat = mats.makeToon({ color: 0x1a2232, rimStrength: 0.08 });
  const yellowCanopyMat = mats.makeToon({ color: 0xf4c430, rimStrength: 0.12 });

  // Vehicle counts totaling 75 Rush-Hour AI Vehicles:
  // 24 cars + 18 autos + 10 buses + 15 delivery two-wheelers + 8 Hoysala patrol cruisers = 75
  const specs = [];
  const laneBuckets = TRAFFIC_LANES.map(() => []);

  const archetypePool = [
    ...Array(24).fill('car'),
    ...Array(18).fill('auto'),
    ...Array(10).fill('bus'),
    ...Array(15).fill('bike'),
    ...Array(8).fill('hoysala'),
  ];

  // Deterministic assignment across multi-lane corridors so vehicles never spawn overlapping
  const laneCursor = new Float32Array(TRAFFIC_LANES.length);
  for (let i = 0; i < archetypePool.length; i++) {
    const archetype = archetypePool[i];
    // Keep bikes in outer/slower lanes or city avenues, buses on arterial/AECS/MG/Hosur
    let laneIdx = (i * 7 + (archetype === 'bus' ? 0 : archetype === 'bike' ? 3 : 1)) % TRAFFIC_LANES.length;
    if (archetype === 'bus' && TRAFFIC_LANES[laneIdx].id.startsWith('SB_FLY')) {
      laneIdx = i % 4;
    }
    const lane = TRAFFIC_LANES[laneIdx];
    const span = lane.maxS - lane.minS;
    const countOnLane = laneCursor[laneIdx];
    laneCursor[laneIdx] += 1;

    // Space evenly with staggered offset so spawn never overlaps
    const step = span / 6;
    const rawS = lane.minS + ((countOnLane * step + laneIdx * 57) % span);

    let colorHex = CAR_PALETTE[i % CAR_PALETTE.length];
    if (archetype === 'auto') colorHex = AUTO_PALETTE[i % AUTO_PALETTE.length];
    else if (archetype === 'bus') colorHex = BUS_PALETTE[i % BUS_PALETTE.length];
    else if (archetype === 'bike') colorHex = BIKE_PALETTE[i % BIKE_PALETTE.length];
    else if (archetype === 'hoysala') colorHex = HOYSALA_PALETTE[i % HOYSALA_PALETTE.length];

    const geomMeta = geoms[archetype];
    const desiredSpeed =
      archetype === 'bus'
        ? lane.speedLimit * 0.78
        : archetype === 'auto'
        ? lane.speedLimit * 0.85
        : archetype === 'bike'
        ? lane.speedLimit * 1.12
        : archetype === 'hoysala'
        ? lane.speedLimit * 1.05
        : lane.speedLimit * (0.9 + (i % 3) * 0.08);

    const x = lane.axis === 'x' ? rawS : lane.laneCoord;
    const z = lane.axis === 'x' ? lane.laneCoord : rawS;
    const y = getSurfaceHeight(x, lane.yHint, z, 2.5);
    const yaw = lane.axis === 'x' ? (lane.dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5) : (lane.dir > 0 ? 0 : Math.PI);

    const pos = new THREE.Vector3(x, y, z);
    const vObj = {
      id: i,
      archetype,
      laneIdx,
      lane,
      s: rawS,
      speed: desiredSpeed * 0.75,
      desiredSpeed,
      length: geomMeta.length,
      shoulderOffset: 0,
      yielded: false,
      yaw,
      color: new THREE.Color(colorHex),
      position: pos,
      mesh: { position: pos }, // Compatibility shim for HUD/vision scanner
      collider: {
        type: 'obb',
        cx: x,
        cz: z,
        halfW: lane.axis === 'x' ? geomMeta.halfL : geomMeta.halfW,
        halfL: lane.axis === 'x' ? geomMeta.halfW : geomMeta.halfL,
        ux: 1,
        uz: 0,
        vx: 0,
        vz: 1,
        minY: y,
        maxY: y + geomMeta.maxY,
        active: true,
      },
    };
    specs.push(vObj);
    laneBuckets[laneIdx].push(vObj);
  }

  // Create InstancedMesh pools per archetype (visible frustum-culled writeIdx packing)
  const batches = {};
  for (const [arch, g] of Object.entries(geoms)) {
    const pool = specs.filter((v) => v.archetype === arch);
    const cap = Math.max(1, pool.length);

    const bodyIM = new THREE.InstancedMesh(g.body, bodyToonMat, cap);
    bodyIM.castShadow = true;
    bodyIM.receiveShadow = true;
    bodyIM.frustumCulled = false;

    const trimIM = new THREE.InstancedMesh(g.trim, arch === 'auto' ? yellowCanopyMat : darkTrimMat, cap);
    trimIM.castShadow = false;
    trimIM.receiveShadow = true;
    trimIM.frustumCulled = false;

    const headIM = new THREE.InstancedMesh(g.head, mats.headlightGlow, cap);
    headIM.castShadow = false;
    headIM.receiveShadow = false;
    headIM.frustumCulled = false;

    const tailIM = new THREE.InstancedMesh(g.tail, mats.taillightGlow, cap);
    tailIM.castShadow = false;
    tailIM.receiveShadow = false;
    tailIM.frustumCulled = false;

    const outIM = new THREE.InstancedMesh(g.body, outlineMat, cap);
    outIM.castShadow = false;
    outIM.receiveShadow = false;
    outIM.frustumCulled = false;

    for (let k = 0; k < cap; k++) {
      bodyIM.setColorAt(k, pool[k].color);
    }
    if (bodyIM.instanceColor) bodyIM.instanceColor.needsUpdate = true;

    worldGroup.add(bodyIM, trimIM, headIM, tailIM, outIM);
    batches[arch] = { list: pool, bodyIM, trimIM, headIM, tailIM, outIM };
  }

  function isSignalRedFor(v, stopLine) {
    if (stopLine.axis !== v.lane.axis || stopLine.dir !== v.lane.dir) return false;
    const laneCross = v.lane.axis === 'x' ? v.lane.laneCoord : v.lane.laneCoord;
    if (Math.abs(laneCross - (v.lane.axis === 'x' ? stopLine.z : stopLine.x)) > 22) return false;
    const sig = smartSignals[stopLine.sigIdx];
    if (!sig) return false;
    const rawGreen = Boolean(sig.greenActive);
    const effectiveGreen = stopLine.invertSignal ? !rawGreen : rawGreen;
    return !effectiveGreen;
  }

  function update(dt, elapsed, actorPos, { camera = null, greenCorridorEnabled = false, sirenAlert = false } = {}) {
    void elapsed;

    // 1. Sort each lane bucket along travel direction (insertion sort on ~4-8 items -> zero allocations!)
    for (let b = 0; b < laneBuckets.length; b++) {
      const arr = laneBuckets[b];
      const len = arr.length;
      if (len < 2) continue;
      const dir = TRAFFIC_LANES[b].dir;
      for (let i = 1; i < len; i++) {
        const key = arr[i];
        let j = i - 1;
        while (j >= 0 && (arr[j].s - key.s) * dir > 0) {
          arr[j + 1] = arr[j];
          j--;
        }
        arr[j + 1] = key;
      }
    }

    // 2. Update IDM Car-Following, Junction Signal Braking & Green Corridor Pull-Aside
    for (let b = 0; b < laneBuckets.length; b++) {
      const arr = laneBuckets[b];
      const len = arr.length;
      const lane = TRAFFIC_LANES[b];
      const span = lane.maxS - lane.minS;

      for (let i = 0; i < len; i++) {
        const v = arr[i];
        const leader = arr[(i + 1) % len];

        let leaderGap = 999;
        let leaderSpeed = v.desiredSpeed;
        if (len > 1) {
          let rawDelta = (leader.s - v.s) * lane.dir;
          if (rawDelta <= 0) rawDelta += span;
          leaderGap = Math.max(0.4, rawDelta - (v.length * 0.5 + leader.length * 0.5));
          leaderSpeed = leader.speed;
        }

        // Check nearest red traffic signal stop-line ahead
        if (!greenCorridorEnabled) {
          for (let k = 0; k < SIGNAL_STOPS.length; k++) {
            const sl = SIGNAL_STOPS[k];
            if (!isSignalRedFor(v, sl)) continue;
            const dStop = (sl.stopAt - v.s) * lane.dir - v.length * 0.5;
            if (dStop > -1.0 && dStop < 95 && dStop < leaderGap) {
              leaderGap = Math.max(0.35, dStop);
              leaderSpeed = 0;
            }
          }
        }

        // Check hero/emergency pull-aside
        const distToHero = actorPos
          ? Math.hypot(v.position.x - actorPos.x, v.position.z - actorPos.z)
          : 999;
        const yieldWindow = (greenCorridorEnabled || sirenAlert) && distToHero < 85;
        v.yielded = yieldWindow;

        const targetOffset = yieldWindow ? (lane.dir > 0 ? 3.2 : -3.2) : 0;
        v.shoulderOffset += (targetOffset - v.shoulderOffset) * Math.min(1, dt * (yieldWindow ? 3.4 : 1.8));
        const v0 = yieldWindow ? v.desiredSpeed * 0.25 : v.desiredSpeed;

        // IDM acceleration formula
        const s0 = 3.1;
        const T = 1.25;
        const aMax = 5.4;
        const bComf = 7.2;
        const dv = v.speed - leaderSpeed;
        const sStar = s0 + Math.max(0, v.speed * T + (v.speed * dv) / (2 * Math.sqrt(aMax * bComf)));
        const acc = aMax * (1 - Math.pow(v.speed / Math.max(1, v0), 4) - (sStar / Math.max(0.4, leaderGap)) ** 2);

        v.speed = Math.max(0, Math.min(v0 * 1.15, v.speed + acc * dt));
        if (leaderGap < 1.3 && leaderSpeed < 0.3) {
          v.speed = 0;
        }

        v.s += lane.dir * v.speed * dt;
        if (lane.dir > 0 && v.s > lane.maxS) v.s -= span;
        else if (lane.dir < 0 && v.s < lane.minS) v.s += span;

        const pullAngle = THREE.MathUtils.clamp((targetOffset - v.shoulderOffset) * 0.04, -0.22, 0.22);
        const x = lane.axis === 'x' ? v.s : lane.laneCoord + v.shoulderOffset;
        const z = lane.axis === 'x' ? lane.laneCoord + v.shoulderOffset : v.s;
        const y = getSurfaceHeight(x, v.position.y, z, 2.5);
        const baseYaw =
          lane.axis === 'x' ? (lane.dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5) : (lane.dir > 0 ? 0 : Math.PI);

        v.position.set(x, y, z);
        v.yaw = baseYaw + pullAngle;

        v.collider.cx = x;
        v.collider.cz = z;
        v.collider.minY = y;
        v.collider.maxY = y + geoms[v.archetype].maxY;
      }
    }

    // 3. Camera Frustum Culling + Pack Active Instance Matrices & Colors
    let useFrustum = false;
    if (camera) {
      camera.updateMatrixWorld();
      _projScreenMat.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      _frustum.setFromProjectionMatrix(_projScreenMat);
      useFrustum = true;
    }

    for (const batch of Object.values(batches)) {
      const list = batch.list;
      let writeIdx = 0;
      for (let i = 0; i < list.length; i++) {
        const v = list[i];
        if (useFrustum) {
          _sphere.center.set(v.position.x, v.position.y + 1.2, v.position.z);
          if (!_frustum.intersectsSphere(_sphere)) continue;
        }
        _obj.position.copy(v.position);
        _obj.rotation.set(0, v.yaw, 0);
        _obj.scale.set(1, 1, 1);
        _obj.updateMatrix();
        _mat4.copy(_obj.matrix);

        batch.bodyIM.setMatrixAt(writeIdx, _mat4);
        batch.bodyIM.setColorAt(writeIdx, v.color);
        batch.trimIM.setMatrixAt(writeIdx, _mat4);
        batch.headIM.setMatrixAt(writeIdx, _mat4);
        batch.tailIM.setMatrixAt(writeIdx, _mat4);
        batch.outIM.setMatrixAt(writeIdx, _mat4);
        writeIdx++;
      }
      batch.bodyIM.count = writeIdx;
      batch.trimIM.count = writeIdx;
      batch.headIM.count = writeIdx;
      batch.tailIM.count = writeIdx;
      batch.outIM.count = writeIdx;

      if (writeIdx > 0) {
        batch.bodyIM.instanceMatrix.needsUpdate = true;
        if (batch.bodyIM.instanceColor) batch.bodyIM.instanceColor.needsUpdate = true;
        batch.trimIM.instanceMatrix.needsUpdate = true;
        batch.headIM.instanceMatrix.needsUpdate = true;
        batch.tailIM.instanceMatrix.needsUpdate = true;
        batch.outIM.instanceMatrix.needsUpdate = true;
      }
    }
  }

  // Run one initial frame so vehicles sit cleanly at y-heights at t=0
  update(0, 0, null, {});

  return {
    vehicles: specs,
    update,
  };
}
