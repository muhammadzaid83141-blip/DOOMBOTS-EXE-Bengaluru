import * as THREE from 'three';
import { createHullOutlineMaterial } from './materials.js?v=20261212g';

// Pre-allocated scratch math objects (zero GC churn inside update loop)
const _crowdObj = new THREE.Object3D();
const _crowdColor = new THREE.Color();

const SKIN_TONES = [0xd9a17a, 0xc78962, 0xb07049, 0x8f5536, 0xe3b18a, 0xa26441];
const HAIR_TONES = [0x141720, 0x221b18, 0x2f241c, 0x1b1e29, 0x3b2c22];

const OUTFITS = {
  student: [
    { top: 0x1bc5bd, bottom: 0x243b5e, accent: 0xf4f7fb },
    { top: 0xff6b3d, bottom: 0x1f2838, accent: 0xffd147 },
    { top: 0x3867d6, bottom: 0x2e4369, accent: 0xffffff },
    { top: 0xf7b731, bottom: 0x232b3b, accent: 0x16b5ad },
    { top: 0x8854d0, bottom: 0x253b59, accent: 0xdfe6f0 },
  ],
  engineer: [
    { top: 0x0071c5, bottom: 0x222a3a, accent: 0x00c7fd },
    { top: 0xe6ecf5, bottom: 0x283447, accent: 0x0071c5 },
    { top: 0x2d4363, bottom: 0x363d4a, accent: 0x7de2ff },
    { top: 0x208f8a, bottom: 0x222936, accent: 0xffffff },
    { top: 0x4b5870, bottom: 0x1d2330, accent: 0x00b4ff },
  ],
  commuter: [
    { top: 0xe84a43, bottom: 0x23334c, accent: 0xf6c343 },
    { top: 0xf39c12, bottom: 0x293b57, accent: 0xfff3d4 },
    { top: 0x20bf6b, bottom: 0x222c3d, accent: 0xf4f7fb },
    { top: 0xd63031, bottom: 0x1e2736, accent: 0xffb347 },
    { top: 0x0fb9b1, bottom: 0x2c3e50, accent: 0xffeaa7 },
    { top: 0x575fcf, bottom: 0x263248, accent: 0xff9f43 },
  ],
  vendor: [
    { top: 0xf3a683, bottom: 0x303952, accent: 0xf7d794 },
    { top: 0x78e08f, bottom: 0x2f3640, accent: 0xf8c291 },
    { top: 0xe58e26, bottom: 0x2c3a47, accent: 0xffffff },
  ],
  cop: [
    { top: 0xf4f6fa, bottom: 0x1e2d4d, accent: 0xd4ff33 }, // Bengaluru Traffic Police white + neon vest
  ],
  police_officer: [
    { top: 0x1c418a, bottom: 0x14264f, accent: 0xf4c430 }, // Precinct police officer blue
  ],
  paramedic: [
    { top: 0xf7fbff, bottom: 0x0b7b85, accent: 0xe62938 }, // Doctor coat
    { top: 0x0e8c96, bottom: 0x0a5964, accent: 0xf7fbff }, // Paramedic scrubs
  ],
  firefighter: [
    { top: 0xc92a2a, bottom: 0x222633, accent: 0xf5c842 }, // Fire & Rescue turnout gear
  ],
  arjun: [{ top: 0xff7b29, bottom: 0x262f40, accent: 0xffd147 }],
  kavya: [{ top: 0x1bc5bd, bottom: 0x223352, accent: 0x00b4ff }],
  vikram: [{ top: 0xd63031, bottom: 0x222633, accent: 0xf6c343 }],
};

const VOICE_LINES = {
  flood: ['Water is rising fast!', 'Help me!', 'Drain is blocked!'],
  crash: ['Silk Board jam again!', 'Someone clear this crash!', 'Road is blocked!'],
  fire: ['Watch the sparks!', 'Help me!', 'Need cooling fast!'],
  spark: ['Watch the sparks!', 'Short circuit! Help!'],
  dodge: ['Watch out!', 'Careful guru!', 'Side please!', 'Whoa! Easy!'],
  celebrate: ['Thank you boss!', 'Yeah! Bengaluru hero!', 'Respect, boss!'],
  chat: ['Silk Board jam again!', 'Metro is super packed!', 'Heading to Intel ORR!', 'Coffee at Koramangala?'],
};

function createSpeechBubblePool(scene, poolSize = 12) {
  const texCache = new Map();

  function getBubbleTexture(text, mood) {
    const key = `${mood}:${text}`;
    if (texCache.has(key)) return texCache.get(key);

    const canvas = document.createElement('canvas');
    canvas.width = 400;
    canvas.height = 112;
    const ctx = canvas.getContext('2d');

    const accent =
      mood === 'celebrate' ? '#1bc5bd' : mood === 'dodge' ? '#ffb347' : '#ff5d5d';

    // Rounded comic speech bubble + pointer tail
    ctx.fillStyle = '#0c101a';
    ctx.beginPath();
    ctx.roundRect(14, 10, 372, 74, 18);
    ctx.fill();

    ctx.fillStyle = '#f8fbff';
    ctx.strokeStyle = '#0c101a';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(10, 6, 372, 74, 18);
    ctx.fill();
    ctx.stroke();

    // Pointer tail
    ctx.fillStyle = '#f8fbff';
    ctx.beginPath();
    ctx.moveTo(180, 77);
    ctx.lineTo(196, 102);
    ctx.lineTo(214, 77);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#0c101a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(180, 78);
    ctx.lineTo(196, 102);
    ctx.lineTo(214, 78);
    ctx.stroke();

    // Left accent strip inside bubble
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.roundRect(22, 18, 10, 50, 5);
    ctx.fill();

    // Bold comic text
    ctx.fillStyle = '#0c101a';
    ctx.font = 'bold 26px "Space Grotesk", Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 44, 44, 326);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    texCache.set(key, tex);
    return tex;
  }

  const sprites = [];
  for (let i = 0; i < poolSize; i++) {
    const mat = new THREE.SpriteMaterial({
      transparent: true,
      depthTest: true,
      depthWrite: false,
    });
    const sp = new THREE.Sprite(mat);
    sp.scale.set(3.2, 0.9, 1);
    sp.visible = false;
    sp.renderOrder = 6;
    scene.add(sp);
    sprites.push(sp);
  }

  return {
    sync(speakers) {
      for (let i = 0; i < sprites.length; i++) {
        const sp = sprites[i];
        const entry = speakers[i];
        if (!entry) {
          sp.visible = false;
          continue;
        }
        const tex = getBubbleTexture(entry.text, entry.mood);
        if (sp.material.map !== tex) {
          sp.material.map = tex;
          sp.material.needsUpdate = true;
        }
        sp.position.set(entry.x, entry.y + 2.38, entry.z);
        sp.visible = true;
      }
    },
  };
}

function createSharedNPCResources(mats) {
  const geo = {
    pelvis: new THREE.CylinderGeometry(0.155, 0.145, 0.15, 8),
    torso: new THREE.CylinderGeometry(0.175, 0.145, 0.46, 9),
    neck: new THREE.CylinderGeometry(0.055, 0.062, 0.09, 7),
    head: new THREE.SphereGeometry(0.132, 10, 8),
    jaw: new THREE.SphereGeometry(0.098, 8, 6),
    hairCrown: new THREE.SphereGeometry(0.14, 10, 8),
    hairBun: new THREE.SphereGeometry(0.072, 8, 6),
    hairBob: new THREE.CylinderGeometry(0.142, 0.156, 0.18, 9),
    capBrim: new THREE.CylinderGeometry(0.16, 0.16, 0.04, 10),
    upperArm: new THREE.CylinderGeometry(0.048, 0.04, 0.24, 7),
    forearm: new THREE.CylinderGeometry(0.04, 0.032, 0.22, 7),
    thigh: new THREE.CylinderGeometry(0.072, 0.058, 0.39, 8),
    shin: new THREE.CylinderGeometry(0.056, 0.044, 0.37, 8),
    shoe: new THREE.SphereGeometry(0.085, 8, 6),
    backpack: new THREE.CylinderGeometry(0.14, 0.15, 0.32, 8),
    satchel: new THREE.CylinderGeometry(0.09, 0.09, 0.22, 7),
    lanyard: new THREE.CylinderGeometry(0.03, 0.03, 0.22, 6),
  };

  const outlineMat = createHullOutlineMaterial(0.014, 0x10131d);
  const skinMats = SKIN_TONES.map((c) => mats.makeToon({ color: c }));
  const hairMats = HAIR_TONES.map((c) => mats.makeToon({ color: c }));
  const shoeMat = mats.makeToon({ color: 0xeaf0f8 });
  const lanyardMat = mats.makeToon({ color: 0x00b4ff });
  const bagMat = mats.makeToon({ color: 0x262d3d });
  const copVestMat = mats.makeToon({ color: 0xd4ff33 });
  const copCapMat = mats.makeToon({ color: 0x1a2744 });

  const outfitCache = new Map();
  const getToonMat = (hex) => {
    if (!outfitCache.has(hex)) outfitCache.set(hex, mats.makeToon({ color: hex }));
    return outfitCache.get(hex);
  };

  return {
    geo,
    outlineMat,
    skinMats,
    hairMats,
    shoeMat,
    lanyardMat,
    bagMat,
    copVestMat,
    copCapMat,
    getToonMat,
  };
}

function addHull(mesh, res) {
  const hull = new THREE.Mesh(mesh.geometry, res.outlineMat);
  hull.castShadow = false;
  hull.receiveShadow = false;
  mesh.add(hull);
}

/**
 * Builds an articulated 3D human pedestrian (local -Z = forward).
 */
function buildHumanNPC(res, archetype, index) {
  const root = new THREE.Group();
  const skinMat = res.skinMats[index % res.skinMats.length];
  const hairMat = res.hairMats[(index * 3) % res.hairMats.length];
  const palette = OUTFITS[archetype] || OUTFITS.commuter;
  const look = palette[index % palette.length];
  const topMat = res.getToonMat(look.top);
  const bottomMat = res.getToonMat(look.bottom);
  const accentMat = res.getToonMat(look.accent);

  const heightScale = 0.94 + ((index * 17) % 13) * 0.01;
  root.scale.setScalar(heightScale);

  const pelvis = new THREE.Group();
  pelvis.position.y = 0.84;
  root.add(pelvis);

  const pelvisMesh = new THREE.Mesh(res.geo.pelvis, bottomMat);
  pelvisMesh.scale.set(1.12, 1, 0.78);
  pelvisMesh.castShadow = true;
  pelvis.add(pelvisMesh);

  const torsoPivot = new THREE.Group();
  torsoPivot.position.y = 0.06;
  pelvis.add(torsoPivot);

  const chest = new THREE.Mesh(res.geo.torso, archetype === 'cop' ? res.copVestMat : topMat);
  chest.scale.set(1.16, 1, 0.72);
  chest.position.y = 0.23;
  chest.castShadow = true;
  addHull(chest, res);
  torsoPivot.add(chest);

  // Archetype accessories
  if (archetype === 'student') {
    const pack = new THREE.Mesh(res.geo.backpack, accentMat);
    pack.scale.set(0.95, 1, 0.55);
    pack.position.set(0, 0.24, 0.16);
    pack.castShadow = true;
    addHull(pack, res);
    torsoPivot.add(pack);
  } else if (archetype === 'engineer') {
    const badge = new THREE.Mesh(res.geo.lanyard, res.lanyardMat);
    badge.scale.set(1.4, 1, 0.4);
    badge.position.set(0.05, 0.28, -0.13);
    torsoPivot.add(badge);

    const satchel = new THREE.Mesh(res.geo.satchel, res.bagMat);
    satchel.scale.set(0.75, 1, 1.3);
    satchel.position.set(0.21, 0.02, 0.02);
    torsoPivot.add(satchel);
  } else if (archetype === 'vendor') {
    const apron = new THREE.Mesh(res.geo.backpack, accentMat);
    apron.scale.set(1.1, 1.05, 0.35);
    apron.position.set(0, 0.18, -0.12);
    torsoPivot.add(apron);
  } else if (archetype !== 'cop' && index % 2 === 0) {
    const tote = new THREE.Mesh(res.geo.satchel, accentMat);
    tote.scale.set(0.65, 1.1, 1.15);
    tote.position.set(-0.21, 0.03, 0.02);
    torsoPivot.add(tote);
  }

  // Neck & Sculpted Head
  const neck = new THREE.Mesh(res.geo.neck, skinMat);
  neck.position.y = 0.49;
  torsoPivot.add(neck);

  const headPivot = new THREE.Group();
  headPivot.position.y = 0.54;
  torsoPivot.add(headPivot);

  const cranium = new THREE.Mesh(res.geo.head, skinMat);
  cranium.scale.set(0.9, 1.05, 0.95);
  cranium.position.y = 0.12;
  cranium.castShadow = true;
  addHull(cranium, res);
  headPivot.add(cranium);

  const jaw = new THREE.Mesh(res.geo.jaw, skinMat);
  jaw.scale.set(0.85, 0.8, 0.92);
  jaw.position.set(0, 0.055, -0.02);
  headPivot.add(jaw);

  if (archetype === 'cop' || archetype === 'police_officer' || archetype === 'firefighter') {
    const capMat = archetype === 'firefighter' ? accentMat : res.copCapMat;
    const capCrown = new THREE.Mesh(res.geo.hairCrown, capMat);
    capCrown.scale.set(1.04, 0.58, 1.08);
    capCrown.position.set(0, 0.22, 0);
    addHull(capCrown, res);
    headPivot.add(capCrown);

    const visor = new THREE.Mesh(res.geo.capBrim, capMat);
    visor.scale.set(0.95, 1, 0.85);
    visor.position.set(0, 0.19, -0.09);
    headPivot.add(visor);
  } else {
    const hairStyle = index % 4;
    const hairCap = new THREE.Mesh(res.geo.hairCrown, hairMat);
    hairCap.scale.set(0.94, 0.8, 1.0);
    hairCap.position.set(0, 0.185, 0.02);
    addHull(hairCap, res);
    headPivot.add(hairCap);

    if (hairStyle === 1) {
      const bun = new THREE.Mesh(res.geo.hairBun, hairMat);
      bun.position.set(0, 0.16, 0.14);
      addHull(bun, res);
      headPivot.add(bun);
    } else if (hairStyle === 2) {
      const bob = new THREE.Mesh(res.geo.hairBob, hairMat);
      bob.scale.set(0.96, 1, 0.92);
      bob.position.set(0, 0.11, 0.035);
      addHull(bob, res);
      headPivot.add(bob);
    } else if (hairStyle === 3) {
      const wave = new THREE.Mesh(res.geo.hairBun, hairMat);
      wave.scale.set(1.2, 0.72, 1.15);
      wave.position.set(0, 0.24, -0.05);
      headPivot.add(wave);
    }
  }

  // Articulated Arms
  function makeArm(side) {
    const sh = new THREE.Group();
    sh.position.set(side * 0.23, 0.4, 0);
    const ua = new THREE.Mesh(res.geo.upperArm, topMat);
    ua.position.y = -0.12;
    ua.castShadow = true;
    sh.add(ua);

    const el = new THREE.Group();
    el.position.y = -0.24;
    sh.add(el);
    const fa = new THREE.Mesh(res.geo.forearm, skinMat);
    fa.position.y = -0.11;
    el.add(fa);
    return { sh, el };
  }
  const armL = makeArm(-1);
  const armR = makeArm(1);
  torsoPivot.add(armL.sh);
  torsoPivot.add(armR.sh);

  // Articulated Legs
  function makeLeg(side) {
    const hip = new THREE.Group();
    hip.position.set(side * 0.105, -0.03, 0);
    const th = new THREE.Mesh(res.geo.thigh, bottomMat);
    th.position.y = -0.195;
    th.castShadow = true;
    hip.add(th);

    const knee = new THREE.Group();
    knee.position.y = -0.39;
    hip.add(knee);
    const sn = new THREE.Mesh(res.geo.shin, bottomMat);
    sn.position.y = -0.185;
    knee.add(sn);

    const shoe = new THREE.Mesh(res.geo.shoe, res.shoeMat);
    shoe.scale.set(0.7, 0.52, 1.35);
    shoe.position.set(0, -0.38, -0.035);
    knee.add(shoe);
    return { hip, knee };
  }
  const legL = makeLeg(-1);
  const legR = makeLeg(1);
  pelvis.add(legL.hip);
  pelvis.add(legR.hip);

  return {
    mesh: root,
    topColor: new THREE.Color(archetype === 'cop' ? 0xd4ff33 : look.top),
    joints: { pelvis, torsoPivot, headPivot, armL, armR, legL, legR },
  };
}

/**
 * Dense Bengaluru population (~78 pedestrians):
 *   - 16 CMRIT students (AECS Layout & campus)
 *   - 16 Intel ORR engineers (campus plaza & ORR gate)
 *   - 26 Commuters (Silk Board, ORR, Bellandur, Marathahalli, Indiranagar, KR Puram, Koramangala)
 *   - 10 Vendors (footpath stalls & bus stops)
 *   - 10 Bengaluru Traffic Cops (major junctions)
 */
function buildNPCSpawnPlan() {
  const plan = [];

  // 16 CMRIT Students
  const cmritSpots = [
    [435, -495, 455, -545],
    [475, -510, 488, -565],
    [420, -560, 445, -625],
    [495, -575, 485, -640],
    [445, -645, 480, -650],
    [405, -525, 395, -585],
    [515, -520, 525, -580],
    [430, -445, 495, -445],
    [390, -680, 430, -660],
    [535, -640, 515, -690],
    [452, -490, 470, -520],
    [418, -515, 445, -515],
    [480, -605, 505, -635],
    [360, -445, 425, -445],
    [500, -445, 560, -445],
    [435, -590, 475, -590],
  ];
  for (const s of cmritSpots) plan.push({ archetype: 'student', waypoints: s });

  // 16 Intel ORR Engineers
  const intelSpots = [
    [-25, 78, -25, 145],
    [25, 78, 25, 145],
    [-42, 130, 42, 130],
    [-32, 168, 32, 168],
    [-72, 85, -72, 135],
    [72, 85, 72, 135],
    [-55, 22, 55, 22],
    [-20, 22, -95, 22],
    [20, 22, 95, 22],
    [-12, 198, 18, 228],
    [-35, 105, -18, 135],
    [35, 105, 18, 135],
    [-65, 155, -25, 155],
    [65, 155, 25, 155],
    [78, 70, 78, 145],
    [-82, 55, -82, 125],
  ];
  for (const s of intelSpots) plan.push({ archetype: 'engineer', waypoints: s });

  // 26 Bengaluru Commuters across major bus stops & footpaths
  const commuterSpots = [
    [-345, -80, -345, 80],
    [-295, -85, -295, 85],
    [-265, 22, -165, 22],
    [-385, 22, -485, 22],
    [-420, -22, -230, -22],
    [-180, -22, -80, -22],
    [130, 144, 240, 144],
    [260, 144, 385, 144],
    [102, 195, 102, 330],
    [102, 355, 102, 495],
    [536, -150, 536, -45],
    [584, -145, 584, -30],
    [536, 45, 536, 165],
    [584, 40, 584, 175],
    [-280, -444, -145, -444],
    [-344, -365, -344, -440],
    [-292, 42, -292, 115],
    [-150, 22, -65, 22],
    [135, 22, 205, 22],
    [245, 22, 340, 22],
    [420, 22, 515, 22],
    [615, 22, 725, 22],
    [620, -22, 740, -22],
    [-295, 320, -295, 410],
    [-345, 310, -345, 405],
    [536, -260, 536, -185],
  ];
  for (const s of commuterSpots) plan.push({ archetype: 'commuter', waypoints: s });

  // 10 Bengaluru Street Vendors near plazas, bus stops & lakefront
  const vendorSpots = [
    [-288, 32, -280, 32],
    [-352, 32, -352, 44],
    [432, -442, 442, -442],
    [486, -442, 496, -442],
    [590, -70, 590, -56],
    [590, 75, 590, 88],
    [145, 138, 158, 138],
    [305, 142, 318, 142],
    [-215, -442, -205, -442],
    [665, 22, 675, 22],
  ];
  for (const s of vendorSpots) plan.push({ archetype: 'vendor', waypoints: s });

  // 10 Bengaluru Traffic Cops stationed at Silk Board, ORR, Intel, CMRIT, Marathahalli, Indiranagar
  const copSpots = [
    [-292, 62, -292, 78],
    [-348, -32, -348, -18],
    [-16, 22, -16, 32],
    [16, 22, 16, 32],
    [445, -472, 452, -472],
    [538, -28, 538, -14],
    [582, 18, 582, 30],
    [-250, -444, -238, -444],
    [172, 102, 182, 102],
    [-294, 345, -294, 360],
  ];
  for (const s of copSpots) plan.push({ archetype: 'cop', waypoints: s });

  // 4 Police Officers stationed at Bengaluru Police Station (165, -92)
  const policeStationSpots = [
    [148, -74, 158, -68],
    [166, -70, 178, -70],
    [152, -80, 172, -80],
    [186, -76, 194, -84],
  ];
  for (const s of policeStationSpots) plan.push({ archetype: 'police_officer', waypoints: s });

  // 4 Doctors / Paramedics stationed at Bengaluru General Hospital (345, 76)
  const hospitalSpots = [
    [328, 56, 338, 62],
    [352, 56, 362, 62],
    [334, 65, 356, 65],
    [322, 70, 326, 82],
  ];
  for (const s of hospitalSpots) plan.push({ archetype: 'paramedic', waypoints: s });

  // 4 Firefighters stationed at Bengaluru Fire & Rescue Station (-410, -265)
  const fireStationSpots = [
    [-392, -278, -384, -270],
    [-392, -252, -384, -260],
    [-388, -265, -376, -265],
    [-398, -284, -386, -286],
  ];
  for (const s of fireStationSpots) plan.push({ archetype: 'firefighter', waypoints: s });

  // 10 Citizens & Techies along UB City / MG Road / Trinity Metro (-115, -575 to 75, -310)
  const mgUbSpots = [
    [-132, -498, -96, -498, 'engineer'],
    [-82, -525, -142, -525, 'commuter'],
    [-115, -540, -115, -605, 'engineer'],
    [-150, -560, -80, -560, 'commuter'],
    [35, -318, 95, -318, 'commuter'],
    [55, -296, 110, -296, 'engineer'],
    [-25, -318, 25, -318, 'vendor'],
    [72, -330, 72, -295, 'cop'],
    [-65, -482, -10, -482, 'student'],
    [-160, -488, -120, -488, 'commuter'],
  ];
  for (const s of mgUbSpots) plan.push({ archetype: s[4], waypoints: s.slice(0, 4) });

  // 8 Park Walkers & Students at Cubbon Park (-490, -595)
  const cubbonSpots = [
    [-515, -555, -465, -555, 'commuter'],
    [-490, -535, -490, -640, 'student'],
    [-535, -595, -445, -595, 'student'],
    [-465, -630, -515, -630, 'commuter'],
    [-508, -575, -508, -620, 'engineer'],
    [-472, -575, -472, -620, 'commuter'],
    [-525, -540, -455, -540, 'cop'],
    [-490, -512, -450, -512, 'vendor'],
  ];
  for (const s of cubbonSpots) plan.push({ archetype: s[4], waypoints: s.slice(0, 4) });

  // 10 Shoppers & Commuters at Lalbagh, KR Market, Majestic KBS & Vidhana Soudha
  const heritageCrowdSpots = [
    [-695, 315, -650, 315, 'commuter'],
    [-675, 285, -675, 355, 'student'],
    [-665, 505, -625, 505, 'vendor'],
    [-648, 480, -648, 540, 'commuter'],
    [-875, -475, -815, -475, 'commuter'],
    [-855, -505, -825, -505, 'commuter'],
    [-895, -455, -845, -455, 'cop'],
    [-685, -505, -635, -505, 'engineer'],
    [-670, -535, -670, -465, 'commuter'],
    [-255, 392, -195, 392, 'student'],
  ];
  for (const s of heritageCrowdSpots) plan.push({ archetype: s[4], waypoints: s.slice(0, 4) });

  // 6 Extra Koramangala / AECS / Indiranagar pedestrians to reach ~112 dense citizens
  const extraUrbanSpots = [
    [-235, -446, -185, -446, 'engineer'],
    [-340, 392, -280, 392, 'commuter'],
    [480, -478, 520, -478, 'student'],
    [418, -512, 418, -565, 'student'],
    [22, 118, -22, 118, 'engineer'],
    [-312, 12, -280, 12, 'cop'],
  ];
  for (const s of extraUrbanSpots) plan.push({ archetype: s[4], waypoints: s.slice(0, 4) });

  // 68 Additional Bustling Bengaluru Crowd Spots across CMRIT, ORR, Majestic, KR Market, MG Road, Silk Board & Koramangala (~180 total)
  const bustleDistricts = [
    // CMRIT & AECS Layout students (16)
    [445, -474, 495, -474, 'student'], [435, -490, 485, -490, 'student'], [415, -530, 455, -530, 'student'],
    [468, -555, 512, -555, 'student'], [438, -585, 482, -585, 'student'], [505, -482, 545, -482, 'commuter'],
    [522, -455, 548, -455, 'vendor'], [390, -468, 435, -468, 'student'], [355, -482, 405, -482, 'commuter'],
    [462, -640, 495, -640, 'student'], [425, -645, 458, -645, 'student'], [495, -518, 495, -578, 'student'],
    [548, -520, 548, -460, 'commuter'], [574, -495, 574, -440, 'vendor'], [582, -420, 582, -370, 'commuter'],
    [400, -448, 445, -448, 'student'],
    // Intel ORR & Outer Ring Road Techies / Commuters (16)
    [-90, 22, -25, 22, 'engineer'], [25, 22, 95, 22, 'engineer'], [115, 22, 175, 22, 'commuter'],
    [220, 22, 290, 22, 'engineer'], [310, 22, 385, 22, 'commuter'], [420, 22, 495, 22, 'engineer'],
    [-85, -22, -15, -22, 'engineer'], [15, -22, 85, -22, 'engineer'], [120, -22, 195, -22, 'commuter'],
    [230, -22, 305, -22, 'engineer'], [345, -22, 425, -22, 'commuter'], [-45, 75, 45, 75, 'engineer'],
    [-55, 138, 55, 138, 'engineer'], [48, 80, 48, 150, 'engineer'], [-48, 80, -48, 150, 'engineer'],
    [538, 22, 590, 22, 'vendor'],
    // Silk Board, Koramangala & Marathahalli Shoppers / Vendors (16)
    [-345, 26, -280, 26, 'commuter'], [-345, -26, -280, -26, 'commuter'], [-296, -85, -296, -32, 'vendor'],
    [-296, 32, -296, 95, 'commuter'], [-342, 32, -342, 95, 'commuter'], [-342, -95, -342, -32, 'cop'],
    [-240, 382, -175, 382, 'commuter'], [-290, 434, -210, 434, 'vendor'], [-170, 434, -110, 434, 'student'],
    [-365, 382, -310, 382, 'commuter'], [542, -140, 542, -55, 'commuter'], [578, -140, 578, -55, 'vendor'],
    [542, 55, 542, 135, 'commuter'], [578, 55, 578, 135, 'commuter'], [-225, -26, -155, -26, 'commuter'],
    [-225, 26, -155, 26, 'engineer'],
    // Majestic KBS, KR Market, MG Road, UB City, Lalbagh & Vidhana Soudha Crowds (20)
    [-890, -490, -830, -490, 'commuter'], [-880, -460, -810, -460, 'commuter'], [-845, -520, -805, -520, 'vendor'],
    [-915, -475, -865, -475, 'commuter'], [-680, 520, -615, 520, 'vendor'], [-668, 492, -622, 492, 'commuter'],
    [-695, 472, -640, 472, 'vendor'], [-685, 552, -630, 552, 'commuter'], [-695, 295, -635, 295, 'student'],
    [-725, 330, -660, 330, 'commuter'], [-55, -324, 25, -324, 'engineer'], [20, -296, 98, -296, 'commuter'],
    [-145, -324, -75, -324, 'commuter'], [-145, -472, -85, -472, 'engineer'], [-165, -518, -95, -518, 'commuter'],
    [-645, -525, -645, -455, 'commuter'], [-715, -505, -665, -505, 'engineer'], [-535, -575, -465, -575, 'student'],
    [-510, -610, -455, -610, 'commuter'], [-335, -760, -275, -760, 'commuter'],
  ];
  for (const s of bustleDistricts) plan.push({ archetype: s[4], waypoints: s.slice(0, 4) });

  return plan;
}

/**
 * Spawns and animates ~180 reactive Bengaluru citizens:
 * - Near (<45m): full articulated human meshes, limb swing, avoidance & speech bubbles
 * - Mid/Far (45m-160m): single GPU InstancedMesh batch updated in staggered slices
 * - Far (>=160m): hidden completely
 */
export function createNPCManager(
  scene,
  mats,
  { snapSurfaceY, resolveSlidingCollision, onSpeak }
) {
  const res = createSharedNPCResources(mats);
  const fullPlan = buildNPCSpawnPlan();
  const spawnPlan = fullPlan.slice(0, 180);
  const npcGroup = new THREE.Group();
  npcGroup.name = 'BengaluruPedestrians';
  scene.add(npcGroup);

  // Shared GPU InstancedMesh crowd silhouette batch for 45m..160m Mid/Far NPCs (3 draw calls total)
  const crowdMax = spawnPlan.length;
  const crowdBodyGeo = new THREE.CylinderGeometry(0.22, 0.19, 1.38, 7);
  crowdBodyGeo.translate(0, 0.72, 0);
  const crowdHeadGeo = new THREE.SphereGeometry(0.145, 7, 6);
  crowdHeadGeo.translate(0, 1.56, 0);

  const crowdBodyMat = mats.makeToon({ color: 0xffffff, rimStrength: 0.1 });
  const crowdHeadMat = mats.makeToon({ color: 0xb9805a, rimStrength: 0.08 });
  const crowdOutlineMat = createHullOutlineMaterial(0.018, 0x10131d);

  const crowdBodyIM = new THREE.InstancedMesh(crowdBodyGeo, crowdBodyMat, crowdMax);
  crowdBodyIM.castShadow = false;
  crowdBodyIM.receiveShadow = true;
  crowdBodyIM.frustumCulled = false;

  const crowdHeadIM = new THREE.InstancedMesh(crowdHeadGeo, crowdHeadMat, crowdMax);
  crowdHeadIM.castShadow = false;
  crowdHeadIM.receiveShadow = false;
  crowdHeadIM.frustumCulled = false;

  const crowdOutIM = new THREE.InstancedMesh(crowdBodyGeo, crowdOutlineMat, crowdMax);
  crowdOutIM.castShadow = false;
  crowdOutIM.receiveShadow = false;
  crowdOutIM.frustumCulled = false;

  for (let c = 0; c < crowdMax; c++) {
    crowdBodyIM.setColorAt(c, _crowdColor.setHex(0x2b8be6));
  }
  if (crowdBodyIM.instanceColor) crowdBodyIM.instanceColor.needsUpdate = true;
  crowdBodyIM.count = 0;
  crowdHeadIM.count = 0;
  crowdOutIM.count = 0;
  npcGroup.add(crowdBodyIM, crowdHeadIM, crowdOutIM);

  const bubblePool = createSpeechBubblePool(scene, 12);

  // Active flood/fire/spark/crash hazard cores
  let activeHazards = [
    { x: 220, z: 75, radius: 10, type: 'flood' },
    { x: 395, z: 75, radius: 10, type: 'flood' },
  ];

  const npcs = spawnPlan.map((spec, idx) => {
    const [x0, z0, x1, z1] = spec.waypoints;
    const model = buildHumanNPC(res, spec.archetype, idx);
    const t0 = ((idx * 37) % 100) / 100;
    const startX = THREE.MathUtils.lerp(x0, x1, t0);
    const startZ = THREE.MathUtils.lerp(z0, z1, t0);
    const startY = snapSurfaceY(startX, 4, startZ, 8);
    model.mesh.position.set(startX, startY, startZ);
    npcGroup.add(model.mesh);

    const npcObj = {
      ...model,
      index: idx,
      archetype: spec.archetype,
      wpA: new THREE.Vector2(x0, z0),
      wpB: new THREE.Vector2(x1, z1),
      goingToB: idx % 2 === 0,
      walkSpeed:
        spec.archetype === 'cop' || spec.archetype === 'police_officer'
          ? 1.15
          : 1.5 + (idx % 5) * 0.2,
      phase: idx * 0.75,
      yaw: 0,
      dodgeTimer: 0,
      dodgeDir: new THREE.Vector2(),
      celebrateTimer: 0,
      celebrateTarget: new THREE.Vector3(),
      lookAtPos: new THREE.Vector3(),
      speechText: '',
      speechMood: 'alert',
      speechTimer: 0,
      speechCooldown: (idx % 7) * 0.6,
      collider: {
        type: 'circle',
        cx: startX,
        cz: startZ,
        radius: 0.45,
        minY: startY,
        maxY: startY + 1.85,
        tag: `npc_${idx}`,
        active: true,
      },
    };
    return npcObj;
  });

  const tmpPos = new THREE.Vector3();
  const tmpVel = new THREE.Vector2();
  let frameTick = 0;

  function triggerSpeech(npc, mood, lines, duration = 2.8, distToActor = 999) {
    if (npc.speechCooldown > 0 && mood !== 'celebrate' && mood !== 'dodge') return;
    const line = lines[(npc.index + Math.floor(frameTick / 20)) % lines.length];
    npc.speechText = line;
    npc.speechMood = mood;
    npc.speechTimer = duration;
    npc.speechCooldown = mood === 'celebrate' ? 6.0 : mood === 'dodge' ? 4.2 : 7.5;
    if (onSpeak && distToActor < 34) {
      onSpeak(mood, line);
    }
  }

  function celebrateNear(centerPos, radius = 60, duration = 6.5) {
    let spokenCount = 0;
    for (const npc of npcs) {
      const d = Math.hypot(
        npc.mesh.position.x - centerPos.x,
        npc.mesh.position.z - centerPos.z
      );
      if (d <= radius) {
        npc.celebrateTimer = duration;
        npc.celebrateTarget.copy(centerPos);
        if (spokenCount < 4) {
          triggerSpeech(npc, 'celebrate', VOICE_LINES.celebrate, 3.6, d);
          spokenCount++;
        }
      }
    }
  }

  let densityCount = npcs.length;
  let subtitlesEnabled = true;

  // Recruited Civic-Tech Squadmates (Arjun, Kavya, Vikram) stationed at Intel HQ / Squad Missions
  const squadRoster = {
    arjun: {
      name: 'Arjun',
      model: buildHumanNPC(res, 'arjun', 1),
      hqPos: { x: -16, z: 74 },
      recruited: false,
      line: 'Rigging online, boss!',
    },
    kavya: {
      name: 'Kavya',
      model: buildHumanNPC(res, 'kavya', 2),
      hqPos: { x: 0, z: 70 },
      recruited: false,
      line: 'Drone telemetry synced!',
    },
    vikram: {
      name: 'Vikram',
      model: buildHumanNPC(res, 'vikram', 3),
      hqPos: { x: 16, z: 74 },
      recruited: false,
      line: 'Hazmat unit standing by!',
    },
  };
  for (const [id, sq] of Object.entries(squadRoster)) {
    sq.model.mesh.visible = false;
    const sy = snapSurfaceY(sq.hqPos.x, 4, sq.hqPos.z, 8);
    sq.model.mesh.position.set(sq.hqPos.x, sy, sq.hqPos.z);
    sq.collider = {
      type: 'circle',
      cx: sq.hqPos.x,
      cz: sq.hqPos.z,
      radius: 0.45,
      minY: sy,
      maxY: sy + 1.85,
      tag: `squad_${id}`,
      active: false,
    };
    npcGroup.add(sq.model.mesh);
  }

  let squadAssistTarget = null;

  function setRecruitedSquad(recruitedIds, activeAssistPos = null) {
    squadAssistTarget = activeAssistPos ? { ...activeAssistPos } : null;
    const offsets = [
      { dx: -4.2, dz: 3.4 },
      { dx: 4.2, dz: 3.2 },
      { dx: 0.4, dz: 4.8 },
    ];
    let slot = 0;
    for (const [id, sq] of Object.entries(squadRoster)) {
      sq.recruited = recruitedIds.includes(id);
      sq.model.mesh.visible = sq.recruited;
      sq.collider.active = sq.recruited;
      if (sq.recruited) {
        const tx = squadAssistTarget ? squadAssistTarget.x + offsets[slot].dx : sq.hqPos.x;
        const tz = squadAssistTarget ? squadAssistTarget.z + offsets[slot].dz : sq.hqPos.z;
        const ty = snapSurfaceY(tx, 10, tz, 12);
        sq.model.mesh.position.set(tx, ty, tz);
        sq.collider.cx = tx;
        sq.collider.cz = tz;
        sq.collider.minY = ty;
        sq.collider.maxY = ty + 1.85;
        slot++;
      }
    }
  }

  return {
    npcs,
    registerColliders(colliders) {
      for (const npc of npcs) colliders.push(npc.collider);
      for (const sq of Object.values(squadRoster)) colliders.push(sq.collider);
    },
    celebrateNear,
    setRecruitedSquad,
    setDensity(level) {
      densityCount =
        level === 'low' ? Math.min(90, npcs.length) : level === 'medium' ? Math.min(135, npcs.length) : npcs.length;
      for (let i = 0; i < npcs.length; i++) {
        if (i >= densityCount) {
          npcs[i].mesh.visible = false;
          npcs[i].collider.active = false;
        }
      }
    },
    setSubtitlesEnabled(enabled) {
      subtitlesEnabled = Boolean(enabled);
      if (!subtitlesEnabled) bubblePool.sync([]);
    },
    setHazards(hazardsList) {
      activeHazards = Array.isArray(hazardsList) ? hazardsList : [];
    },
    getHazards() {
      return activeHazards;
    },
    update(
      dt,
      { actorPos, playerSprinting, activeVehicle, hornPulseActive, colliders }
    ) {
      frameTick++;
      const threatSpeed = activeVehicle ? Math.abs(activeVehicle.speed) : 0;
      const sirenAlert = Boolean(
        hornPulseActive || (activeVehicle && activeVehicle.sirenActive)
      );

      const visibleSpeakers = [];

      // Animate recruited squadmates looking toward hero / assisting
      for (const sq of Object.values(squadRoster)) {
        if (!sq.recruited) continue;
        const sm = sq.model;
        const sp = sm.mesh.position;
        const distSq = Math.hypot(actorPos.x - sp.x, actorPos.z - sp.z);
        const lookYaw = Math.atan2(-(actorPos.x - sp.x), -(actorPos.z - sp.z));
        sm.mesh.rotation.y = lookYaw;
        const wave = Math.sin(frameTick * 0.08);
        sm.joints.armR.sh.rotation.x = 1.6 + wave * 0.35;
        sm.joints.armR.sh.rotation.z = -0.25;
        sm.joints.armL.sh.rotation.x = 0.4;
        if (subtitlesEnabled && distSq < 22) {
          visibleSpeakers.push({
            x: sp.x,
            y: sp.y,
            z: sp.z,
            dist: distSq,
            text: sq.line,
            mood: 'celebrate',
          });
        }
      }

      let crowdCount = 0;

      for (let i = 0; i < densityCount; i++) {
        const npc = npcs[i];
        const pos = npc.mesh.position;

        const dx = pos.x - actorPos.x;
        const dz = pos.z - actorPos.z;
        const dy = Math.abs(pos.y - actorPos.y);
        const distToActor = Math.hypot(dx, dz);

        // Tier 3 (>=160m): hide & freeze completely
        if (distToActor >= 160) {
          if (npc.mesh.visible) {
            npc.mesh.visible = false;
            npc.collider.active = false;
          }
          continue;
        }

        // Tier 2 (45m..160m): staggered alternating-frame stepping + single GPU InstancedMesh batch
        if (distToActor >= 45) {
          if (npc.mesh.visible) npc.mesh.visible = false;
          npc.collider.active = true;
          if ((i & 1) === (frameTick & 1)) {
            const target = npc.goingToB ? npc.wpB : npc.wpA;
            const tx = target.x - pos.x;
            const tz = target.y - pos.z;
            const rem = Math.hypot(tx, tz);
            if (rem < 1.2) {
              npc.goingToB = !npc.goingToB;
            } else {
              const step = Math.min(rem, npc.walkSpeed * dt * 2);
              pos.x += (tx / rem) * step;
              pos.z += (tz / rem) * step;
              pos.y = snapSurfaceY(pos.x, pos.y, pos.z, 2.2);
              npc.yaw = Math.atan2(-tx, -tz);
            }
            npc.collider.cx = pos.x;
            npc.collider.cz = pos.z;
            npc.collider.minY = pos.y;
            npc.collider.maxY = pos.y + 1.85;
          }

          _crowdObj.position.copy(pos);
          _crowdObj.rotation.set(0, npc.yaw, 0);
          _crowdObj.scale.setScalar(npc.mesh.scale.x);
          _crowdObj.updateMatrix();
          crowdBodyIM.setMatrixAt(crowdCount, _crowdObj.matrix);
          crowdBodyIM.setColorAt(crowdCount, npc.topColor);
          crowdHeadIM.setMatrixAt(crowdCount, _crowdObj.matrix);
          crowdOutIM.setMatrixAt(crowdCount, _crowdObj.matrix);
          crowdCount++;
          continue;
        }

        // Tier 1 (<45m): detailed articulated human meshes, limb swing, avoidance & speech bubbles
        if (!npc.mesh.visible) {
          npc.mesh.visible = true;
          npc.collider.active = true;
        }
        if (npc.speechTimer > 0) npc.speechTimer = Math.max(0, npc.speechTimer - dt);
        if (npc.speechCooldown > 0) npc.speechCooldown = Math.max(0, npc.speechCooldown - dt);

        // 1. Check active flood / fire / spark / crash hazard cores
        let hazardEscape = false;
        let escX = 0;
        let escZ = 0;
        let nearEmergencyType = null;
        for (let h = 0; h < activeHazards.length; h++) {
          const hz = activeHazards[h];
          const hx = pos.x - hz.x;
          const hzDist = pos.z - hz.z;
          const dist = Math.hypot(hx, hzDist);
          const safeDist = (hz.radius || 8) + 2.4;
          if (dist < safeDist) {
            hazardEscape = true;
            if (dist > 0.01) {
              escX += (hx / dist) * (safeDist - dist + 2);
              escZ += (hzDist / dist) * (safeDist - dist + 2);
            } else {
              escX += 1;
            }
          }
          if (dist < 28) {
            nearEmergencyType = hz.type || 'crash';
          }
        }

        // 2. React to sprinting player, fast vehicles, or continuous horn / sirens (H)

        const triggerDodge =
          dy < 4.5 &&
          ((sirenAlert && distToActor < 26) ||
            (activeVehicle && threatSpeed > 5.5 && distToActor < 15.5) ||
            (playerSprinting && distToActor < 7.2));

        if (triggerDodge) {
          if (npc.dodgeTimer < 0.7) {
            npc.dodgeTimer = 1.45;
            npc.lookAtPos.copy(actorPos);

            const invD = distToActor > 0.05 ? 1 / distToActor : 1;
            const rx = dx * invD;
            const rz = dz * invD;
            const sideSign = i % 2 === 0 ? 1 : -1;
            npc.dodgeDir
              .set(rx * 0.72 + -rz * 0.55 * sideSign, rz * 0.72 + rx * 0.55 * sideSign)
              .normalize();
          }
          if (distToActor < 24 && npc.speechCooldown <= 0) {
            triggerSpeech(npc, 'dodge', VOICE_LINES.dodge, 2.2, distToActor);
          }
        } else if (
          nearEmergencyType &&
          distToActor < 50 &&
          npc.celebrateTimer <= 0 &&
          npc.speechCooldown <= 0 &&
          (i + frameTick) % 90 === 0
        ) {
          const lines = VOICE_LINES[nearEmergencyType] || VOICE_LINES.crash;
          triggerSpeech(npc, 'alert', lines, 3.0, distToActor);
        }

        let animState = 'walk';
        let moveX = 0;
        let moveZ = 0;
        let targetYaw = npc.yaw;

        if (hazardEscape) {
          const len = Math.hypot(escX, escZ) || 1;
          moveX = (escX / len) * 4.4;
          moveZ = (escZ / len) * 4.4;
          targetYaw = Math.atan2(-moveX, -moveZ);
          animState = 'walk';
        } else if (npc.dodgeTimer > 0) {
          npc.dodgeTimer = Math.max(0, npc.dodgeTimer - dt);
          if (npc.dodgeTimer > 0.55) {
            moveX = npc.dodgeDir.x * 4.4;
            moveZ = npc.dodgeDir.y * 4.4;
          }
          const lx = npc.lookAtPos.x - pos.x;
          const lz = npc.lookAtPos.z - pos.z;
          if (lx * lx + lz * lz > 0.01) {
            targetYaw = Math.atan2(-lx, -lz);
          }
          animState = 'dodge';
        } else if (npc.celebrateTimer > 0) {
          npc.celebrateTimer = Math.max(0, npc.celebrateTimer - dt);
          const cx = npc.celebrateTarget.x - pos.x;
          const cz = npc.celebrateTarget.z - pos.z;
          if (cx * cx + cz * cz > 0.01) {
            targetYaw = Math.atan2(-cx, -cz);
          }
          animState = 'celebrate';
        } else {
          const targetWP = npc.goingToB ? npc.wpB : npc.wpA;
          const tx = targetWP.x - pos.x;
          const tz = targetWP.y - pos.z;
          const rem = Math.hypot(tx, tz);
          if (rem < 1.2) {
            npc.goingToB = !npc.goingToB;
          } else {
            moveX = (tx / rem) * npc.walkSpeed;
            moveZ = (tz / rem) * npc.walkSpeed;
            targetYaw = Math.atan2(-moveX, -moveZ);
          }
          animState = 'walk';
        }

        if (moveX !== 0 || moveZ !== 0) {
          tmpPos.set(pos.x + moveX * dt, pos.y, pos.z + moveZ * dt);
          tmpVel.set(moveX, moveZ);
          resolveSlidingCollision(tmpPos, 0.45, colliders, 1.75, tmpVel, npc.collider.tag);
          pos.x = tmpPos.x;
          pos.z = tmpPos.z;
          pos.y = snapSurfaceY(pos.x, pos.y, pos.z, 2.2);
        }

        // Physical capsule separation from hero / vehicles so pedestrians never overlap meshes
        const actorR = activeVehicle ? activeVehicle.radius : 0.48;
        const minSep = 0.45 + actorR;
        const pDx = pos.x - actorPos.x;
        const pDz = pos.z - actorPos.z;
        const pDist = Math.hypot(pDx, pDz);
        if (Math.abs(pos.y - actorPos.y) < 2.2 && pDist < minSep) {
          const nx = pDist > 1e-4 ? pDx / pDist : 1;
          const nz = pDist > 1e-4 ? pDz / pDist : 0;
          const pushOut = minSep - pDist;
          tmpPos.set(pos.x + nx * pushOut, pos.y, pos.z + nz * pushOut);
          resolveSlidingCollision(tmpPos, 0.45, colliders, 1.75, null, npc.collider.tag);
          pos.x = tmpPos.x;
          pos.z = tmpPos.z;
          if (npc.dodgeTimer < 0.8) {
            npc.dodgeTimer = 1.05;
            npc.dodgeDir.set(nx, nz);
            npc.lookAtPos.copy(actorPos);
          }
        }

        // Keep unified spatial capsule collider synced to NPC ground position
        npc.collider.cx = pos.x;
        npc.collider.cz = pos.z;
        npc.collider.minY = pos.y;
        npc.collider.maxY = pos.y + 1.85;

        let yawDiff = targetYaw - npc.yaw;
        while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
        while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;
        npc.yaw += yawDiff * Math.min(1, dt * 10);
        npc.mesh.rotation.y = npc.yaw;

        // Articulated limb animation
        npc.phase += dt * (animState === 'celebrate' ? 9.5 : animState === 'dodge' ? 10 : 6.2);
        const j = npc.joints;
        const blend = Math.min(1, dt * 12);

        if (animState === 'walk') {
          const s = Math.sin(npc.phase);
          const c = Math.cos(npc.phase);
          j.pelvis.position.y = THREE.MathUtils.lerp(
            j.pelvis.position.y,
            0.84 + Math.abs(c) * 0.03,
            blend
          );
          j.torsoPivot.rotation.x = THREE.MathUtils.lerp(j.torsoPivot.rotation.x, -0.05, blend);
          j.legL.hip.rotation.x = THREE.MathUtils.lerp(j.legL.hip.rotation.x, s * 0.48, blend);
          j.legR.hip.rotation.x = THREE.MathUtils.lerp(j.legR.hip.rotation.x, -s * 0.48, blend);
          j.legL.knee.rotation.x = THREE.MathUtils.lerp(
            j.legL.knee.rotation.x,
            -Math.max(0.05, -c * 0.55 + 0.12),
            blend
          );
          j.legR.knee.rotation.x = THREE.MathUtils.lerp(
            j.legR.knee.rotation.x,
            -Math.max(0.05, c * 0.55 + 0.12),
            blend
          );
          j.armL.sh.rotation.x = THREE.MathUtils.lerp(j.armL.sh.rotation.x, -s * 0.42, blend);
          j.armR.sh.rotation.x = THREE.MathUtils.lerp(j.armR.sh.rotation.x, s * 0.42, blend);
          j.armL.sh.rotation.z = THREE.MathUtils.lerp(j.armL.sh.rotation.z, 0.08, blend);
          j.armR.sh.rotation.z = THREE.MathUtils.lerp(j.armR.sh.rotation.z, -0.08, blend);
          j.armL.el.rotation.x = THREE.MathUtils.lerp(j.armL.el.rotation.x, 0.35, blend);
          j.armR.el.rotation.x = THREE.MathUtils.lerp(j.armR.el.rotation.x, 0.35, blend);
        } else if (animState === 'dodge') {
          const step = Math.sin(npc.phase);
          j.pelvis.position.y = THREE.MathUtils.lerp(j.pelvis.position.y, 0.78, blend);
          j.torsoPivot.rotation.x = THREE.MathUtils.lerp(j.torsoPivot.rotation.x, 0.14, blend);
          j.legL.hip.rotation.x = THREE.MathUtils.lerp(j.legL.hip.rotation.x, step * 0.35, blend);
          j.legR.hip.rotation.x = THREE.MathUtils.lerp(j.legR.hip.rotation.x, -step * 0.35, blend);
          j.legL.knee.rotation.x = THREE.MathUtils.lerp(j.legL.knee.rotation.x, -0.32, blend);
          j.legR.knee.rotation.x = THREE.MathUtils.lerp(j.legR.knee.rotation.x, -0.32, blend);
          j.armL.sh.rotation.x = THREE.MathUtils.lerp(j.armL.sh.rotation.x, 0.95, blend);
          j.armR.sh.rotation.x = THREE.MathUtils.lerp(j.armR.sh.rotation.x, 0.95, blend);
          j.armL.sh.rotation.z = THREE.MathUtils.lerp(j.armL.sh.rotation.z, 0.32, blend);
          j.armR.sh.rotation.z = THREE.MathUtils.lerp(j.armR.sh.rotation.z, -0.32, blend);
          j.armL.el.rotation.x = THREE.MathUtils.lerp(j.armL.el.rotation.x, 0.85, blend);
          j.armR.el.rotation.x = THREE.MathUtils.lerp(j.armR.el.rotation.x, 0.85, blend);
        } else {
          const wave = Math.sin(npc.phase);
          const hop = Math.abs(Math.sin(npc.phase * 0.75)) * 0.18;
          j.pelvis.position.y = THREE.MathUtils.lerp(j.pelvis.position.y, 0.84 + hop, blend);
          j.torsoPivot.rotation.x = THREE.MathUtils.lerp(j.torsoPivot.rotation.x, -0.06, blend);
          j.legL.hip.rotation.x = THREE.MathUtils.lerp(j.legL.hip.rotation.x, 0.08, blend);
          j.legR.hip.rotation.x = THREE.MathUtils.lerp(j.legR.hip.rotation.x, -0.08, blend);
          j.legL.knee.rotation.x = THREE.MathUtils.lerp(j.legL.knee.rotation.x, -0.15, blend);
          j.legR.knee.rotation.x = THREE.MathUtils.lerp(j.legR.knee.rotation.x, -0.15, blend);
          j.armL.sh.rotation.x = THREE.MathUtils.lerp(j.armL.sh.rotation.x, 2.55, blend);
          j.armR.sh.rotation.x = THREE.MathUtils.lerp(j.armR.sh.rotation.x, 2.55, blend);
          j.armL.sh.rotation.z = THREE.MathUtils.lerp(
            j.armL.sh.rotation.z,
            0.35 + wave * 0.25,
            blend
          );
          j.armR.sh.rotation.z = THREE.MathUtils.lerp(
            j.armR.sh.rotation.z,
            -0.35 - wave * 0.25,
            blend
          );
          j.armL.el.rotation.x = THREE.MathUtils.lerp(j.armL.el.rotation.x, 0.25, blend);
          j.armR.el.rotation.x = THREE.MathUtils.lerp(j.armR.el.rotation.x, 0.25, blend);
        }

        if (npc.speechTimer > 0 && distToActor < 45) {
          visibleSpeakers.push({
            x: pos.x,
            y: pos.y,
            z: pos.z,
            dist: distToActor,
            text: npc.speechText,
            mood: npc.speechMood,
          });
        } else if (
          distToActor < 24 &&
          npc.speechTimer <= 0 &&
          npc.speechCooldown <= 0 &&
          (i + frameTick) % 240 === 0
        ) {
          triggerSpeech(npc, 'celebrate', VOICE_LINES.chat, 2.4, distToActor);
        }
      }

      crowdBodyIM.count = crowdCount;
      crowdHeadIM.count = crowdCount;
      crowdOutIM.count = crowdCount;
      if (crowdCount > 0) {
        crowdBodyIM.instanceMatrix.needsUpdate = true;
        if (crowdBodyIM.instanceColor) crowdBodyIM.instanceColor.needsUpdate = true;
        crowdHeadIM.instanceMatrix.needsUpdate = true;
        crowdOutIM.instanceMatrix.needsUpdate = true;
      }

      visibleSpeakers.sort((a, b) => a.dist - b.dist);
      bubblePool.sync(subtitlesEnabled ? visibleSpeakers : []);
    },
  };
}
