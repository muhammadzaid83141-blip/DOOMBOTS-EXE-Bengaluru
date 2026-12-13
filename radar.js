import * as THREE from 'three';

/**
 * Bengaluru arterial road graph for road-level GPS waypoint routing.
 */
const ROAD_NODES = [
  { id: 'ORR_W', x: -950, z: 0 },
  { id: 'MARKET_ORR', x: -645, z: 0 },
  { id: 'PALACE_ORR', x: -605, z: 0 },
  { id: 'SB_ORR', x: -320, z: 0 },
  { id: 'SB_N', x: -320, z: -460 },
  { id: 'HEBBAL_JCT', x: -320, z: -780 },
  { id: 'HEBBAL_LAKE', x: -20, z: -780 },
  { id: 'SB_S', x: -320, z: 420 },
  { id: 'ECITY_TOLL', x: -320, z: 520 },
  { id: 'ECITY_S', x: -320, z: 980 },
  { id: 'KORA_E', x: 50, z: 415 },
  { id: 'LAL_SPLIT', x: -320, z: 260 },
  { id: 'LAL_N', x: -645, z: 260 },
  { id: 'LAL_GATE', x: -645, z: 320 },
  { id: 'KR_MKT', x: -645, z: 535 },
  { id: 'HERITAGE_E', x: -320, z: -480 },
  { id: 'UB_CITY', x: -115, z: -492 },
  { id: 'CUBBON', x: -490, z: -495 },
  { id: 'MG_W', x: -320, z: -310 },
  { id: 'TRINITY_METRO', x: 75, z: -310 },
  { id: 'MG_MARA', x: 560, z: -310 },
  { id: 'VIDHANA_S', x: -605, z: -480 },
  { id: 'VIDHANA_PLZ', x: -680, z: -480 },
  { id: 'MAJESTIC_KBS', x: -860, z: -480 },
  { id: 'PALACE_GATE', x: -605, z: -740 },
  { id: 'FIRE_TURN', x: -320, z: -265 },
  { id: 'FIRE_STN', x: -380, z: -265 },
  { id: 'INTEL_GATE', x: 0, z: 0 },
  { id: 'INTEL_PLAZA', x: 0, z: 175 },
  { id: 'INTEL_HELI', x: 88, z: 175 },
  { id: 'POLICE_ORR', x: 165, z: 0 },
  { id: 'POLICE_PLAZA', x: 165, z: -72 },
  { id: 'BELL_ORR', x: 220, z: 0 },
  { id: 'BELL_SHORE', x: 220, z: 148 },
  { id: 'HOSP_ORR', x: 345, z: 0 },
  { id: 'HOSP_BAY', x: 345, z: 58 },
  { id: 'BELL_E', x: 420, z: 148 },
  { id: 'MARA_ORR', x: 560, z: 0 },
  { id: 'MARA_N', x: 560, z: -460 },
  { id: 'MARA_S', x: 560, z: 420 },
  { id: 'CMRIT_GATE', x: 460, z: -460 },
  { id: 'CMRIT_QUAD', x: 460, z: -620 },
  { id: 'ORR_E', x: 950, z: 0 },
];

const ROAD_EDGES = [
  ['ORR_W', 'MARKET_ORR'],
  ['MARKET_ORR', 'PALACE_ORR'],
  ['PALACE_ORR', 'SB_ORR'],
  ['SB_ORR', 'INTEL_GATE'],
  ['INTEL_GATE', 'POLICE_ORR'],
  ['POLICE_ORR', 'BELL_ORR'],
  ['BELL_ORR', 'HOSP_ORR'],
  ['HOSP_ORR', 'MARA_ORR'],
  ['MARA_ORR', 'ORR_E'],
  ['POLICE_ORR', 'POLICE_PLAZA'],
  ['HOSP_ORR', 'HOSP_BAY'],
  ['SB_N', 'HERITAGE_E'],
  ['SB_N', 'UB_CITY'],
  ['UB_CITY', 'CMRIT_GATE'],
  ['HERITAGE_E', 'MG_W'],
  ['MG_W', 'FIRE_TURN'],
  ['MG_W', 'TRINITY_METRO'],
  ['TRINITY_METRO', 'MG_MARA'],
  ['MARA_N', 'MG_MARA'],
  ['MG_MARA', 'MARA_ORR'],
  ['HERITAGE_E', 'CUBBON'],
  ['CUBBON', 'VIDHANA_S'],
  ['FIRE_TURN', 'SB_ORR'],
  ['FIRE_TURN', 'FIRE_STN'],
  ['SB_N', 'HEBBAL_JCT'],
  ['HEBBAL_JCT', 'HEBBAL_LAKE'],
  ['HERITAGE_E', 'VIDHANA_S'],
  ['VIDHANA_S', 'VIDHANA_PLZ'],
  ['VIDHANA_PLZ', 'MAJESTIC_KBS'],
  ['PALACE_ORR', 'VIDHANA_S'],
  ['VIDHANA_S', 'PALACE_GATE'],
  ['SB_ORR', 'LAL_SPLIT'],
  ['LAL_SPLIT', 'SB_S'],
  ['SB_S', 'ECITY_TOLL'],
  ['ECITY_TOLL', 'ECITY_S'],
  ['SB_S', 'KORA_E'],
  ['LAL_SPLIT', 'LAL_N'],
  ['MARKET_ORR', 'LAL_N'],
  ['LAL_N', 'LAL_GATE'],
  ['LAL_GATE', 'KR_MKT'],
  ['SB_N', 'CMRIT_GATE'],
  ['CMRIT_GATE', 'MARA_N'],
  ['MARA_N', 'MARA_ORR'],
  ['MARA_ORR', 'MARA_S'],
  ['INTEL_GATE', 'INTEL_PLAZA'],
  ['INTEL_PLAZA', 'INTEL_HELI'],
  ['BELL_ORR', 'BELL_SHORE'],
  ['BELL_SHORE', 'BELL_E'],
  ['CMRIT_GATE', 'CMRIT_QUAD'],
];

const NODE_MAP = new Map(ROAD_NODES.map((n) => [n.id, n]));

function projectPointToSegment(px, pz, ax, az, bx, bz) {
  const vx = bx - ax;
  const vz = bz - az;
  const lenSq = vx * vx + vz * vz;
  const t = lenSq > 1e-6 ? Math.max(0, Math.min(1, ((px - ax) * vx + (pz - az) * vz) / lenSq)) : 0;
  const x = ax + vx * t;
  const z = az + vz * t;
  return { x, z, distSq: (px - x) * (px - x) + (pz - z) * (pz - z) };
}

function findClosestEdge(px, pz) {
  let best = null;
  for (const [aId, bId] of ROAD_EDGES) {
    const a = NODE_MAP.get(aId);
    const b = NODE_MAP.get(bId);
    const proj = projectPointToSegment(px, pz, a.x, a.z, b.x, b.z);
    if (!best || proj.distSq < best.distSq) {
      best = { aId, bId, x: proj.x, z: proj.z, distSq: proj.distSq };
    }
  }
  return best;
}

/**
 * Shortest-path road routing between arbitrary world coordinates.
 */
function computeRoadPath(startX, startZ, goalX, goalZ) {
  const directDist = Math.hypot(goalX - startX, goalZ - startZ);
  if (directDist < 65) {
    return [
      { x: startX, z: startZ },
      { x: goalX, z: goalZ },
    ];
  }

  const adj = new Map();
  for (const n of ROAD_NODES) adj.set(n.id, []);
  const addEdge = (u, v, ux, uz, vx, vz) => {
    const w = Math.hypot(vx - ux, vz - uz);
    adj.get(u).push({ to: v, w });
    adj.get(v).push({ to: u, w });
  };
  for (const [aId, bId] of ROAD_EDGES) {
    const a = NODE_MAP.get(aId);
    const b = NODE_MAP.get(bId);
    addEdge(aId, bId, a.x, a.z, b.x, b.z);
  }

  const startProj = findClosestEdge(startX, startZ);
  const goalProj = findClosestEdge(goalX, goalZ);
  adj.set('__START', []);
  adj.set('__GOAL', []);

  const spA = NODE_MAP.get(startProj.aId);
  const spB = NODE_MAP.get(startProj.bId);
  addEdge('__START', startProj.aId, startProj.x, startProj.z, spA.x, spA.z);
  addEdge('__START', startProj.bId, startProj.x, startProj.z, spB.x, spB.z);

  const gpA = NODE_MAP.get(goalProj.aId);
  const gpB = NODE_MAP.get(goalProj.bId);
  addEdge('__GOAL', goalProj.aId, goalProj.x, goalProj.z, gpA.x, gpA.z);
  addEdge('__GOAL', goalProj.bId, goalProj.x, goalProj.z, gpB.x, gpB.z);

  if (
    (startProj.aId === goalProj.aId && startProj.bId === goalProj.bId) ||
    (startProj.aId === goalProj.bId && startProj.bId === goalProj.aId)
  ) {
    addEdge('__START', '__GOAL', startProj.x, startProj.z, goalProj.x, goalProj.z);
  }

  // Tiny Dijkstra over ~18 nodes
  const dist = new Map();
  const prev = new Map();
  const unvisited = new Set(adj.keys());
  for (const id of unvisited) dist.set(id, Infinity);
  dist.set('__START', 0);

  while (unvisited.size > 0) {
    let u = null;
    let bestD = Infinity;
    for (const id of unvisited) {
      const d = dist.get(id);
      if (d < bestD) {
        bestD = d;
        u = id;
      }
    }
    if (!u || u === '__GOAL' || bestD === Infinity) break;
    unvisited.delete(u);

    for (const edge of adj.get(u)) {
      if (!unvisited.has(edge.to)) continue;
      const alt = bestD + edge.w;
      if (alt < dist.get(edge.to)) {
        dist.set(edge.to, alt);
        prev.set(edge.to, u);
      }
    }
  }

  const pts = [{ x: startX, z: startZ }];
  const chain = [];
  let cur = '__GOAL';
  while (cur) {
    chain.push(cur);
    cur = prev.get(cur);
  }
  chain.reverse();

  for (const id of chain) {
    if (id === '__START') pts.push({ x: startProj.x, z: startProj.z });
    else if (id === '__GOAL') pts.push({ x: goalProj.x, z: goalProj.z });
    else {
      const n = NODE_MAP.get(id);
      pts.push({ x: n.x, z: n.z });
    }
  }
  pts.push({ x: goalX, z: goalZ });

  // Deduplicate near-identical consecutive points
  const clean = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const last = clean[clean.length - 1];
    if (Math.hypot(pts[i].x - last.x, pts[i].z - last.z) > 2.5) {
      clean.push(pts[i]);
    }
  }
  return clean;
}

/**
 * Default crisis dispatch waypoints for GPS & radar verification before mission triggers.
 */
const DEFAULT_DISPATCH_TARGETS = [
  { x: 220, y: 0.2, z: 36, label: 'BELLANDUR DRAIN SURGE', type: 'crisis' },
  { x: 0, y: 0.2, z: 95, label: 'INTEL ORR MICROGRID', type: 'crisis' },
  { x: 460, y: 0.2, z: -560, label: 'CMRIT SUBSTATION NODE', type: 'crisis' },
  { x: 560, y: 0.2, z: -40, label: 'MARATHAHALLI GRID RELAY', type: 'crisis' },
];

/**
 * Creates both the 2D rotating GTA circular radar HUD and 3D road-level GPS guide chevrons.
 */
export function createRadarAndGPS(scene, { canvasEl, targetLabelEl, snapSurfaceY }) {
  let targetIndex = 0;
  let activeTarget = { ...DEFAULT_DISPATCH_TARGETS[0] };
  let cachedPath = [];
  let lastPathPos = new THREE.Vector2(99999, 99999);
  let lastTargetKey = '';

  // 3D Road-level GPS Chevron Pool (InstancedMesh hugging the road surface)
  const chevronShape = new THREE.Shape();
  chevronShape.moveTo(0, 1.35);
  chevronShape.lineTo(1.15, -0.85);
  chevronShape.lineTo(0, -0.25);
  chevronShape.lineTo(-1.15, -0.85);
  chevronShape.closePath();

  const chevronGeo = new THREE.ShapeGeometry(chevronShape);
  chevronGeo.rotateX(-Math.PI * 0.5); // Lies flat on XZ plane, pointing -Z? Let's verify: Shape +Y rotated -90° around X maps +Y -> -Z!

  const chevronMat = new THREE.MeshBasicMaterial({
    color: 0x00eaff,
    transparent: true,
    opacity: 0.82,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const maxChevrons = 96;
  const gpsChevrons = new THREE.InstancedMesh(chevronGeo, chevronMat, maxChevrons);
  gpsChevrons.name = 'RoadGPSChevrons';
  gpsChevrons.frustumCulled = false;
  gpsChevrons.renderOrder = 3;
  gpsChevrons.count = 0;
  scene.add(gpsChevrons);

  // Subtle Target Beacon Column & Ground Ring at active crisis destination
  const beaconGroup = new THREE.Group();
  const beaconRing = new THREE.Mesh(
    new THREE.RingGeometry(2.8, 3.6, 32),
    new THREE.MeshBasicMaterial({
      color: 0xff5a45,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    })
  );
  beaconRing.rotation.x = -Math.PI * 0.5;
  beaconRing.position.y = 0.25;
  beaconGroup.add(beaconRing);

  const beaconBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 1.4, 34, 14, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xff6b4a,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  beaconBeam.position.y = 17;
  beaconGroup.add(beaconBeam);
  scene.add(beaconGroup);

  const ctx = canvasEl.getContext('2d');
  const dummy = new THREE.Object3D();
  const chevronHeightCache = new Map();
  let cachedBeaconTargetKey = '';
  let cachedBeaconTargetY = 0;
  let lastRadarDrawAt = -1;
  let lastTargetText = '';
  let lastCueText = '';

  function getCachedChevronY(px, pz, hintY) {
    const k = `${Math.round(px / 3)},${Math.round(pz / 3)},${hintY > 5 ? 1 : 0}`;
    if (chevronHeightCache.has(k)) return chevronHeightCache.get(k);
    const sy = snapSurfaceY(px, hintY, pz, 4.5) + 0.28;
    if (chevronHeightCache.size > 600) chevronHeightCache.clear();
    chevronHeightCache.set(k, sy);
    return sy;
  }

  function updateGPSGeometry(actorPos, elapsed, suppressBeacon = false) {
    if (!activeTarget) {
      gpsChevrons.count = 0;
      beaconGroup.visible = false;
      return;
    }

    const targetKey = `${activeTarget.x.toFixed(1)},${activeTarget.z.toFixed(1)}`;
    if (targetKey !== cachedBeaconTargetKey) {
      cachedBeaconTargetKey = targetKey;
      cachedBeaconTargetY = snapSurfaceY(activeTarget.x, activeTarget.y + 8, activeTarget.z, 12);
    }

    beaconGroup.visible = !suppressBeacon;
    beaconGroup.position.set(activeTarget.x, cachedBeaconTargetY, activeTarget.z);
    const ringPulse = 1 + Math.sin(elapsed * 4.5) * 0.14;
    beaconRing.scale.set(ringPulse, ringPulse, 1);

    // Fade out vertical beacon pillar when close so it never tints or blocks camera
    const distToTarget = Math.hypot(activeTarget.x - actorPos.x, activeTarget.z - actorPos.z);
    const beamFade = suppressBeacon ? 0 : THREE.MathUtils.clamp((distToTarget - 14) / 22, 0, 1);
    beaconBeam.visible = beamFade > 0.02;
    beaconBeam.material.opacity = beamFade * 0.22;

    const moved = Math.hypot(actorPos.x - lastPathPos.x, actorPos.z - lastPathPos.y);
    if (moved > 10 || targetKey !== lastTargetKey) {
      cachedPath = computeRoadPath(actorPos.x, actorPos.z, activeTarget.x, activeTarget.z);
      lastPathPos.set(actorPos.x, actorPos.z);
      lastTargetKey = targetKey;
    }

    // Sample chevrons every ~11m along cachedPath with scrolling pulse animation
    const step = 11;
    const scroll = (elapsed * 16) % step;
    let instanceIdx = 0;

    for (let s = 0; s < cachedPath.length - 1 && instanceIdx < maxChevrons; s++) {
      const a = cachedPath[s];
      const b = cachedPath[s + 1];
      const segLen = Math.hypot(b.x - a.x, b.z - a.z);
      if (segLen < 1) continue;

      const dx = (b.x - a.x) / segLen;
      const dz = (b.z - a.z) / segLen;
      const yaw = Math.atan2(-dx, -dz);

      const startOffset = s === 0 ? 8.5 + (scroll % step) : scroll % step;
      for (let d = startOffset; d < segLen - 1.5 && instanceIdx < maxChevrons; d += step) {
        const px = a.x + dx * d;
        const pz = a.z + dz * d;
        // Sample surface height via cache without clipping overhead decks
        const hintY = d < 35 && s === 0 ? actorPos.y : 2.5;
        const py = getCachedChevronY(px, pz, hintY);

        const wave = 0.82 + Math.sin(elapsed * 6 - instanceIdx * 0.65) * 0.16;
        dummy.position.set(px, py, pz);
        dummy.rotation.set(0, yaw, 0);
        dummy.scale.set(wave, 1, wave);
        dummy.updateMatrix();
        gpsChevrons.setMatrixAt(instanceIdx, dummy.matrix);
        instanceIdx++;
      }
    }

    gpsChevrons.count = instanceIdx;
    gpsChevrons.instanceMatrix.needsUpdate = true;
  }

  function renderCircularRadar({
    actorPos,
    actorYaw,
    camYaw,
    vehicles,
    elapsed,
    landmarksList = null,
    unlockedLevel = 8,
  }) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = 192;
    if (canvasEl.width !== size * dpr) {
      canvasEl.width = size * dpr;
      canvasEl.height = size * dpr;
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, size, size);

    const cx = size * 0.5;
    const cy = size * 0.5;
    const radius = size * 0.5 - 6;
    const worldRange = 280; // 280m radar radius
    const pxPerMeter = radius / worldRange;

    // Circular radar clip
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.clip();

    // Background fill
    const bgGrad = ctx.createRadialGradient(cx, cy, 8, cx, cy, radius);
    bgGrad.addColorStop(0, '#162238');
    bgGrad.addColorStop(1, '#0b101c');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, size, size);

    // Subtle concentric range rings
    ctx.strokeStyle = 'rgba(130, 175, 225, 0.12)';
    ctx.lineWidth = 1;
    for (const rFrac of [0.35, 0.7]) {
      ctx.beginPath();
      ctx.arc(cx, cy, radius * rFrac, 0, Math.PI * 2);
      ctx.stroke();
    }

    // World-rotated layer (UP = camYaw look direction)
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(camYaw);
    ctx.scale(pxPerMeter, pxPerMeter);
    ctx.translate(-actorPos.x, -actorPos.z);

    // Bellandur Lake & Hebbal Lake water polygons (when unlocked)
    ctx.fillStyle = 'rgba(22, 118, 145, 0.78)';
    ctx.strokeStyle = '#33d2e8';
    ctx.lineWidth = 4;
    if (unlockedLevel >= 4) {
      ctx.fillRect(120, 160, 390, 410);
      ctx.strokeRect(120, 160, 390, 410);
    }
    if (unlockedLevel >= 7) {
      ctx.fillRect(-105, -1045, 250, 215);
      ctx.strokeRect(-105, -1045, 250, 215);
    }

    // Campus ground footprints (Intel ORR, CMRIT AECS, Lalbagh)
    ctx.fillStyle = 'rgba(0, 145, 230, 0.18)';
    ctx.fillRect(-125, 35, 250, 280);
    ctx.fillStyle = 'rgba(27, 197, 189, 0.18)';
    ctx.fillRect(305, -765, 310, 290);
    if (unlockedLevel >= 5) {
      ctx.fillStyle = 'rgba(38, 138, 72, 0.24)';
      ctx.fillRect(-783, 257, 126, 126);
      ctx.fillRect(-554, -663, 128, 136);
    }

    // Road lanes
    ctx.strokeStyle = '#343e52';
    ctx.lineCap = 'butt';
    ctx.lineWidth = 28;
    ctx.beginPath();
    ctx.moveTo(-1150, 0);
    ctx.lineTo(1150, 0);
    ctx.stroke();

    ctx.lineWidth = 24;
    ctx.beginPath();
    ctx.moveTo(-320, -1150);
    ctx.lineTo(-320, 1150);
    ctx.moveTo(560, -1150);
    ctx.lineTo(560, 1150);
    ctx.stroke();

    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(-360, -460);
    ctx.lineTo(960, -460);
    // New Bengaluru sector roads
    ctx.moveTo(-460, 415);
    ctx.lineTo(60, 415);
    ctx.moveTo(-820, 260);
    ctx.lineTo(-300, 260);
    ctx.moveTo(-645, -20);
    ctx.lineTo(-645, 650);
    ctx.moveTo(-955, -480);
    ctx.lineTo(-295, -480);
    ctx.moveTo(-605, -870);
    ctx.lineTo(-605, 10);
    ctx.moveTo(-460, -780);
    ctx.lineTo(180, -780);
    ctx.moveTo(-460, -310);
    ctx.lineTo(560, -310);
    ctx.stroke();

    // Campus driveways & Bellandur Promenade
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 175);
    ctx.moveTo(460, -460);
    ctx.lineTo(460, -620);
    ctx.moveTo(220, 0);
    ctx.lineTo(220, 148);
    ctx.lineTo(420, 148);
    ctx.stroke();

    // Dashed lane centerlines
    ctx.strokeStyle = 'rgba(245, 198, 86, 0.65)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([16, 14]);
    ctx.beginPath();
    ctx.moveTo(-1150, 0);
    ctx.lineTo(1150, 0);
    ctx.moveTo(-320, -1150);
    ctx.lineTo(-320, 1150);
    ctx.moveTo(560, -1150);
    ctx.lineTo(560, 1150);
    ctx.moveTo(-360, -460);
    ctx.lineTo(960, -460);
    ctx.stroke();
    ctx.setLineDash([]);

    // Namma Metro elevated line
    ctx.strokeStyle = 'rgba(155, 89, 240, 0.85)';
    ctx.lineWidth = 5;
    ctx.setLineDash([12, 8]);
    ctx.beginPath();
    ctx.moveTo(-1120, -42);
    ctx.lineTo(1120, -42);
    ctx.stroke();
    ctx.setLineDash([]);

    // GPS Route line on minimap
    if (cachedPath.length > 1) {
      ctx.strokeStyle = '#00eaff';
      ctx.lineWidth = 6.5;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(cachedPath[0].x, cachedPath[0].z);
      for (let i = 1; i < cachedPath.length; i++) {
        ctx.lineTo(cachedPath[i].x, cachedPath[i].z);
      }
      ctx.stroke();
    }

    ctx.restore(); // End world-transformed layer

    // Helper: transform world (wx, wz) to radar canvas (rx, ry), optionally clamping to rim
    const toRadar = (wx, wz, clampRim = false) => {
      const dx = wx - actorPos.x;
      const dz = wz - actorPos.z;
      const cos = Math.cos(camYaw);
      const sin = Math.sin(camYaw);
      let rx = (dx * cos - dz * sin) * pxPerMeter;
      let ry = (dx * sin + dz * cos) * pxPerMeter;
      const rLen = Math.hypot(rx, ry);
      let clamped = false;
      if (clampRim && rLen > radius - 9) {
        const s = (radius - 9) / rLen;
        rx *= s;
        ry *= s;
        clamped = true;
      }
      return { x: cx + rx, y: cy + ry, clamped, inside: rLen <= radius - 4 };
    };

    // Parked / Active Vehicles
    const vehColors = { car: '#ff8a3d', bike: '#00e5ff', heli: '#1bc5bd' };
    for (const v of vehicles) {
      const vp = toRadar(v.mesh.position.x, v.mesh.position.z, false);
      if (!vp.inside) continue;
      ctx.fillStyle = vehColors[v.type] || '#ffffff';
      ctx.strokeStyle = '#0e111a';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(vp.x, vp.y, v.type === 'heli' ? 4.2 : 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Landmark Badges: All unlocked Bengaluru landmarks (always visible / edge-clamped)
    const fallbackLandmarks = [
      { x: 0, z: 175, tag: 'i', bg: '#0071c5', fg: '#ffffff', minLevel: 2 },
      { x: 460, z: -620, tag: 'C', bg: '#16b5ad', fg: '#0d111a', minLevel: 1 },
      { x: 165, z: -92, tag: 'P', bg: '#1a56db', fg: '#ffd147', minLevel: 2 },
      { x: 345, z: 76, tag: '+', bg: '#e62938', fg: '#ffffff', minLevel: 2 },
      { x: -410, z: -265, tag: 'F', bg: '#d9480f', fg: '#ffd147', minLevel: 2 },
    ];
    const landmarks = (landmarksList || fallbackLandmarks).filter(
      (lm) => (lm.minLevel || 1) <= unlockedLevel && lm.tag
    );
    for (const lm of landmarks) {
      const lp = toRadar(lm.x, lm.z, true);
      ctx.fillStyle = lm.bg;
      ctx.strokeStyle = '#0e111a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(lp.x, lp.y, lp.clamped ? 6.5 : 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = lm.fg;
      ctx.font = 'bold 9px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(lm.tag, lp.x, lp.y + 0.5);
    }

    // Active Crisis Target Blip (pulsing coral/gold diamond)
    if (activeTarget) {
      const tp = toRadar(activeTarget.x, activeTarget.z, true);
      const ping = 6 + ((elapsed * 12) % 9);
      ctx.strokeStyle = `rgba(255, 93, 93, ${Math.max(0, 1 - (ping - 6) / 9)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(tp.x, tp.y, ping, 0, Math.PI * 2);
      ctx.stroke();

      ctx.save();
      ctx.translate(tp.x, tp.y);
      ctx.rotate(Math.PI * 0.25);
      ctx.fillStyle = '#ff4d4d';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.6;
      ctx.fillRect(-4.5, -4.5, 9, 9);
      ctx.strokeRect(-4.5, -4.5, 9, 9);
      ctx.restore();
    }

    // Center Player Heading Arrow (points along actorYaw relative to camYaw)
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(camYaw - actorYaw);
    ctx.fillStyle = '#ffb838';
    ctx.strokeStyle = '#0e111a';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(6, 6);
    ctx.lineTo(0, 3);
    ctx.lineTo(-6, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Rotating North 'N' marker inside rim
    const northAngle = camYaw - Math.PI * 0.5;
    const nx = cx + Math.cos(northAngle) * (radius - 9);
    const ny = cy + Math.sin(northAngle) * (radius - 9);
    ctx.fillStyle = '#0e111a';
    ctx.beginPath();
    ctx.arc(nx, ny, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd147';
    ctx.font = 'bold 9px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('N', nx, ny + 0.5);

    ctx.restore();

    // Update target distance readout below radar only when text changes
    if (targetLabelEl && activeTarget) {
      const distM = Math.round(
        Math.hypot(activeTarget.x - actorPos.x, activeTarget.z - actorPos.z)
      );
      const nextText = `${activeTarget.label} · ${distM}m`;
      if (nextText !== lastTargetText) {
        lastTargetText = nextText;
        targetLabelEl.textContent = nextText;
      }
    }
  }

  const cueLabelEl = document.getElementById('radar-cue');

  function getTurnByTurnCue(actorPos) {
    if (!activeTarget) return null;
    const distTotal = Math.round(
      Math.hypot(activeTarget.x - actorPos.x, activeTarget.z - actorPos.z)
    );
    if (distTotal <= 18) {
      return {
        key: `arriving:${activeTarget.label}`,
        hudText: `ARRIVING AT ${activeTarget.label}`,
        spoken: null,
      };
    }

    if (cachedPath.length >= 3) {
      const p0 = cachedPath[0];
      const p1 = cachedPath[1];
      const p2 = cachedPath[2];
      const seg1Len = Math.hypot(p1.x - p0.x, p1.z - p0.z);
      const seg2Len = Math.hypot(p2.x - p1.x, p2.z - p1.z);
      if (seg1Len > 12 && seg2Len > 8) {
        const fx = (p1.x - p0.x) / seg1Len;
        const fz = (p1.z - p0.z) / seg1Len;
        const nx = (p2.x - p1.x) / seg2Len;
        const nz = (p2.z - p1.z) / seg2Len;
        const rightDot = -fz * nx + fx * nz;
        if (Math.abs(rightDot) > 0.45 && seg1Len <= 450) {
          const dMeters = Math.max(20, Math.round(seg1Len / 10) * 10);
          const turnWord = rightDot > 0 ? 'right' : 'left';
          return {
            key: `turn:${turnWord}:${Math.round(p1.x / 25)},${Math.round(p1.z / 25)}:${activeTarget.label}`,
            hudText: `IN ${dMeters}m TURN ${turnWord.toUpperCase()}`,
            spoken: `In ${dMeters} meters, turn ${turnWord} toward ${activeTarget.label.toLowerCase()}.`,
          };
        }
      }
    }

    const dStep = Math.max(30, Math.round(distTotal / 50) * 50);
    return {
      key: `straight:${Math.round(distTotal / 120)}:${activeTarget.label}`,
      hudText: `CONTINUE ${distTotal}m -> ${activeTarget.label}`,
      spoken: `Continue straight for ${dStep} meters toward ${activeTarget.label.toLowerCase()}.`,
    };
  }

  return {
    setMissionTarget(target) {
      activeTarget = target ? { ...target } : null;
      lastTargetKey = '';
    },
    getMissionTarget() {
      return activeTarget;
    },
    getTurnByTurnCue,
    cycleDefaultTarget() {
      targetIndex = (targetIndex + 1) % DEFAULT_DISPATCH_TARGETS.length;
      activeTarget = { ...DEFAULT_DISPATCH_TARGETS[targetIndex] };
      lastTargetKey = '';
      return activeTarget;
    },
    update({
      actorPos,
      actorYaw,
      camYaw,
      vehicles,
      elapsed,
      suppressBeacon = false,
      landmarks = null,
      unlockedLevel = 8,
    }) {
      updateGPSGeometry(actorPos, elapsed, suppressBeacon);
      // Throttle radar minimap redraws to ~12 FPS (every ~83ms / ~5th frame at 60Hz)
      if (lastRadarDrawAt < 0 || elapsed - lastRadarDrawAt >= 0.083) {
        lastRadarDrawAt = elapsed;
        renderCircularRadar({
          actorPos,
          actorYaw,
          camYaw,
          vehicles,
          elapsed,
          landmarksList: landmarks,
          unlockedLevel,
        });
      }
      if (cueLabelEl) {
        const cue = getTurnByTurnCue(actorPos);
        const nextCue = cue ? cue.hudText : 'GPS STANDBY';
        if (nextCue !== lastCueText) {
          lastCueText = nextCue;
          cueLabelEl.textContent = nextCue;
        }
      }
    },
  };
}
