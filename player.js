import * as THREE from 'three';
import { attachEdgeTrim, attachHullOutline } from './materials.js?v=20261212g';

/**
 * Shared analog stick / joystick response mapper with radial deadzone (0.12)
 * and exponential precision curve (mag^1.5) for smooth slow-walk to sprint/steer.
 */
export function applyAnalogResponse(rawX, rawY, deadzone = 0.12, exponent = 1.5) {
  const mag = Math.hypot(rawX, rawY);
  if (mag <= deadzone) {
    return { x: 0, y: 0, mag: 0 };
  }
  const clamped = Math.min(1, mag);
  const norm = (clamped - deadzone) / (1 - deadzone);
  const curved = Math.pow(norm, exponent);
  const inv = 1 / mag;
  return {
    x: rawX * inv * curved,
    y: rawY * inv * curved,
    mag: curved,
  };
}

/**
 * Builds a stylized cel-shaded 3D human responder hero (local -Z = forward).
 * Exposes articulated joints and animation state hooks:
 *   'idle' | 'walk' | 'sprint' | 'repair_hands' | 'repair_kneel' | 'vehicle'
 */
export function createHumanHero(mats) {
  const root = new THREE.Group();
  root.name = 'HumanHero';

  // Stylized GTA-inspired toon palette for the responder character
  const skinMat = mats.makeToon({ color: 0xc98a63 });
  const hairMat = mats.makeToon({ color: 0x181c26 });
  const beardMat = mats.makeToon({ color: 0x1d202b });
  const jacketMat = mats.makeToon({ color: 0x334057 });
  const jacketTrimMat = mats.makeToon({ color: 0x4f6387 });
  const teeMat = mats.makeToon({ color: 0xf1f5fa });
  const teeAccentMat = mats.makeToon({ color: 0x1bc5bd });
  const jeansMat = mats.makeToon({ color: 0x284770 });
  const shoeMainMat = mats.makeToon({ color: 0xf4f6fa });
  const shoeSoleMat = mats.makeToon({ color: 0x171b24 });
  const shoeAccentMat = mats.makeToon({ color: 0xff9d3b });
  const sunglassesMat = new THREE.MeshStandardMaterial({
    color: 0x0b0e15,
    roughness: 0.12,
    metalness: 0.78,
    envMapIntensity: 1.6,
  });

  const makePart = (geom, mat, { hull = 0.018, edges = false, shadow = true } = {}) => {
    const m = new THREE.Mesh(geom, mat);
    m.castShadow = shadow;
    m.receiveShadow = true;
    if (hull > 0) attachHullOutline(m, hull);
    if (edges) attachEdgeTrim(m, 28);
    return m;
  };

  // Pelvis root pivot (stands ~0.94m above ground)
  const pelvisPivot = new THREE.Group();
  pelvisPivot.position.y = 0.94;
  root.add(pelvisPivot);

  const pelvisMesh = makePart(new THREE.BoxGeometry(0.36, 0.16, 0.22), jeansMat, { hull: 0.018 });
  pelvisPivot.add(pelvisMesh);

  // Belt buckle detail
  const belt = makePart(new THREE.BoxGeometry(0.38, 0.055, 0.24), jacketTrimMat, {
    hull: 0,
    edges: true,
    shadow: false,
  });
  belt.position.y = 0.065;
  pelvisPivot.add(belt);

  // Torso pivot
  const torsoPivot = new THREE.Group();
  torsoPivot.position.y = 0.07;
  pelvisPivot.add(torsoPivot);

  // Inner graphic tee chest & shoulders
  const chestTee = makePart(new THREE.BoxGeometry(0.38, 0.48, 0.22), teeMat, { hull: 0.02 });
  chestTee.position.y = 0.25;
  torsoPivot.add(chestTee);

  const teeGraphic = makePart(new THREE.BoxGeometry(0.24, 0.14, 0.235), teeAccentMat, {
    hull: 0,
    shadow: false,
  });
  teeGraphic.position.set(0, 0.31, -0.005);
  torsoPivot.add(teeGraphic);

  // Open tactical leather jacket (back + left/right lapels + collar + epaulets)
  const jacketBack = makePart(new THREE.BoxGeometry(0.43, 0.5, 0.12), jacketMat, {
    hull: 0.022,
    edges: true,
  });
  jacketBack.position.set(0, 0.26, 0.07);
  torsoPivot.add(jacketBack);

  const backYokeStripe = makePart(new THREE.BoxGeometry(0.36, 0.055, 0.03), shoeAccentMat, {
    hull: 0,
    shadow: false,
  });
  backYokeStripe.position.set(0, 0.39, 0.125);
  torsoPivot.add(backYokeStripe);

  for (const side of [-1, 1]) {
    const frontPanel = makePart(new THREE.BoxGeometry(0.14, 0.49, 0.17), jacketMat, {
      hull: 0.018,
      edges: true,
    });
    frontPanel.position.set(side * 0.145, 0.26, -0.035);
    torsoPivot.add(frontPanel);

    const lapel = makePart(new THREE.BoxGeometry(0.08, 0.2, 0.05), jacketTrimMat, {
      hull: 0,
      edges: true,
    });
    lapel.position.set(side * 0.12, 0.42, -0.115);
    lapel.rotation.z = side * -0.22;
    torsoPivot.add(lapel);
  }

  const collar = makePart(new THREE.CylinderGeometry(0.14, 0.16, 0.09, 10, 1, true), jacketMat, {
    hull: 0.014,
  });
  collar.position.set(0, 0.52, 0.01);
  torsoPivot.add(collar);

  // Neck + Sculpted Head Pivot
  const neck = makePart(new THREE.CylinderGeometry(0.068, 0.078, 0.12, 10), skinMat, {
    hull: 0.012,
  });
  neck.position.y = 0.55;
  torsoPivot.add(neck);

  const headPivot = new THREE.Group();
  headPivot.position.y = 0.62;
  torsoPivot.add(headPivot);

  const eyeAnchor = new THREE.Object3D();
  eyeAnchor.position.set(0, 0.17, -0.11);
  headPivot.add(eyeAnchor);

  // Sculpted cranium + tapered jaw
  const cranium = makePart(new THREE.SphereGeometry(0.145, 14, 12), skinMat, { hull: 0.016 });
  cranium.scale.set(0.92, 1.06, 0.98);
  cranium.position.y = 0.14;
  headPivot.add(cranium);

  const jaw = makePart(new THREE.BoxGeometry(0.19, 0.12, 0.18), skinMat, { hull: 0.014 });
  jaw.position.set(0, 0.06, -0.02);
  headPivot.add(jaw);

  // Nose ridge facing -Z
  const nose = makePart(new THREE.BoxGeometry(0.034, 0.065, 0.045), skinMat, {
    hull: 0.008,
    shadow: false,
  });
  nose.position.set(0, 0.135, -0.14);
  headPivot.add(nose);

  // Ears
  for (const side of [-1, 1]) {
    const ear = makePart(new THREE.SphereGeometry(0.036, 8, 6), skinMat, {
      hull: 0.008,
      shadow: false,
    });
    ear.scale.set(0.5, 1.0, 0.8);
    ear.position.set(side * 0.138, 0.135, 0.01);
    headPivot.add(ear);
  }

  // Expressive eyes (visible when sunglasses are toggled OFF)
  const eyeWhiteMat = mats.makeToon({ color: 0xf7f9fc });
  const eyePupilMat = mats.makeToon({ color: 0x10141f });
  for (const side of [-1, 1]) {
    const eye = makePart(new THREE.BoxGeometry(0.044, 0.028, 0.016), eyeWhiteMat, {
      hull: 0,
      shadow: false,
    });
    eye.position.set(side * 0.052, 0.162, -0.129);
    headPivot.add(eye);

    const pupil = makePart(new THREE.BoxGeometry(0.022, 0.022, 0.018), eyePupilMat, {
      hull: 0,
      shadow: false,
    });
    pupil.position.set(side * 0.052, 0.162, -0.132);
    headPivot.add(pupil);
  }

  // Groomed short beard + jawline stubble
  const beard = makePart(new THREE.BoxGeometry(0.205, 0.095, 0.19), beardMat, {
    hull: 0.012,
    shadow: false,
  });
  beard.position.set(0, 0.045, -0.025);
  headPivot.add(beard);

  const mustache = makePart(new THREE.BoxGeometry(0.11, 0.025, 0.04), beardMat, {
    hull: 0,
    shadow: false,
  });
  mustache.position.set(0, 0.095, -0.125);
  headPivot.add(mustache);

  // Styled swept hair (quiff + crown + side/back fade + optional bun/long layers)
  const hairCrown = makePart(new THREE.SphereGeometry(0.152, 14, 10), hairMat, { hull: 0.015 });
  hairCrown.scale.set(0.95, 0.82, 1.02);
  hairCrown.position.set(0, 0.21, 0.02);
  headPivot.add(hairCrown);

  const hairQuiff = makePart(new THREE.BoxGeometry(0.17, 0.085, 0.14), hairMat, { hull: 0.014 });
  hairQuiff.position.set(0, 0.275, -0.055);
  hairQuiff.rotation.x = -0.22;
  headPivot.add(hairQuiff);

  const hairBack = makePart(new THREE.BoxGeometry(0.22, 0.15, 0.11), hairMat, { hull: 0.014 });
  hairBack.position.set(0, 0.14, 0.095);
  headPivot.add(hairBack);

  const hairLong = makePart(new THREE.BoxGeometry(0.24, 0.26, 0.13), hairMat, { hull: 0.014 });
  hairLong.position.set(0, 0.08, 0.095);
  hairLong.visible = false;
  headPivot.add(hairLong);

  const hairBun = makePart(new THREE.SphereGeometry(0.068, 10, 8), hairMat, { hull: 0.012 });
  hairBun.position.set(0, 0.24, 0.15);
  hairBun.visible = false;
  headPivot.add(hairBun);

  // Sleek Sunglasses facing -Z
  const glassesGroup = new THREE.Group();
  glassesGroup.position.set(0, 0.16, -0.128);
  const bridge = makePart(new THREE.BoxGeometry(0.22, 0.018, 0.02), teeAccentMat, {
    hull: 0,
    shadow: false,
  });
  bridge.position.y = 0.014;
  glassesGroup.add(bridge);

  for (const side of [-1, 1]) {
    const lens = makePart(new THREE.BoxGeometry(0.082, 0.046, 0.024), sunglassesMat, {
      hull: 0.005,
      shadow: false,
    });
    lens.position.set(side * 0.054, 0, -0.006);
    glassesGroup.add(lens);

    const temple = makePart(new THREE.BoxGeometry(0.014, 0.016, 0.14), teeAccentMat, {
      hull: 0,
      shadow: false,
    });
    temple.position.set(side * 0.108, 0.012, 0.068);
    glassesGroup.add(temple);
  }
  headPivot.add(glassesGroup);

  // Articulated Arms (Shoulder -> Upper Arm -> Elbow -> Forearm -> Hand)
  function createArm(side) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.265, 0.435, 0);

    const shoulderPad = makePart(new THREE.SphereGeometry(0.082, 10, 8), jacketMat, {
      hull: 0.014,
    });
    shoulder.add(shoulderPad);

    const upperArm = makePart(new THREE.CylinderGeometry(0.062, 0.055, 0.28, 8), jacketMat, {
      hull: 0.014,
    });
    upperArm.position.y = -0.14;
    shoulder.add(upperArm);

    const elbow = new THREE.Group();
    elbow.position.y = -0.28;
    shoulder.add(elbow);

    const cuff = makePart(new THREE.CylinderGeometry(0.058, 0.054, 0.06, 8), jacketTrimMat, {
      hull: 0.01,
    });
    cuff.position.y = -0.03;
    elbow.add(cuff);

    const forearm = makePart(new THREE.CylinderGeometry(0.048, 0.04, 0.25, 8), skinMat, {
      hull: 0.012,
    });
    forearm.position.y = -0.14;
    elbow.add(forearm);

    const hand = new THREE.Group();
    hand.position.y = -0.275;
    const palm = makePart(new THREE.BoxGeometry(0.068, 0.095, 0.058), skinMat, { hull: 0.01 });
    palm.position.y = -0.035;
    hand.add(palm);
    elbow.add(hand);

    return { shoulder, elbow, hand };
  }

  const armL = createArm(-1);
  const armR = createArm(1);
  torsoPivot.add(armL.shoulder);
  torsoPivot.add(armR.shoulder);

  // Handheld physical tools attached to hero's right/left hands
  const toolGroup = new THREE.Group();
  toolGroup.position.set(0, -0.055, -0.03);
  armR.hand.add(toolGroup);

  const toolRedMat = mats.makeToon({ color: 0xe6392c });
  const toolOrangeMat = mats.makeToon({ color: 0xff8c24 });
  const toolSteelMat = mats.makeToon({ color: 0xcbd5e1 });
  const toolWoodMat = mats.makeToon({ color: 0x6b4b32 });

  // 1. Insulated Wrench / Pliers
  const wrenchTool = new THREE.Group();
  const wHandle = makePart(new THREE.BoxGeometry(0.04, 0.045, 0.24), toolOrangeMat, {
    hull: 0.008,
    shadow: false,
  });
  wHandle.position.set(0, 0, -0.09);
  wrenchTool.add(wHandle);
  const wJaw = makePart(new THREE.BoxGeometry(0.085, 0.042, 0.08), toolSteelMat, {
    hull: 0.008,
    shadow: false,
  });
  wJaw.position.set(0, 0, -0.22);
  wrenchTool.add(wJaw);
  wrenchTool.visible = false;
  toolGroup.add(wrenchTool);

  // 2. Red CO2 Fire Extinguisher (held across both hands)
  const extinguisherTool = new THREE.Group();
  const extTank = makePart(new THREE.CylinderGeometry(0.085, 0.085, 0.42, 10), toolRedMat, {
    hull: 0.012,
  });
  extTank.position.set(-0.14, -0.08, -0.14);
  extTank.rotation.x = 0.4;
  extinguisherTool.add(extTank);
  const extValve = makePart(new THREE.BoxGeometry(0.07, 0.07, 0.08), shoeSoleMat, {
    hull: 0,
    shadow: false,
  });
  extValve.position.set(-0.14, 0.14, -0.2);
  extinguisherTool.add(extValve);
  const extHorn = makePart(new THREE.ConeGeometry(0.065, 0.24, 8), shoeSoleMat, {
    hull: 0.01,
    shadow: false,
  });
  extHorn.rotation.x = -Math.PI * 0.5;
  extHorn.position.set(-0.14, 0.12, -0.38);
  extinguisherTool.add(extHorn);
  const nozzleTip = new THREE.Object3D();
  nozzleTip.position.set(-0.14, 0.12, -0.52);
  extinguisherTool.add(nozzleTip);
  extinguisherTool.visible = false;
  toolGroup.add(extinguisherTool);

  // 3. Handsaw
  const sawTool = new THREE.Group();
  const sHandle = makePart(new THREE.BoxGeometry(0.045, 0.08, 0.14), toolOrangeMat, {
    hull: 0.008,
    shadow: false,
  });
  sHandle.position.set(0, 0, -0.06);
  sawTool.add(sHandle);
  const sBlade = makePart(new THREE.BoxGeometry(0.014, 0.09, 0.44), toolSteelMat, {
    hull: 0.006,
    edges: true,
    shadow: false,
  });
  sBlade.position.set(0, -0.01, -0.32);
  sawTool.add(sBlade);
  sawTool.visible = false;
  toolGroup.add(sawTool);

  // 4. Crowbar / Insulated Cable Hook
  const crowbarTool = new THREE.Group();
  const cBar = makePart(new THREE.CylinderGeometry(0.022, 0.022, 0.58, 7), toolRedMat, {
    hull: 0.008,
    shadow: false,
  });
  cBar.rotation.x = Math.PI * 0.5;
  cBar.position.set(0, 0, -0.24);
  crowbarTool.add(cBar);
  const cHook = makePart(new THREE.BoxGeometry(0.036, 0.11, 0.08), toolSteelMat, {
    hull: 0,
    shadow: false,
  });
  cHook.position.set(0, -0.04, -0.52);
  crowbarTool.add(cHook);
  crowbarTool.visible = false;
  toolGroup.add(crowbarTool);

  // 5. Tangled Storm-Drain Debris Bundle
  const debrisTool = new THREE.Group();
  for (let d = 0; d < 3; d++) {
    const twig = makePart(new THREE.CylinderGeometry(0.022, 0.032, 0.42, 6), toolWoodMat, {
      hull: 0.008,
      shadow: false,
    });
    twig.rotation.set(0.4 + d * 0.35, d * 0.8, 1.2);
    twig.position.set(-0.1, -0.03, -0.14);
    debrisTool.add(twig);
  }
  debrisTool.visible = false;
  toolGroup.add(debrisTool);

  const toolMap = {
    wrench: wrenchTool,
    extinguisher: extinguisherTool,
    saw: sawTool,
    crowbar: crowbarTool,
    debris: debrisTool,
  };

  function setTool(toolName = 'none') {
    for (const [k, grp] of Object.entries(toolMap)) {
      grp.visible = k === toolName;
    }
  }

  // Articulated Legs (Hip -> Thigh -> Knee -> Shin -> Sneaker)
  function createLeg(side) {
    const hip = new THREE.Group();
    hip.position.set(side * 0.125, -0.04, 0);

    const thigh = makePart(new THREE.CylinderGeometry(0.088, 0.072, 0.44, 9), jeansMat, {
      hull: 0.016,
    });
    thigh.position.y = -0.22;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.y = -0.44;
    hip.add(knee);

    const kneeJoint = makePart(new THREE.SphereGeometry(0.072, 8, 6), jeansMat, { hull: 0.012 });
    knee.add(kneeJoint);

    const shin = makePart(new THREE.CylinderGeometry(0.068, 0.054, 0.41, 9), jeansMat, {
      hull: 0.015,
    });
    shin.position.y = -0.205;
    knee.add(shin);

    const footPivot = new THREE.Group();
    footPivot.position.y = -0.41;

    const shoeUpper = makePart(new THREE.BoxGeometry(0.115, 0.085, 0.255), shoeMainMat, {
      hull: 0.014,
      edges: true,
    });
    shoeUpper.position.set(0, -0.015, -0.045);
    footPivot.add(shoeUpper);

    const shoeSole = makePart(new THREE.BoxGeometry(0.122, 0.036, 0.265), shoeSoleMat, {
      hull: 0.008,
    });
    shoeSole.position.set(0, -0.065, -0.045);
    footPivot.add(shoeSole);

    const shoeStripe = makePart(new THREE.BoxGeometry(0.124, 0.025, 0.12), shoeAccentMat, {
      hull: 0,
      shadow: false,
    });
    shoeStripe.position.set(0, -0.01, -0.03);
    footPivot.add(shoeStripe);

    knee.add(footPivot);
    return { hip, knee, footPivot };
  }

  const legL = createLeg(-1);
  const legR = createLeg(1);
  pelvisPivot.add(legL.hip);
  pelvisPivot.add(legR.hip);

  // Smooth joint-blending animation state
  let currentState = 'idle';
  let cycleTime = 0;

  const lerpJoint = (obj, axis, target, alpha) => {
    obj[axis] = THREE.MathUtils.lerp(obj[axis], target, alpha);
  };

  function resetAllTargets(targets) {
    targets.pelvisY = 0.94;
    targets.pelvisPitch = 0;
    targets.pelvisYaw = 0;
    targets.pelvisRoll = 0;
    targets.torsoPitch = 0;
    targets.torsoYaw = 0;
    targets.torsoRoll = 0;
    targets.headPitch = 0;
    targets.headYaw = 0;
    targets.shLX = 0;
    targets.shLZ = 0.08;
    targets.elLX = 0.44;
    targets.wrLX = 0;
    targets.wrLZ = 0;
    targets.shRX = 0;
    targets.shRZ = -0.08;
    targets.elRX = 0.44;
    targets.wrRX = 0;
    targets.wrRZ = 0;
    targets.hipLX = 0;
    targets.hipLZ = 0;
    targets.kneeLX = 0.04;
    targets.hipRX = 0;
    targets.hipRZ = 0;
    targets.kneeRX = 0.04;
    targets.footLX = 0;
    targets.footRX = 0;
  }

  const targets = {};
  resetAllTargets(targets);

  const JACKET_STYLES = {
    black: { main: 0x2a3140, trim: 0x4b5670 },
    neon: { main: 0xd4f528, trim: 0x1d2638 },
    navy: { main: 0x244a85, trim: 0x00b4ff },
    crimson: { main: 0xc22b38, trim: 0x202530 },
  };

  function setAppearance({
    jacketStyle,
    hairStyle,
    beardStyle,
    sunglasses,
    skinTone,
  } = {}) {
    if (jacketStyle && JACKET_STYLES[jacketStyle]) {
      jacketMat.color.setHex(JACKET_STYLES[jacketStyle].main);
      jacketTrimMat.color.setHex(JACKET_STYLES[jacketStyle].trim);
    }
    if (skinTone !== undefined) {
      skinMat.color.set(skinTone);
    }
    if (sunglasses !== undefined) {
      glassesGroup.visible = Boolean(sunglasses);
    }
    if (hairStyle) {
      hairQuiff.visible = hairStyle === 'quiff' || hairStyle === 'long';
      hairLong.visible = hairStyle === 'long';
      hairBun.visible = hairStyle === 'bun';
      hairCrown.scale.set(0.95, hairStyle === 'buzz' ? 0.72 : 0.82, 1.02);
    }
    if (beardStyle) {
      if (beardStyle === 'clean') {
        beard.visible = false;
        mustache.visible = false;
      } else if (beardStyle === 'goatee') {
        beard.visible = true;
        beard.scale.set(0.55, 0.85, 0.45);
        beard.position.set(0, 0.04, -0.08);
        mustache.visible = true;
      } else {
        beard.visible = true;
        beard.scale.set(1, 1, 1);
        beard.position.set(0, 0.045, -0.025);
        mustache.visible = true;
      }
    }
  }

  return {
    mesh: root,
    joints: { pelvisPivot, torsoPivot, headPivot, armL, armR, legL, legR },
    setTool,
    setAppearance,
    setFirstPersonMode(enabled) {
      headPivot.visible = !enabled;
      neck.visible = !enabled;
      collar.visible = !enabled;
    },
    getEyeWorldPosition(outVec) {
      eyeAnchor.updateWorldMatrix(true, false);
      return eyeAnchor.getWorldPosition(outVec);
    },
    getExtinguisherTipWorld(outVec) {
      nozzleTip.updateWorldMatrix(true, false);
      return nozzleTip.getWorldPosition(outVec);
    },
    getRightHandWorld(outVec) {
      armR.hand.updateWorldMatrix(true, false);
      return armR.hand.getWorldPosition(outVec);
    },
    getState() {
      return currentState;
    },
    setState(stateName) {
      currentState = stateName;
    },
    /**
     * Updates articulated skeletal pose for:
     *   'idle' | 'walk' | 'sprint' | 'repair_hands' | 'repair_kneel'
     *   'repair_push' | 'repair_extinguish' | 'repair_saw' | 'repair_crank' | 'vehicle'
     */
    update(dt, stateName = currentState, opts = {}) {
      currentState = stateName;
      const speedRatio = opts.speedRatio ?? 1;
      const vehicleType = opts.vehicleType ?? 'car';
      const steerInput = opts.steerInput ?? 0;
      const turnBank = THREE.MathUtils.clamp(opts.turnBank ?? 0, -0.35, 0.35);
      const landingCrouch = THREE.MathUtils.clamp(opts.landingCrouch ?? 0, 0, 1);
      const headLookYaw = THREE.MathUtils.clamp(opts.headLookYaw ?? 0, -0.45, 0.45);

      const phaseDt =
        stateName === 'walk' || stateName === 'sprint'
          ? dt * (0.48 + 0.62 * THREE.MathUtils.clamp(speedRatio, 0.15, 1.35))
          : dt;
      cycleTime += phaseDt;
      resetAllTargets(targets);

      if (stateName === 'idle') {
        const breath = Math.sin(cycleTime * 2.3);
        const weightShift = Math.sin(cycleTime * 0.9);
        targets.pelvisY = 0.94 + breath * 0.008;
        targets.pelvisRoll = weightShift * 0.018;
        targets.torsoPitch = -0.01 - breath * 0.018;
        targets.torsoRoll = -weightShift * 0.015;
        targets.headPitch = 0.01 + breath * 0.015;
        targets.headYaw = Math.sin(cycleTime * 0.65) * 0.06 + headLookYaw * 0.45;
        targets.shLX = 0.03 + breath * 0.025;
        targets.shRX = 0.03 - breath * 0.025;
        targets.shLZ = 0.11;
        targets.shRZ = -0.11;
        targets.elLX = 0.44; // ~25 deg natural relaxed elbow bend
        targets.elRX = 0.44;
        targets.kneeLX = -0.05;
        targets.kneeRX = -0.05;
      } else if (stateName === 'walk' || stateName === 'sprint') {
        const isSprint = stateName === 'sprint';
        const freq = isSprint ? 10.4 : 7.4;
        const speedNorm = THREE.MathUtils.clamp(speedRatio, 0.2, 1.2);
        const amp = (isSprint ? 0.86 : 0.54) * speedNorm;
        const phase = cycleTime * freq;
        const s = Math.sin(phase);
        const c = Math.cos(phase);

        // Pelvis & spine biomechanics: 2x step-frequency vertical bob, hip sway, counter-twist, progressive lean (6 deg walk -> 14 deg sprint)
        const bob = Math.sin(phase * 2 - 0.4) * (isSprint ? 0.052 : 0.028) * speedNorm;
        targets.pelvisY = 0.94 + (isSprint ? 0.012 : 0.005) + bob;
        targets.pelvisYaw = -s * (isSprint ? 0.115 : 0.068);
        targets.pelvisRoll = c * (isSprint ? 0.045 : 0.026) + turnBank * 0.55;
        const leanDeg = isSprint ? 14 : 6;
        targets.torsoPitch = -THREE.MathUtils.degToRad(leanDeg) * THREE.MathUtils.clamp(speedRatio, 0.35, 1.0);
        targets.torsoYaw = s * (isSprint ? 0.21 : 0.125);
        targets.torsoRoll = -c * (isSprint ? 0.035 : 0.02) + turnBank * 0.85;
        // Head stabilization: counter-pitch torso lean & gaze toward movement/turn direction
        targets.headPitch = -targets.torsoPitch * 0.72 + Math.sin(phase * 2) * 0.018;
        targets.headYaw = -targets.torsoYaw * 0.4 + headLookYaw * 0.5;

        // Multi-joint leg & foot cycle: swing knee lift max(0, sin) * 1.15 rad + heel-strike / toe-off ankle pitch
        const swingLiftL = Math.max(0, Math.sin(phase + 0.65));
        const swingLiftR = Math.max(0, -Math.sin(phase + 0.65));
        targets.hipLX = s * amp;
        targets.hipRX = -s * amp;
        targets.kneeLX = -(0.06 + swingLiftL * (isSprint ? 1.15 : 0.78) * speedNorm);
        targets.kneeRX = -(0.06 + swingLiftR * (isSprint ? 1.15 : 0.78) * speedNorm);
        // Heel-strike (dorsiflexion when leg extends forward, s > 0) & toe push-off (plantarflexion when trailing, s < 0)
        targets.footLX = s > 0 ? s * 0.26 : s * 0.34 - swingLiftL * 0.12;
        targets.footRX = -s > 0 ? -s * 0.26 : -s * 0.34 - swingLiftR * 0.12;

        // Natural shoulder swing with ~25 deg walk -> ~55 deg sprint elbow bend
        const armBaseL = -s * amp * 0.76;
        const armBaseR = s * amp * 0.76;
        targets.shLX = armBaseL > 0 ? armBaseL * 1.12 : armBaseL * 0.85;
        targets.shRX = armBaseR > 0 ? armBaseR * 1.12 : armBaseR * 0.85;
        targets.shLZ = 0.12;
        targets.shRZ = -0.12;
        const baseElbow = isSprint ? 0.96 : 0.46; // ~55 deg sprint, ~26 deg walk
        targets.elLX = baseElbow + Math.max(0, -s) * (isSprint ? 0.36 : 0.22);
        targets.elRX = baseElbow + Math.max(0, s) * (isSprint ? 0.36 : 0.22);
        targets.wrLX = s * 0.08;
        targets.wrRX = -s * 0.08;
      } else if (stateName === 'repair_hands') {
        // Gripping wrench/insulated pliers directly against open signal/grid terminal block
        const work = Math.sin(cycleTime * 8.5);
        const twist = Math.sin(cycleTime * 15);
        targets.pelvisY = 0.91;
        targets.torsoPitch = -0.14;
        targets.headPitch = -0.14;
        targets.hipLX = 0.14;
        targets.hipRX = -0.14;
        targets.kneeLX = -0.18;
        targets.kneeRX = -0.18;

        targets.shLX = 0.92 + work * 0.08;
        targets.shRX = 0.96 + twist * 0.08;
        targets.shLZ = -0.18;
        targets.shRZ = 0.14;
        targets.elLX = 0.66 - work * 0.12;
        targets.elRX = 0.62 + twist * 0.14;
        targets.wrRX = twist * 0.5;
        targets.wrRZ = twist * 0.38;
      } else if (stateName === 'repair_kneel') {
        const work = Math.sin(cycleTime * 7.8);
        const phase = opts.phaseProgress ?? 0;
        if (phase < 0.52) {
          // Deep crouch/kneel right over drain grate, reaching down into debris & tossing aside
          const toss = Math.max(0, Math.sin(cycleTime * 3.9));
          targets.pelvisY = 0.44;
          targets.torsoPitch = -0.44 + toss * 0.14;
          targets.torsoYaw = toss * 0.28;
          targets.headPitch = -0.18;
          targets.hipLX = 1.24;
          targets.kneeLX = -1.28;
          targets.hipRX = 0.32;
          targets.kneeRX = -1.6;

          targets.shLX = 0.98 + work * 0.24;
          targets.shRX = 0.98 + work * 0.24;
          targets.shLZ = -0.12;
          targets.shRZ = 0.12;
          targets.elLX = 0.46 - work * 0.24;
          targets.elRX = 0.46 - work * 0.24;
        } else {
          // Stepped beside pump pedestal: both hands grip & spin the vertical valve wheel synchronously
          const wheelAngle = opts.wheelAngle ?? cycleTime * 6.5;
          targets.pelvisY = 0.86;
          targets.torsoPitch = -0.22;
          targets.headPitch = -0.14;
          targets.hipLX = 0.2;
          targets.kneeLX = -0.28;
          targets.hipRX = -0.18;
          targets.kneeRX = -0.24;

          targets.shLX = 1.02 + Math.sin(wheelAngle) * 0.24;
          targets.shRX = 1.02 - Math.sin(wheelAngle) * 0.24;
          targets.shLZ = -0.18 + Math.cos(wheelAngle) * 0.12;
          targets.shRZ = 0.18 + Math.cos(wheelAngle) * 0.12;
          targets.elLX = 0.56 - Math.sin(wheelAngle) * 0.14;
          targets.elRX = 0.56 + Math.sin(wheelAngle) * 0.14;
        }
      } else if (stateName === 'repair_push') {
        // Leaning forward at ~25 deg with both palms flat on wrecked rear bumper & driving legs
        const drive = Math.sin(cycleTime * 6.2);
        targets.pelvisY = 0.82 - drive * 0.035;
        targets.torsoPitch = -THREE.MathUtils.degToRad(25) - drive * 0.05;
        targets.headPitch = 0.24;
        targets.hipLX = 0.56 + drive * 0.14;
        targets.kneeLX = -0.68 - drive * 0.1;
        targets.hipRX = -0.38 - drive * 0.14;
        targets.kneeRX = -0.28 + drive * 0.08;

        targets.shLX = 1.24 + drive * 0.08;
        targets.shRX = 1.24 + drive * 0.08;
        targets.shLZ = -0.08;
        targets.shRZ = 0.08;
        targets.elLX = 0.22 - drive * 0.08;
        targets.elRX = 0.22 - drive * 0.08;
        targets.wrLX = -0.85; // Palms flat forward against car bumper
        targets.wrRX = -0.85;
      } else if (stateName === 'repair_extinguish') {
        // Two-handed CO2 fire extinguisher grip: left hand on valve/carry, right hand aiming nozzle
        const sweep = Math.sin(cycleTime * 3.4);
        targets.pelvisY = 0.9;
        targets.torsoPitch = -0.14;
        targets.torsoYaw = sweep * 0.22;
        targets.headPitch = -0.06;
        targets.hipLX = 0.24;
        targets.kneeLX = -0.32;
        targets.hipRX = -0.22;
        targets.kneeRX = -0.18;

        targets.shLX = 0.92;
        targets.shRX = 0.84;
        targets.shLZ = -0.24;
        targets.shRZ = 0.14;
        targets.elLX = 0.8;
        targets.elRX = 0.82;
      } else if (stateName === 'repair_saw') {
        // Two-handed handsaw/crowbar bracing right against fallen tree limb
        const stroke = Math.sin(cycleTime * 9.5);
        targets.pelvisY = 0.8;
        targets.torsoPitch = -0.32 + stroke * 0.06;
        targets.headPitch = -0.16;
        targets.hipLX = 0.48;
        targets.kneeLX = -0.62;
        targets.hipRX = -0.3;
        targets.kneeRX = -0.32;

        targets.shLX = 0.92 + stroke * 0.16;
        targets.shRX = 0.88 + stroke * 0.32;
        targets.shLZ = -0.14;
        targets.shRZ = 0.1;
        targets.elLX = 0.6;
        targets.elRX = 0.64 - stroke * 0.34;
      } else if (stateName === 'repair_crank') {
        // Both hands grip rotary sluice wheel spokes & trace crankWheel.rotation.z synchronously
        const rot = opts.wheelAngle ?? cycleTime * 5.8;
        targets.pelvisY = 0.88;
        targets.torsoPitch = -0.2 + Math.cos(rot) * 0.05;
        targets.torsoYaw = Math.sin(rot) * 0.12;
        targets.headPitch = -0.14;
        targets.hipLX = 0.24;
        targets.kneeLX = -0.3;
        targets.hipRX = -0.2;
        targets.kneeRX = -0.24;

        targets.shLX = 1.04 + Math.sin(rot) * 0.26;
        targets.shRX = 1.04 - Math.sin(rot) * 0.26;
        targets.shLZ = -0.16 + Math.cos(rot) * 0.16;
        targets.shRZ = 0.16 + Math.cos(rot) * 0.16;
        targets.elLX = 0.52 - Math.sin(rot) * 0.16;
        targets.elRX = 0.52 + Math.sin(rot) * 0.16;
      } else if (stateName === 'vehicle') {
        if (vehicleType === 'bike') {
          targets.pelvisY = 0.56;
          targets.torsoPitch = -0.36;
          targets.headPitch = 0.26;
          targets.torsoRoll = steerInput * 0.14;
          targets.hipLX = 1.05;
          targets.hipRX = 1.05;
          targets.hipLZ = 0.24;
          targets.hipRZ = -0.24;
          targets.kneeLX = -1.15;
          targets.kneeRX = -1.15;
          targets.shLX = 0.98;
          targets.shRX = 0.98;
          targets.shLZ = 0.18;
          targets.shRZ = -0.18;
          targets.elLX = 0.35;
          targets.elRX = 0.35;
        } else if (vehicleType === 'heli') {
          targets.pelvisY = 0.52;
          targets.torsoPitch = -0.06;
          targets.hipLX = 1.32;
          targets.hipRX = 1.32;
          targets.kneeLX = -1.3;
          targets.kneeRX = -1.3;
          targets.shLX = 0.72;
          targets.shRX = 0.85;
          targets.elLX = 0.78;
          targets.elRX = 0.68;
        } else {
          // Sports/Muscle Car seated steering pose
          targets.pelvisY = 0.5;
          targets.torsoPitch = 0.1;
          targets.hipLX = 1.35;
          targets.hipRX = 1.35;
          targets.kneeLX = -1.25;
          targets.kneeRX = -1.25;
          targets.shLX = 0.88 + steerInput * 0.14;
          targets.shRX = 0.88 - steerInput * 0.14;
          targets.shLZ = -0.1;
          targets.shRZ = 0.1;
          targets.elLX = 0.62;
          targets.elRX = 0.62;
        }
      }

      if (landingCrouch > 0.01 && stateName !== 'vehicle') {
        targets.pelvisY -= landingCrouch * 0.16;
        targets.torsoPitch -= landingCrouch * 0.18;
        targets.hipLX += landingCrouch * 0.42;
        targets.hipRX += landingCrouch * 0.42;
        targets.kneeLX -= landingCrouch * 0.62;
        targets.kneeRX -= landingCrouch * 0.62;
      }

      const blend = Math.min(1, dt * 15);
      pelvisPivot.position.y = THREE.MathUtils.lerp(pelvisPivot.position.y, targets.pelvisY, blend);
      lerpJoint(pelvisPivot.rotation, 'x', targets.pelvisPitch, blend);
      lerpJoint(pelvisPivot.rotation, 'y', targets.pelvisYaw, blend);
      lerpJoint(pelvisPivot.rotation, 'z', targets.pelvisRoll, blend);
      lerpJoint(torsoPivot.rotation, 'x', targets.torsoPitch, blend);
      lerpJoint(torsoPivot.rotation, 'y', targets.torsoYaw, blend);
      lerpJoint(torsoPivot.rotation, 'z', targets.torsoRoll, blend);
      lerpJoint(headPivot.rotation, 'x', targets.headPitch, blend);
      lerpJoint(headPivot.rotation, 'y', targets.headYaw, blend);

      lerpJoint(armL.shoulder.rotation, 'x', targets.shLX, blend);
      lerpJoint(armL.shoulder.rotation, 'z', targets.shLZ, blend);
      lerpJoint(armL.elbow.rotation, 'x', targets.elLX, blend);
      lerpJoint(armL.hand.rotation, 'x', targets.wrLX, blend);
      lerpJoint(armL.hand.rotation, 'z', targets.wrLZ, blend);

      lerpJoint(armR.shoulder.rotation, 'x', targets.shRX, blend);
      lerpJoint(armR.shoulder.rotation, 'z', targets.shRZ, blend);
      lerpJoint(armR.elbow.rotation, 'x', targets.elRX, blend);
      lerpJoint(armR.hand.rotation, 'x', targets.wrRX, blend);
      lerpJoint(armR.hand.rotation, 'z', targets.wrRZ, blend);

      lerpJoint(legL.hip.rotation, 'x', targets.hipLX, blend);
      lerpJoint(legL.hip.rotation, 'z', targets.hipLZ, blend);
      lerpJoint(legL.knee.rotation, 'x', targets.kneeLX, blend);
      lerpJoint(legL.footPivot.rotation, 'x', targets.footLX, blend);

      lerpJoint(legR.hip.rotation, 'x', targets.hipRX, blend);
      lerpJoint(legR.hip.rotation, 'z', targets.hipRZ, blend);
      lerpJoint(legR.knee.rotation, 'x', targets.kneeRX, blend);
      lerpJoint(legR.footPivot.rotation, 'x', targets.footRX, blend);
    },
  };
}

/**
 * Minecraft-style mouse-look camera system (click to pointer-lock, F5 / C to toggle views):
 *   1. '3RD BACK'   - Classic over-the-back view behind hero/vehicle
 *   2. '3RD FRONT'  - Front view facing hero to inspect outfit & face
 *   3. '1ST PERSON' - Eye-level POV seeing hands, tools, and steering wheel
 */
export function createMinecraftCamera(canvas, { mouseSensitivity = 0.0024 } = {}) {
  const MODES = [
    {
      id: 'third_back',
      label: '3RD BACK',
      footDist: 6.8,
      carDist: 11.2,
      bikeDist: 8.6,
      heliDist: 19.5,
      height: 1.72,
    },
    {
      id: 'third_front',
      label: '3RD FRONT',
      footDist: 4.8,
      carDist: 10.5,
      bikeDist: 7.5,
      heliDist: 18.0,
      height: 1.58,
    },
    {
      id: 'first_person',
      label: '1ST PERSON',
      footDist: 0,
      carDist: 0,
      bikeDist: 0,
      heliDist: 0,
      height: 1.65,
    },
  ];

  let modeIndex = 0;
  let yaw = 0;
  let pitch = 0.22; // >0 looks downward, <0 looks upward
  let zoomScale = 1.0;
  let pointerDown = false;
  let lastX = 0;
  let lastY = 0;
  let pointerMovedRecently = 0;
  let sensMultiplier = 1.0;
  let invertY = false;
  let lockEnabled = true;

  const lookDir = new THREE.Vector3();
  const camTarget = new THREE.Vector3();
  const desiredPos = new THREE.Vector3();
  const eyePos = new THREE.Vector3();

  function isPointerLocked() {
    return document.pointerLockElement === canvas;
  }

  canvas.addEventListener('click', () => {
    if (lockEnabled && !isPointerLocked() && canvas.requestPointerLock) {
      try {
        const res = canvas.requestPointerLock();
        if (res && typeof res.catch === 'function') res.catch(() => {});
      } catch {
        // Fallback drag mouse-look remains active if pointer lock is restricted
      }
    }
  });

  canvas.addEventListener('pointerdown', (e) => {
    pointerDown = true;
    lastX = e.clientX;
    lastY = e.clientY;
  });

  window.addEventListener('pointerup', () => {
    pointerDown = false;
  });

  window.addEventListener('pointermove', (e) => {
    if (!lockEnabled) return;
    const locked = isPointerLocked();
    if (!locked && !pointerDown) return;

    const dx = locked ? e.movementX : e.clientX - lastX;
    const dy = locked ? e.movementY : e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;

    const scale = (locked ? mouseSensitivity : mouseSensitivity * 1.65) * sensMultiplier;
    const ySign = invertY ? -1 : 1;
    yaw -= dx * scale;
    const isFirst = MODES[modeIndex].id === 'first_person';
    const minP = isFirst ? -1.25 : -0.35;
    const maxP = isFirst ? 1.28 : 1.15;
    pitch = THREE.MathUtils.clamp(pitch + dy * scale * ySign, minP, maxP);
    pointerMovedRecently = 1.4;
  });

  canvas.addEventListener(
    'wheel',
    (e) => {
      zoomScale = THREE.MathUtils.clamp(zoomScale + e.deltaY * 0.001, 0.55, 1.9);
    },
    { passive: true }
  );

  function cycleMode() {
    modeIndex = (modeIndex + 1) % MODES.length;
    const m = MODES[modeIndex];
    if (m.id === 'first_person') {
      pitch = THREE.MathUtils.clamp(pitch, -0.5, 0.55);
    } else if (m.id === 'third_front') {
      pitch = 0.14;
    } else {
      pitch = 0.22;
    }
    return m;
  }

  function applyToCamera(camera, { focusPos, activeVehicle, hero, dt, snapSurfaceY }) {
    pointerMovedRecently = Math.max(0, pointerMovedRecently - dt);
    const mode = MODES[modeIndex];
    const isFirst = mode.id === 'first_person';
    hero.setFirstPersonMode(isFirst);

    // Gentle chase alignment only in 3rd-person back while driving/flying without manual mouse-look
    if (
      mode.id === 'third_back' &&
      activeVehicle &&
      pointerMovedRecently <= 0 &&
      (Math.abs(activeVehicle.speed) > 1.5 || activeVehicle.type === 'heli')
    ) {
      let yawDiff = activeVehicle.yaw - yaw;
      while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
      while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;
      yaw += yawDiff * (1 - Math.exp(-3.6 * dt));
    }

    const cosP = Math.cos(pitch);
    lookDir.set(-Math.sin(yaw) * cosP, -Math.sin(pitch), -Math.cos(yaw) * cosP);

    if (isFirst) {
      hero.getEyeWorldPosition(eyePos);
      if (activeVehicle && activeVehicle.type === 'car') {
        eyePos.y += 0.04;
      }
      camera.position.copy(eyePos);
      camTarget.copy(eyePos).addScaledVector(lookDir, 14);
      camera.lookAt(camTarget);
      return;
    }

    const baseDist = activeVehicle
      ? activeVehicle.type === 'car'
        ? mode.carDist
        : activeVehicle.type === 'bike'
        ? mode.bikeDist
        : mode.heliDist
      : mode.footDist;
    const dist = baseDist * zoomScale;

    camTarget.set(focusPos.x, focusPos.y + mode.height, focusPos.z);

    if (mode.id === 'third_front') {
      // Face the hero / front of vehicle so outfit, sunglasses & expression are visible
      const frontHoriz = Math.cos(Math.max(0.05, pitch)) * dist;
      const frontY = Math.sin(THREE.MathUtils.clamp(pitch, 0.05, 0.78)) * dist;
      desiredPos.set(
        camTarget.x - Math.sin(yaw) * frontHoriz,
        camTarget.y + frontY,
        camTarget.z - Math.cos(yaw) * frontHoriz
      );
    } else {
      desiredPos.set(
        camTarget.x - lookDir.x * dist,
        camTarget.y - lookDir.y * dist,
        camTarget.z - lookDir.z * dist
      );
    }

    // Keep camera safely above ground / elevated bridge decks
    const camFloor = snapSurfaceY(desiredPos.x, desiredPos.y, desiredPos.z, 2.0) + 0.55;
    if (desiredPos.y < camFloor) desiredPos.y = camFloor;

    const camAlpha = dt >= 0.99 ? 1.0 : 1 - Math.exp(-15.5 * dt);
    camera.position.lerp(desiredPos, camAlpha);
    camera.lookAt(camTarget);
  }

  return {
    cycleMode,
    getMode: () => MODES[modeIndex],
    getYaw: () => yaw,
    setYaw(nextYaw) {
      yaw = nextYaw;
    },
    getPitch: () => pitch,
    setSensitivity(mult) {
      sensMultiplier = THREE.MathUtils.clamp(Number(mult) || 1.0, 0.2, 2.5);
    },
    setInvertY(enabled) {
      invertY = Boolean(enabled);
    },
    setPointerLockEnabled(enabled) {
      lockEnabled = Boolean(enabled);
      if (!lockEnabled && isPointerLocked() && document.exitPointerLock) {
        try {
          document.exitPointerLock();
        } catch {}
      }
    },
    isPointerLocked,
    isFirstPerson: () => MODES[modeIndex].id === 'first_person',
    applyToCamera,
  };
}
