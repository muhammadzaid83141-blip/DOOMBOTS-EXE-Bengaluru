import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import {
  attachEdgeTrim,
  attachHullOutline,
  createHelipadTexture,
  createHullOutlineMaterial,
  createIntelBannerTexture,
  createSignTexture,
} from './materials.js?v=20261212g';
import { createBengaluruTrafficSystem } from './traffic.js?v=20261212g';

export const WORLD_SIZE = 2400;

export const LANDMARKS = {
  cmrit: {
    label: 'CMRIT CAMPUS (AECS LAYOUT)',
    short: 'CMRIT',
    minLevel: 1,
    tag: 'C',
    bg: '#16b5ad',
    fg: '#0d111a',
    x: 460,
    y: 1.5,
    z: -435,
    yaw: 0,
  },
  intel: {
    label: 'INTEL BENGALURU CAMPUS (ORR)',
    short: 'Intel ORR',
    minLevel: 2,
    tag: 'i',
    bg: '#0071c5',
    fg: '#ffffff',
    x: 0,
    y: 1.5,
    z: 12,
    yaw: Math.PI,
  },
  marathahalli: {
    label: 'MARATHAHALLI CORRIDOR',
    short: 'Marathahalli',
    minLevel: 2,
    tag: 'M',
    bg: '#f59e0b',
    fg: '#0d111a',
    x: 560,
    y: 8.5,
    z: 95,
    yaw: 0,
  },
  police: {
    label: 'BENGALURU POLICE STATION',
    short: 'Police',
    minLevel: 2,
    tag: 'P',
    bg: '#1a56db',
    fg: '#ffd147',
    x: 165,
    y: 1.5,
    z: -56,
    yaw: 0,
  },
  hospital: {
    label: 'BENGALURU GENERAL HOSPITAL',
    short: 'Hospital',
    minLevel: 2,
    tag: '+',
    bg: '#e62938',
    fg: '#ffffff',
    x: 345,
    y: 1.5,
    z: 36,
    yaw: Math.PI,
  },
  fire: {
    label: 'BENGALURU FIRE & RESCUE',
    short: 'Fire Stn',
    minLevel: 2,
    tag: 'F',
    bg: '#d9480f',
    fg: '#ffd147',
    x: -360,
    y: 1.5,
    z: -265,
    yaw: Math.PI * 0.5,
  },
  silkboard: {
    label: 'SILK BOARD FLYOVER',
    short: 'Silk Board',
    minLevel: 3,
    tag: 'S',
    bg: '#ff8d48',
    fg: '#0d111a',
    x: -320,
    y: 16.5,
    z: 145,
    yaw: 0,
  },
  koramangala: {
    label: 'KORAMANGALA SONY WORLD',
    short: 'Koramangala',
    minLevel: 3,
    tag: 'K',
    bg: '#00b4ff',
    fg: '#08101c',
    x: -320,
    y: 1.5,
    z: 405,
    yaw: Math.PI,
  },
  ubcity: {
    label: 'UB CITY & MG ROAD TRINITY METRO',
    short: 'UB City',
    minLevel: 3,
    tag: 'U',
    bg: '#ec4899',
    fg: '#ffffff',
    x: -115,
    y: 1.5,
    z: -492,
    yaw: 0,
  },
  bellandur: {
    label: 'BELLANDUR LAKE',
    short: 'Bellandur',
    minLevel: 4,
    tag: 'B',
    bg: '#0ea5e9',
    fg: '#ffffff',
    x: 175,
    y: 1.5,
    z: 135,
    yaw: -Math.PI * 0.72,
  },
  ecity: {
    label: 'ELECTRONIC CITY TOLL EXPRESSWAY',
    short: 'E-City',
    minLevel: 4,
    tag: 'E',
    bg: '#3b82f6',
    fg: '#ffffff',
    x: -320,
    y: 1.5,
    z: 475,
    yaw: Math.PI,
  },
  lalbagh: {
    label: 'LALBAGH BOTANICAL GARDEN',
    short: 'Lalbagh',
    minLevel: 5,
    tag: 'L',
    bg: '#16a34a',
    fg: '#ffffff',
    x: -648,
    y: 1.5,
    z: 320,
    yaw: Math.PI * 0.5,
  },
  cubbon: {
    label: 'CUBBON PARK AVENUE',
    short: 'Cubbon Park',
    minLevel: 5,
    tag: 'Q',
    bg: '#22c55e',
    fg: '#052e16',
    x: -490,
    y: 1.5,
    z: -495,
    yaw: 0,
  },
  krmarket: {
    label: 'KR MARKET (CITY MARKET)',
    short: 'KR Market',
    minLevel: 5,
    tag: 'R',
    bg: '#ea580c',
    fg: '#fff7ed',
    x: -655,
    y: 1.5,
    z: 530,
    yaw: Math.PI * 0.5,
  },
  vidhana: {
    label: 'VIDHANA SOUDHA',
    short: 'Vidhana',
    minLevel: 6,
    tag: 'V',
    bg: '#eab308',
    fg: '#0d111a',
    x: -680,
    y: 1.5,
    z: -445,
    yaw: 0,
  },
  majestic: {
    label: 'MAJESTIC (KEMPEGOWDA BUS STN)',
    short: 'Majestic',
    minLevel: 6,
    tag: 'J',
    bg: '#2563eb',
    fg: '#ffffff',
    x: -820,
    y: 1.5,
    z: -465,
    yaw: Math.PI * 0.5,
  },
  palace: {
    label: 'BANGALORE PALACE',
    short: 'Palace',
    minLevel: 6,
    tag: 'P*',
    bg: '#9333ea',
    fg: '#ffffff',
    x: -680,
    y: 1.5,
    z: -685,
    yaw: 0,
  },
  hebbal: {
    label: 'HEBBAL MULTI-TIER FLYOVER & LAKE',
    short: 'Hebbal',
    minLevel: 7,
    tag: 'H',
    bg: '#06b6d4',
    fg: '#08101c',
    x: -320,
    y: 1.5,
    z: -610,
    yaw: 0,
  },
};

/**
 * Helper to create a mesh with shadows + optional inked edges/hull/collider tag.
 */
function makeMesh(
  geometry,
  material,
  {
    name = '',
    castShadow = true,
    receiveShadow = true,
    edges = false,
    edgeAngle = 24,
    hull = 0,
    solid = false,
    solidCircle = 0,
  } = {}
) {
  const mesh = new THREE.Mesh(geometry, material);
  if (name) mesh.name = name;
  mesh.castShadow = castShadow;
  mesh.receiveShadow = receiveShadow;
  if (solid) mesh.userData.solidCollider = true;
  if (solidCircle > 0) mesh.userData.solidCircle = solidCircle;
  if (edges) attachEdgeTrim(mesh, edgeAngle);
  if (hull > 0) attachHullOutline(mesh, hull);
  return mesh;
}

/**
 * Builds crisp 3D block letters from normalized bar segments (for "CMRIT" and "intel").
 */
const LETTER_STROKES = {
  C: [
    [0, 0, 1, 0.2],
    [0, 0.8, 1, 1],
    [0, 0, 0.22, 1],
  ],
  M: [
    [0, 0, 0.2, 1],
    [0.8, 0, 1, 1],
    [0.18, 0.45, 0.48, 0.95],
    [0.52, 0.45, 0.82, 0.95],
    [0.42, 0.35, 0.58, 0.6],
  ],
  R: [
    [0, 0, 0.22, 1],
    [0, 0.8, 0.92, 1],
    [0, 0.42, 0.92, 0.6],
    [0.72, 0.45, 0.96, 0.95],
    [0.56, 0, 0.98, 0.45],
  ],
  I: [
    [0.36, 0, 0.64, 1],
    [0.14, 0.82, 0.86, 1],
    [0.14, 0, 0.86, 0.18],
  ],
  T: [
    [0, 0.8, 1, 1],
    [0.38, 0, 0.62, 0.84],
  ],
  i: [
    [0.36, 0, 0.64, 0.66],
    [0.34, 0.78, 0.66, 1],
  ],
  n: [
    [0, 0, 0.22, 0.72],
    [0, 0.54, 0.96, 0.72],
    [0.74, 0, 0.96, 0.68],
  ],
  t: [
    [0.34, 0, 0.58, 0.95],
    [0.1, 0.56, 0.85, 0.74],
    [0.34, 0, 0.88, 0.18],
  ],
  e: [
    [0, 0, 0.22, 0.72],
    [0, 0.54, 0.96, 0.72],
    [0, 0.28, 0.96, 0.45],
    [0.74, 0.3, 0.96, 0.68],
    [0, 0, 0.96, 0.18],
  ],
  l: [[0.34, 0, 0.62, 1]],
};

function create3DWord(word, letterHeight, letterDepth, material, addEdges = true) {
  const group = new THREE.Group();
  const charW = letterHeight * 0.72;
  const gap = letterHeight * 0.18;
  const totalW = word.length * charW + (word.length - 1) * gap;
  let cursorX = -totalW * 0.5;

  for (const ch of word) {
    const strokes = LETTER_STROKES[ch] || LETTER_STROKES.I;
    for (const [x0, y0, x1, y1] of strokes) {
      const w = Math.max(0.08, (x1 - x0) * charW);
      const h = Math.max(0.08, (y1 - y0) * letterHeight);
      const box = makeMesh(new THREE.BoxGeometry(w, h, letterDepth), material, {
        edges: addEdges,
        edgeAngle: 30,
      });
      box.position.set(cursorX + (x0 + x1) * 0.5 * charW, (y0 + y1) * 0.5 * letterHeight, 0);
      group.add(box);
    }
    cursorX += charW + gap;
  }
  return group;
}

/**
 * Stylized Bengaluru Palm Tree placeholder (batched into InstancedMesh at end of world build).
 */
function createPalmTree(mats, height = 11, seed = 1) {
  const group = new THREE.Group();
  group.userData.instancedProp = { kind: 'palm', height, seed };
  void mats;
  return group;
}

/**
 * Stylized Bengaluru Rain Tree / Avenue Canopy Tree placeholder (batched into InstancedMesh).
 */
function createCanopyTree(mats, scale = 1) {
  const group = new THREE.Group();
  group.userData.instancedProp = { kind: 'canopy', scale };
  void mats;
  return group;
}

/**
 * Road helper: builds a road strip with repeated UV scaling so lane markings look crisp.
 */
function createRoadStrip(length, width, material, mats, repeatScale = 24) {
  const mat = mats.registerRoadMaterial(material.clone());
  if (mat.map) {
    mat.map = mat.map.clone();
    mat.map.repeat.set(1, Math.max(1, length / repeatScale));
    mat.map.needsUpdate = true;
  }
  if (mat.roughnessMap) {
    mat.roughnessMap = mat.roughnessMap.clone();
    mat.roughnessMap.repeat.set(1, Math.max(1, length / repeatScale));
    mat.roughnessMap.needsUpdate = true;
  }
  if (mat.bumpMap) {
    mat.bumpMap = mat.bumpMap.clone();
    mat.bumpMap.repeat.set(1, Math.max(1, length / repeatScale));
    mat.bumpMap.needsUpdate = true;
  }
  const geo = new THREE.BoxGeometry(width, 0.14, length);
  const mesh = makeMesh(geo, mat, { castShadow: false, receiveShadow: true });
  return mesh;
}

/**
 * Sloped drivable ramp connecting (x0, y0, z0) to (x1, y1, z1).
 * Top surface passes cleanly through both endpoints for raycast snapping.
 */
function createDrivableRamp(
  { x0, y0, z0, x1, y1, z1, width, thickness = 1.1 },
  mats,
  walkableSurfaces
) {
  const dx = x1 - x0;
  const dz = z1 - z0;
  const dy = y1 - y0;
  const horizLen = Math.hypot(dx, dz);
  const slopeLen = Math.hypot(horizLen, dy);
  const yaw = Math.atan2(dx, dz);
  const pitch = Math.atan2(dy, horizLen);

  const rampGroup = new THREE.Group();
  rampGroup.position.set((x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5);
  rampGroup.rotation.order = 'YXZ';
  rampGroup.rotation.y = yaw;
  rampGroup.rotation.x = -pitch;

  const roadMat = mats.registerRoadMaterial(mats.roadFlyover.clone());
  if (roadMat.map) {
    roadMat.map = roadMat.map.clone();
    roadMat.map.repeat.set(1, Math.max(1, slopeLen / 22));
    roadMat.map.needsUpdate = true;
  }
  if (roadMat.roughnessMap) {
    roadMat.roughnessMap = roadMat.roughnessMap.clone();
    roadMat.roughnessMap.repeat.set(1, Math.max(1, slopeLen / 22));
    roadMat.roughnessMap.needsUpdate = true;
  }
  if (roadMat.bumpMap) {
    roadMat.bumpMap = roadMat.bumpMap.clone();
    roadMat.bumpMap.repeat.set(1, Math.max(1, slopeLen / 22));
    roadMat.bumpMap.needsUpdate = true;
  }

  const deck = makeMesh(new THREE.BoxGeometry(width, thickness, slopeLen), roadMat, {
    edges: true,
    edgeAngle: 28,
  });
  deck.position.y = -thickness * 0.5;
  rampGroup.add(deck);
  walkableSurfaces.push(deck);

  // Jersey side barriers along ramp (solid guardrails + under-ramp OBB tags)
  for (const side of [-1, 1]) {
    const barrier = makeMesh(
      new THREE.BoxGeometry(0.65, 1.08, slopeLen),
      mats.concrete,
      { edges: true }
    );
    barrier.position.set(side * (width * 0.5 - 0.32), 0.54, 0);
    rampGroup.add(barrier);
  }

  rampGroup.userData.rampSpec = {
    x0,
    y0,
    z0,
    x1,
    y1,
    z1,
    width,
    horizLen,
  };

  return rampGroup;
}

/**
 * Highway directional gantry sign spanning a road.
 */
function createGantrySign(width, height, title, subtitle, bg, accent, mats) {
  const group = new THREE.Group();
  const frameH = height + 1.45;
  for (const side of [-1, 1]) {
    const post = makeMesh(new THREE.CylinderGeometry(0.24, 0.28, frameH, 8), mats.darkConcrete, {
      edges: true,
      solidCircle: 0.36,
    });
    post.position.set(side * (width * 0.5), frameH * 0.5, 0);
    group.add(post);
  }
  const beam = makeMesh(new THREE.BoxGeometry(width + 0.6, 0.42, 0.44), mats.darkConcrete, {
    edges: true,
  });
  beam.position.y = height + 1.38;
  group.add(beam);

  const signTex = createSignTexture(title, subtitle, bg, accent);
  const signMat = new THREE.MeshStandardMaterial({
    map: signTex,
    roughness: 0.48,
    emissive: new THREE.Color('#ffffff'),
    emissiveMap: signTex,
    emissiveIntensity: 0.14,
  });
  const board = makeMesh(new THREE.BoxGeometry(Math.min(width * 0.72, 11.5), 3.1, 0.3), signMat, {
    edges: true,
  });
  board.position.y = height - 0.35;
  group.add(board);
  return group;
}

/**
 * Streetlamp pole placeholder (batched into InstancedMesh poles/arms/bulbs/shafts).
 */
function createStreetLamp(mats, height = 8.5, doubleArm = false) {
  const group = new THREE.Group();
  group.userData.instancedProp = { kind: 'lamp', height, doubleArm };
  void mats;
  return group;
}

/**
 * Builds Silk Board Multi-Level Flyover (Level 1 ORR + Level 2 Hosur Rd + Connector Ramp).
 */
function buildSilkBoardFlyover(worldGroup, mats, walkableSurfaces) {
  const sb = new THREE.Group();
  sb.name = 'SilkBoardFlyover';
  const cx = -320;
  const cz = 0;

  // Level 1 East-West Deck (y = 7.5, x: -520 .. -120)
  const l1Deck = makeMesh(new THREE.BoxGeometry(400, 1.2, 16), mats.roadFlyover, {
    edges: true,
    solid: true,
  });
  l1Deck.position.set(cx, 7.5 - 0.6, cz);
  sb.add(l1Deck);
  walkableSurfaces.push(l1Deck);

  const northRail = makeMesh(new THREE.BoxGeometry(400, 1.15, 0.65), mats.concrete, {
    edges: true,
    solid: true,
  });
  northRail.position.set(cx, 7.5 + 0.57, cz - 7.68);
  sb.add(northRail);

  // South rail leaves a 14m opening at cx + 118..132 for the diagonal collector ramp
  const southRailW = makeMesh(new THREE.BoxGeometry(318, 1.15, 0.65), mats.concrete, {
    edges: true,
    solid: true,
  });
  southRailW.position.set(cx - 41, 7.5 + 0.57, cz + 7.68);
  sb.add(southRailW);

  const southRailE = makeMesh(new THREE.BoxGeometry(68, 1.15, 0.65), mats.concrete, {
    edges: true,
    solid: true,
  });
  southRailE.position.set(cx + 166, 7.5 + 0.57, cz + 7.68);
  sb.add(southRailE);

  // L1 West & East sloped ramps
  sb.add(
    createDrivableRamp(
      { x0: cx - 310, y0: 0.07, z0: cz, x1: cx - 200, y1: 7.5, z1: cz, width: 16 },
      mats,
      walkableSurfaces
    )
  );
  sb.add(
    createDrivableRamp(
      { x0: cx + 310, y0: 0.07, z0: cz, x1: cx + 200, y1: 7.5, z1: cz, width: 16 },
      mats,
      walkableSurfaces
    )
  );

  // L1 Sculpted Concrete Piers
  for (let px = cx - 180; px <= cx + 180; px += 45) {
    if (Math.abs(px - cx) < 22) continue;
    const pier = makeMesh(new THREE.CylinderGeometry(1.1, 1.35, 7.2, 8), mats.concrete, {
      edges: true,
      solid: true,
    });
    pier.position.set(px, 3.6, cz);
    sb.add(pier);

    const cap = makeMesh(new THREE.BoxGeometry(2.6, 1.0, 11.5), mats.darkConcrete, {
      edges: true,
      solid: true,
    });
    cap.position.set(px, 6.4, cz);
    sb.add(cap);
  }

  // Level 2 North-South Express Deck (y = 14.5, z: -190 .. +190)
  const l2Deck = makeMesh(new THREE.BoxGeometry(15, 1.25, 380), mats.roadFlyover, {
    edges: true,
    solid: true,
  });
  l2Deck.position.set(cx, 14.5 - 0.625, cz);
  sb.add(l2Deck);
  walkableSurfaces.push(l2Deck);

  for (const side of [-1, 1]) {
    const rail = makeMesh(new THREE.BoxGeometry(0.65, 1.18, 380), mats.concrete, {
      edges: true,
      solid: true,
    });
    rail.position.set(cx + side * 7.18, 14.5 + 0.59, cz);
    sb.add(rail);
  }

  // L2 North & South sloped ramps
  sb.add(
    createDrivableRamp(
      { x0: cx, y0: 0.07, z0: cz - 320, x1: cx, y1: 14.5, z1: cz - 190, width: 15 },
      mats,
      walkableSurfaces
    )
  );
  sb.add(
    createDrivableRamp(
      { x0: cx, y0: 0.07, z0: cz + 320, x1: cx, y1: 14.5, z1: cz + 190, width: 15 },
      mats,
      walkableSurfaces
    )
  );

  // Diagonal Collector Ramp connecting South Ground Plaza up to L1 Eastbound
  sb.add(
    createDrivableRamp(
      { x0: cx + 115, y0: 0.07, z0: cz + 115, x1: cx + 125, y1: 7.5, z1: cz + 8, width: 10 },
      mats,
      walkableSurfaces
    )
  );

  // L2 Towering Piers
  for (let pz = cz - 170; pz <= cz + 170; pz += 48) {
    if (Math.abs(pz - cz) < 20) continue;
    const pier = makeMesh(new THREE.CylinderGeometry(1.15, 1.45, 13.8, 8), mats.concrete, {
      edges: true,
      solid: true,
    });
    pier.position.set(cx, 6.9, pz);
    sb.add(pier);

    const cap = makeMesh(new THREE.BoxGeometry(10.5, 1.1, 2.6), mats.darkConcrete, {
      edges: true,
      solid: true,
    });
    cap.position.set(cx, 13.3, pz);
    sb.add(cap);
  }

  // Gantry signboards
  const gantryEast = createGantrySign(
    18,
    7.6,
    'SILK BOARD JN',
    'ORR -> INTEL · BELLANDUR · MARATHAHALLI',
    '#0b5d3f',
    '#ffd147',
    mats
  );
  gantryEast.position.set(cx + 150, 7.5, cz);
  gantryEast.rotation.y = Math.PI * 0.5;
  sb.add(gantryEast);

  const gantryNorth = createGantrySign(
    17,
    7.4,
    'HOSUR ELEVATED',
    'ELECTRONIC CITY  |  KORAMANGALA',
    '#0b5d3f',
    '#ffd147',
    mats
  );
  gantryNorth.position.set(cx, 14.5, cz + 115);
  sb.add(gantryNorth);

  // Flyover streetlamps
  for (let px = cx - 180; px <= cx + 180; px += 45) {
    const lamp = createStreetLamp(mats, 6.5, true);
    lamp.position.set(px, 7.5, cz + 7.5);
    sb.add(lamp);
  }

  worldGroup.add(sb);
}

/**
 * Builds Namma Metro elevated viaducts, stations & animated 3-car trains.
 */
function buildNammaMetro(worldGroup, mats) {
  const metroGroup = new THREE.Group();
  metroGroup.name = 'NammaMetro';
  const metroZ = -42;
  const deckY = 19.5;

  // Continuous concrete box-girder viaduct across the 2400m corridor
  const girder = makeMesh(new THREE.BoxGeometry(2280, 1.8, 10.5), mats.concrete, {
    edges: true,
    edgeAngle: 30,
    solid: true,
  });
  girder.position.set(0, deckY - 0.9, metroZ);
  metroGroup.add(girder);

  // Side parapet walls + third-rail track beds
  for (const side of [-1, 1]) {
    const wall = makeMesh(new THREE.BoxGeometry(2280, 1.0, 0.45), mats.creamWall, {
      edges: true,
      solid: true,
    });
    wall.position.set(0, deckY + 0.5, metroZ + side * 5.05);
    metroGroup.add(wall);
  }

  // Viaduct T-Piers (batched into InstancedMesh)
  for (let x = -1100; x <= 1100; x += 65) {
    // Keep clear of Hosur road lanes at x = -320
    if (Math.abs(x - -320) < 22) continue;
    const pierMarker = new THREE.Object3D();
    pierMarker.position.set(x, 0, metroZ);
    pierMarker.userData.instancedProp = { kind: 'metroPier', deckY };
    metroGroup.add(pierMarker);
  }

  // Elevated Metro Stations
  const stations = [
    { x: -245, title: 'SILK BOARD METRO', sub: 'YELLOW / BLUE LINE INTERCHANGE' },
    { x: 180, title: 'BELLANDUR METRO', sub: 'ORR TECH CORRIDOR' },
    { x: 560, title: 'MARATHAHALLI METRO', sub: 'ITPL / AECS LINK' },
  ];

  for (const st of stations) {
    const stGroup = new THREE.Group();
    stGroup.position.set(st.x, deckY, metroZ);

    const concourse = makeMesh(new THREE.BoxGeometry(78, 3.6, 16.5), mats.darkConcrete, {
      edges: true,
      solid: true,
    });
    concourse.position.y = -2.8;
    stGroup.add(concourse);

    const roof = makeMesh(new THREE.BoxGeometry(82, 0.85, 17.5), mats.metroPurple, {
      edges: true,
    });
    roof.position.y = 5.4;
    stGroup.add(roof);

    for (let sx = -32; sx <= 32; sx += 16) {
      for (const side of [-1, 1]) {
        const pillar = makeMesh(new THREE.BoxGeometry(0.65, 5.4, 0.65), mats.trussSteel);
        pillar.position.set(sx, 2.7, side * 7.8);
        stGroup.add(pillar);
      }
    }

    const stSign = createGantrySign(18, 4.5, st.title, st.sub, '#4e1f78', '#25e2cc', mats);
    stSign.position.set(0, 4.6, 8.8);
    stGroup.add(stSign);

    metroGroup.add(stGroup);
  }

  // Animated 3-Car Namma Metro Trains
  const trains = [];
  function createMetroTrain(dir) {
    const train = new THREE.Group();
    for (let c = -1; c <= 1; c++) {
      const car = new THREE.Group();
      car.position.x = c * 21.5;

      const body = makeMesh(new THREE.BoxGeometry(19.6, 3.3, 3.1), mats.metroWhite, {
        edges: true,
        hull: 0.035,
      });
      body.position.y = 1.9;
      car.add(body);

      const stripe = makeMesh(new THREE.BoxGeometry(19.7, 0.65, 3.18), mats.metroPurple);
      stripe.position.y = 1.35;
      car.add(stripe);

      const glassBand = makeMesh(new THREE.BoxGeometry(18.0, 1.05, 3.15), mats.glassIntel);
      glassBand.position.y = 2.35;
      car.add(glassBand);

      train.add(car);
    }

    // Nose headlights & taillights
    const headX = dir > 0 ? 31.4 : -31.4;
    const tailX = -headX;
    for (const zOff of [-0.9, 0.9]) {
      const headLamp = makeMesh(new THREE.BoxGeometry(0.25, 0.38, 0.48), mats.headlightGlow, {
        castShadow: false,
      });
      headLamp.position.set(headX, 1.25, zOff);
      train.add(headLamp);

      const tailLamp = makeMesh(new THREE.BoxGeometry(0.25, 0.35, 0.48), mats.taillightGlow, {
        castShadow: false,
      });
      tailLamp.position.set(tailX, 1.25, zOff);
      train.add(tailLamp);
    }
    return train;
  }

  const eastTrain = createMetroTrain(1);
  eastTrain.position.set(-480, deckY + 0.1, metroZ + 2.4);
  metroGroup.add(eastTrain);
  trains.push({ mesh: eastTrain, speed: 34, dir: 1 });

  const westTrain = createMetroTrain(-1);
  westTrain.position.set(540, deckY + 0.1, metroZ - 2.4);
  metroGroup.add(westTrain);
  trains.push({ mesh: westTrain, speed: 30, dir: -1 });

  worldGroup.add(metroGroup);
  return trains;
}

/**
 * Builds Bellandur Lake + storm-drain channels feeding from ORR.
 */
function buildBellandurLake(worldGroup, mats) {
  const lakeGroup = new THREE.Group();
  lakeGroup.name = 'BellandurLake';

  // Lake water basin
  const water = makeMesh(new THREE.PlaneGeometry(390, 410), mats.lakeWater, {
    castShadow: false,
    receiveShadow: true,
  });
  water.rotation.x = -Math.PI * 0.5;
  water.position.set(315, 0.18, 365);
  lakeGroup.add(water);

  // Shoreline foam ribbons hugging Bellandur Lake embankments
  const foamSpecs = [
    [315, 164.5, 388, 7, 0],
    [315, 565.5, 388, 7, 0],
    [124.5, 365, 408, 7, Math.PI * 0.5],
    [505.5, 365, 408, 7, Math.PI * 0.5],
  ];
  for (const [fx, fz, fw, fd, frot] of foamSpecs) {
    const foam = new THREE.Mesh(new THREE.PlaneGeometry(fw, fd), mats.shoreFoam);
    foam.rotation.x = -Math.PI * 0.5;
    foam.rotation.z = frot;
    foam.position.set(fx, 0.22, fz);
    lakeGroup.add(foam);
  }

  // Concrete / granite bund embankments around the lake
  const embankments = [
    [315, 1.0, 158, 404, 2.0, 10],
    [315, 1.0, 572, 404, 2.0, 10],
    [118, 1.0, 365, 10, 2.0, 424],
    [512, 1.0, 365, 10, 2.0, 424],
  ];
  for (const [ex, ey, ez, ew, eh, ed] of embankments) {
    const bund = makeMesh(new THREE.BoxGeometry(ew, eh, ed), mats.greyStone, {
      edges: true,
      solid: true,
    });
    bund.position.set(ex, ey, ez);
    lakeGroup.add(bund);
  }

  // Storm-drain channels feeding Bellandur Lake from ORR
  for (const dx of [220, 395]) {
    const drainWater = makeMesh(new THREE.PlaneGeometry(9, 145), mats.drainWater, {
      castShadow: false,
    });
    drainWater.rotation.x = -Math.PI * 0.5;
    drainWater.position.set(dx, 0.14, 86);
    lakeGroup.add(drainWater);

    for (const side of [-1, 1]) {
      const wall = makeMesh(new THREE.BoxGeometry(1.1, 1.3, 146), mats.darkConcrete, {
        edges: true,
      });
      wall.position.set(dx + side * 5.1, 0.65, 86);
      lakeGroup.add(wall);
    }
  }

  // Lakeside trees & walkway promenade
  for (let lz = 185; lz <= 540; lz += 55) {
    const tree = createCanopyTree(mats, 1.1);
    tree.position.set(106, 0, lz);
    lakeGroup.add(tree);
  }
  for (let lx = 145; lx <= 485; lx += 65) {
    const palm = createPalmTree(mats, 10.5, lx);
    palm.position.set(lx, 0, 148);
    lakeGroup.add(palm);
  }

  worldGroup.add(lakeGroup);
}

/**
 * Builds CMR Institute of Technology (CMRIT, AECS Layout):
 * - Cream-and-sandstone entrance arch + white gates + flanking palms
 * - Teal 3D "CMRIT" letters + blue swan emblem
 * - 4-story white-and-tan academic wings + curved brown central rotunda
 * - Red-earth sports ground with goalposts
 * - Covered truss auditorium pavilion + parked yellow college buses
 */
function buildCMRITCampus(worldGroup, mats, walkableSurfaces) {
  const cmrit = new THREE.Group();
  cmrit.name = 'CMRITCampus';
  const cx = 460;
  const cz = -620;
  cmrit.position.set(cx, 0, cz);

  // Campus paved quadrangle base
  const plaza = makeMesh(new THREE.BoxGeometry(310, 0.16, 290), mats.sidewalk, {
    castShadow: false,
    edges: true,
  });
  plaza.position.set(0, 0.08, 0);
  cmrit.add(plaza);
  walkableSurfaces.push(plaza);

  // 1. Cream-and-sandstone entrance arch facing South onto AECS Layout road (local z = +145)
  const archGroup = new THREE.Group();
  archGroup.position.set(0, 0, 142);

  for (const side of [-1, 1]) {
    const pier = makeMesh(new THREE.BoxGeometry(3.8, 9.6, 3.6), mats.sandstone, {
      edges: true,
      solid: true,
    });
    pier.position.set(side * 12, 4.8, 0);
    archGroup.add(pier);

    const creamCap = makeMesh(new THREE.BoxGeometry(4.6, 1.3, 4.4), mats.creamWall, {
      edges: true,
    });
    creamCap.position.set(side * 12, 9.6, 0);
    archGroup.add(creamCap);

    // White slatted open entrance gates
    const gate = makeMesh(new THREE.BoxGeometry(8.5, 4.2, 0.35), mats.creamWall, {
      edges: true,
      solid: true,
    });
    gate.position.set(side * 8.2, 2.2, 2.2);
    gate.rotation.y = side * -0.55;
    archGroup.add(gate);

    // Flanking campus perimeter walls
    const wall = makeMesh(new THREE.BoxGeometry(92, 3.0, 0.9), mats.creamWall, {
      edges: true,
      solid: true,
    });
    wall.position.set(side * 60, 1.5, 0);
    archGroup.add(wall);

    // Flanking palm trees outside arch
    for (let p = 0; p < 3; p++) {
      const palm = createPalmTree(mats, 11.5 + p * 0.8, p + side * 3);
      palm.position.set(side * (18 + p * 12), 0, 7);
      archGroup.add(palm);
    }
  }

  // Arch lintel & sandstone pediment
  const lintel = makeMesh(new THREE.BoxGeometry(28, 3.2, 3.8), mats.creamWall, { edges: true });
  lintel.position.set(0, 10.6, 0);
  archGroup.add(lintel);

  const pediment = makeMesh(new THREE.BoxGeometry(18, 2.4, 4.2), mats.sandstone, { edges: true });
  pediment.position.set(0, 13.0, 0);
  archGroup.add(pediment);

  // Teal 3D "CMRIT" letters on arch
  const cmritLetters = create3DWord('CMRIT', 2.4, 0.65, mats.cmritTeal, true);
  cmritLetters.position.set(-2.5, 9.5, 2.25);
  archGroup.add(cmritLetters);

  // Sculpted Blue Swan Emblem next to CMRIT letters
  const swanGroup = new THREE.Group();
  swanGroup.position.set(8.8, 10.7, 2.35);
  const swanBody = makeMesh(new THREE.SphereGeometry(0.95, 10, 8), mats.cmritSwanBlue, {
    hull: 0.05,
  });
  swanBody.scale.set(1.3, 0.72, 0.55);
  swanGroup.add(swanBody);

  const swanNeck = makeMesh(new THREE.CylinderGeometry(0.18, 0.28, 1.5, 7), mats.cmritSwanBlue, {
    hull: 0.04,
  });
  swanNeck.position.set(0.85, 0.72, 0);
  swanNeck.rotation.z = -0.35;
  swanGroup.add(swanNeck);

  const swanWing = makeMesh(new THREE.ConeGeometry(0.65, 1.55, 5), mats.cmritSwanBlue, {
    hull: 0.04,
  });
  swanWing.position.set(-0.35, 0.68, 0.12);
  swanWing.rotation.z = 0.78;
  swanGroup.add(swanWing);
  archGroup.add(swanGroup);

  cmrit.add(archGroup);

  // 2. Curved Brown Central Rotunda
  const rotunda = new THREE.Group();
  rotunda.position.set(0, 0, 26);

  const rotBase = makeMesh(new THREE.CylinderGeometry(17.5, 18.2, 16.5, 24), mats.brownRotunda, {
    edges: true,
    edgeAngle: 35,
    solid: true,
  });
  rotBase.position.y = 8.25;
  rotunda.add(rotBase);

  // Glass radial ribbon windows on rotunda
  for (let tier = 0; tier < 3; tier++) {
    const band = makeMesh(
      new THREE.CylinderGeometry(17.75, 17.75, 2.4, 24),
      mats.glassIT,
      { castShadow: false }
    );
    band.position.y = 4.2 + tier * 4.5;
    rotunda.add(band);
  }

  const rotCornice = makeMesh(new THREE.CylinderGeometry(19.2, 18.4, 1.6, 24), mats.creamWall, {
    edges: true,
  });
  rotCornice.position.y = 17.0;
  rotunda.add(rotCornice);

  const rotDome = makeMesh(
    new THREE.SphereGeometry(14.2, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
    mats.sandstone,
    { hull: 0.08 }
  );
  rotDome.scale.set(1, 0.55, 1);
  rotDome.position.y = 17.6;
  rotunda.add(rotDome);

  // Grand entrance porch steps
  const porch = makeMesh(new THREE.BoxGeometry(16, 4.6, 8), mats.creamWall, {
    edges: true,
    solid: true,
  });
  porch.position.set(0, 2.3, 18);
  rotunda.add(porch);

  cmrit.add(rotunda);

  // 3. 4-Story White-and-Tan Academic Wings (West & East + Rear North Wing)
  function createAcademicWing(w, d, stories = 4) {
    const wing = new THREE.Group();
    const floorH = 4.2;
    const totalH = stories * floorH;

    const core = makeMesh(new THREE.BoxGeometry(w, totalH, d), mats.creamWall, {
      edges: true,
      solid: true,
    });
    core.position.y = totalH * 0.5;
    wing.add(core);

    // Tan sandstone vertical pilasters & horizontal chajja bands
    for (let s = 1; s <= stories; s++) {
      const band = makeMesh(new THREE.BoxGeometry(w + 0.9, 0.55, d + 0.9), mats.sandstone, {
        edges: true,
      });
      band.position.y = s * floorH;
      wing.add(band);
    }

    const glassWrap = makeMesh(new THREE.BoxGeometry(w + 0.25, totalH - 2.2, d - 3.5), mats.glassIT);
    glassWrap.position.y = totalH * 0.5 + 0.4;
    wing.add(glassWrap);

    return wing;
  }

  const westWing = createAcademicWing(56, 22, 4);
  westWing.position.set(-54, 0, 12);
  cmrit.add(westWing);

  const eastWing = createAcademicWing(56, 22, 4);
  eastWing.position.set(54, 0, 12);
  cmrit.add(eastWing);

  const northWing = createAcademicWing(94, 22, 4);
  northWing.position.set(0, 0, -46);
  cmrit.add(northWing);

  // 4. Red-Earth Sports Ground with Football Goalposts
  const sportsGroup = new THREE.Group();
  sportsGroup.position.set(-82, 0.14, -95);
  const pitch = makeMesh(new THREE.BoxGeometry(92, 0.2, 58), mats.redGround, {
    castShadow: false,
    edges: true,
  });
  sportsGroup.add(pitch);
  walkableSurfaces.push(pitch);

  for (const gx of [-39, 39]) {
    for (const gz of [-3.6, 3.6]) {
      const post = makeMesh(new THREE.CylinderGeometry(0.12, 0.12, 2.7, 6), mats.creamWall);
      post.position.set(gx, 1.35, gz);
      sportsGroup.add(post);
    }
    const crossbar = makeMesh(new THREE.CylinderGeometry(0.12, 0.12, 7.4, 6), mats.creamWall);
    crossbar.rotation.x = Math.PI * 0.5;
    crossbar.position.set(gx, 2.7, 0);
    sportsGroup.add(crossbar);
  }
  cmrit.add(sportsGroup);

  // 5. Covered Truss Auditorium Pavilion
  const audi = new THREE.Group();
  audi.position.set(82, 0, -92);
  const stagePlinth = makeMesh(new THREE.BoxGeometry(44, 1.2, 32), mats.sandstone, {
    edges: true,
    solid: true,
  });
  stagePlinth.position.y = 0.6;
  audi.add(stagePlinth);

  for (const ax of [-19, -6, 6, 19]) {
    for (const az of [-13, 13]) {
      const col = makeMesh(new THREE.CylinderGeometry(0.35, 0.42, 9.5, 8), mats.trussSteel, {
        edges: true,
        solidCircle: 0.46,
      });
      col.position.set(ax, 5.2, az);
      audi.add(col);
    }
  }
  // Pitched truss canopy + lattice crossbeams
  const roofLeft = makeMesh(new THREE.BoxGeometry(47, 0.45, 18), mats.cmritTeal, { edges: true });
  roofLeft.position.set(0, 11.2, -8.2);
  roofLeft.rotation.x = 0.22;
  audi.add(roofLeft);

  const roofRight = makeMesh(new THREE.BoxGeometry(47, 0.45, 18), mats.cmritTeal, { edges: true });
  roofRight.position.set(0, 11.2, 8.2);
  roofRight.rotation.x = -0.22;
  audi.add(roofRight);

  for (let tx = -19; tx <= 19; tx += 9.5) {
    const truss = makeMesh(new THREE.BoxGeometry(0.4, 0.4, 28), mats.trussSteel, { edges: true });
    truss.position.set(tx, 9.6, 0);
    audi.add(truss);
  }
  cmrit.add(audi);

  // 6. Parked Yellow CMRIT College Buses (solid OBB colliders)
  for (let b = 0; b < 4; b++) {
    const bus = createStyledBus(mats.yellowBus, mats);
    bus.position.set(-108 + b * 14, 0.16, 86);
    bus.rotation.y = Math.PI * 0.08;
    bus.userData.solidOBB = { halfW: 1.4, halfL: 4.65, minY: 0, maxY: 3.3 };
    cmrit.add(bus);
  }

  worldGroup.add(cmrit);
}

/**
 * Builds Intel Bengaluru Campus (ORR):
 * - Grey-stone perimeter wall with silver/blue Intel emblem plaque
 * - Twin 6-story glass-and-grey R&D towers + lit entrance canopy
 * - Vertical "Innovation Accelerated" banners
 * - Circular roundabout lawn with glowing white 3D "intel" block letters
 * - Low-rise Intel-blue-trimmed wing with rooftop helipad
 */
function buildIntelCampus(worldGroup, mats, walkableSurfaces) {
  const intel = new THREE.Group();
  intel.name = 'IntelBengaluruCampus';
  intel.position.set(0, 0, 175);

  const campusDeck = makeMesh(new THREE.BoxGeometry(250, 0.18, 280), mats.urbanPlaza, {
    castShadow: false,
    edges: true,
  });
  campusDeck.position.set(0, 0.09, 0);
  intel.add(campusDeck);
  walkableSurfaces.push(campusDeck);

  // 1. Grey-stone Perimeter Wall along ORR (local z = -136) + Intel Emblem Plaque
  for (const side of [-1, 1]) {
    const frontWall = makeMesh(new THREE.BoxGeometry(92, 3.4, 1.2), mats.greyStone, {
      edges: true,
      solid: true,
    });
    frontWall.position.set(side * 72, 1.7, -136);
    intel.add(frontWall);

    const sideWall = makeMesh(new THREE.BoxGeometry(1.2, 3.2, 274), mats.greyStone, {
      edges: true,
      solid: true,
    });
    sideWall.position.set(side * 124, 1.6, 0);
    intel.add(sideWall);
  }
  const backWall = makeMesh(new THREE.BoxGeometry(248, 3.2, 1.2), mats.greyStone, {
    edges: true,
    solid: true,
  });
  backWall.position.set(0, 1.6, 136);
  intel.add(backWall);

  // Silver/blue Intel emblem plaque on monument entrance pylon
  const plaquePillar = makeMesh(new THREE.BoxGeometry(12, 5.2, 1.6), mats.greyStone, {
    edges: true,
    solid: true,
  });
  plaquePillar.position.set(-22, 2.6, -136);
  intel.add(plaquePillar);

  const plaqueTex = createSignTexture(
    'intel.',
    'BENGALURU R&D CAMPUS · ORR',
    '#0f2f4f',
    '#00c7fd'
  );
  const plaque = makeMesh(
    new THREE.BoxGeometry(9.2, 3.2, 0.25),
    new THREE.MeshStandardMaterial({
      map: plaqueTex,
      roughness: 0.25,
      metalness: 0.6,
      emissive: new THREE.Color('#00a6ff'),
      emissiveMap: plaqueTex,
      emissiveIntensity: 0.35,
    }),
    { edges: true }
  );
  plaque.position.set(-22, 2.9, -137);
  intel.add(plaque);

  // 2. Circular Roundabout Lawn + Glowing White 3D "intel" Block Letters
  const roundabout = new THREE.Group();
  roundabout.position.set(0, 0.2, -82);

  const curb = makeMesh(new THREE.CylinderGeometry(20, 21, 0.75, 28), mats.greyStone, {
    edges: true,
    solid: true,
  });
  curb.position.y = 0.38;
  roundabout.add(curb);

  const lawn = makeMesh(new THREE.CylinderGeometry(18.8, 18.8, 0.85, 28), mats.groundEarth, {
    castShadow: false,
  });
  lawn.position.y = 0.42;
  roundabout.add(lawn);

  const intel3D = create3DWord('intel', 4.6, 1.35, mats.intelCyanGlow, true);
  intel3D.position.set(0, 1.2, 0);
  intel3D.rotation.y = Math.PI; // Facing ORR north entrance
  roundabout.add(intel3D);

  for (let a = 0; a < 6; a++) {
    const ang = (a / 6) * Math.PI * 2;
    const palm = createPalmTree(mats, 8.8, a + 10);
    palm.position.set(Math.cos(ang) * 14.2, 0.6, Math.sin(ang) * 14.2);
    roundabout.add(palm);
  }
  intel.add(roundabout);

  // 3. Twin 6-Story Glass-and-Grey R&D Towers
  function createIntelTower(xPos) {
    const tower = new THREE.Group();
    tower.position.set(xPos, 0, 10);

    // 6 stories (~28m) stepped curtain-wall tower
    const mainBody = makeMesh(new THREE.BoxGeometry(44, 27, 36), mats.glassIntel, {
      edges: true,
      solid: true,
    });
    mainBody.position.y = 13.5;
    tower.add(mainBody);

    // Grey architectural structural fins & podium
    const podium = makeMesh(new THREE.BoxGeometry(48, 5.2, 40), mats.greyStone, {
      edges: true,
      solid: true,
    });
    podium.position.y = 2.6;
    tower.add(podium);

    for (const fx of [-22.4, 0, 22.4]) {
      const fin = makeMesh(new THREE.BoxGeometry(1.6, 28, 37.5), mats.greyStone, { edges: true });
      fin.position.set(fx, 14, 0);
      tower.add(fin);
    }

    // Intel blue crown accent & penthouse
    const crown = makeMesh(new THREE.BoxGeometry(45.5, 1.6, 37.5), mats.intelBlue, { edges: true });
    crown.position.y = 27.8;
    tower.add(crown);

    const mech = makeMesh(new THREE.BoxGeometry(22, 3.6, 16), mats.darkConcrete, { edges: true });
    mech.position.y = 30.2;
    tower.add(mech);

    return tower;
  }

  intel.add(createIntelTower(-52));
  intel.add(createIntelTower(52));

  // 4. Lit Entrance Canopy connecting the twin towers
  const canopy = new THREE.Group();
  canopy.position.set(0, 0, 2);

  const canopyDeck = makeMesh(new THREE.BoxGeometry(64, 1.1, 24), mats.greyStone, { edges: true });
  canopyDeck.position.y = 8.4;
  canopy.add(canopyDeck);

  const canopyLightStrip = makeMesh(new THREE.BoxGeometry(60, 0.35, 20), mats.intelCyanGlow, {
    castShadow: false,
  });
  canopyLightStrip.position.y = 7.8;
  canopy.add(canopyLightStrip);

  for (const cx of [-22, 22]) {
    for (const cz of [-9, 9]) {
      const col = makeMesh(new THREE.CylinderGeometry(0.45, 0.55, 8.2, 8), mats.trussSteel, {
        edges: true,
        solidCircle: 0.58,
      });
      col.position.set(cx, 4.1, cz);
      canopy.add(col);
    }
  }
  intel.add(canopy);

  // 5. Vertical "Innovation Accelerated" Banners
  const bannerTex = createIntelBannerTexture();
  const bannerMat = new THREE.MeshStandardMaterial({
    map: bannerTex,
    roughness: 0.38,
    emissive: new THREE.Color('#2bb8ff'),
    emissiveMap: bannerTex,
    emissiveIntensity: 0.35,
  });
  for (const bx of [-34, -14, 14, 34]) {
    const pylon = makeMesh(new THREE.BoxGeometry(3.6, 16.5, 0.65), mats.darkConcrete, {
      edges: true,
      solid: true,
    });
    pylon.position.set(bx, 8.25, -18);
    intel.add(pylon);

    const banner = makeMesh(new THREE.BoxGeometry(3.1, 14.5, 0.8), bannerMat, { edges: true });
    banner.position.set(bx, 8.4, -18);
    intel.add(banner);
  }

  // 6. Low-Rise Intel-Blue-Trimmed Wing with Rooftop Helipad
  const lowWing = new THREE.Group();
  lowWing.position.set(0, 0, 82);

  const wingBody = makeMesh(new THREE.BoxGeometry(68, 9.5, 44), mats.greyStone, {
    edges: true,
    solid: true,
  });
  wingBody.position.y = 4.75;
  lowWing.add(wingBody);

  const blueTrim = makeMesh(new THREE.BoxGeometry(69.5, 1.4, 45.5), mats.intelBlue, {
    edges: true,
  });
  blueTrim.position.y = 9.4;
  lowWing.add(blueTrim);

  const helipadTex = createHelipadTexture();
  const helipadMat = new THREE.MeshStandardMaterial({
    map: helipadTex,
    roughness: 0.55,
    emissive: new THREE.Color('#ffd56b'),
    emissiveMap: helipadTex,
    emissiveIntensity: 0.18,
  });
  const helipad = makeMesh(new THREE.CylinderGeometry(13.5, 14.0, 0.55, 24), helipadMat, {
    edges: true,
  });
  helipad.position.y = 10.35;
  lowWing.add(helipad);
  walkableSurfaces.push(helipad);

  // Perimeter helipad beacons
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const beacon = makeMesh(new THREE.BoxGeometry(0.45, 0.35, 0.45), mats.lampGlow, {
      castShadow: false,
    });
    beacon.position.set(Math.cos(ang) * 13.0, 10.75, Math.sin(ang) * 13.0);
    lowWing.add(beacon);
  }
  intel.add(lowWing);

  // Walkable East Courtyard Access Ramp + Skywalk Bridge up to the Intel Helipad
  const heliRamp = createDrivableRamp(
    { x0: 88, y0: 0.18, z0: 3, x1: 88, y1: 10.62, z1: 82, width: 7.2 },
    mats,
    walkableSurfaces
  );
  intel.add(heliRamp);

  const heliBridge = makeMesh(new THREE.BoxGeometry(80, 0.85, 7.2), mats.greyStone, {
    edges: true,
    solid: true,
  });
  heliBridge.position.set(52, 10.62 - 0.425, 82);
  intel.add(heliBridge);
  walkableSurfaces.push(heliBridge);

  for (const side of [-1, 1]) {
    const bRail = makeMesh(new THREE.BoxGeometry(78, 1.05, 0.5), mats.concrete, {
      edges: true,
      solid: true,
    });
    bRail.position.set(51, 10.62 + 0.52, 82 + side * 3.35);
    intel.add(bRail);
  }

  worldGroup.add(intel);
}

/**
 * Shared geometry & material pool for ambient traffic (cars, autos, BMTC buses).
 */
let _trafficShared = null;
function getTrafficShared(mats) {
  if (_trafficShared) return _trafficShared;
  _trafficShared = {
    carChassisGeo: new THREE.BoxGeometry(2.05, 0.8, 4.4),
    carCabinGeo: new THREE.BoxGeometry(1.78, 0.72, 2.2),
    carWheelGeo: new THREE.CylinderGeometry(0.36, 0.36, 0.28, 8),
    autoLowerGeo: new THREE.BoxGeometry(1.45, 0.75, 2.55),
    autoCanopyGeo: new THREE.BoxGeometry(1.42, 0.9, 2.1),
    autoGlassGeo: new THREE.BoxGeometry(1.22, 0.52, 0.14),
    autoWheelGeo: new THREE.CylinderGeometry(0.26, 0.26, 0.22, 8),
    busShellGeo: new THREE.BoxGeometry(2.65, 2.65, 9.2),
    busWinGeo: new THREE.BoxGeometry(2.7, 0.95, 7.9),
    busRoofGeo: new THREE.BoxGeometry(2.5, 0.25, 8.8),
    busWheelGeo: new THREE.CylinderGeometry(0.48, 0.48, 0.34, 8),
  };
  void mats;
  return _trafficShared;
}

/**
 * Stylized Bengaluru Vehicles (Car, Yellow-Green Auto-Rickshaw, BMTC / School Bus)
 * sharing pooled BufferGeometry and cached Material instances.
 */
function createStyledCar(colorHex, mats) {
  const sh = getTrafficShared(mats);
  const car = new THREE.Group();
  const bodyMat = mats.getSharedToon(colorHex);

  const chassis = makeMesh(sh.carChassisGeo, bodyMat, { edges: true });
  chassis.position.y = 0.65;
  car.add(chassis);

  const cabin = makeMesh(sh.carCabinGeo, mats.glassIT);
  cabin.position.set(0, 1.38, -0.15);
  car.add(cabin);

  for (const wx of [-0.95, 0.95]) {
    for (const wz of [-1.35, 1.35]) {
      const wheel = new THREE.Mesh(sh.carWheelGeo, mats.darkConcrete);
      wheel.rotation.z = Math.PI * 0.5;
      wheel.position.set(wx, 0.36, wz);
      car.add(wheel);
    }
  }
  return car;
}

function createAutoRickshaw(mats) {
  const sh = getTrafficShared(mats);
  const auto = new THREE.Group();
  const lower = makeMesh(sh.autoLowerGeo, mats.autoGreen, { edges: true });
  lower.position.y = 0.6;
  auto.add(lower);

  const canopy = makeMesh(sh.autoCanopyGeo, mats.yellowBus, { edges: true });
  canopy.position.set(0, 1.38, -0.1);
  auto.add(canopy);

  const windshield = new THREE.Mesh(sh.autoGlassGeo, mats.glassIT);
  windshield.position.set(0, 1.25, 1.05);
  windshield.rotation.x = -0.25;
  auto.add(windshield);

  const frontWheel = new THREE.Mesh(sh.autoWheelGeo, mats.darkConcrete);
  frontWheel.rotation.z = Math.PI * 0.5;
  frontWheel.position.set(0, 0.25, 1.05);
  auto.add(frontWheel);

  for (const wx of [-0.68, 0.68]) {
    const rw = new THREE.Mesh(sh.autoWheelGeo, mats.darkConcrete);
    rw.rotation.z = Math.PI * 0.5;
    rw.position.set(wx, 0.26, -0.95);
    auto.add(rw);
  }
  return auto;
}

function createStyledBus(bodyMat, mats) {
  const sh = getTrafficShared(mats);
  const bus = new THREE.Group();
  const shell = makeMesh(sh.busShellGeo, bodyMat, { edges: true });
  shell.position.y = 1.65;
  bus.add(shell);

  const winBand = new THREE.Mesh(sh.busWinGeo, mats.glassIT);
  winBand.position.set(0, 2.15, 0.15);
  bus.add(winBand);

  const roof = makeMesh(sh.busRoofGeo, mats.creamWall);
  roof.position.y = 3.05;
  bus.add(roof);

  for (const wx of [-1.25, 1.25]) {
    for (const wz of [-2.8, 2.8]) {
      const wheel = new THREE.Mesh(sh.busWheelGeo, mats.darkConcrete);
      wheel.rotation.z = Math.PI * 0.5;
      wheel.position.set(wx, 0.48, wz);
      bus.add(wheel);
    }
  }
  return bus;
}

/**
 * Stylized Bengaluru Police Hoysala Patrol SUV, ICU Ambulance, and Fire Tender builders.
 */
function createHoysalaSUV(mats, flashingLightBars) {
  const suv = new THREE.Group();
  const whiteMat = mats.makeToon({ color: 0xf4f7fb });
  const policeBlue = mats.makeToon({ color: 0x0f3b8c });

  const lower = makeMesh(new THREE.BoxGeometry(2.15, 0.85, 4.55), whiteMat, {
    edges: true,
    hull: 0.035,
  });
  lower.position.y = 0.72;
  suv.add(lower);

  const stripe = makeMesh(new THREE.BoxGeometry(2.19, 0.28, 4.58), policeBlue);
  stripe.position.y = 0.84;
  suv.add(stripe);

  const cabin = makeMesh(new THREE.BoxGeometry(1.9, 0.75, 2.5), mats.glassIT, {
    edges: true,
    hull: 0.03,
  });
  cabin.position.set(0, 1.48, -0.15);
  suv.add(cabin);

  const roofCap = makeMesh(new THREE.BoxGeometry(1.86, 0.14, 2.4), policeBlue, { edges: true });
  roofCap.position.set(0, 1.88, -0.15);
  suv.add(roofCap);

  const redMat = new THREE.MeshStandardMaterial({
    color: 0xff2233,
    emissive: new THREE.Color('#ff1828'),
    emissiveIntensity: 2.0,
  });
  const blueMat = new THREE.MeshStandardMaterial({
    color: 0x1e88ff,
    emissive: new THREE.Color('#009dff'),
    emissiveIntensity: 2.0,
  });
  const barL = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.2, 0.34), redMat);
  barL.position.set(-0.32, 2.04, -0.1);
  const barR = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.2, 0.34), blueMat);
  barR.position.set(0.32, 2.04, -0.1);
  suv.add(barL, barR);
  flashingLightBars.push({ redMat, blueMat, phase: flashingLightBars.length * 1.1 });

  for (const wx of [-1.02, 1.02]) {
    for (const wz of [-1.38, 1.38]) {
      const wheel = makeMesh(new THREE.CylinderGeometry(0.4, 0.4, 0.3, 10), mats.darkConcrete);
      wheel.rotation.z = Math.PI * 0.5;
      wheel.position.set(wx, 0.4, wz);
      suv.add(wheel);
    }
  }
  suv.userData.solidOBB = { halfW: 1.18, halfL: 2.38, minY: 0, maxY: 2.15 };
  return suv;
}

function createEmergencyAmbulance(mats, flashingLightBars) {
  const amb = new THREE.Group();
  const whiteMat = mats.makeToon({ color: 0xf7fbff });
  const tealMat = mats.makeToon({ color: 0x0b7b85 });
  const redCrossMat = mats.makeToon({ color: 0xe82838 });

  const box = makeMesh(new THREE.BoxGeometry(2.3, 1.85, 4.9), whiteMat, {
    edges: true,
    hull: 0.035,
  });
  box.position.y = 1.28;
  amb.add(box);

  const stripe = makeMesh(new THREE.BoxGeometry(2.34, 0.3, 4.94), redCrossMat);
  stripe.position.y = 1.02;
  amb.add(stripe);

  const glass = makeMesh(new THREE.BoxGeometry(1.92, 0.65, 0.25), mats.glassIT);
  glass.position.set(0, 1.6, 2.38);
  amb.add(glass);

  // Side red cross emblems
  for (const sx of [-1.18, 1.18]) {
    const crossV = makeMesh(new THREE.BoxGeometry(0.06, 0.68, 0.22), redCrossMat);
    crossV.position.set(sx, 1.56, -0.4);
    const crossH = makeMesh(new THREE.BoxGeometry(0.06, 0.22, 0.68), redCrossMat);
    crossH.position.set(sx, 1.56, -0.4);
    amb.add(crossV, crossH);
  }

  const redMat = new THREE.MeshStandardMaterial({
    color: 0xff2233,
    emissive: new THREE.Color('#ff1828'),
    emissiveIntensity: 2.2,
  });
  const blueMat = new THREE.MeshStandardMaterial({
    color: 0x2299ff,
    emissive: new THREE.Color('#00b0ff'),
    emissiveIntensity: 2.2,
  });
  const bL = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.24, 0.38), redMat);
  bL.position.set(-0.4, 2.32, 1.5);
  const bR = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.24, 0.38), blueMat);
  bR.position.set(0.4, 2.32, 1.5);
  const bRear = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.2, 0.25), tealMat);
  bRear.position.set(0, 2.3, -2.1);
  amb.add(bL, bR, bRear);
  flashingLightBars.push({ redMat, blueMat, phase: flashingLightBars.length * 1.4 });

  for (const wx of [-1.1, 1.1]) {
    for (const wz of [-1.55, 1.55]) {
      const wheel = makeMesh(new THREE.CylinderGeometry(0.42, 0.42, 0.3, 10), mats.darkConcrete);
      wheel.rotation.z = Math.PI * 0.5;
      wheel.position.set(wx, 0.42, wz);
      amb.add(wheel);
    }
  }
  amb.userData.solidOBB = { halfW: 1.25, halfL: 2.55, minY: 0, maxY: 2.45 };
  return amb;
}

function createFireTender(mats, flashingLightBars) {
  const truck = new THREE.Group();
  const fireRed = mats.makeToon({ color: 0xd92626 });
  const silverSteel = mats.makeToon({ color: 0xc2ccd8 });
  const creamWhite = mats.makeToon({ color: 0xf4f6f9 });

  const hull = makeMesh(new THREE.BoxGeometry(2.65, 2.15, 8.6), fireRed, {
    edges: true,
    hull: 0.04,
  });
  hull.position.y = 1.55;
  truck.add(hull);

  // Silver pump/hose lockers along sides
  const pumpPanel = makeMesh(new THREE.BoxGeometry(2.7, 1.0, 4.4), silverSteel, { edges: true });
  pumpPanel.position.set(0, 1.3, -1.1);
  truck.add(pumpPanel);

  // White front cab stripe + windshield
  const cabGlass = makeMesh(new THREE.BoxGeometry(2.35, 0.78, 0.25), mats.glassIT);
  cabGlass.position.set(0, 2.02, 4.22);
  const stripe = makeMesh(new THREE.BoxGeometry(2.7, 0.28, 8.65), creamWhite);
  stripe.position.y = 1.1;
  truck.add(cabGlass, stripe);

  // Rooftop extension ladder assembly
  const ladder = makeMesh(new THREE.BoxGeometry(0.95, 0.28, 6.2), silverSteel, { edges: true });
  ladder.position.set(-0.35, 2.8, -0.9);
  const hoseReel = makeMesh(new THREE.CylinderGeometry(0.42, 0.42, 0.65, 10), mats.yellowBus, {
    edges: true,
  });
  hoseReel.rotation.z = Math.PI * 0.5;
  hoseReel.position.set(0.65, 2.95, -2.5);
  truck.add(ladder, hoseReel);

  const redMat = new THREE.MeshStandardMaterial({
    color: 0xff2222,
    emissive: new THREE.Color('#ff1111'),
    emissiveIntensity: 2.2,
  });
  const blueMat = new THREE.MeshStandardMaterial({
    color: 0xffaa00,
    emissive: new THREE.Color('#ff9900'),
    emissiveIntensity: 2.0,
  });
  const bL = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.24, 0.35), redMat);
  bL.position.set(-0.55, 2.75, 3.65);
  const bR = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.24, 0.35), blueMat);
  bR.position.set(0.55, 2.75, 3.65);
  truck.add(bL, bR);
  flashingLightBars.push({ redMat, blueMat, phase: flashingLightBars.length * 0.9 });

  for (const wx of [-1.28, 1.28]) {
    for (const wz of [-2.9, -0.5, 2.95]) {
      const wheel = makeMesh(new THREE.CylinderGeometry(0.48, 0.48, 0.34, 10), mats.darkConcrete);
      wheel.rotation.z = Math.PI * 0.5;
      wheel.position.set(wx, 0.48, wz);
      truck.add(wheel);
    }
  }
  truck.userData.solidOBB = { halfW: 1.42, halfL: 4.4, minY: 0, maxY: 3.1 };
  return truck;
}

/**
 * Landmark (a): Bengaluru Traffic & Law Enforcement Station (ORR North, x=165, z=-92).
 */
function buildPoliceStation(worldGroup, mats, walkableSurfaces, flashingLightBars) {
  const st = new THREE.Group();
  st.name = 'BengaluruPoliceStation';
  st.position.set(165, 0, -92);

  const blueMat = mats.makeToon({ color: 0x1347a8 });
  const navyTrim = mats.makeToon({ color: 0x0b2559 });
  const goldMat = mats.makeToon({ color: 0xf4c430 });

  const plaza = makeMesh(new THREE.BoxGeometry(72, 0.16, 48), mats.urbanPlaza, {
    castShadow: false,
    edges: true,
  });
  plaza.position.y = 0.08;
  st.add(plaza);
  walkableSurfaces.push(plaza);

  // Driveway apron linking South to ORR edge
  const apron = makeMesh(new THREE.BoxGeometry(28, 0.14, 34), mats.roadFlyover, {
    castShadow: false,
  });
  apron.position.set(0, 0.07, 40);
  st.add(apron);
  walkableSurfaces.push(apron);

  // Main 2-story precinct building
  const body = makeMesh(new THREE.BoxGeometry(36, 10.2, 18), mats.creamWall, {
    edges: true,
    solid: true,
  });
  body.position.set(0, 5.1, -9);
  st.add(body);

  const blueBand = makeMesh(new THREE.BoxGeometry(36.8, 1.8, 18.8), blueMat, { edges: true });
  blueBand.position.set(0, 5.4, -9);
  st.add(blueBand);

  const glassTier = makeMesh(new THREE.BoxGeometry(34.5, 3.2, 18.3), mats.glassIntel);
  glassTier.position.set(0, 8.1, -9);
  st.add(glassTier);

  const parapet = makeMesh(new THREE.BoxGeometry(37.4, 1.1, 19.2), navyTrim, { edges: true });
  parapet.position.set(0, 10.75, -9);
  st.add(parapet);

  // Rooftop patrol helipad marker on precinct roof
  const helipadTex = createHelipadTexture();
  const hMat = new THREE.MeshStandardMaterial({
    map: helipadTex,
    roughness: 0.55,
    emissive: new THREE.Color('#ffd56b'),
    emissiveMap: helipadTex,
    emissiveIntensity: 0.18,
  });
  const roofPad = makeMesh(new THREE.CylinderGeometry(6.8, 7.1, 0.3, 20), hMat, { edges: true });
  roofPad.position.set(8, 11.4, -9);
  st.add(roofPad);
  walkableSurfaces.push(roofPad);

  // Covered front portico + illuminated Kannada/English Bengaluru Police signboard
  const canopy = makeMesh(new THREE.BoxGeometry(24, 0.8, 7.5), blueMat, { edges: true });
  canopy.position.set(0, 4.6, 3.2);
  st.add(canopy);
  for (const cx of [-10, 10]) {
    const col = makeMesh(new THREE.CylinderGeometry(0.32, 0.38, 4.6, 8), mats.creamWall, {
      edges: true,
      solidCircle: 0.42,
    });
    col.position.set(cx, 2.3, 6.2);
    st.add(col);
  }

  const signTex = createSignTexture(
    'BENGALURU POLICE',
    'TRAFFIC HQ // ಬೆಂಗಳೂರು ಪೊಲೀಸ್',
    '#0d2e6e',
    '#ffd147'
  );
  const signMat = new THREE.MeshStandardMaterial({
    map: signTex,
    roughness: 0.35,
    emissive: new THREE.Color('#5ca8ff'),
    emissiveMap: signTex,
    emissiveIntensity: 0.28,
  });
  const sign = makeMesh(new THREE.BoxGeometry(15.5, 2.8, 0.35), signMat, { edges: true });
  sign.position.set(0, 7.0, 0.3);
  st.add(sign);

  // Gold emblem shield beside portico
  const emblem = makeMesh(new THREE.CylinderGeometry(1.1, 0.7, 0.3, 6), goldMat, { hull: 0.04 });
  emblem.rotation.x = Math.PI * 0.5;
  emblem.position.set(-12.8, 5.4, 0.25);
  st.add(emblem);

  // Covered Patrol Bay (west wing) + 3 parked Hoysala SUVs
  const bayRoof = makeMesh(new THREE.BoxGeometry(16, 0.55, 11), navyTrim, { edges: true });
  bayRoof.position.set(-24, 4.2, -4);
  st.add(bayRoof);
  for (const bx of [-31, -17]) {
    const bp = makeMesh(new THREE.CylinderGeometry(0.28, 0.32, 4.2, 8), mats.trussSteel, {
      solidCircle: 0.38,
    });
    bp.position.set(bx, 2.1, -9);
    st.add(bp);
    const bpF = bp.clone();
    bpF.position.set(bx, 2.1, 1);
    st.add(bpF);
  }

  const suvPositions = [
    { x: -27, z: -3.5, yaw: 0.05 },
    { x: -21, z: -3.5, yaw: -0.05 },
    { x: 18, z: 6.5, yaw: -0.35 },
  ];
  for (const sp of suvPositions) {
    const suv = createHoysalaSUV(mats, flashingLightBars);
    suv.position.set(sp.x, 0.16, sp.z);
    suv.rotation.y = sp.yaw;
    st.add(suv);
  }

  worldGroup.add(st);
}

/**
 * Landmark (b): Bengaluru Multi-Specialty General Hospital (ORR South, x=345, z=76).
 */
function buildGeneralHospital(worldGroup, mats, walkableSurfaces, flashingLightBars) {
  const hosp = new THREE.Group();
  hosp.name = 'BengaluruGeneralHospital';
  hosp.position.set(345, 0, 76);

  const hospWhite = mats.makeToon({ color: 0xf7fbff });
  const hospTeal = mats.makeToon({ color: 0x0e8c96 });
  const medRed = mats.makeToon({ color: 0xe62938 });

  const plaza = makeMesh(new THREE.BoxGeometry(78, 0.16, 56), mats.sidewalk, {
    castShadow: false,
    edges: true,
  });
  plaza.position.y = 0.08;
  hosp.add(plaza);
  walkableSurfaces.push(plaza);

  // Emergency apron linking North to ORR edge
  const apron = makeMesh(new THREE.BoxGeometry(28, 0.14, 38), mats.roadFlyover, {
    castShadow: false,
  });
  apron.position.set(0, 0.07, -45);
  hosp.add(apron);
  walkableSurfaces.push(apron);

  // Raised hospital ground plinth + walkable wheelchair access ramp!
  const plinth = makeMesh(new THREE.BoxGeometry(44, 0.9, 26), mats.concrete, {
    edges: true,
    solid: true,
  });
  plinth.position.set(0, 0.45, 10);
  hosp.add(plinth);
  walkableSurfaces.push(plinth);

  const wheelchairRamp = createDrivableRamp(
    { x0: -18, y0: 0.16, z0: -8.5, x1: -6, y1: 0.9, z1: -3.0, width: 3.4, thickness: 0.45 },
    mats,
    walkableSurfaces
  );
  hosp.add(wheelchairRamp);

  // 3-story Hospital Main Block (on top of plinth -> z=+12)
  const mainBlock = makeMesh(new THREE.BoxGeometry(40, 15.5, 20), hospWhite, {
    edges: true,
    solid: true,
  });
  mainBlock.position.set(0, 0.9 + 7.75, 12);
  hosp.add(mainBlock);

  for (const wy of [4.8, 9.6, 13.8]) {
    const band = makeMesh(new THREE.BoxGeometry(40.6, 1.6, 20.6), hospTeal, { edges: true });
    band.position.set(0, wy, 12);
    hosp.add(band);
  }
  const glassAtrium = makeMesh(new THREE.BoxGeometry(14, 13.5, 20.8), mats.glassIT);
  glassAtrium.position.set(0, 8.2, 12);
  hosp.add(glassAtrium);

  // Iconic 3D Red Medical Cross Emblem facing ORR North (-Z)
  const crossGroup = new THREE.Group();
  crossGroup.position.set(0, 16.5, 1.4);
  const crossV = makeMesh(new THREE.BoxGeometry(1.4, 4.4, 0.7), medRed, {
    edges: true,
    hull: 0.04,
  });
  const crossH = makeMesh(new THREE.BoxGeometry(4.4, 1.4, 0.7), medRed, {
    edges: true,
    hull: 0.04,
  });
  crossGroup.add(crossV, crossH);
  hosp.add(crossGroup);

  // Ambulance Bay Canopy projecting North toward ORR
  const ambCanopy = makeMesh(new THREE.BoxGeometry(20, 0.9, 10), hospTeal, { edges: true });
  ambCanopy.position.set(0, 4.8, -5.5);
  hosp.add(ambCanopy);
  for (const ax of [-8.8, 8.8]) {
    const acol = makeMesh(new THREE.CylinderGeometry(0.32, 0.36, 4.8, 8), hospWhite, {
      edges: true,
      solidCircle: 0.42,
    });
    acol.position.set(ax, 2.4, -9.8);
    hosp.add(acol);
  }

  const signTex = createSignTexture(
    'GENERAL HOSPITAL',
    'EMERGENCY // ಬೆಂಗಳೂರು ಆಸ್ಪತ್ರೆ',
    '#0a5964',
    '#ffffff'
  );
  const signMat = new THREE.MeshStandardMaterial({
    map: signTex,
    roughness: 0.35,
    emissive: new THREE.Color('#66f2ff'),
    emissiveMap: signTex,
    emissiveIntensity: 0.25,
  });
  const sign = makeMesh(new THREE.BoxGeometry(16, 2.8, 0.35), signMat, { edges: true });
  sign.position.set(0, 6.8, 1.6);
  sign.rotation.y = Math.PI; // facing North (-Z toward ORR)
  hosp.add(sign);

  // 2 Parked Flashing-Light ICU Ambulances in bay
  const amb1 = createEmergencyAmbulance(mats, flashingLightBars);
  amb1.position.set(-4.2, 0.16, -6.2);
  amb1.rotation.y = Math.PI + 0.06;
  hosp.add(amb1);

  const amb2 = createEmergencyAmbulance(mats, flashingLightBars);
  amb2.position.set(4.5, 0.16, -6.2);
  amb2.rotation.y = Math.PI - 0.06;
  hosp.add(amb2);

  worldGroup.add(hosp);
}

/**
 * Landmark (c): Bengaluru Fire & Rescue Station (Hosur Corridor West, x=-410, z=-265, facing East).
 */
function buildFireStation(worldGroup, mats, walkableSurfaces, flashingLightBars) {
  const fs = new THREE.Group();
  fs.name = 'BengaluruFireStation';
  fs.position.set(-410, 0, -265);

  const fireRed = mats.makeToon({ color: 0xc92a2a });
  const doorGrey = mats.makeToon({ color: 0x3b4859 });

  const yard = makeMesh(new THREE.BoxGeometry(68, 0.16, 54), mats.sidewalk, {
    castShadow: false,
    edges: true,
  });
  yard.position.y = 0.08;
  fs.add(yard);
  walkableSurfaces.push(yard);

  // Concrete turn-out apron extending East onto Hosur Rd edge (-333)
  const apron = makeMesh(new THREE.BoxGeometry(36, 0.14, 30), mats.roadFlyover, {
    castShadow: false,
  });
  apron.position.set(46, 0.07, 0);
  fs.add(apron);
  walkableSurfaces.push(apron);

  // Main Apparatus House with 3 articulated red-and-concrete garage bay doors
  const rearHall = makeMesh(new THREE.BoxGeometry(16, 9.6, 34), fireRed, {
    edges: true,
    solid: true,
  });
  rearHall.position.set(-14, 4.8, 0);
  fs.add(rearHall);

  const upperParapet = makeMesh(new THREE.BoxGeometry(20, 3.4, 34.4), mats.concrete, {
    edges: true,
  });
  upperParapet.position.set(-11, 8.2, 0);
  fs.add(upperParapet);

  // Concrete bay piers between the 3 open apparatus bay doors
  for (const bz of [-16.2, -5.6, 5.6, 16.2]) {
    const pier = makeMesh(new THREE.BoxGeometry(7.2, 6.8, 1.6), mats.concrete, {
      edges: true,
      solid: true,
    });
    pier.position.set(-3.2, 3.4, bz);
    fs.add(pier);
  }
  // Open roll-up shutter lintels above bays
  for (const cz of [-10.9, 0, 10.9]) {
    const shutter = makeMesh(new THREE.BoxGeometry(0.45, 1.4, 9.4), doorGrey, { edges: true });
    shutter.position.set(-0.2, 5.9, cz);
    fs.add(shutter);
  }

  // Tall Red-and-Concrete Hose-Drying & Lookout Tower (22m)
  const tower = makeMesh(new THREE.BoxGeometry(7.2, 22, 7.2), fireRed, {
    edges: true,
    solid: true,
  });
  tower.position.set(-12, 11, -18.5);
  fs.add(tower);
  const towerCab = makeMesh(new THREE.BoxGeometry(7.8, 2.8, 7.8), mats.glassIT, { edges: true });
  towerCab.position.set(-12, 19.6, -18.5);
  fs.add(towerCab);
  const towerCap = makeMesh(new THREE.BoxGeometry(8.4, 0.9, 8.4), mats.concrete, { edges: true });
  towerCap.position.set(-12, 21.5, -18.5);
  fs.add(towerCap);

  // Illuminated Bengaluru Fire & Rescue Signboard facing East (+X toward Hosur Ave)
  const signTex = createSignTexture(
    'FIRE & RESCUE',
    'BENGALURU // ಅಗ್ನಿಶಾಮಕ ಠಾಣೆ',
    '#8f1414',
    '#ffd147'
  );
  const signMat = new THREE.MeshStandardMaterial({
    map: signTex,
    roughness: 0.35,
    emissive: new THREE.Color('#ff7a45'),
    emissiveMap: signTex,
    emissiveIntensity: 0.25,
  });
  const sign = makeMesh(new THREE.BoxGeometry(16, 2.8, 0.35), signMat, { edges: true });
  sign.position.set(-0.6, 8.4, 0);
  sign.rotation.y = Math.PI * 0.5;
  fs.add(sign);

  // 2 Parked Red Fire Tender Trucks ready on front turn-out apron
  const tender1 = createFireTender(mats, flashingLightBars);
  tender1.position.set(11, 0.16, -6.2);
  tender1.rotation.y = Math.PI * 0.5;
  fs.add(tender1);

  const tender2 = createFireTender(mats, flashingLightBars);
  tender2.position.set(11, 0.16, 6.2);
  tender2.rotation.y = Math.PI * 0.5;
  fs.add(tender2);

  worldGroup.add(fs);
}

/**
 * Multi-part Bengaluru commercial / IT corridor buildings (non-blocky stepped massing).
 */
function buildCityBlocks(worldGroup, mats, walkableSurfaces) {
  const city = new THREE.Group();
  city.name = 'BengaluruCorridors';

  // Marathahalli Overpass Bridge (x = 560, z = -110..110) with solid deck & guardrails
  const mDeck = makeMesh(new THREE.BoxGeometry(16, 1.1, 220), mats.roadFlyover, {
    edges: true,
    solid: true,
  });
  mDeck.position.set(560, 6.8 - 0.55, 0);
  city.add(mDeck);
  walkableSurfaces.push(mDeck);

  for (const side of [-1, 1]) {
    const mRail = makeMesh(new THREE.BoxGeometry(0.65, 1.15, 220), mats.concrete, {
      edges: true,
      solid: true,
    });
    mRail.position.set(560 + side * 7.68, 6.8 + 0.57, 0);
    city.add(mRail);
  }
  city.add(
    createDrivableRamp(
      { x0: 560, y0: 0.07, z0: -210, x1: 560, y1: 6.8, z1: -110, width: 16 },
      mats,
      walkableSurfaces
    )
  );
  city.add(
    createDrivableRamp(
      { x0: 560, y0: 0.07, z0: 210, x1: 560, y1: 6.8, z1: 110, width: 16 },
      mats,
      walkableSurfaces
    )
  );
  for (const pz of [-95, -45, 45, 95]) {
    const pier = makeMesh(new THREE.CylinderGeometry(1.1, 1.3, 6.8, 8), mats.concrete, {
      edges: true,
      solid: true,
    });
    pier.position.set(560, 3.4, pz);
    city.add(pier);
  }

  // Deterministic skyline clusters along ORR, Marathahalli & AECS Layout
  const blocks = [
    // ORR North IT Park Cluster (west of Silk Board & Bellandur)
    { x: -580, z: -140, w: 46, d: 34, h: 36, type: 'it' },
    { x: -490, z: -155, w: 38, d: 38, h: 46, type: 'it' },
    { x: -165, z: -135, w: 42, d: 32, h: 34, type: 'it' },
    { x: -80, z: -155, w: 50, d: 36, h: 42, type: 'it' },
    { x: 110, z: -135, w: 44, d: 34, h: 38, type: 'it' },
    { x: 245, z: -145, w: 40, d: 34, h: 32, type: 'it' },
    // Marathahalli Brick & Plaster Commercial Corridor
    { x: 625, z: -115, w: 34, d: 28, h: 18, type: 'shop' },
    { x: 635, z: -175, w: 32, d: 32, h: 22, type: 'shop2' },
    { x: 625, z: 95, w: 36, d: 30, h: 20, type: 'shop' },
    { x: 630, z: 165, w: 34, d: 28, h: 16, type: 'shop2' },
    { x: 485, z: 115, w: 38, d: 32, h: 28, type: 'it' },
    { x: 485, z: -135, w: 38, d: 28, h: 20, type: 'shop' },
    // Silk Board / Hosur South Tech & Commercial
    { x: -430, z: 130, w: 42, d: 34, h: 32, type: 'it' },
    { x: -440, z: 225, w: 34, d: 28, h: 18, type: 'shop2' },
    { x: -210, z: 220, w: 36, d: 30, h: 22, type: 'shop' },
    { x: -225, z: 320, w: 44, d: 34, h: 36, type: 'it' },
    // AECS Layout neighborhood near CMRIT
    { x: 255, z: -400, w: 30, d: 24, h: 15, type: 'shop2' },
    { x: 325, z: -400, w: 28, d: 24, h: 14, type: 'shop' },
    { x: 660, z: -405, w: 32, d: 26, h: 17, type: 'shop' },
    { x: 680, z: -535, w: 36, d: 28, h: 22, type: 'shop2' },
    { x: 180, z: -550, w: 40, d: 32, h: 30, type: 'it' },
  ];

  for (const b of blocks) {
    const bGroup = new THREE.Group();
    bGroup.position.set(b.x, 0, b.z);

    const mat =
      b.type === 'it'
        ? mats.glassIT
        : b.type === 'shop'
        ? mats.brickWarm
        : mats.brickCream;

    // Podium + Upper stepped tower
    const podium = makeMesh(
      new THREE.BoxGeometry(b.w, 5.2, b.d),
      b.type === 'it' ? mats.darkConcrete : mat,
      { edges: true, solid: true }
    );
    podium.position.y = 2.6;
    bGroup.add(podium);

    const shaft = makeMesh(new THREE.BoxGeometry(b.w * 0.88, b.h - 5.2, b.d * 0.88), mat, {
      edges: true,
      solid: true,
    });
    shaft.position.y = 5.2 + (b.h - 5.2) * 0.5;
    bGroup.add(shaft);

    const crown = makeMesh(
      new THREE.BoxGeometry(b.w * 0.62, 3.2, b.d * 0.62),
      mats.concrete,
      { edges: true }
    );
    crown.position.y = b.h + 1.6;
    bGroup.add(crown);

    // Classic Bengaluru rooftop water tank
    const tank = makeMesh(new THREE.CylinderGeometry(1.2, 1.2, 2.2, 10), mats.darkConcrete, {
      edges: true,
    });
    tank.position.set(b.w * 0.18, b.h + 4.1, b.d * 0.14);
    bGroup.add(tank);

    city.add(bGroup);
  }

  worldGroup.add(city);
}

/**
 * Level 3 Sector Expansion: Koramangala & Sony World Junction (x=-320..-120, z=350..460).
 */
function buildKoramangalaDistrict(worldGroup, mats, walkableSurfaces) {
  const kora = new THREE.Group();
  kora.name = 'KoramangalaSonyWorld';

  // Sony World Roundabout Plaza
  const plaza = makeMesh(new THREE.CylinderGeometry(16, 17, 0.45, 24), mats.sidewalk, {
    edges: true,
    solidCircle: 16,
  });
  plaza.position.set(-320, 0.22, 415);
  kora.add(plaza);

  const monument = makeMesh(new THREE.CylinderGeometry(1.4, 2.2, 6.2, 12), mats.intelBlue, {
    edges: true,
    solid: true,
  });
  monument.position.set(-320, 3.1, 415);
  kora.add(monument);

  const swSignTex = createSignTexture(
    'SONY WORLD JCT',
    'KORAMANGALA 80FT RD // BENGALURU',
    '#0f2647',
    '#67e8f9'
  );
  const swSignMat = new THREE.MeshStandardMaterial({
    map: swSignTex,
    roughness: 0.35,
    emissive: new THREE.Color('#22d3ee'),
    emissiveMap: swSignTex,
    emissiveIntensity: 0.28,
  });
  const gantry = makeMesh(new THREE.BoxGeometry(18, 2.6, 0.45), swSignMat, { edges: true });
  gantry.position.set(-250, 7.2, 415);
  gantry.rotation.y = Math.PI * 0.5;
  kora.add(gantry);
  for (const gz of [405, 425]) {
    const col = makeMesh(new THREE.CylinderGeometry(0.32, 0.38, 7.2, 8), mats.trussSteel, {
      edges: true,
      solidCircle: 0.45,
    });
    col.position.set(-250, 3.6, gz);
    kora.add(col);
  }

  // Commercial Café & Tech Storefronts along Koramangala Avenue
  const shops = [
    { x: -215, z: 382, w: 28, d: 18, h: 14, mat: mats.brickWarm },
    { x: -165, z: 382, w: 26, d: 18, h: 18, mat: mats.glassIT },
    { x: -210, z: 452, w: 30, d: 18, h: 15, mat: mats.brickCream },
    { x: -155, z: 452, w: 32, d: 20, h: 22, mat: mats.glassIntel },
  ];
  for (const s of shops) {
    const podium = makeMesh(new THREE.BoxGeometry(s.w, 4.4, s.d), mats.darkConcrete, {
      edges: true,
      solid: true,
    });
    podium.position.set(s.x, 2.2, s.z);
    kora.add(podium);
    const upper = makeMesh(new THREE.BoxGeometry(s.w * 0.9, s.h - 4.4, s.d * 0.9), s.mat, {
      edges: true,
      solid: true,
    });
    upper.position.set(s.x, 4.4 + (s.h - 4.4) * 0.5, s.z);
    kora.add(upper);
  }

  for (let i = 0; i < 6; i++) {
    const palm = createPalmTree(mats, 9.5, i + 40);
    palm.position.set(-285 + i * 38, 0, 396);
    kora.add(palm);
  }

  worldGroup.add(kora);
  void walkableSurfaces;
}

/**
 * Level 4 Sector Expansion: Elevated Electronic City Expressway & Toll Plaza (x=-320, z=490..1020).
 */
function buildElectronicCityCorridor(worldGroup, mats, walkableSurfaces) {
  const ec = new THREE.Group();
  ec.name = 'ElectronicCityExpressway';

  // Toll Plaza Concrete Apron
  const plazaPad = makeMesh(new THREE.BoxGeometry(42, 0.16, 48), mats.sidewalk, {
    castShadow: false,
    edges: true,
  });
  plazaPad.position.set(-320, 0.08, 515);
  ec.add(plazaPad);
  walkableSurfaces.push(plazaPad);

  // Toll Plaza Gantry Canopy & 5 Toll Booths
  const tollRoof = makeMesh(new THREE.BoxGeometry(36, 1.4, 11), mats.intelBlue, { edges: true });
  tollRoof.position.set(-320, 6.2, 515);
  ec.add(tollRoof);

  const tollSignTex = createSignTexture(
    'ELECTRONIC CITY',
    'BETL ELEVATED EXPRESSWAY // FASTAG TOLL',
    '#0b2545',
    '#ffd147'
  );
  const tollSignMat = new THREE.MeshStandardMaterial({
    map: tollSignTex,
    roughness: 0.32,
    emissive: new THREE.Color('#ffbd4a'),
    emissiveMap: tollSignTex,
    emissiveIntensity: 0.25,
  });
  const tollSign = makeMesh(new THREE.BoxGeometry(24, 2.4, 0.35), tollSignMat, { edges: true });
  tollSign.position.set(-320, 7.6, 509.4);
  tollSign.rotation.y = Math.PI;
  ec.add(tollSign);

  for (const tx of [-335, -327.5, -312.5, -305]) {
    const booth = makeMesh(new THREE.BoxGeometry(2.1, 3.4, 5.2), mats.concrete, {
      edges: true,
      solid: true,
    });
    booth.position.set(tx, 1.7, 515);
    ec.add(booth);
    const pillar = makeMesh(new THREE.CylinderGeometry(0.28, 0.32, 6.0, 8), mats.trussSteel, {
      edges: true,
    });
    pillar.position.set(tx, 3.0, 515);
    ec.add(pillar);
  }

  // Drivable Elevated Electronic City Expressway Deck (y = 7.4, z = 640..920)
  const deck = makeMesh(new THREE.BoxGeometry(18, 1.2, 280), mats.roadFlyover, {
    edges: true,
    solid: true,
  });
  deck.position.set(-320, 7.4 - 0.6, 780);
  ec.add(deck);
  walkableSurfaces.push(deck);

  for (const side of [-1, 1]) {
    const rail = makeMesh(new THREE.BoxGeometry(0.65, 1.15, 280), mats.concrete, {
      edges: true,
      solid: true,
    });
    rail.position.set(-320 + side * 8.68, 7.4 + 0.58, 780);
    ec.add(rail);
  }

  ec.add(
    createDrivableRamp(
      { x0: -320, y0: 0.08, z0: 542, x1: -320, y1: 7.4, z1: 640, width: 18 },
      mats,
      walkableSurfaces
    )
  );
  ec.add(
    createDrivableRamp(
      { x0: -320, y0: 0.08, z0: 1018, x1: -320, y1: 7.4, z1: 920, width: 18 },
      mats,
      walkableSurfaces
    )
  );

  for (let pz = 655; pz <= 905; pz += 50) {
    const pier = makeMesh(new THREE.CylinderGeometry(1.15, 1.35, 7.4, 8), mats.concrete, {
      edges: true,
      solidCircle: 1.35,
    });
    pier.position.set(-320, 3.7, pz);
    ec.add(pier);
  }

  // Electronic City Tech Phase-1 Arch at z=940
  const ecArch = makeMesh(new THREE.BoxGeometry(24, 2.8, 2.2), mats.glassIntel, { edges: true });
  ecArch.position.set(-320, 11.2, 935);
  ec.add(ecArch);
  for (const ax of [-331, -309]) {
    const acol = makeMesh(new THREE.BoxGeometry(2.2, 11.2, 2.2), mats.darkConcrete, {
      edges: true,
      solid: true,
    });
    acol.position.set(ax, 5.6, 935);
    ec.add(acol);
  }

  worldGroup.add(ec);
}

/**
 * Level 5 Sector Expansion: Lalbagh Botanical Garden (Glasshouse Dome) & KR Market Arches.
 */
function buildLalbaghAndKRMarket(worldGroup, mats, walkableSurfaces) {
  const heritage = new THREE.Group();
  heritage.name = 'LalbaghAndKRMarket';

  // --- 1. Lalbagh Botanical Garden (x=-720, z=320) ---
  const lalbagh = new THREE.Group();
  lalbagh.position.set(-720, 0, 320);

  const gardenTurf = makeMesh(
    new THREE.BoxGeometry(126, 0.14, 126),
    mats.makeToon({ color: 0x267a44 }),
    { castShadow: false, edges: true }
  );
  gardenTurf.position.y = 0.07;
  lalbagh.add(gardenTurf);
  walkableSurfaces.push(gardenTurf);

  // Central Lalbagh Glasshouse Conservatory (Victorian Iron & Glass Dome + Barrel Wings)
  const plinth = makeMesh(new THREE.BoxGeometry(44, 1.1, 28), mats.greyStone, {
    edges: true,
    solid: true,
  });
  plinth.position.y = 0.55;
  lalbagh.add(plinth);
  walkableSurfaces.push(plinth);

  const glassVaultMat = new THREE.MeshStandardMaterial({
    color: 0x99e8ff,
    emissive: new THREE.Color('#2ca8d6'),
    emissiveIntensity: 0.25,
    roughness: 0.15,
    metalness: 0.45,
    transparent: true,
    opacity: 0.78,
  });
  const ironMat = mats.makeToon({ color: 0xd9e4ec });

  const centerHall = makeMesh(new THREE.BoxGeometry(20, 10, 22), glassVaultMat, {
    edges: true,
    solid: true,
  });
  centerHall.position.y = 6.1;
  lalbagh.add(centerHall);

  const centralDome = makeMesh(
    new THREE.SphereGeometry(10.5, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
    glassVaultMat,
    { edges: true }
  );
  centralDome.position.y = 11.1;
  lalbagh.add(centralDome);

  for (const wx of [-17, 17]) {
    const wing = makeMesh(new THREE.BoxGeometry(13, 7.2, 16), glassVaultMat, {
      edges: true,
      solid: true,
    });
    wing.position.set(wx, 4.7, 0);
    lalbagh.add(wing);

    const roof = makeMesh(
      new THREE.CylinderGeometry(8, 8, 13, 12, 1, false, 0, Math.PI),
      ironMat,
      { edges: true }
    );
    roof.rotation.z = Math.PI * 0.5;
    roof.rotation.x = Math.PI * 0.5;
    roof.position.set(wx, 8.3, 0);
    lalbagh.add(roof);
  }

  const lbSignTex = createSignTexture(
    'LALBAGH GLASSHOUSE',
    'BOTANICAL GARDEN // ಲಾಲ್‌ಬಾಗ್',
    '#14532d',
    '#bbf7d0'
  );
  const lbSignMat = new THREE.MeshStandardMaterial({
    map: lbSignTex,
    roughness: 0.35,
    emissive: new THREE.Color('#4ade80'),
    emissiveMap: lbSignTex,
    emissiveIntensity: 0.22,
  });
  const lbSign = makeMesh(new THREE.BoxGeometry(12, 2.2, 0.3), lbSignMat, { edges: true });
  lbSign.position.set(24, 3.6, 0);
  lbSign.rotation.y = Math.PI * 0.5;
  lalbagh.add(lbSign);

  // Botanical Fountain & Lush Canopy Trees
  const fountainRim = makeMesh(new THREE.CylinderGeometry(5.5, 6.0, 0.9, 18), mats.greyStone, {
    edges: true,
    solidCircle: 5.8,
  });
  fountainRim.position.set(36, 0.45, 0);
  lalbagh.add(fountainRim);

  const canopyMat = mats.makeToon({ color: 0x1e8e3e });
  const trunkMat = mats.makeToon({ color: 0x5c3d28 });
  for (let i = 0; i < 16; i++) {
    const ang = (i / 16) * Math.PI * 2;
    const dist = 42 + (i % 3) * 8;
    const tx = Math.cos(ang) * dist;
    const tz = Math.sin(ang) * dist;
    if (tx > 35 && Math.abs(tz) < 16) continue;
    const tree = new THREE.Group();
    tree.position.set(tx, 0, tz);
    const trunk = makeMesh(new THREE.CylinderGeometry(0.45, 0.65, 5.5, 7), trunkMat, {
      edges: true,
      solidCircle: 0.65,
    });
    trunk.position.y = 2.75;
    const crown = makeMesh(new THREE.DodecahedronGeometry(3.6 + (i % 2) * 1.0, 1), canopyMat, {
      hull: 0.04,
    });
    crown.position.y = 6.8;
    tree.add(trunk, crown);
    lalbagh.add(tree);
  }
  heritage.add(lalbagh);

  // --- 2. KR Market (City Market) Arches & Flower Stalls (x=-720, z=535) ---
  const kr = new THREE.Group();
  kr.position.set(-720, 0, 535);

  const krPlinth = makeMesh(new THREE.BoxGeometry(74, 0.2, 62), mats.sidewalk, {
    castShadow: false,
    edges: true,
  });
  krPlinth.position.y = 0.1;
  kr.add(krPlinth);
  walkableSurfaces.push(krPlinth);

  const krRed = mats.makeToon({ color: 0xb53c2e });
  const krCream = mats.makeToon({ color: 0xf0dfc4 });

  // Main Heritage Market Hall & Clock Turret
  const krMain = makeMesh(new THREE.BoxGeometry(28, 11.5, 42), krRed, {
    edges: true,
    solid: true,
  });
  krMain.position.set(-16, 5.75, 0);
  kr.add(krMain);

  const krTower = makeMesh(new THREE.BoxGeometry(9, 19, 9), krCream, {
    edges: true,
    solid: true,
  });
  krTower.position.set(-16, 9.5, 0);
  kr.add(krTower);
  const krDome = makeMesh(new THREE.SphereGeometry(4.6, 12, 10), krRed, { edges: true });
  krDome.position.set(-16, 19.5, 0);
  kr.add(krDome);

  // Indo-Saracenic Arched Arcade facing East toward Market Ave
  for (let az = -16; az <= 16; az += 8) {
    const col = makeMesh(new THREE.BoxGeometry(2.2, 6.8, 2.2), krCream, {
      edges: true,
      solid: true,
    });
    col.position.set(-1.5, 3.4, az);
    kr.add(col);
  }
  const archCornice = makeMesh(new THREE.BoxGeometry(4.2, 2.2, 38), krCream, { edges: true });
  archCornice.position.set(-1.5, 7.6, 0);
  kr.add(archCornice);

  const krSignTex = createSignTexture(
    'KR MARKET',
    'CITY MARKET FLOWER BAZAAR // ಕೆ.ಆರ್. ಮಾರುಕಟ್ಟೆ',
    '#7c1d13',
    '#fde047'
  );
  const krSignMat = new THREE.MeshStandardMaterial({
    map: krSignTex,
    roughness: 0.38,
    emissive: new THREE.Color('#ffae42'),
    emissiveMap: krSignTex,
    emissiveIntensity: 0.22,
  });
  const krSign = makeMesh(new THREE.BoxGeometry(16, 2.6, 0.35), krSignMat, { edges: true });
  krSign.position.set(-1.2, 9.8, 0);
  krSign.rotation.y = Math.PI * 0.5;
  kr.add(krSign);

  // Vibrant Marigold & Jasmine Flower Stalls
  const stallColors = [0xff9f1c, 0xe71d36, 0x2ec4b6, 0xf7b731, 0xd946ef, 0x10b981];
  for (let i = 0; i < 6; i++) {
    const sz = -20 + (i % 3) * 20;
    const sx = i < 3 ? 10 : 22;
    const table = makeMesh(new THREE.BoxGeometry(4.4, 1.0, 6.2), mats.brickWarm, {
      edges: true,
      solid: true,
    });
    table.position.set(sx, 0.5, sz);
    kr.add(table);
    const awning = makeMesh(
      new THREE.BoxGeometry(5.2, 0.35, 7.0),
      mats.makeToon({ color: stallColors[i] }),
      { edges: true }
    );
    awning.position.set(sx, 3.2, sz);
    kr.add(awning);
  }

  heritage.add(kr);
  worldGroup.add(heritage);
}

/**
 * Level 6 Sector Expansion: Vidhana Soudha, Majestic (KBS) & Bangalore Palace.
 */
function buildHeritagePowerSector(worldGroup, mats, walkableSurfaces) {
  const sec6 = new THREE.Group();
  sec6.name = 'VidhanaMajesticPalace';

  // --- 1. Vidhana Soudha (x=-680, z=-530, facing South onto Heritage Blvd z=-480) ---
  const vs = new THREE.Group();
  vs.position.set(-680, 0, -540);

  const graniteMat = mats.makeToon({ color: 0xc9c2b6 });
  const graniteDark = mats.makeToon({ color: 0x8f8779 });
  const goldMat = mats.makeToon({ color: 0xf5c542 });

  const vsPlinth = makeMesh(new THREE.BoxGeometry(82, 2.2, 42), graniteDark, {
    edges: true,
    solid: true,
  });
  vsPlinth.position.y = 1.1;
  vs.add(vsPlinth);

  const vsSteps = makeMesh(new THREE.BoxGeometry(34, 1.2, 10), graniteMat, {
    edges: true,
  });
  vsSteps.position.set(0, 0.6, 25);
  vs.add(vsSteps);
  walkableSurfaces.push(vsSteps);

  const vsBody = makeMesh(new THREE.BoxGeometry(74, 14, 30), graniteMat, {
    edges: true,
    solid: true,
  });
  vsBody.position.set(0, 9.2, 0);
  vs.add(vsBody);

  // Fluted Neo-Dravidian Front Colonnade (10 pillars)
  for (let i = -4; i <= 4; i++) {
    const col = makeMesh(new THREE.CylinderGeometry(0.65, 0.78, 12.5, 10), graniteMat, {
      edges: true,
      solidCircle: 0.8,
    });
    col.position.set(i * 4.8, 8.4, 17.5);
    vs.add(col);
  }
  const porticoRoof = makeMesh(new THREE.BoxGeometry(46, 2.2, 7.5), graniteDark, { edges: true });
  porticoRoof.position.set(0, 15.2, 17.2);
  vs.add(porticoRoof);

  // Grand Central Dome + 4 Corner Chhatri Domes
  const drum = makeMesh(new THREE.CylinderGeometry(7.2, 7.8, 4.5, 16), graniteMat, {
    edges: true,
  });
  drum.position.set(0, 18.4, 0);
  vs.add(drum);
  const mainDome = makeMesh(new THREE.SphereGeometry(7.4, 18, 14), graniteMat, { edges: true });
  mainDome.position.set(0, 21.8, 0);
  vs.add(mainDome);
  const spire = makeMesh(new THREE.ConeGeometry(0.9, 4.2, 8), goldMat, { edges: true });
  spire.position.set(0, 30.8, 0);
  vs.add(spire);

  for (const [cx, cz] of [
    [-31, -11],
    [31, -11],
    [-31, 11],
    [31, 11],
  ]) {
    const chDrum = makeMesh(new THREE.CylinderGeometry(2.6, 2.8, 2.8, 10), graniteMat, {
      edges: true,
    });
    chDrum.position.set(cx, 17.6, cz);
    const chDome = makeMesh(new THREE.SphereGeometry(2.7, 12, 10), graniteMat, { edges: true });
    chDome.position.set(cx, 19.8, cz);
    vs.add(chDrum, chDome);
  }

  const vsSignTex = createSignTexture(
    'VIDHANA SOUDHA',
    'GOVT OF KARNATAKA // ವಿಧಾನ ಸೌಧ',
    '#3d352a',
    '#fde68a'
  );
  const vsSignMat = new THREE.MeshStandardMaterial({
    map: vsSignTex,
    roughness: 0.38,
    emissive: new THREE.Color('#fcd34d'),
    emissiveMap: vsSignTex,
    emissiveIntensity: 0.2,
  });
  const vsSign = makeMesh(new THREE.BoxGeometry(20, 2.6, 0.35), vsSignMat, { edges: true });
  vsSign.position.set(0, 14.8, 21.2);
  vs.add(vsSign);

  sec6.add(vs);

  // --- 2. Kempegowda Bus Station (Majestic) (x=-880, z=-480) ---
  const kbs = new THREE.Group();
  kbs.position.set(-880, 0, -480);

  const kbsApron = makeMesh(new THREE.BoxGeometry(72, 0.16, 62), mats.roadFlyover, {
    castShadow: false,
    edges: true,
  });
  kbsApron.position.y = 0.08;
  kbs.add(kbsApron);
  walkableSurfaces.push(kbsApron);

  // Terminal Canopy & Numbered Bus Bays
  const termRoof = makeMesh(new THREE.BoxGeometry(48, 1.3, 44), mats.intelBlue, { edges: true });
  termRoof.position.set(-6, 7.6, 0);
  kbs.add(termRoof);

  for (const bx of [-22, -6, 10]) {
    for (const bz of [-16, 0, 16]) {
      const col = makeMesh(new THREE.CylinderGeometry(0.42, 0.5, 7.6, 8), mats.concrete, {
        edges: true,
        solidCircle: 0.55,
      });
      col.position.set(bx, 3.8, bz);
      kbs.add(col);
    }
  }
  const ticketHub = makeMesh(new THREE.BoxGeometry(10, 4.2, 34), mats.glassIT, {
    edges: true,
    solid: true,
  });
  ticketHub.position.set(-24, 2.1, 0);
  kbs.add(ticketHub);

  // Parked BMTC Buses in Majestic Bays
  for (const bz of [-10, 8]) {
    const bus = createStyledBus(mats.bmtcBlue, mats);
    bus.position.set(4, 0.16, bz);
    bus.rotation.y = Math.PI * 0.5;
    kbs.add(bus);
    const bBlock = makeMesh(new THREE.BoxGeometry(9.2, 2.8, 2.6), mats.bmtcBlue, {
      solid: true,
    });
    bBlock.visible = false;
    bBlock.position.set(4, 1.5, bz);
    kbs.add(bBlock);
  }

  const kbsSignTex = createSignTexture(
    'MAJESTIC // KBS',
    'KEMPEGOWDA BUS STATION // ಮೆಜೆಸ್ಟಿಕ್',
    '#0e2c59',
    '#7dd3fc'
  );
  const kbsSignMat = new THREE.MeshStandardMaterial({
    map: kbsSignTex,
    roughness: 0.34,
    emissive: new THREE.Color('#38bdf8'),
    emissiveMap: kbsSignTex,
    emissiveIntensity: 0.25,
  });
  const kbsSign = makeMesh(new THREE.BoxGeometry(18, 2.8, 0.35), kbsSignMat, { edges: true });
  kbsSign.position.set(18.2, 7.8, 0);
  kbsSign.rotation.y = Math.PI * 0.5;
  kbs.add(kbsSign);

  sec6.add(kbs);

  // --- 3. Bangalore Palace (Tudor Castle with Turreted Towers, x=-680, z=-770) ---
  const bp = new THREE.Group();
  bp.position.set(-680, 0, -770);

  const royalLawn = makeMesh(
    new THREE.BoxGeometry(96, 0.14, 92),
    mats.makeToon({ color: 0x2a7d46 }),
    { castShadow: false, edges: true }
  );
  royalLawn.position.y = 0.07;
  bp.add(royalLawn);
  walkableSurfaces.push(royalLawn);

  const stoneWallMat = mats.makeToon({ color: 0x8e95a3 });
  const tudorRoofMat = mats.makeToon({ color: 0x5c2b26 });

  const castleMain = makeMesh(new THREE.BoxGeometry(52, 13.5, 34), stoneWallMat, {
    edges: true,
    solid: true,
  });
  castleMain.position.set(0, 6.75, 0);
  bp.add(castleMain);

  const tudorUpper = makeMesh(new THREE.BoxGeometry(44, 5.2, 28), mats.brickCream, {
    edges: true,
    solid: true,
  });
  tudorUpper.position.set(0, 15.8, 0);
  bp.add(tudorUpper);

  // Porte-Cochère Entrance Arch facing South (+Z)
  const archBase = makeMesh(new THREE.BoxGeometry(14, 8.2, 10), stoneWallMat, {
    edges: true,
    solid: true,
  });
  archBase.position.set(0, 4.1, 21);
  bp.add(archBase);

  // 4 Corner Turreted Tudor Towers
  for (const [tx, tz] of [
    [-26, -17],
    [26, -17],
    [-26, 17],
    [26, 17],
  ]) {
    const turret = makeMesh(new THREE.CylinderGeometry(4.2, 4.6, 21, 10), stoneWallMat, {
      edges: true,
      solidCircle: 4.8,
    });
    turret.position.set(tx, 10.5, tz);
    bp.add(turret);

    const spireRoof = makeMesh(new THREE.ConeGeometry(4.9, 7.5, 10), tudorRoofMat, {
      edges: true,
    });
    spireRoof.position.set(tx, 24.4, tz);
    bp.add(spireRoof);
  }

  const bpSignTex = createSignTexture(
    'BANGALORE PALACE',
    'ROYAL TUDOR HERITAGE // ಬೆಂಗಳೂರು ಅರಮನೆ',
    '#4c1d95',
    '#f5d0fe'
  );
  const bpSignMat = new THREE.MeshStandardMaterial({
    map: bpSignTex,
    roughness: 0.35,
    emissive: new THREE.Color('#d8b4fe'),
    emissiveMap: bpSignTex,
    emissiveIntensity: 0.22,
  });
  const bpSign = makeMesh(new THREE.BoxGeometry(18, 2.5, 0.35), bpSignMat, { edges: true });
  bpSign.position.set(0, 9.6, 26.2);
  bp.add(bpSign);

  sec6.add(bp);
  worldGroup.add(sec6);
}

/**
 * Level 7-8 Sector Expansion: Hebbal Lakefront & Multi-Tier Stacked Flyover.
 */
function buildHebbalSector(worldGroup, mats, walkableSurfaces) {
  const heb = new THREE.Group();
  heb.name = 'HebbalLakeAndMultiTierFlyover';

  // --- 1. Hebbal Multi-Tier Flyover (centered x=-320, z=-780) ---
  // Tier 1: East-West & Loop Deck (y = 6.8)
  const tier1Deck = makeMesh(new THREE.BoxGeometry(240, 1.15, 16), mats.roadFlyover, {
    edges: true,
    solid: true,
  });
  tier1Deck.position.set(-320, 6.8 - 0.58, -780);
  heb.add(tier1Deck);
  walkableSurfaces.push(tier1Deck);

  for (const side of [-1, 1]) {
    const r1 = makeMesh(new THREE.BoxGeometry(240, 1.1, 0.65), mats.concrete, {
      edges: true,
      solid: true,
    });
    r1.position.set(-320, 6.8 + 0.55, -780 + side * 7.68);
    heb.add(r1);
  }
  heb.add(
    createDrivableRamp(
      { x0: -540, y0: 0.08, z0: -780, x1: -440, y1: 6.8, z1: -780, width: 16 },
      mats,
      walkableSurfaces
    )
  );
  heb.add(
    createDrivableRamp(
      { x0: -100, y0: 0.08, z0: -780, x1: -200, y1: 6.8, z1: -780, width: 16 },
      mats,
      walkableSurfaces
    )
  );

  // Tier 2: High North-South Express Flyover (y = 13.4, crossing above Tier 1!)
  const tier2Deck = makeMesh(new THREE.BoxGeometry(16, 1.2, 220), mats.roadFlyover, {
    edges: true,
    solid: true,
  });
  tier2Deck.position.set(-320, 13.4 - 0.6, -780);
  heb.add(tier2Deck);
  walkableSurfaces.push(tier2Deck);

  for (const side of [-1, 1]) {
    const r2 = makeMesh(new THREE.BoxGeometry(0.65, 1.15, 220), mats.concrete, {
      edges: true,
      solid: true,
    });
    r2.position.set(-320 + side * 7.68, 13.4 + 0.58, -780);
    heb.add(r2);
  }
  heb.add(
    createDrivableRamp(
      { x0: -320, y0: 0.08, z0: -555, x1: -320, y1: 13.4, z1: -670, width: 16 },
      mats,
      walkableSurfaces
    )
  );
  heb.add(
    createDrivableRamp(
      { x0: -320, y0: 0.08, z0: -1005, x1: -320, y1: 13.4, z1: -890, width: 16 },
      mats,
      walkableSurfaces
    )
  );

  // Support Piers for Tier 1 & Tier 2
  for (const [px, pz, h] of [
    [-415, -780, 6.8],
    [-365, -780, 6.8],
    [-275, -780, 6.8],
    [-225, -780, 6.8],
    [-320, -870, 13.4],
    [-320, -820, 13.4],
    [-320, -740, 13.4],
    [-320, -690, 13.4],
  ]) {
    const pier = makeMesh(new THREE.CylinderGeometry(1.15, 1.35, h, 8), mats.concrete, {
      edges: true,
      solidCircle: 1.35,
    });
    pier.position.set(px, h * 0.5, pz);
    heb.add(pier);
  }

  const hebSignTex = createSignTexture(
    'HEBBAL FLYOVER',
    'MULTI-TIER LOOP // AIRPORT EXPRESSWAY',
    '#0b2942',
    '#67e8f9'
  );
  const hebSignMat = new THREE.MeshStandardMaterial({
    map: hebSignTex,
    roughness: 0.34,
    emissive: new THREE.Color('#22d3ee'),
    emissiveMap: hebSignTex,
    emissiveIntensity: 0.25,
  });
  const hebSign = makeMesh(new THREE.BoxGeometry(18, 2.8, 0.35), hebSignMat, { edges: true });
  hebSign.position.set(-320, 16.5, -670);
  heb.add(hebSign);

  // --- 2. Hebbal Lakefront & Wooden Promenade Pier (x=20, z=-910) ---
  const hebWater = makeMesh(new THREE.PlaneGeometry(240, 210), mats.lakeWater, {
    castShadow: false,
    receiveShadow: true,
  });
  hebWater.rotation.x = -Math.PI * 0.5;
  hebWater.position.set(20, 0.18, -935);
  heb.add(hebWater);

  const hebFoam = new THREE.Mesh(new THREE.PlaneGeometry(236, 7), mats.shoreFoam);
  hebFoam.rotation.x = -Math.PI * 0.5;
  hebFoam.position.set(20, 0.22, -833);
  heb.add(hebFoam);

  const hebEmbankment = makeMesh(new THREE.BoxGeometry(250, 1.3, 14), mats.concrete, {
    edges: true,
    solid: true,
  });
  hebEmbankment.position.set(20, 0.65, -824);
  heb.add(hebEmbankment);

  const hebPier = makeMesh(new THREE.BoxGeometry(14, 0.45, 28), mats.brickWarm, {
    edges: true,
  });
  hebPier.position.set(-25, 0.6, -844);
  heb.add(hebPier);
  walkableSurfaces.push(hebPier);

  for (let i = 0; i < 8; i++) {
    const palm = createPalmTree(mats, 9.8, i + 75);
    palm.position.set(-90 + i * 32, 0, -812);
    heb.add(palm);
  }

  worldGroup.add(heb);
}

/**
 * Scales UV coordinates on a cloned BoxGeometry so merged road strips share 1 material.
 */
function createUVScaledBoxGeo(w, h, d, repeatU = 1, repeatV = 1) {
  const geo = new THREE.BoxGeometry(w, h, d);
  const uv = geo.attributes.uv;
  if (uv && (repeatU !== 1 || repeatV !== 1)) {
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, uv.getX(i) * repeatU, uv.getY(i) * repeatV);
    }
    uv.needsUpdate = true;
  }
  return geo;
}

/**
 * Merges static Box/Cylinder meshes matching target materials inside a group into 1 draw call per material.
 */
function mergeStaticMeshesByMaterial(rootGroup, targetMaterials) {
  rootGroup.updateMatrixWorld(true);
  const invRoot = new THREE.Matrix4().copy(rootGroup.matrixWorld).invert();
  const buckets = new Map();
  const toRemove = [];

  rootGroup.traverse((obj) => {
    if (!obj.isMesh || obj.isInstancedMesh) return;
    if (obj.userData && obj.userData.noMerge) return;
    if (obj.parent && obj.parent.userData && obj.parent.userData.rampSpec) return;
    if (!targetMaterials.includes(obj.material)) return;
    if (!obj.geometry || !obj.geometry.attributes.position) return;

    let g = obj.geometry.index ? obj.geometry.toNonIndexed() : obj.geometry.clone();
    if (!g.attributes.uv) {
      const count = g.attributes.position.count;
      g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * 2), 2));
    }
    const relMat = new THREE.Matrix4().multiplyMatrices(invRoot, obj.matrixWorld);
    g.applyMatrix4(relMat);

    // Strip extra attributes so all geometries match cleanly
    for (const key of Object.keys(g.attributes)) {
      if (key !== 'position' && key !== 'normal' && key !== 'uv') {
        g.deleteAttribute(key);
      }
    }

    if (!buckets.has(obj.material)) buckets.set(obj.material, []);
    buckets.get(obj.material).push(g);
    toRemove.push(obj);
  });

  for (const obj of toRemove) {
    if (obj.parent) obj.parent.remove(obj);
  }

  for (const [mat, geoms] of buckets.entries()) {
    if (geoms.length === 0) continue;
    const merged = mergeGeometries(geoms, false);
    if (!merged) continue;
    const mesh = new THREE.Mesh(merged, mat);
    mesh.castShadow = false;
    mesh.receiveShadow = true;
    rootGroup.add(mesh);
  }
}

/**
 * Level 3 Landmark: UB City Twin Luxury Towers + Skybridge & MG Road / Trinity Metro Station.
 */
function buildUBCityAndMGRoad(worldGroup, mats, walkableSurfaces) {
  const ub = new THREE.Group();
  ub.name = 'UBCityAndMGRoad';

  // --- 1. UB City Luxury Twin Towers & Skybridge (x=-115, z=-580) ---
  const piazza = makeMesh(new THREE.BoxGeometry(92, 0.25, 68), mats.sidewalk, {
    castShadow: false,
    edges: true,
  });
  piazza.position.set(-115, 0.125, -575);
  ub.add(piazza);
  walkableSurfaces.push(piazza);

  const towerSpecs = [
    { x: -146, h: 46, w: 22, d: 22 },
    { x: -84, h: 52, w: 22, d: 22 },
  ];
  for (const tw of towerSpecs) {
    const podium = makeMesh(new THREE.BoxGeometry(tw.w + 6, 7.5, tw.d + 6), mats.sandstone, {
      edges: true,
      solid: true,
    });
    podium.position.set(tw.x, 3.75, -575);
    ub.add(podium);

    const shaft = makeMesh(new THREE.BoxGeometry(tw.w, tw.h - 7.5, tw.d), mats.glassIntel, {
      edges: true,
      solid: true,
    });
    shaft.position.set(tw.x, 7.5 + (tw.h - 7.5) * 0.5, -575);
    ub.add(shaft);

    const crown = makeMesh(new THREE.BoxGeometry(tw.w * 0.72, 4.2, tw.d * 0.72), mats.creamWall, {
      edges: true,
    });
    crown.position.set(tw.x, tw.h + 2.1, -575);
    ub.add(crown);
  }

  // Iconic Elevated Glass Skybridge connecting UB City Twin Towers at y = 32m
  const skybridge = makeMesh(new THREE.BoxGeometry(44, 4.2, 7.2), mats.glassIT, { edges: true });
  skybridge.position.set(-115, 32, -575);
  ub.add(skybridge);

  const ubSignTex = createSignTexture(
    'UB CITY // MG RD',
    'BENGALURU LUXURY SKYBRIDGE',
    '#3b0764',
    '#f9a8d4'
  );
  const ubSignMat = new THREE.MeshStandardMaterial({
    map: ubSignTex,
    roughness: 0.3,
    emissive: new THREE.Color('#f472b6'),
    emissiveMap: ubSignTex,
    emissiveIntensity: 0.25,
  });
  const ubSign = makeMesh(new THREE.BoxGeometry(16, 2.8, 0.35), ubSignMat, { edges: true });
  ubSign.position.set(-115, 10.5, -540);
  ub.add(ubSign);

  // --- 2. MG Road / Trinity Elevated Namma Metro Station (x=75, z=-310) ---
  const trinity = new THREE.Group();
  trinity.position.set(75, 0, -310);

  const viaduct = makeMesh(new THREE.BoxGeometry(360, 1.5, 9.8), mats.concrete, {
    edges: true,
    solid: true,
  });
  viaduct.position.set(0, 13.5, 0);
  trinity.add(viaduct);

  for (let px = -150; px <= 150; px += 50) {
    const pier = makeMesh(new THREE.CylinderGeometry(1.05, 1.25, 13.0, 8), mats.concrete, {
      solidCircle: 1.3,
    });
    pier.position.set(px, 6.5, 0);
    trinity.add(pier);
  }

  const stRoof = makeMesh(new THREE.BoxGeometry(68, 0.9, 16), mats.metroPurple, { edges: true });
  stRoof.position.set(0, 19.2, 0);
  trinity.add(stRoof);

  const stConcourse = makeMesh(new THREE.BoxGeometry(64, 3.2, 15), mats.darkConcrete, {
    edges: true,
    solid: true,
  });
  stConcourse.position.set(0, 11.2, 0);
  trinity.add(stConcourse);

  const trSign = createGantrySign(
    18,
    4.5,
    'TRINITY METRO',
    'MG ROAD PURPLE LINE // ಟ್ರಿನಿಟಿ',
    '#581c87',
    '#67e8f9',
    mats
  );
  trSign.position.set(0, 18.5, 8.2);
  trinity.add(trSign);

  // Static Purple-Line Train at Trinity Station
  for (let c = -1; c <= 1; c++) {
    const car = makeMesh(new THREE.BoxGeometry(16, 3.0, 3.0), mats.metroWhite, { edges: true });
    car.position.set(c * 17.5, 15.8, -2.1);
    trinity.add(car);
    const band = makeMesh(new THREE.BoxGeometry(16.1, 0.7, 3.08), mats.metroPurple);
    band.position.set(c * 17.5, 15.2, -2.1);
    trinity.add(band);
  }

  ub.add(trinity);
  worldGroup.add(ub);
}

/**
 * Level 5 Landmark: Cubbon Park Avenue & Classical Red Bandstand Pavilion (x=-490, z=-585).
 */
function buildCubbonPark(worldGroup, mats, walkableSurfaces) {
  const cp = new THREE.Group();
  cp.name = 'CubbonParkAvenue';
  cp.position.set(-490, 0, -595);

  const parkLawn = makeMesh(
    new THREE.BoxGeometry(128, 0.14, 136),
    mats.makeToon({ color: 0x247d43, rimStrength: 0 }),
    { castShadow: false, edges: true }
  );
  parkLawn.position.y = 0.07;
  cp.add(parkLawn);
  walkableSurfaces.push(parkLawn);

  // Red-Sandstone Cubbon Park State Library / Classical Pavilion
  const redSand = mats.makeToon({ color: 0xa63a2e });
  const pavBase = makeMesh(new THREE.CylinderGeometry(13, 14, 1.2, 12), mats.greyStone, {
    edges: true,
    solidCircle: 13.5,
  });
  pavBase.position.y = 0.6;
  cp.add(pavBase);
  walkableSurfaces.push(pavBase);

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const col = makeMesh(new THREE.CylinderGeometry(0.45, 0.55, 6.2, 8), mats.creamWall, {
      edges: true,
      solidCircle: 0.6,
    });
    col.position.set(Math.cos(a) * 10.2, 4.3, Math.sin(a) * 10.2);
    cp.add(col);
  }
  const pavCore = makeMesh(new THREE.CylinderGeometry(7.2, 7.2, 7.0, 12), redSand, {
    edges: true,
    solidCircle: 7.4,
  });
  pavCore.position.y = 4.7;
  cp.add(pavCore);

  const pavDome = makeMesh(new THREE.SphereGeometry(8.8, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), redSand, {
    edges: true,
  });
  pavDome.position.y = 8.0;
  cp.add(pavDome);

  const cpSignTex = createSignTexture(
    'CUBBON PARK',
    'SRI CHAMARAJENDRA PARK // ಕಬ್ಬನ್ ಪಾರ್ಕ್',
    '#14532d',
    '#fde047'
  );
  const cpSignMat = new THREE.MeshStandardMaterial({
    map: cpSignTex,
    roughness: 0.35,
    emissive: new THREE.Color('#4ade80'),
    emissiveMap: cpSignTex,
    emissiveIntensity: 0.2,
  });
  const cpSign = makeMesh(new THREE.BoxGeometry(14, 2.4, 0.35), cpSignMat, { edges: true });
  cpSign.position.set(0, 3.8, 66);
  cp.add(cpSign);

  // Shaded Banyan & Rain Trees along Cubbon Park Avenue
  for (let i = 0; i < 12; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const zOff = -52 + Math.floor(i / 2) * 20;
    const tree = createCanopyTree(mats, 1.15);
    tree.position.set(side * 34, 0, zOff);
    cp.add(tree);
  }
  for (const [bx, bz] of [
    [-48, -28],
    [48, -28],
    [-48, 28],
    [48, 28],
  ]) {
    const banyan = new THREE.Object3D();
    banyan.position.set(bx, 0, bz);
    banyan.userData.instancedProp = { kind: 'banyan', scale: 1.15 };
    cp.add(banyan);
  }

  worldGroup.add(cp);
}

/**
 * Constructs the entire 2400m x 2400m Bengaluru Open World.
 */
export function buildBengaluruWorld(scene, mats) {
  const worldGroup = new THREE.Group();
  worldGroup.name = 'BengaluruOpenWorld';
  const walkableSurfaces = [];

  // 1. Base 2400m x 2400m Ground Plane
  const ground = makeMesh(new THREE.PlaneGeometry(WORLD_SIZE, WORLD_SIZE), mats.groundEarth, {
    castShadow: false,
    receiveShadow: true,
  });
  ground.rotation.x = -Math.PI * 0.5;
  ground.position.y = 0;
  worldGroup.add(ground);
  walkableSurfaces.push(ground);

  // 2. Merged Arterial Road Network + Footpaths/Kerbs (under 4 draw calls total!)
  const arterialGeos = [];
  const flyoverRoadGeos = [];
  const curbSidewalkGeos = [];
  const roadMat4 = new THREE.Matrix4();
  const roadQuat = new THREE.Quaternion();
  const roadPos = new THREE.Vector3();
  const roadScale = new THREE.Vector3(1, 1, 1);

  function addMergedRoadStrip(length, width, style, x, y, z, yaw = 0, repeatScale = 24) {
    const g = createUVScaledBoxGeo(width, 0.14, length, 1, Math.max(1, length / repeatScale));
    roadQuat.setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
    roadPos.set(x, y, z);
    roadMat4.compose(roadPos, roadQuat, roadScale);
    g.applyMatrix4(roadMat4);
    (style === 'arterial' ? arterialGeos : flyoverRoadGeos).push(g);

    // Register analytical flat road surface
    const rx = Math.abs(Math.cos(yaw)) * (width * 0.5) + Math.abs(Math.sin(yaw)) * (length * 0.5);
    const rz = Math.abs(Math.sin(yaw)) * (width * 0.5) + Math.abs(Math.cos(yaw)) * (length * 0.5);

    // Matching footpath kerbs along both edges of the corridor
    for (const side of [-1, 1]) {
      const lat = side * (width * 0.5 + 1.5);
      const kg = createUVScaledBoxGeo(2.8, 0.18, length, 1, Math.max(1, length / 12));
      const kx = x + Math.cos(yaw) * lat;
      const kz = z - Math.sin(yaw) * lat;
      roadPos.set(kx, y + 0.03, kz);
      roadMat4.compose(roadPos, roadQuat, roadScale);
      kg.applyMatrix4(roadMat4);
      curbSidewalkGeos.push(kg);
    }
    void rx;
    void rz;
  }

  addMergedRoadStrip(2300, 28, 'arterial', 0, 0.04, 0, Math.PI * 0.5, 28); // ORR
  addMergedRoadStrip(2300, 26, 'arterial', -320, 0.05, 0, 0, 28); // Hosur Rd
  addMergedRoadStrip(2300, 24, 'arterial', 560, 0.05, 0, 0, 28); // Marathahalli Rd
  addMergedRoadStrip(1350, 20, 'flyover', 290, 0.055, -460, Math.PI * 0.5, 24); // AECS Rd
  addMergedRoadStrip(640, 20, 'arterial', 0, 0.055, -310, Math.PI * 0.5, 20); // MG Road / Trinity
  addMergedRoadStrip(520, 20, 'flyover', -200, 0.055, 415, Math.PI * 0.5, 12); // Koramangala
  addMergedRoadStrip(520, 20, 'flyover', -560, 0.055, 260, Math.PI * 0.5, 12); // Lalbagh link
  addMergedRoadStrip(680, 20, 'arterial', -645, 0.055, 315, 0, 14); // Market Ave
  addMergedRoadStrip(660, 22, 'arterial', -625, 0.055, -480, Math.PI * 0.5, 14); // Heritage Blvd
  addMergedRoadStrip(880, 20, 'flyover', -605, 0.055, -430, 0, 16); // Palace Rd
  addMergedRoadStrip(640, 20, 'flyover', -140, 0.055, -780, Math.PI * 0.5, 14); // Hebbal link

  if (arterialGeos.length > 0) {
    const mArt = new THREE.Mesh(mergeGeometries(arterialGeos, false), mats.roadArterial);
    mArt.receiveShadow = true;
    mArt.castShadow = false;
    worldGroup.add(mArt);
  }
  if (flyoverRoadGeos.length > 0) {
    const mFly = new THREE.Mesh(mergeGeometries(flyoverRoadGeos, false), mats.roadFlyover);
    mFly.receiveShadow = true;
    mFly.castShadow = false;
    worldGroup.add(mFly);
  }
  if (curbSidewalkGeos.length > 0) {
    const mCurb = new THREE.Mesh(mergeGeometries(curbSidewalkGeos, false), mats.sidewalk);
    mCurb.receiveShadow = true;
    mCurb.castShadow = false;
    worldGroup.add(mCurb);
  }

  // ORR Streetlamps & Palms + MG Road / AECS Streetlamps
  for (let x = -900; x <= 900; x += 90) {
    const lamp = createStreetLamp(mats, 9.0, true);
    lamp.position.set(x, 0, 0);
    worldGroup.add(lamp);

    if (Math.abs(x) > 140 && Math.abs(x + 320) > 70) {
      const palm = createPalmTree(mats, 10.5, x);
      palm.position.set(x, 0, -17.5);
      worldGroup.add(palm);
    }
  }
  for (let z = -880; z <= 880; z += 110) {
    if (Math.abs(z) < 55) continue;
    const hLamp = createStreetLamp(mats, 8.8, true);
    hLamp.position.set(-320, 0, z);
    hLamp.rotation.y = Math.PI * 0.5;
    worldGroup.add(hLamp);
  }

  // 3. Progressive Sector Landmarks (unlocked by Campaign Level 1..7+)
  const sectorGroups = {};
  function makeSectorGroup(minLevel) {
    const grp = new THREE.Group();
    grp.name = `BengaluruSector_L${minLevel}`;
    grp.userData.sectorMinLevel = minLevel;
    worldGroup.add(grp);
    sectorGroups[minLevel] = grp;
    return grp;
  }

  const s1 = makeSectorGroup(1);
  const s2 = makeSectorGroup(2);
  const s3 = makeSectorGroup(3);
  const s4 = makeSectorGroup(4);
  const s5 = makeSectorGroup(5);
  const s6 = makeSectorGroup(6);
  const s7 = makeSectorGroup(7);

  const flashingLightBars = [];
  // Level 1: AECS Layout & CMRIT Campus
  buildCMRITCampus(s1, mats, walkableSurfaces);

  // Level 2: Intel ORR Campus, Marathahalli & Emergency Services
  buildIntelCampus(s2, mats, walkableSurfaces);
  buildPoliceStation(s2, mats, walkableSurfaces, flashingLightBars);
  buildGeneralHospital(s2, mats, walkableSurfaces, flashingLightBars);
  buildFireStation(s2, mats, walkableSurfaces, flashingLightBars);
  buildCityBlocks(s2, mats, walkableSurfaces);

  // Level 3: Silk Board Flyover, Koramangala & UB City / MG Road Trinity Metro
  buildSilkBoardFlyover(s3, mats, walkableSurfaces);
  const metroTrains = buildNammaMetro(s3, mats);
  buildKoramangalaDistrict(s3, mats, walkableSurfaces);
  buildUBCityAndMGRoad(s3, mats, walkableSurfaces);

  // Level 4: Bellandur Lake & Electronic City Expressway
  buildBellandurLake(s4, mats);
  buildElectronicCityCorridor(s4, mats, walkableSurfaces);

  // Level 5: Lalbagh Botanical Garden, KR Market & Cubbon Park
  buildLalbaghAndKRMarket(s5, mats, walkableSurfaces);
  buildCubbonPark(s5, mats, walkableSurfaces);

  // Level 6: Vidhana Soudha, Majestic & Bangalore Palace
  buildHeritagePowerSector(s6, mats, walkableSurfaces);

  // Level 7-8: Hebbal Lakefront & Multi-Tier Flyover
  buildHebbalSector(s7, mats, walkableSurfaces);

  // Digital Twin Smart Signal Cantilevers at Silk Board, Marathahalli, Hospital & Fire Corridors
  const smartSignals = [];
  const signalSpecs = [
    { name: 'Silk Board Corridor', x: -302, z: 16, yaw: 0 },
    { name: 'Marathahalli Corridor', x: 544, z: 16, yaw: 0 },
    { name: 'Hospital Corridor', x: 345, z: 16, yaw: Math.PI },
    { name: 'Fire Station Corridor', x: -304, z: -265, yaw: Math.PI * 0.5 },
  ];
  for (let sIdx = 0; sIdx < signalSpecs.length; sIdx++) {
    const sp = signalSpecs[sIdx];
    const sigGroup = new THREE.Group();
    sigGroup.position.set(sp.x, 0, sp.z);
    sigGroup.rotation.y = sp.yaw;

    const pole = makeMesh(new THREE.CylinderGeometry(0.16, 0.22, 6.2, 8), mats.darkConcrete, {
      edges: true,
      solidCircle: 0.28,
    });
    pole.position.y = 3.1;
    sigGroup.add(pole);

    const arm = makeMesh(new THREE.BoxGeometry(3.8, 0.22, 0.22), mats.darkConcrete, { edges: true });
    arm.position.set(-1.7, 5.9, 0);
    sigGroup.add(arm);

    const box = makeMesh(new THREE.BoxGeometry(0.62, 1.45, 0.52), mats.darkConcrete, { edges: true });
    box.position.set(-2.6, 5.2, 0);
    sigGroup.add(box);

    const redLamp = new THREE.MeshStandardMaterial({
      color: 0xff2b38,
      emissive: new THREE.Color('#ff1e2d'),
      emissiveIntensity: 2.0,
    });
    const greenLamp = new THREE.MeshStandardMaterial({
      color: 0x1aff80,
      emissive: new THREE.Color('#00ff88'),
      emissiveIntensity: 0.12,
    });
    const rBulb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), redLamp);
    rBulb.position.set(-2.6, 5.58, 0.28);
    const gBulb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), greenLamp);
    gBulb.position.set(-2.6, 4.86, 0.28);
    const rBulbBack = rBulb.clone();
    rBulbBack.position.z = -0.28;
    const gBulbBack = gBulb.clone();
    gBulbBack.position.z = -0.28;
    sigGroup.add(rBulb, gBulb, rBulbBack, gBulbBack);

    const corridorGlow = new THREE.Mesh(
      new THREE.RingGeometry(1.1, 1.5, 20),
      new THREE.MeshBasicMaterial({
        color: 0x1aff80,
        transparent: true,
        opacity: 0.0,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    corridorGlow.rotation.x = -Math.PI * 0.5;
    corridorGlow.position.set(-2.6, 0.16, 0);
    sigGroup.add(corridorGlow);

    worldGroup.add(sigGroup);
    smartSignals.push({
      name: sp.name,
      x: sp.x,
      z: sp.z,
      redLamp,
      greenLamp,
      corridorGlow,
      phaseOffset: sIdx * 4.0,
      greenActive: false,
    });
  }

  let greenCorridorEnabled = false;

  // 4. Rush-hour Bengaluru AI traffic (75 GPU-instanced vehicles with IDM car-following & signal queuing)
  // Instantiated after spatial colliders & getSurfaceHeight are finalized below.

  scene.add(worldGroup);

  // Extract world-space AABB, rotated OBB, and cylindrical circle colliders into unified registry
  worldGroup.updateMatrixWorld(true);
  const colliders = [];
  const tmpBox = new THREE.Box3();
  const tmpCenter = new THREE.Vector3();
  const tmpVecX = new THREE.Vector3();
  const tmpVecZ = new THREE.Vector3();
  const tmpScale = new THREE.Vector3();
  const tmpStart = new THREE.Vector3();
  const tmpEnd = new THREE.Vector3();

  function getSectorMinLevel(obj) {
    let cur = obj;
    while (cur) {
      if (cur.userData && typeof cur.userData.sectorMinLevel === 'number') {
        return cur.userData.sectorMinLevel;
      }
      cur = cur.parent;
    }
    return 1;
  }

  const propQueue = [];
  const tmpQuat = new THREE.Quaternion();
  const flatSurfaces = [];
  const rampSurfaces = [];

  worldGroup.traverse((obj) => {
    if (obj.userData && obj.userData.instancedProp) {
      obj.getWorldPosition(tmpCenter);
      obj.getWorldQuaternion(tmpQuat);
      const minLvl = getSectorMinLevel(obj);
      propQueue.push({
        spec: obj.userData.instancedProp,
        pos: tmpCenter.clone(),
        quat: tmpQuat.clone(),
        minLevel: minLvl,
      });
    }
    const minLevel = getSectorMinLevel(obj);
    if (obj.userData && obj.userData.solidOBB) {
      const ob = obj.userData.solidOBB;
      obj.getWorldPosition(tmpCenter);
      tmpVecX.set(1, 0, 0).transformDirection(obj.matrixWorld);
      tmpVecZ.set(0, 0, 1).transformDirection(obj.matrixWorld);
      const uLen = Math.hypot(tmpVecX.x, tmpVecX.z) || 1;
      const vLen = Math.hypot(tmpVecZ.x, tmpVecZ.z) || 1;
      colliders.push({
        type: 'obb',
        minLevel,
        cx: tmpCenter.x,
        cz: tmpCenter.z,
        halfW: ob.halfW,
        halfL: ob.halfL,
        ux: tmpVecX.x / uLen,
        uz: tmpVecX.z / uLen,
        vx: tmpVecZ.x / vLen,
        vz: tmpVecZ.z / vLen,
        minY: tmpCenter.y + (ob.minY ?? 0),
        maxY: tmpCenter.y + (ob.maxY ?? 2.4),
      });
    } else if (obj.isMesh && obj.userData.solidCircle) {
      obj.geometry.computeBoundingBox();
      tmpBox.copy(obj.geometry.boundingBox).applyMatrix4(obj.matrixWorld);
      obj.getWorldPosition(tmpCenter);
      obj.getWorldScale(tmpScale);
      colliders.push({
        type: 'circle',
        minLevel,
        cx: tmpCenter.x,
        cz: tmpCenter.z,
        radius: obj.userData.solidCircle * Math.max(tmpScale.x, tmpScale.z),
        minY: tmpBox.min.y,
        maxY: tmpBox.max.y,
      });
    } else if (obj.isMesh && obj.userData.solidCollider) {
      obj.geometry.computeBoundingBox();
      const lbox = obj.geometry.boundingBox;
      tmpBox.copy(lbox).applyMatrix4(obj.matrixWorld);
      tmpVecX.set(1, 0, 0).transformDirection(obj.matrixWorld);
      tmpVecZ.set(0, 0, 1).transformDirection(obj.matrixWorld);
      const rotatedY = Math.abs(tmpVecX.z) > 0.02 || Math.abs(tmpVecZ.x) > 0.02;

      if (rotatedY) {
        lbox.getCenter(tmpCenter);
        tmpCenter.applyMatrix4(obj.matrixWorld);
        obj.getWorldScale(tmpScale);
        const uLen = Math.hypot(tmpVecX.x, tmpVecX.z) || 1;
        const vLen = Math.hypot(tmpVecZ.x, tmpVecZ.z) || 1;
        colliders.push({
          type: 'obb',
          minLevel,
          cx: tmpCenter.x,
          cz: tmpCenter.z,
          halfW: ((lbox.max.x - lbox.min.x) * 0.5) * Math.abs(tmpScale.x),
          halfL: ((lbox.max.z - lbox.min.z) * 0.5) * Math.abs(tmpScale.z),
          ux: tmpVecX.x / uLen,
          uz: tmpVecX.z / uLen,
          vx: tmpVecZ.x / vLen,
          vz: tmpVecZ.z / vLen,
          minY: tmpBox.min.y,
          maxY: tmpBox.max.y,
        });
      } else {
        colliders.push({
          type: 'aabb',
          minLevel,
          minX: tmpBox.min.x,
          maxX: tmpBox.max.x,
          minY: tmpBox.min.y,
          maxY: tmpBox.max.y,
          minZ: tmpBox.min.z,
          maxZ: tmpBox.max.z,
        });
      }
    } else if (obj.userData && obj.userData.rampSpec && obj.parent) {
      const rs = obj.userData.rampSpec;
      tmpStart.set(rs.x0, rs.y0, rs.z0);
      tmpEnd.set(rs.x1, rs.y1, rs.z1);
      obj.parent.localToWorld(tmpStart);
      obj.parent.localToWorld(tmpEnd);

      const dx = tmpEnd.x - tmpStart.x;
      const dz = tmpEnd.z - tmpStart.z;
      const len = Math.hypot(dx, dz) || 1;
      const vx = dx / len;
      const vz = dz / len;
      const ux = -vz;
      const uz = vx;
      const cx = (tmpStart.x + tmpEnd.x) * 0.5;
      const cz = (tmpStart.z + tmpEnd.z) * 0.5;

      // Left & right sloped concrete safety guardrails
      for (const side of [-1, 1]) {
        const latOff = side * (rs.width * 0.5 - 0.32);
        colliders.push({
          type: 'obb',
          minLevel,
          cx: cx + ux * latOff,
          cz: cz + uz * latOff,
          halfW: 0.42,
          halfL: len * 0.5,
          ux,
          uz,
          vx,
          vz,
          y0: tmpStart.y,
          y1: tmpEnd.y,
          bottomOff: -0.7,
          topOff: 1.45,
          solidUnder: false,
          isRail: true,
        });
      }

      // Sloped ramp underside body so vehicles/players cannot enter sideways under ramp
      colliders.push({
        type: 'obb',
        minLevel,
        cx,
        cz,
        halfW: Math.max(0.5, rs.width * 0.5 - 0.55),
        halfL: len * 0.5 - 0.25,
        ux,
        uz,
        vx,
        vz,
        y0: tmpStart.y,
        y1: tmpEnd.y,
        bottomOff: -1.35,
        topOff: -0.1,
        abutmentHeight: 3.2,
      });

      // Analytical sloped ramp surface for O(1) height lookup
      rampSurfaces.push({
        minLevel,
        cx,
        cz,
        halfW: rs.width * 0.5 + 0.15,
        halfL: len * 0.5 + 0.15,
        ux,
        uz,
        vx,
        vz,
        y0: tmpStart.y,
        y1: tmpEnd.y,
      });
    }
  });

  // Extract analytical flat walkable surfaces (skipping infinite ground at y=0 and ramp decks)
  for (let i = 0; i < walkableSurfaces.length; i++) {
    const surf = walkableSurfaces[i];
    if (surf === ground) continue;
    if (surf.parent && surf.parent.userData && surf.parent.userData.rampSpec) continue;
    surf.geometry.computeBoundingBox();
    tmpBox.copy(surf.geometry.boundingBox).applyMatrix4(surf.matrixWorld);
    if (tmpBox.max.y <= 0.09) continue;
    flatSurfaces.push({
      minLevel: getSectorMinLevel(surf),
      minX: tmpBox.min.x,
      maxX: tmpBox.max.x,
      minZ: tmpBox.min.z,
      maxZ: tmpBox.max.z,
      topY: tmpBox.max.y,
    });
  }

  // Batch repeated Palm Trees, Canopy Trees, Streetlamps, Metro T-Piers & Bollards into InstancedMeshes
  const palmProps = propQueue.filter((p) => p.spec.kind === 'palm');
  const canopyProps = propQueue.filter((p) => p.spec.kind === 'canopy');
  const banyanProps = propQueue.filter((p) => p.spec.kind === 'banyan');
  const lampProps = propQueue.filter((p) => p.spec.kind === 'lamp');
  const metroProps = propQueue.filter((p) => p.spec.kind === 'metroPier');

  // Add roadside safety bollards along Silk Board, Intel ORR & CMRIT in 1 InstancedMesh
  const bollardSpots = [];
  for (let x = -40; x <= 40; x += 10) bollardSpots.push({ x, z: 18, minLevel: 2 });
  for (let x = 440; x <= 480; x += 8) bollardSpots.push({ x, z: -472, minLevel: 1 });
  for (let z = 30; z <= 100; z += 14) bollardSpots.push({ x: -306, z, minLevel: 3 });

  const instancedBatches = [];
  const dummy = new THREE.Object3D();
  const zeroScaleMat = new THREE.Matrix4().makeScale(0, 0, 0);

  function createBatch(geo, mat, count, castShadow = true, receiveShadow = true) {
    const im = new THREE.InstancedMesh(geo, mat, Math.max(1, count));
    im.castShadow = castShadow;
    im.receiveShadow = receiveShadow;
    im.frustumCulled = false;
    worldGroup.add(im);
    const records = [];
    instancedBatches.push({ mesh: im, records });
    return { im, records };
  }

  // 1. Instanced Palm Trees (1 trunk segment batch + 1 frond batch = 2 draw calls)
  if (palmProps.length > 0) {
    const palmTrunkBatch = createBatch(
      new THREE.CylinderGeometry(0.24, 0.34, 1.0, 6),
      mats.palmTrunk,
      palmProps.length * 5,
      true,
      true
    );
    const palmFrondGeo = new THREE.ConeGeometry(0.9, 4.2, 4);
    const palmFrondBatch = createBatch(palmFrondGeo, mats.palmLeaf, palmProps.length * 7, true, false);
    let tIdx = 0;
    let fIdx = 0;
    for (const p of palmProps) {
      const h = p.spec.height || 11;
      const seed = p.spec.seed || 1;
      const segH = h / 5;
      const leanDir = seed % 2 === 0 ? 1 : -1;
      let offsetX = 0;
      for (let s = 0; s < 5; s++) {
        offsetX += leanDir * s * 0.12;
        const rScale = 1 - s * 0.1;
        dummy.position.set(p.pos.x + offsetX, p.pos.y + segH * (s + 0.5), p.pos.z);
        dummy.rotation.set(0, 0, -leanDir * s * 0.045);
        dummy.scale.set(rScale, segH + 0.15, rScale);
        dummy.updateMatrix();
        palmTrunkBatch.im.setMatrixAt(tIdx, dummy.matrix);
        palmTrunkBatch.records.push({ idx: tIdx, minLevel: p.minLevel, mat: dummy.matrix.clone() });
        tIdx++;
      }
      for (let f = 0; f < 7; f++) {
        const angle = (f / 7) * Math.PI * 2 + (seed % 5) * 0.3;
        dummy.position.set(
          p.pos.x + offsetX + Math.cos(angle) * 1.65,
          p.pos.y + h - 0.35,
          p.pos.z + Math.sin(angle) * 1.65
        );
        dummy.rotation.set(0, -angle, -1.18);
        dummy.scale.set(0.55, 1, 0.16);
        dummy.updateMatrix();
        palmFrondBatch.im.setMatrixAt(fIdx, dummy.matrix);
        palmFrondBatch.records.push({ idx: fIdx, minLevel: p.minLevel, mat: dummy.matrix.clone() });
        fIdx++;
      }
      colliders.push({
        type: 'circle',
        minLevel: p.minLevel,
        cx: p.pos.x,
        cz: p.pos.z,
        radius: 0.48,
        minY: p.pos.y,
        maxY: p.pos.y + h,
      });
    }
    palmTrunkBatch.im.instanceMatrix.needsUpdate = true;
    palmFrondBatch.im.instanceMatrix.needsUpdate = true;
  }

  // 2. Instanced Canopy Trees (1 trunk batch + 1 foliage puff batch = 2 draw calls)
  if (canopyProps.length > 0) {
    const canTrunkBatch = createBatch(
      new THREE.CylinderGeometry(0.32, 0.5, 4.2, 6),
      mats.palmTrunk,
      canopyProps.length,
      true,
      true
    );
    const canCrownBatch = createBatch(
      new THREE.IcosahedronGeometry(1.0, 1),
      mats.palmLeaf,
      canopyProps.length * 4,
      true,
      false
    );
    const puffs = [
      [0, 5.4, 0, 2.5],
      [-1.4, 4.8, 0.9, 1.85],
      [1.4, 4.9, -0.7, 1.9],
      [0.3, 5.1, 1.3, 1.7],
    ];
    let cT = 0;
    let cP = 0;
    for (const p of canopyProps) {
      const sc = p.spec.scale || 1;
      dummy.position.set(p.pos.x, p.pos.y + 2.1 * sc, p.pos.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(sc, sc, sc);
      dummy.updateMatrix();
      canTrunkBatch.im.setMatrixAt(cT, dummy.matrix);
      canTrunkBatch.records.push({ idx: cT, minLevel: p.minLevel, mat: dummy.matrix.clone() });
      cT++;

      for (const [px, py, pz, r] of puffs) {
        dummy.position.set(p.pos.x + px * sc, p.pos.y + py * sc, p.pos.z + pz * sc);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(r * 1.15 * sc, r * 0.72 * sc, r * 1.15 * sc);
        dummy.updateMatrix();
        canCrownBatch.im.setMatrixAt(cP, dummy.matrix);
        canCrownBatch.records.push({ idx: cP, minLevel: p.minLevel, mat: dummy.matrix.clone() });
        cP++;
      }
      colliders.push({
        type: 'circle',
        minLevel: p.minLevel,
        cx: p.pos.x,
        cz: p.pos.z,
        radius: 0.55 * sc,
        minY: p.pos.y,
        maxY: p.pos.y + 7 * sc,
      });
    }
    canTrunkBatch.im.instanceMatrix.needsUpdate = true;
    canCrownBatch.im.instanceMatrix.needsUpdate = true;
  }

  // 3. Instanced Streetlamps (4 draw calls total for all poles, arms, bulbs & volumetric cones)
  if (lampProps.length > 0) {
    let totalArms = 0;
    for (const p of lampProps) totalArms += p.spec.doubleArm ? 2 : 1;
    const poleBatch = createBatch(
      new THREE.CylinderGeometry(0.11, 0.18, 1.0, 6),
      mats.darkConcrete,
      lampProps.length,
      false,
      true
    );
    const armBatch = createBatch(
      new THREE.BoxGeometry(2.1, 0.12, 0.12),
      mats.darkConcrete,
      totalArms,
      false,
      false
    );
    const bulbBatch = createBatch(
      new THREE.BoxGeometry(0.75, 0.16, 0.34),
      mats.lampGlow,
      totalArms,
      false,
      false
    );
    const shaftBatch = createBatch(
      new THREE.CylinderGeometry(0.22, 2.9, 1.0, 8, 1, true),
      mats.lampShaftMat,
      totalArms,
      false,
      false
    );
    const poolGeo = new THREE.PlaneGeometry(9.5, 9.5);
    poolGeo.rotateX(-Math.PI * 0.5);
    const poolBatch = createBatch(poolGeo, mats.lampPoolMat, totalArms, false, false);
    let lpIdx = 0;
    let arIdx = 0;
    for (const p of lampProps) {
      const h = p.spec.height || 8.5;
      dummy.position.set(p.pos.x, p.pos.y + h * 0.5, p.pos.z);
      dummy.quaternion.copy(p.quat);
      dummy.scale.set(1, h, 1);
      dummy.updateMatrix();
      poleBatch.im.setMatrixAt(lpIdx, dummy.matrix);
      poleBatch.records.push({ idx: lpIdx, minLevel: p.minLevel, mat: dummy.matrix.clone() });
      lpIdx++;

      const dirs = p.spec.doubleArm ? [-1, 1] : [1];
      for (const d of dirs) {
        tmpStart.set(d * 1.0, h - 0.2, 0).applyQuaternion(p.quat).add(p.pos);
        dummy.position.copy(tmpStart);
        dummy.quaternion.copy(p.quat);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        armBatch.im.setMatrixAt(arIdx, dummy.matrix);
        armBatch.records.push({ idx: arIdx, minLevel: p.minLevel, mat: dummy.matrix.clone() });

        tmpStart.set(d * 1.85, h - 0.32, 0).applyQuaternion(p.quat).add(p.pos);
        dummy.position.copy(tmpStart);
        dummy.updateMatrix();
        bulbBatch.im.setMatrixAt(arIdx, dummy.matrix);
        bulbBatch.records.push({ idx: arIdx, minLevel: p.minLevel, mat: dummy.matrix.clone() });

        tmpStart.set(d * 1.85, h * 0.52, 0).applyQuaternion(p.quat).add(p.pos);
        dummy.position.copy(tmpStart);
        dummy.scale.set(1, h * 0.78, 1);
        dummy.updateMatrix();
        shaftBatch.im.setMatrixAt(arIdx, dummy.matrix);
        shaftBatch.records.push({ idx: arIdx, minLevel: p.minLevel, mat: dummy.matrix.clone() });

        tmpStart.set(d * 1.85, 0.14, 0).applyQuaternion(p.quat).add(p.pos);
        dummy.position.copy(tmpStart);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        poolBatch.im.setMatrixAt(arIdx, dummy.matrix);
        poolBatch.records.push({ idx: arIdx, minLevel: p.minLevel, mat: dummy.matrix.clone() });
        arIdx++;
      }
      colliders.push({
        type: 'circle',
        minLevel: p.minLevel,
        cx: p.pos.x,
        cz: p.pos.z,
        radius: 0.32,
        minY: p.pos.y,
        maxY: p.pos.y + h,
      });
    }
    poleBatch.im.instanceMatrix.needsUpdate = true;
    armBatch.im.instanceMatrix.needsUpdate = true;
    bulbBatch.im.instanceMatrix.needsUpdate = true;
    shaftBatch.im.instanceMatrix.needsUpdate = true;
    poolBatch.im.instanceMatrix.needsUpdate = true;
  }

  // 4. Instanced Metro Viaduct T-Piers (2 draw calls total for all 34 piers)
  if (metroProps.length > 0) {
    const colBatch = createBatch(
      new THREE.CylinderGeometry(1.15, 1.4, 1.0, 8),
      mats.concrete,
      metroProps.length,
      true,
      true
    );
    const hamBatch = createBatch(
      new THREE.BoxGeometry(2.6, 1.5, 9.2),
      mats.darkConcrete,
      metroProps.length,
      true,
      true
    );
    for (let i = 0; i < metroProps.length; i++) {
      const p = metroProps[i];
      const deckY = p.spec.deckY || 19.5;
      dummy.position.set(p.pos.x, (deckY - 2) * 0.5, p.pos.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, deckY - 2, 1);
      dummy.updateMatrix();
      colBatch.im.setMatrixAt(i, dummy.matrix);
      colBatch.records.push({ idx: i, minLevel: p.minLevel, mat: dummy.matrix.clone() });

      dummy.position.set(p.pos.x, deckY - 2.3, p.pos.z);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      hamBatch.im.setMatrixAt(i, dummy.matrix);
      hamBatch.records.push({ idx: i, minLevel: p.minLevel, mat: dummy.matrix.clone() });

      colliders.push({
        type: 'circle',
        minLevel: p.minLevel,
        cx: p.pos.x,
        cz: p.pos.z,
        radius: 1.4,
        minY: 0,
        maxY: deckY,
      });
    }
    colBatch.im.instanceMatrix.needsUpdate = true;
    hamBatch.im.instanceMatrix.needsUpdate = true;
  }

  // 5. Instanced Roadside Bollards (1 draw call total)
  if (bollardSpots.length > 0) {
    const bolBatch = createBatch(
      new THREE.CylinderGeometry(0.14, 0.16, 0.9, 6),
      mats.intelBlue,
      bollardSpots.length,
      false,
      true
    );
    for (let i = 0; i < bollardSpots.length; i++) {
      const b = bollardSpots[i];
      dummy.position.set(b.x, 0.45, b.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      bolBatch.im.setMatrixAt(i, dummy.matrix);
      bolBatch.records.push({ idx: i, minLevel: b.minLevel, mat: dummy.matrix.clone() });
    }
    bolBatch.im.instanceMatrix.needsUpdate = true;
  }

  // 6. Instanced Banyan Trees (trunk + 4 aerial prop roots + 2 broad canopy crowns = 3 draw calls total)
  if (banyanProps.length > 0) {
    const bTrunkBatch = createBatch(
      new THREE.CylinderGeometry(0.9, 1.35, 4.6, 8),
      mats.palmTrunk,
      banyanProps.length,
      true,
      true
    );
    const bRootBatch = createBatch(
      new THREE.CylinderGeometry(0.18, 0.28, 4.4, 5),
      mats.palmTrunk,
      banyanProps.length * 4,
      true,
      true
    );
    const bCrownBatch = createBatch(
      new THREE.IcosahedronGeometry(1.0, 1),
      mats.palmLeaf,
      banyanProps.length * 2,
      true,
      false
    );
    let rIdx = 0;
    let cIdx = 0;
    for (let i = 0; i < banyanProps.length; i++) {
      const p = banyanProps[i];
      const sc = p.spec.scale || 1.1;
      dummy.position.set(p.pos.x, p.pos.y + 2.3 * sc, p.pos.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(sc, sc, sc);
      dummy.updateMatrix();
      bTrunkBatch.im.setMatrixAt(i, dummy.matrix);
      bTrunkBatch.records.push({ idx: i, minLevel: p.minLevel, mat: dummy.matrix.clone() });

      const rootOffsets = [
        [-2.8, -2.0],
        [2.8, -2.0],
        [-2.5, 2.4],
        [2.5, 2.4],
      ];
      for (const [rx, rz] of rootOffsets) {
        dummy.position.set(p.pos.x + rx * sc, p.pos.y + 2.2 * sc, p.pos.z + rz * sc);
        dummy.scale.set(sc, sc, sc);
        dummy.updateMatrix();
        bRootBatch.im.setMatrixAt(rIdx, dummy.matrix);
        bRootBatch.records.push({ idx: rIdx, minLevel: p.minLevel, mat: dummy.matrix.clone() });
        rIdx++;
      }

      dummy.position.set(p.pos.x, p.pos.y + 6.3 * sc, p.pos.z);
      dummy.scale.set(6.8 * sc, 2.9 * sc, 6.2 * sc);
      dummy.updateMatrix();
      bCrownBatch.im.setMatrixAt(cIdx, dummy.matrix);
      bCrownBatch.records.push({ idx: cIdx, minLevel: p.minLevel, mat: dummy.matrix.clone() });
      cIdx++;

      dummy.position.set(p.pos.x + 1.2 * sc, p.pos.y + 7.6 * sc, p.pos.z - 0.8 * sc);
      dummy.scale.set(4.8 * sc, 2.4 * sc, 4.6 * sc);
      dummy.updateMatrix();
      bCrownBatch.im.setMatrixAt(cIdx, dummy.matrix);
      bCrownBatch.records.push({ idx: cIdx, minLevel: p.minLevel, mat: dummy.matrix.clone() });
      cIdx++;

      colliders.push({
        type: 'circle',
        minLevel: p.minLevel,
        cx: p.pos.x,
        cz: p.pos.z,
        radius: 1.45 * sc,
        minY: p.pos.y,
        maxY: p.pos.y + 8.5 * sc,
      });
    }
    bTrunkBatch.im.instanceMatrix.needsUpdate = true;
    bRootBatch.im.instanceMatrix.needsUpdate = true;
    bCrownBatch.im.instanceMatrix.needsUpdate = true;
  }

  // 7. Instanced Dense Bengaluru Skyline (260+ commercial towers, Indiranagar/Koramangala shops & apartments + ink outlines)
  (function populateDenseBengaluruSkyline() {
    const seeded = (n) => {
      const s = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
      return s - Math.floor(s);
    };

    const missionClearSpots = [
      [460, -475], [432, -545], [24, 48], [270, 18], [345, 48], [-302, 16], [-295, -44],
      [335, 68], [-306, -4], [-322, -18], [-675, -510], [-705, -750], [-678, 315],
      [-642, 510], [-702, -14], [-845, -480], [-660, -490], [-306, -810], [-275, -695],
      [-25, -885], [192, -68], [-372, -268], [-378, -282], [544, 24], [-55, -14],
      [-235, -446], [42, 140], [500, -480], [0, -10],
    ];

    const landmarkBoxes = [
      // Bellandur Lake + Hebbal Lake
      [85, 540, 120, 595], [-440, 190, -1075, -575],
      // CMRIT + Intel + Emergency Services
      [275, 650, -795, -410], [-165, 165, -5, 340], [100, 230, -150, -15],
      [280, 410, 5, 140], [-480, -330, -325, -205],
      // Silk Board, Koramangala, UB City, Trinity, Cubbon
      [-445, -195, -265, 265], [-385, -100, 325, 480], [-185, -45, -640, -505],
      [30, 120, -350, -270], [-570, -410, -680, -510],
      // Lalbagh, KR Market, Vidhana Soudha, Palace, Majestic
      [-810, -610, 230, 620], [-770, -590, -610, -415], [-765, -595, -860, -650],
      [-960, -790, -550, -410],
      // Electronic City Expressway & Toll
      [-370, -265, 460, 1025],
    ];

    function isFootprintClear(x, z, hw, hd) {
      const pad = 6.5;
      const rx = hw + pad;
      const rz = hd + pad;
      // Road Corridors (ORR, Hosur/SB, Marathahalli, AECS, MG Road, Heritage West, Koramangala, Intel spur)
      if (Math.abs(z) < 40 + rz) return false;
      if (Math.abs(x + 320) < 42 + rx) return false;
      if (Math.abs(x - 560) < 36 + rx) return false;
      if (Math.abs(z + 492) < 32 + rz) return false;
      if (Math.abs(z + 310) < 32 + rz) return false;
      if (Math.abs(x + 690) < 44 + rx && z > -920 && z < 650) return false;
      if (Math.abs(z - 405) < 30 + rz && x > -460 && x < -40) return false;
      if (Math.abs(x) < 22 + rx && z > -550 && z < 45) return false;

      for (let i = 0; i < landmarkBoxes.length; i++) {
        const b = landmarkBoxes[i];
        if (x + rx > b[0] && x - rx < b[1] && z + rz > b[2] && z - rz < b[3]) return false;
      }
      for (let i = 0; i < missionClearSpots.length; i++) {
        const m = missionClearSpots[i];
        if (Math.abs(x - m[0]) < rx + 20 && Math.abs(z - m[1]) < rz + 20) return false;
      }
      for (let i = 0; i < colliders.length; i++) {
        const c = colliders[i];
        if (c.type === 'aabb') {
          if (x + hw + 2.5 > c.minX && x - hw - 2.5 < c.maxX && z + hd + 2.5 > c.minZ && z - hd - 2.5 < c.maxZ) {
            return false;
          }
        } else if (c.type === 'circle') {
          if (Math.abs(x - c.cx) < hw + c.radius + 2.5 && Math.abs(z - c.cz) < hd + c.radius + 2.5) {
            return false;
          }
        }
      }
      return true;
    }

    function getSectorLevel(x, z) {
      if (x > 210 && z < -280) return 1;
      if (x >= -200 && z >= -260 && z <= 220) return 2;
      if (x > 420 && z >= -280 && z <= 180) return 2;
      if (x >= -560 && x <= 140 && z >= -640 && z <= 480) return 3;
      if (x >= -440 && z >= 200) return 4;
      if (x < -560 && z >= 140) return 5;
      if (x < -560 && z < 140) return 6;
      if (z < -640) return 7;
      return 2;
    }

    const archBuckets = {
      glassIT: [],
      glassIntel: [],
      brickWarm: [],
      brickCream: [],
    };
    const roofList = [];
    const accentList = [];
    const awningBuckets = [[], [], []];
    const outlineList = [];

    let seedIdx = 1;
    // Dense Bengaluru urban grid across -940..900 x -940..860
    for (let gx = -920; gx <= 880; gx += 76) {
      for (let gz = -920; gz <= 840; gz += 76) {
        const s0 = seeded(seedIdx++);
        const s1 = seeded(seedIdx++);
        const s2 = seeded(seedIdx++);
        const s3 = seeded(seedIdx++);
        if (s0 < 0.16) continue;

        const x = gx + (s1 - 0.5) * 18;
        const z = gz + (s2 - 0.5) * 18;
        const distCenter = Math.hypot(x, z);
        if (distCenter > 1060) continue;

        const w = 18 + Math.floor(s1 * 18);
        const d = 18 + Math.floor(s2 * 16);
        const isITZone = (x > -240 && x < 420 && Math.abs(z) < 280) || (x > -220 && x < 160 && z < -250 && z > -640);
        const h = isITZone
          ? 24 + Math.floor(s3 * 34)
          : 12 + Math.floor(s3 * 22);

        if (!isFootprintClear(x, z, w * 0.5, d * 0.5)) continue;

        const minLevel = getSectorLevel(x, z);
        let style = 'brickWarm';
        if (isITZone && s0 > 0.42) style = s3 > 0.5 ? 'glassIT' : 'glassIntel';
        else if (s0 > 0.62) style = 'glassIT';
        else if (s3 > 0.5) style = 'brickCream';

        const spec = { x, z, w, d, h, minLevel, seed: s0 };
        archBuckets[style].push(spec);
        outlineList.push(spec);
        if (h >= 16) roofList.push(spec);
        if (style === 'glassIT' || style === 'glassIntel') accentList.push(spec);
        if ((style === 'brickWarm' || style === 'brickCream') && h <= 28) {
          awningBuckets[Math.floor(s1 * 3) % 3].push(spec);
        }

        colliders.push({
          type: 'aabb',
          minLevel,
          minX: x - w * 0.5,
          maxX: x + w * 0.5,
          minY: 0,
          maxY: h,
          minZ: z - d * 0.5,
          maxZ: z + d * 0.5,
        });
      }
    }

    const unitBox = new THREE.BoxGeometry(1, 1, 1);
    const matMap = {
      glassIT: mats.glassIT,
      glassIntel: mats.glassIntel,
      brickWarm: mats.brickWarm,
      brickCream: mats.brickCream,
    };

    for (const [key, list] of Object.entries(archBuckets)) {
      if (list.length === 0) continue;
      const batch = createBatch(unitBox, matMap[key], list.length, true, true);
      for (let i = 0; i < list.length; i++) {
        const b = list[i];
        dummy.position.set(b.x, b.h * 0.5, b.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(b.w, b.h, b.d);
        dummy.updateMatrix();
        batch.im.setMatrixAt(i, dummy.matrix);
        batch.records.push({ idx: i, minLevel: b.minLevel, mat: dummy.matrix.clone() });
      }
      batch.im.instanceMatrix.needsUpdate = true;
    }

    // Crisp dark GTA inked outlines on all instanced buildings (1 draw call)
    if (outlineList.length > 0) {
      const outlineMat = createHullOutlineMaterial(0.11, 0x10131d);
      const outBatch = createBatch(unitBox, outlineMat, outlineList.length, false, false);
      for (let i = 0; i < outlineList.length; i++) {
        const b = outlineList[i];
        dummy.position.set(b.x, b.h * 0.5, b.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(b.w, b.h, b.d);
        dummy.updateMatrix();
        outBatch.im.setMatrixAt(i, dummy.matrix);
        outBatch.records.push({ idx: i, minLevel: b.minLevel, mat: dummy.matrix.clone() });
      }
      outBatch.im.instanceMatrix.needsUpdate = true;
    }

    // Rooftop utility penthouses & water tanks (1 draw call)
    if (roofList.length > 0) {
      const roofBatch = createBatch(unitBox, mats.concrete, roofList.length, false, true);
      for (let i = 0; i < roofList.length; i++) {
        const b = roofList[i];
        const rw = Math.max(4, b.w * 0.42);
        const rd = Math.max(4, b.d * 0.42);
        const rh = 2.2 + (b.seed * 1.8);
        dummy.position.set(b.x + b.w * 0.14, b.h + rh * 0.5, b.z - b.d * 0.12);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(rw, rh, rd);
        dummy.updateMatrix();
        roofBatch.im.setMatrixAt(i, dummy.matrix);
        roofBatch.records.push({ idx: i, minLevel: b.minLevel, mat: dummy.matrix.clone() });
      }
      roofBatch.im.instanceMatrix.needsUpdate = true;
    }

    // IT glass tower glowing blue crown trims (1 draw call)
    if (accentList.length > 0) {
      const crownBatch = createBatch(unitBox, mats.intelBlue, accentList.length, false, false);
      for (let i = 0; i < accentList.length; i++) {
        const b = accentList[i];
        dummy.position.set(b.x, b.h - 0.65, b.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(b.w + 0.35, 1.15, b.d + 0.35);
        dummy.updateMatrix();
        crownBatch.im.setMatrixAt(i, dummy.matrix);
        crownBatch.records.push({ idx: i, minLevel: b.minLevel, mat: dummy.matrix.clone() });
      }
      crownBatch.im.instanceMatrix.needsUpdate = true;
    }

    // Colorful Koramangala / Indiranagar ground-floor shopfront awnings & glowing signs (4 draw calls)
    const awningMats = [mats.autoGreen, mats.bmtcBlue, mats.yellowBus];
    const shopSignList = [];
    for (let aIdx = 0; aIdx < 3; aIdx++) {
      const list = awningBuckets[aIdx];
      if (list.length === 0) continue;
      const awBatch = createBatch(unitBox, awningMats[aIdx], list.length, false, true);
      for (let i = 0; i < list.length; i++) {
        const b = list[i];
        dummy.position.set(b.x, 3.6, b.z + b.d * 0.5 + 1.15);
        dummy.rotation.set(0.18, 0, 0);
        dummy.scale.set(b.w * 0.78, 0.32, 2.3);
        dummy.updateMatrix();
        awBatch.im.setMatrixAt(i, dummy.matrix);
        awBatch.records.push({ idx: i, minLevel: b.minLevel, mat: dummy.matrix.clone() });
        if (i % 2 === 0) shopSignList.push(b);
      }
      awBatch.im.instanceMatrix.needsUpdate = true;
    }
    if (shopSignList.length > 0) {
      const signBatch = createBatch(unitBox, mats.shopSignGlow, shopSignList.length, false, false);
      for (let i = 0; i < shopSignList.length; i++) {
        const b = shopSignList[i];
        dummy.position.set(b.x, 5.15, b.z + b.d * 0.5 + 0.32);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(Math.min(12.5, b.w * 0.62), 1.45, 0.25);
        dummy.updateMatrix();
        signBatch.im.setMatrixAt(i, dummy.matrix);
        signBatch.records.push({ idx: i, minLevel: b.minLevel, mat: dummy.matrix.clone() });
      }
      signBatch.im.instanceMatrix.needsUpdate = true;
    }
  })();

  // 8. Instanced BMTC Bus Shelters, Road Median Dividers & Traffic Signal Posts
  (function populateInstancedStreetFurniture() {
    const unitBox = new THREE.BoxGeometry(1, 1, 1);
    const poleCyl = new THREE.CylinderGeometry(0.11, 0.14, 1, 6);

    // BMTC Bus Shelters along major avenues
    const shelterSpots = [
      { x: 472, z: -474, yaw: 0, minLevel: 1 },
      { x: 536, z: -260, yaw: Math.PI * 0.5, minLevel: 1 },
      { x: 35, z: 22, yaw: 0, minLevel: 2 },
      { x: 255, z: -22, yaw: 0, minLevel: 2 },
      { x: 540, z: 22, yaw: 0, minLevel: 2 },
      { x: -120, z: -472, yaw: 0, minLevel: 3 },
      { x: 65, z: -288, yaw: 0, minLevel: 3 },
      { x: -255, z: 382, yaw: 0, minLevel: 3 },
      { x: -725, z: 355, yaw: Math.PI * 0.5, minLevel: 5 },
      { x: -820, z: -445, yaw: 0, minLevel: 6 },
    ];
    const shRoof = createBatch(unitBox, mats.bmtcBlue, shelterSpots.length, true, true);
    const shBack = createBatch(unitBox, mats.concrete, shelterSpots.length, true, true);
    const shBench = createBatch(unitBox, mats.yellowBus, shelterSpots.length, false, true);
    for (let i = 0; i < shelterSpots.length; i++) {
      const s = shelterSpots[i];
      dummy.position.set(s.x, 3.05, s.z);
      dummy.rotation.set(0, s.yaw, 0);
      dummy.scale.set(9.2, 0.28, 3.2);
      dummy.updateMatrix();
      shRoof.im.setMatrixAt(i, dummy.matrix);
      shRoof.records.push({ idx: i, minLevel: s.minLevel, mat: dummy.matrix.clone() });

      const bx = -Math.sin(s.yaw) * 1.25;
      const bz = -Math.cos(s.yaw) * 1.25;
      dummy.position.set(s.x + bx, 1.5, s.z + bz);
      dummy.scale.set(8.6, 2.8, 0.22);
      dummy.updateMatrix();
      shBack.im.setMatrixAt(i, dummy.matrix);
      shBack.records.push({ idx: i, minLevel: s.minLevel, mat: dummy.matrix.clone() });

      dummy.position.set(s.x + bx * 0.45, 0.55, s.z + bz * 0.45);
      dummy.scale.set(6.8, 0.5, 0.8);
      dummy.updateMatrix();
      shBench.im.setMatrixAt(i, dummy.matrix);
      shBench.records.push({ idx: i, minLevel: s.minLevel, mat: dummy.matrix.clone() });

      const hw = Math.abs(Math.cos(s.yaw)) * 4.5 + Math.abs(Math.sin(s.yaw)) * 1.6;
      const hd = Math.abs(Math.sin(s.yaw)) * 4.5 + Math.abs(Math.cos(s.yaw)) * 1.6;
      colliders.push({
        type: 'aabb',
        minLevel: s.minLevel,
        minX: s.x - hw,
        maxX: s.x + hw,
        minY: 0,
        maxY: 3.2,
        minZ: s.z - hd,
        maxZ: s.z + hd,
      });
    }
    shRoof.im.instanceMatrix.needsUpdate = true;
    shBack.im.instanceMatrix.needsUpdate = true;
    shBench.im.instanceMatrix.needsUpdate = true;

    // Road Median Dividers along ORR & MG Road
    const dividerSpots = [];
    for (let x = -740; x <= 740; x += 28) {
      if (Math.abs(x + 320) < 120 || Math.abs(x - 560) < 42 || Math.abs(x) < 28) continue;
      dividerSpots.push({ x, z: 0, yaw: 0, minLevel: 2 });
    }
    for (let x = -460; x <= 420; x += 28) {
      if (Math.abs(x + 320) < 42 || Math.abs(x) < 28) continue;
      dividerSpots.push({ x, z: -310, yaw: 0, minLevel: 3 });
    }
    const divBatch = createBatch(unitBox, mats.darkConcrete, dividerSpots.length, false, true);
    for (let i = 0; i < dividerSpots.length; i++) {
      const d = dividerSpots[i];
      dummy.position.set(d.x, 0.38, d.z);
      dummy.rotation.set(0, d.yaw, 0);
      dummy.scale.set(16, 0.72, 0.75);
      dummy.updateMatrix();
      divBatch.im.setMatrixAt(i, dummy.matrix);
      divBatch.records.push({ idx: i, minLevel: d.minLevel, mat: dummy.matrix.clone() });
    }
    divBatch.im.instanceMatrix.needsUpdate = true;

    // Roadside Traffic Signal Posts across junctions
    const sigSpots = [
      { x: 544, z: -474, yaw: 0, minLevel: 1 },
      { x: 576, z: -510, yaw: Math.PI, minLevel: 1 },
      { x: -24, z: 22, yaw: 0, minLevel: 2 },
      { x: 24, z: -22, yaw: Math.PI, minLevel: 2 },
      { x: -18, z: -292, yaw: 0, minLevel: 3 },
      { x: 96, z: -328, yaw: Math.PI, minLevel: 3 },
      { x: -302, z: 386, yaw: 0, minLevel: 3 },
      { x: -672, z: -328, yaw: Math.PI * 0.5, minLevel: 6 },
    ];
    const sigPost = createBatch(poleCyl, mats.darkConcrete, sigSpots.length, false, true);
    const sigHead = createBatch(unitBox, mats.trussSteel, sigSpots.length, false, false);
    const sigGlow = createBatch(unitBox, mats.taillightGlow, sigSpots.length, false, false);
    for (let i = 0; i < sigSpots.length; i++) {
      const s = sigSpots[i];
      dummy.position.set(s.x, 2.4, s.z);
      dummy.rotation.set(0, s.yaw, 0);
      dummy.scale.set(1, 4.8, 1);
      dummy.updateMatrix();
      sigPost.im.setMatrixAt(i, dummy.matrix);
      sigPost.records.push({ idx: i, minLevel: s.minLevel, mat: dummy.matrix.clone() });

      dummy.position.set(s.x, 4.5, s.z);
      dummy.scale.set(0.55, 1.35, 0.55);
      dummy.updateMatrix();
      sigHead.im.setMatrixAt(i, dummy.matrix);
      sigHead.records.push({ idx: i, minLevel: s.minLevel, mat: dummy.matrix.clone() });

      dummy.position.set(s.x, 4.7, s.z);
      dummy.scale.set(0.62, 0.36, 0.62);
      dummy.updateMatrix();
      sigGlow.im.setMatrixAt(i, dummy.matrix);
      sigGlow.records.push({ idx: i, minLevel: s.minLevel, mat: dummy.matrix.clone() });

      colliders.push({
        type: 'circle',
        minLevel: s.minLevel,
        cx: s.x,
        cz: s.z,
        radius: 0.25,
        minY: 0,
        maxY: 4.8,
      });
    }
    sigPost.im.instanceMatrix.needsUpdate = true;
    sigHead.im.instanceMatrix.needsUpdate = true;
    sigGlow.im.instanceMatrix.needsUpdate = true;
  })();

  // 9. High-Contrast Zebra Crossings, Junction Stop Lines & Bus-Bay Stripes (2 merged draw calls)
  (function populateRoadMarkings() {
    const whiteGeos = [];
    const amberGeos = [];

    function pushBox(list, x, y, z, w, d) {
      const g = new THREE.BoxGeometry(w, 0.04, d);
      g.translate(x, y, z);
      list.push(g.index ? g.toNonIndexed() : g);
    }

    function addZebraCrossing(cx, cz, spanW, roadW, axis = 'x') {
      const stripes = Math.max(4, Math.floor(roadW / 2.2));
      for (let s = 0; s < stripes; s++) {
        const off = -roadW * 0.5 + 1.1 + s * (roadW / stripes);
        if (axis === 'x') pushBox(whiteGeos, cx, 0.13, cz + off, spanW, 0.9);
        else pushBox(whiteGeos, cx + off, 0.13, cz, 0.9, spanW);
      }
    }

    // Zebra Crossings & Stop Lines at major Bengaluru junctions
    const crossings = [
      // CMRIT Gate & AECS Junction
      { x: 460, z: -460, w: 3.6, roadW: 16, axis: 'x' },
      { x: 542, z: -460, w: 3.8, roadW: 16, axis: 'x' },
      // Intel ORR & Emergency Corridors
      { x: 0, z: 0, w: 3.6, roadW: 24, axis: 'x' },
      { x: 165, z: 0, w: 3.6, roadW: 24, axis: 'x' },
      { x: 345, z: 0, w: 3.8, roadW: 24, axis: 'x' },
      // Silk Board & Marathahalli Junctions
      { x: -282, z: 0, w: 4.0, roadW: 26, axis: 'x' },
      { x: -354, z: 0, w: 4.0, roadW: 26, axis: 'x' },
      { x: -320, z: -26, w: 4.0, roadW: 22, axis: 'z' },
      { x: -320, z: 26, w: 4.0, roadW: 22, axis: 'z' },
      { x: 528, z: 0, w: 4.0, roadW: 24, axis: 'x' },
      { x: 592, z: 0, w: 4.0, roadW: 24, axis: 'x' },
      // MG Road Trinity & Vidhana Soudha
      { x: 75, z: -310, w: 3.6, roadW: 18, axis: 'x' },
      { x: -645, z: -480, w: 3.6, roadW: 18, axis: 'x' },
    ];
    for (const c of crossings) {
      addZebraCrossing(c.x, c.z, c.w, c.roadW, c.axis);
      // Stop-line ahead of zebra crossing
      if (c.axis === 'x') pushBox(whiteGeos, c.x - 3.2, 0.135, c.z, 0.75, c.roadW);
      else pushBox(whiteGeos, c.x, 0.135, c.z - 3.2, c.roadW, 0.75);
    }

    // BMTC Bus-Bay Amber Stripes in front of bus shelters
    const busBays = [
      [472, -468],
      [35, 13],
      [255, -13],
      [540, 13],
      [65, -298],
      [-255, 396],
    ];
    for (const [bx, bz] of busBays) {
      pushBox(amberGeos, bx, 0.135, bz, 14, 0.55);
      for (let t = -6; t <= 6; t += 3) {
        pushBox(amberGeos, bx + t, 0.135, bz + 1.2, 1.4, 0.32);
      }
    }

    if (whiteGeos.length > 0) {
      const mWhite = mergeGeometries(whiteGeos, false);
      if (mWhite) {
        const mesh = new THREE.Mesh(
          mWhite,
          new THREE.MeshBasicMaterial({ color: 0xf4f7fc, polygonOffset: true, polygonOffsetFactor: -1 })
        );
        worldGroup.add(mesh);
      }
    }
    if (amberGeos.length > 0) {
      const mAmber = mergeGeometries(amberGeos, false);
      if (mAmber) {
        const mesh = new THREE.Mesh(
          mAmber,
          new THREE.MeshBasicMaterial({ color: 0xf6c42e, polygonOffset: true, polygonOffsetFactor: -1 })
        );
        worldGroup.add(mesh);
      }
    }
  })();

  // Bellandur Lake water basin barrier (Level 4+)
  colliders.push({
    type: 'aabb',
    minLevel: 4,
    minX: 120,
    maxX: 510,
    minY: -1,
    maxY: 1.5,
    minZ: 160,
    maxZ: 570,
  });

  // Hebbal Lake water basin barrier (Level 7+)
  colliders.push({
    type: 'aabb',
    minLevel: 7,
    minX: -105,
    maxX: 145,
    minY: -1,
    maxY: 1.5,
    minZ: -1045,
    maxZ: -830,
  });

  // Freeze static collider count & build 50m x 50m 2D Spatial Hash Grid
  const staticColliderCount = colliders.length;
  const GRID_CELL_SIZE = 50;
  const GRID_HALF = WORLD_SIZE * 0.5;
  const GRID_DIM = Math.ceil(WORLD_SIZE / GRID_CELL_SIZE);
  const spatialCells = new Array(GRID_DIM * GRID_DIM);

  function insertStaticColliderIntoGrid(c) {
    let minX;
    let maxX;
    let minZ;
    let maxZ;
    if (c.type === 'aabb') {
      minX = c.minX;
      maxX = c.maxX;
      minZ = c.minZ;
      maxZ = c.maxZ;
    } else if (c.type === 'circle') {
      minX = c.cx - c.radius;
      maxX = c.cx + c.radius;
      minZ = c.cz - c.radius;
      maxZ = c.cz + c.radius;
    } else {
      const extX = Math.abs(c.ux) * c.halfW + Math.abs(c.vx) * c.halfL;
      const extZ = Math.abs(c.uz) * c.halfW + Math.abs(c.vz) * c.halfL;
      minX = c.cx - extX;
      maxX = c.cx + extX;
      minZ = c.cz - extZ;
      maxZ = c.cz + extZ;
    }
    const gx0 = Math.max(0, Math.min(GRID_DIM - 1, Math.floor((minX + GRID_HALF) / GRID_CELL_SIZE)));
    const gx1 = Math.max(0, Math.min(GRID_DIM - 1, Math.floor((maxX + GRID_HALF) / GRID_CELL_SIZE)));
    const gz0 = Math.max(0, Math.min(GRID_DIM - 1, Math.floor((minZ + GRID_HALF) / GRID_CELL_SIZE)));
    const gz1 = Math.max(0, Math.min(GRID_DIM - 1, Math.floor((maxZ + GRID_HALF) / GRID_CELL_SIZE)));
    for (let gz = gz0; gz <= gz1; gz++) {
      const rowOff = gz * GRID_DIM;
      for (let gx = gx0; gx <= gx1; gx++) {
        const idx = rowOff + gx;
        if (!spatialCells[idx]) spatialCells[idx] = [c];
        else spatialCells[idx].push(c);
      }
    }
  }

  for (let i = 0; i < staticColliderCount; i++) {
    insertStaticColliderIntoGrid(colliders[i]);
  }

  let queryStamp = 0;
  const queryOut = [];

  colliders.queryNearby = function queryNearby(x, z, radius = 2.0) {
    queryStamp++;
    queryOut.length = 0;
    const pad = radius + 2.5;
    const gx0 = Math.max(0, Math.min(GRID_DIM - 1, Math.floor((x - pad + GRID_HALF) / GRID_CELL_SIZE)));
    const gx1 = Math.max(0, Math.min(GRID_DIM - 1, Math.floor((x + pad + GRID_HALF) / GRID_CELL_SIZE)));
    const gz0 = Math.max(0, Math.min(GRID_DIM - 1, Math.floor((z - pad + GRID_HALF) / GRID_CELL_SIZE)));
    const gz1 = Math.max(0, Math.min(GRID_DIM - 1, Math.floor((z + pad + GRID_HALF) / GRID_CELL_SIZE)));
    for (let gz = gz0; gz <= gz1; gz++) {
      const rowOff = gz * GRID_DIM;
      for (let gx = gx0; gx <= gx1; gx++) {
        const cell = spatialCells[rowOff + gx];
        if (!cell) continue;
        for (let k = 0; k < cell.length; k++) {
          const c = cell[k];
          if (c._qStamp !== queryStamp) {
            c._qStamp = queryStamp;
            if (c.active !== false) queryOut.push(c);
          }
        }
      }
    }
    for (let i = staticColliderCount; i < colliders.length; i++) {
      const c = colliders[i];
      if (c.active !== false) queryOut.push(c);
    }
    return queryOut;
  };

  let unlockedMaxLevel = 1;
  function setUnlockedLevel(maxLvl = 1) {
    unlockedMaxLevel = Math.max(1, Math.min(8, Number(maxLvl) || 1));
    for (const [lvlStr, grp] of Object.entries(sectorGroups)) {
      const lvl = Number(lvlStr);
      grp.visible = lvl <= unlockedMaxLevel;
    }
    for (let i = 0; i < instancedBatches.length; i++) {
      const batch = instancedBatches[i];
      let dirty = false;
      for (let j = 0; j < batch.records.length; j++) {
        const rec = batch.records[j];
        if (rec.minLevel > 1) {
          batch.mesh.setMatrixAt(rec.idx, rec.minLevel <= unlockedMaxLevel ? rec.mat : zeroScaleMat);
          dirty = true;
        }
      }
      if (dirty) batch.mesh.instanceMatrix.needsUpdate = true;
    }
    for (let i = 0; i < colliders.length; i++) {
      const c = colliders[i];
      if (typeof c.minLevel === 'number') {
        c.active = c.minLevel <= unlockedMaxLevel;
      }
    }
    return unlockedMaxLevel;
  }
  for (const grp of Object.values(sectorGroups)) {
    mergeStaticMeshesByMaterial(grp, [mats.roadFlyover, mats.concrete, mats.sidewalk]);
  }
  setUnlockedLevel(1);

  /**
   * Fast O(1) analytical ground, flyover deck & sloped ramp height query (zero Raycaster overhead).
   */
  function getSurfaceHeight(x, currentY, z, maxStepUp = 2.8) {
    let bestY = 0;
    const capY = currentY + maxStepUp;

    for (let i = 0; i < flatSurfaces.length; i++) {
      const s = flatSurfaces[i];
      if (s.minLevel > unlockedMaxLevel) continue;
      if (s.topY <= bestY || s.topY > capY) continue;
      if (x >= s.minX && x <= s.maxX && z >= s.minZ && z <= s.maxZ) {
        bestY = s.topY;
      }
    }

    for (let i = 0; i < rampSurfaces.length; i++) {
      const r = rampSurfaces[i];
      if (r.minLevel > unlockedMaxLevel) continue;
      const rx = x - r.cx;
      const rz = z - r.cz;
      const lx = rx * r.ux + rz * r.uz;
      if (Math.abs(lx) > r.halfW) continue;
      const lz = rx * r.vx + rz * r.vz;
      if (Math.abs(lz) > r.halfL) continue;
      const t = THREE.MathUtils.clamp((lz + r.halfL) / (2 * r.halfL), 0, 1);
      const ry = r.y0 + (r.y1 - r.y0) * t;
      if (ry > bestY && ry <= capY) {
        bestY = ry;
      }
    }

    return bestY;
  }

  const trafficSystem = createBengaluruTrafficSystem(worldGroup, mats, {
    smartSignals,
    getSurfaceHeight,
  });
  const traffic = trafficSystem.vehicles;
  for (let i = 0; i < traffic.length; i++) {
    colliders.push(traffic[i].collider);
  }

  return {
    walkableSurfaces,
    colliders,
    traffic,
    smartSignals,
    getSurfaceHeight,
    setUnlockedLevel,
    getUnlockedLevel: () => unlockedMaxLevel,
    setGreenCorridor(enabled) {
      greenCorridorEnabled = Boolean(enabled);
      return greenCorridorEnabled;
    },
    isGreenCorridorActive() {
      return greenCorridorEnabled;
    },
    updateWorld(dt, elapsed = 0, actorPos = null, isRaining = false, extra = {}) {
      void isRaining;
      for (const t of metroTrains) {
        t.mesh.position.x += t.dir * t.speed * dt;
        if (t.dir > 0 && t.mesh.position.x > 1150) t.mesh.position.x = -1150;
        if (t.dir < 0 && t.mesh.position.x < -1150) t.mesh.position.x = 1150;
      }

      // Smart junction signals & emergency Green Corridor override
      for (let sIdx = 0; sIdx < smartSignals.length; sIdx++) {
        const sig = smartSignals[sIdx];
        const nearActor = actorPos ? Math.hypot(sig.x - actorPos.x, sig.z - actorPos.z) < 160 : false;
        const cycleGreen = ((elapsed + sig.phaseOffset) % 16) > 8;
        const isGreen = greenCorridorEnabled ? true : cycleGreen;
        sig.greenActive = isGreen;
        sig.redLamp.emissiveIntensity = isGreen ? 0.12 : 2.2;
        sig.greenLamp.emissiveIntensity =
          isGreen && greenCorridorEnabled
            ? 2.2 + Math.sin(elapsed * 10 + sIdx) * 0.65
            : isGreen
            ? 2.2
            : 0.12;
        sig.corridorGlow.material.opacity =
          greenCorridorEnabled || nearActor ? (greenCorridorEnabled ? 0.55 : 0.16) : 0;
      }

      // Update 75 GPU-instanced rush-hour vehicles (IDM car-following, signal braking & frustum culling)
      trafficSystem.update(dt, elapsed, actorPos, {
        camera: extra.camera || null,
        greenCorridorEnabled,
        sirenAlert: Boolean(extra.sirenAlert),
      });

      for (let i = 0; i < flashingLightBars.length; i++) {
        const fb = flashingLightBars[i];
        const s = Math.sin(elapsed * 12 + fb.phase) > 0;
        fb.redMat.emissiveIntensity = s ? 2.5 : 0.25;
        fb.blueMat.emissiveIntensity = s ? 0.25 : 2.5;
      }
    },
    getZoneAt(x, z) {
      if (x >= -940 && x <= -810 && z >= -530 && z <= -430) return 'MAJESTIC (KEMPEGOWDA BUS STN)';
      if (x >= -745 && x <= -615 && z >= -840 && z <= -665) return 'BANGALORE PALACE';
      if (x >= -750 && x <= -610 && z >= -590 && z <= -430) return 'VIDHANA SOUDHA';
      if (x >= -395 && x <= -150 && z >= -980 && z <= -600) return 'HEBBAL MULTI-TIER FLYOVER';
      if (x >= -110 && x <= 165 && z >= -1045 && z <= -780) return 'HEBBAL LAKEFRONT';
      if (x >= -790 && x <= -625 && z >= 250 && z <= 395) return 'LALBAGH BOTANICAL GARDEN';
      if (x >= -790 && x <= -625 && z >= 460 && z <= 595) return 'KR MARKET (CITY MARKET)';
      if (x >= -360 && x <= -270 && z >= 465 && z <= 1020) return 'ELECTRONIC CITY EXPRESSWAY';
      if (x >= -370 && x <= -115 && z >= 340 && z <= 465) return 'KORAMANGALA SONY WORLD';
      if (x >= -175 && x <= 115 && z >= -640 && z <= -275) return 'UB CITY & MG ROAD METRO';
      if (x >= -565 && x <= -415 && z >= -675 && z <= -515) return 'CUBBON PARK';
      if (x >= 115 && x <= 215 && z >= -132 && z <= -32) return 'BENGALURU POLICE STATION';
      if (x >= 295 && x <= 395 && z >= 22 && z <= 125) return 'BENGALURU GENERAL HOSPITAL';
      if (x >= -465 && x <= -345 && z >= -308 && z <= -222) return 'BENGALURU FIRE & RESCUE';
      if (x >= 285 && x <= 635 && z >= -785 && z <= -420) return 'CMRIT CAMPUS (AECS LAYOUT)';
      if (x >= -145 && x <= 145 && z >= 6 && z <= 325) return 'INTEL BENGALURU CAMPUS (ORR)';
      if (x >= 105 && x <= 525 && z >= 120 && z <= 585) return 'BELLANDUR LAKE';
      if (
        (Math.abs(x + 320) <= 185 && Math.abs(z) <= 335) ||
        (Math.abs(z) <= 36 && x >= -645 && x <= -110)
      ) {
        return 'SILK BOARD MULTI-LEVEL FLYOVER';
      }
      if (Math.abs(x - 560) <= 125 && Math.abs(z) <= 230) return 'MARATHAHALLI CORRIDOR';
      if (z < -360 && x < 160) return 'INDIRANAGAR LINK CORRIDOR';
      if (Math.abs(z) < 48) return 'OUTER RING ROAD (ORR)';
      return 'BENGALURU OPEN WORLD';
    },
  };
}
