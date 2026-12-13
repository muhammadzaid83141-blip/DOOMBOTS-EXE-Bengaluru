import * as THREE from 'three';
import { attachEdgeTrim, attachHullOutline } from './materials.js?v=20261212g';

function makeMesh(geom, mat, { hull = 0, edges = false, castShadow = true } = {}) {
  const m = new THREE.Mesh(geom, mat);
  m.castShadow = castShadow;
  m.receiveShadow = true;
  if (hull > 0) attachHullOutline(m, hull);
  if (edges) attachEdgeTrim(m, 26);
  return m;
}

/**
 * Shared pulsing ground interaction ring for unoccupied vehicles.
 */
function createInteractionRing(radius, colorHex) {
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(radius - 0.22, radius, 32),
    new THREE.MeshBasicMaterial({
      color: colorHex,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    })
  );
  ring.rotation.x = -Math.PI * 0.5;
  ring.position.y = 0.08;
  return ring;
}

/**
 * (a) Twin-Turbo Sports / Muscle Car (local -Z = forward).
 */
function buildSportsCar(mats) {
  const root = new THREE.Group();
  root.name = 'SportsMuscleCar';

  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const paintMat = mats.makeToon({ color: 0xff4c29 });
  const stripeMat = mats.makeToon({ color: 0x161c29 });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xdbe5f2,
    metalness: 0.85,
    roughness: 0.2,
    envMapIntensity: 1.5,
  });
  const cabinGlassMat = new THREE.MeshStandardMaterial({
    color: 0x1d3b54,
    roughness: 0.14,
    metalness: 0.5,
    transparent: true,
    opacity: 0.45,
    envMapIntensity: 1.6,
  });

  // Lower widebody chassis
  const lower = makeMesh(new THREE.BoxGeometry(2.14, 0.58, 4.75), paintMat, {
    hull: 0.035,
    edges: true,
  });
  lower.position.y = 0.62;
  bodyGroup.add(lower);

  // Racing hood stripes
  const stripe = makeMesh(new THREE.BoxGeometry(0.62, 0.6, 4.78), stripeMat, { castShadow: false });
  stripe.position.y = 0.625;
  bodyGroup.add(stripe);

  // Front splitter & rear diffuser
  const splitter = makeMesh(new THREE.BoxGeometry(2.22, 0.12, 0.52), mats.darkConcrete, {
    edges: true,
  });
  splitter.position.set(0, 0.34, -2.26);
  bodyGroup.add(splitter);

  // Twin-turbo hood scoop
  const scoop = makeMesh(new THREE.BoxGeometry(0.76, 0.22, 1.05), stripeMat, { edges: true });
  scoop.position.set(0, 0.98, -1.25);
  bodyGroup.add(scoop);

  // Fastback roof & windshield (sized cleanly for 1:1 seated hero)
  const roof = makeMesh(new THREE.BoxGeometry(1.76, 0.12, 1.55), stripeMat, {
    hull: 0.025,
    edges: true,
  });
  roof.position.set(0, 1.62, 0.25);
  bodyGroup.add(roof);

  const glassCabin = makeMesh(new THREE.BoxGeometry(1.74, 0.7, 2.25), cabinGlassMat, {
    edges: true,
    castShadow: false,
  });
  glassCabin.position.set(0, 1.24, 0.18);
  bodyGroup.add(glassCabin);

  // Rear muscle spoiler wing
  const wing = makeMesh(new THREE.BoxGeometry(2.08, 0.1, 0.42), stripeMat, { edges: true });
  wing.position.set(0, 1.18, 2.15);
  bodyGroup.add(wing);
  for (const sx of [-0.68, 0.68]) {
    const strut = makeMesh(new THREE.BoxGeometry(0.1, 0.26, 0.22), stripeMat);
    strut.position.set(sx, 1.02, 2.12);
    bodyGroup.add(strut);
  }

  // Dual exhaust tips
  for (const ex of [-0.55, 0.55]) {
    const pipe = makeMesh(new THREE.CylinderGeometry(0.08, 0.08, 0.3, 8), chromeMat);
    pipe.rotation.x = Math.PI * 0.5;
    pipe.position.set(ex, 0.36, 2.42);
    bodyGroup.add(pipe);
  }

  // Headlights & Taillights
  const headMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: new THREE.Color('#fff4cc'),
    emissiveIntensity: 1.6,
  });
  const tailMat = new THREE.MeshStandardMaterial({
    color: 0xff2b2b,
    emissive: new THREE.Color('#ff1c1c'),
    emissiveIntensity: 1.4,
  });

  for (const lx of [-0.76, 0.76]) {
    const hl = makeMesh(new THREE.BoxGeometry(0.36, 0.14, 0.12), headMat, { castShadow: false });
    hl.position.set(lx, 0.68, -2.38);
    bodyGroup.add(hl);

    const tl = makeMesh(new THREE.BoxGeometry(0.42, 0.15, 0.12), tailMat, { castShadow: false });
    tl.position.set(lx, 0.72, 2.38);
    bodyGroup.add(tl);
  }

  // Working Spotlight Headlights pointing toward -Z
  const headlight = new THREE.SpotLight(0xfff0cc, 0, 58, Math.PI * 0.24, 0.45, 1.4);
  headlight.position.set(0, 0.85, -2.3);
  const hlTarget = new THREE.Object3D();
  hlTarget.position.set(0, 0.2, -26);
  bodyGroup.add(headlight);
  bodyGroup.add(hlTarget);
  headlight.target = hlTarget;

  // Roof Emergency Siren / Strobe Lightbar (toggle via H)
  const sirenBar = new THREE.Group();
  sirenBar.position.set(0, 1.74, 0.12);
  const sirenBase = makeMesh(new THREE.BoxGeometry(1.12, 0.1, 0.28), stripeMat);
  sirenBar.add(sirenBase);

  const sirenRedMat = new THREE.MeshStandardMaterial({
    color: 0xff2424,
    emissive: new THREE.Color('#ff1e1e'),
    emissiveIntensity: 0.2,
  });
  const sirenBlueMat = new THREE.MeshStandardMaterial({
    color: 0x00b4ff,
    emissive: new THREE.Color('#00aaff'),
    emissiveIntensity: 0.2,
  });
  const podRed = makeMesh(new THREE.BoxGeometry(0.42, 0.14, 0.24), sirenRedMat, {
    castShadow: false,
  });
  podRed.position.set(-0.3, 0.08, 0);
  sirenBar.add(podRed);
  const podBlue = makeMesh(new THREE.BoxGeometry(0.42, 0.14, 0.24), sirenBlueMat, {
    castShadow: false,
  });
  podBlue.position.set(0.3, 0.08, 0);
  sirenBar.add(podBlue);

  const sirenLight = new THREE.PointLight(0xff2b2b, 0, 22, 1.8);
  sirenLight.position.set(0, 0.4, 0);
  sirenBar.add(sirenLight);
  bodyGroup.add(sirenBar);

  // Wheels (front steering pivots + rolling meshes)
  const wheels = [];
  const frontSteerPivots = [];
  const wheelSpec = [
    { x: -1.04, z: -1.46, front: true },
    { x: 1.04, z: -1.46, front: true },
    { x: -1.04, z: 1.48, front: false },
    { x: 1.04, z: 1.48, front: false },
  ];
  for (const ws of wheelSpec) {
    const steerPivot = new THREE.Group();
    steerPivot.position.set(ws.x, 0.4, ws.z);

    const tire = makeMesh(new THREE.CylinderGeometry(0.4, 0.4, 0.34, 14), mats.darkConcrete, {
      hull: 0.02,
    });
    tire.rotation.z = Math.PI * 0.5;
    steerPivot.add(tire);

    const rim = makeMesh(new THREE.CylinderGeometry(0.24, 0.24, 0.36, 10), chromeMat, {
      castShadow: false,
    });
    rim.rotation.z = Math.PI * 0.5;
    steerPivot.add(rim);

    root.add(steerPivot);
    wheels.push(tire);
    if (ws.front) frontSteerPivots.push(steerPivot);
  }

  // Seated Driver Socket + Interior Steering Wheel for 1st-Person POV
  const seatNode = new THREE.Group();
  seatNode.position.set(0.38, 0.04, 0.24);
  bodyGroup.add(seatNode);

  const dashConsole = makeMesh(new THREE.BoxGeometry(1.62, 0.28, 0.42), stripeMat, {
    castShadow: false,
  });
  dashConsole.position.set(0, 0.86, -0.52);
  bodyGroup.add(dashConsole);

  const steeringWheel = makeMesh(new THREE.TorusGeometry(0.17, 0.025, 8, 16), stripeMat, {
    castShadow: false,
  });
  steeringWheel.position.set(0.38, 0.98, -0.26);
  steeringWheel.rotation.x = -0.45;
  bodyGroup.add(steeringWheel);

  const ring = createInteractionRing(3.1, 0xff9d3b);
  root.add(ring);

  return {
    id: 'car',
    type: 'car',
    label: 'APEX-86 TWIN-TURBO',
    mesh: root,
    bodyGroup,
    seatNode,
    ring,
    radius: 2.05,
    sirenActive: false,
    headlightsOn: true,
    updateVisuals(dt, elapsed, vState) {
      const wheelSpin = (vState.speed * dt) / 0.4;
      for (const w of wheels) w.rotation.x -= wheelSpin;
      for (const p of frontSteerPivots) p.rotation.y = vState.steerAngle * 0.55;
      steeringWheel.rotation.z = vState.steerAngle * 0.85;

      // Body pitch/roll suspension
      bodyGroup.rotation.z = THREE.MathUtils.lerp(
        bodyGroup.rotation.z,
        vState.steerInput * Math.min(1, Math.abs(vState.speed) / 22) * 0.075,
        dt * 10
      );
      bodyGroup.rotation.x = THREE.MathUtils.lerp(
        bodyGroup.rotation.x,
        vState.accelInput * 0.04,
        dt * 8
      );

      headlight.intensity = vState.occupied || vState.isNight ? (vState.occupied ? 5.2 : 1.5) : 0;
      tailMat.emissiveIntensity = vState.braking ? 3.2 : 1.3;

      if (this.sirenActive) {
        const flash = Math.sin(elapsed * 22) > 0;
        sirenRedMat.emissiveIntensity = flash ? 3.5 : 0.15;
        sirenBlueMat.emissiveIntensity = flash ? 0.15 : 3.5;
        sirenLight.color.setHex(flash ? 0xff2222 : 0x00b4ff);
        sirenLight.intensity = 3.2;
      } else {
        sirenRedMat.emissiveIntensity = 0.18;
        sirenBlueMat.emissiveIntensity = 0.18;
        sirenLight.intensity = 0;
      }
    },
  };
}

/**
 * (b) Neon Street Superbike (local -Z = forward, leans realistically into turns).
 */
function buildSuperbike(mats) {
  const root = new THREE.Group();
  root.name = 'NeonSuperbike';

  const leanGroup = new THREE.Group();
  root.add(leanGroup);

  const frameMat = mats.makeToon({ color: 0x161b28 });
  const cowlMat = mats.makeToon({ color: 0x0f75d6 });
  const neonMat = new THREE.MeshStandardMaterial({
    color: 0x00f0ff,
    emissive: new THREE.Color('#00e5ff'),
    emissiveIntensity: 1.8,
  });

  // Main chassis & tank
  const chassis = makeMesh(new THREE.BoxGeometry(0.46, 0.5, 1.55), frameMat, {
    hull: 0.025,
    edges: true,
  });
  chassis.position.set(0, 0.62, 0);
  leanGroup.add(chassis);

  const tank = makeMesh(new THREE.BoxGeometry(0.5, 0.32, 0.72), cowlMat, {
    hull: 0.025,
    edges: true,
  });
  tank.position.set(0, 0.92, -0.2);
  leanGroup.add(tank);

  // Front fairing + smoked windscreen
  const nose = makeMesh(new THREE.BoxGeometry(0.44, 0.42, 0.65), cowlMat, {
    hull: 0.022,
    edges: true,
  });
  nose.position.set(0, 0.92, -0.78);
  nose.rotation.x = 0.35;
  leanGroup.add(nose);

  const screen = makeMesh(new THREE.BoxGeometry(0.36, 0.36, 0.08), mats.glassIntel, {
    castShadow: false,
  });
  screen.position.set(0, 1.18, -0.68);
  screen.rotation.x = -0.68;
  leanGroup.add(screen);

  // Tail cowl & twin under-seat exhausts
  const tail = makeMesh(new THREE.BoxGeometry(0.38, 0.22, 0.72), cowlMat, { edges: true });
  tail.position.set(0, 0.94, 0.74);
  tail.rotation.x = -0.22;
  leanGroup.add(tail);

  // Handlebars
  const barPivot = new THREE.Group();
  barPivot.position.set(0, 1.05, -0.52);
  const handlebar = makeMesh(new THREE.CylinderGeometry(0.025, 0.025, 0.82, 8), mats.trussSteel);
  handlebar.rotation.z = Math.PI * 0.5;
  barPivot.add(handlebar);
  leanGroup.add(barPivot);

  // Glowing Neon Underglow Strip
  const underglow = makeMesh(new THREE.BoxGeometry(0.28, 0.06, 1.15), neonMat, {
    castShadow: false,
  });
  underglow.position.set(0, 0.34, 0);
  leanGroup.add(underglow);

  // Headlight + Volumetric Glowing Headlight Cone
  const hlLens = makeMesh(new THREE.BoxGeometry(0.24, 0.14, 0.08), mats.headlightGlow, {
    castShadow: false,
  });
  hlLens.position.set(0, 0.9, -1.1);
  leanGroup.add(hlLens);

  const headlight = new THREE.SpotLight(0xa8f4ff, 0, 52, Math.PI * 0.22, 0.5, 1.3);
  headlight.position.set(0, 0.9, -1.1);
  const hlTarget = new THREE.Object3D();
  hlTarget.position.set(0, 0.2, -24);
  leanGroup.add(headlight);
  leanGroup.add(hlTarget);
  headlight.target = hlTarget;

  const coneMat = new THREE.MeshBasicMaterial({
    color: 0x80ecff,
    transparent: true,
    opacity: 0.14,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const cone = new THREE.Mesh(new THREE.ConeGeometry(2.6, 11.5, 16, 1, true), coneMat);
  cone.rotation.x = -Math.PI * 0.5;
  cone.position.set(0, 0.65, -6.9);
  leanGroup.add(cone);

  // Front & Rear Neon-Rimmed Wheels
  const wheels = [];
  for (const wz of [-0.95, 0.92]) {
    const wGroup = new THREE.Group();
    wGroup.position.set(0, 0.36, wz);

    const tire = makeMesh(new THREE.CylinderGeometry(0.36, 0.36, 0.22, 16), mats.darkConcrete, {
      hull: 0.018,
    });
    tire.rotation.z = Math.PI * 0.5;
    wGroup.add(tire);

    const neonRim = makeMesh(new THREE.TorusGeometry(0.24, 0.025, 8, 20), neonMat, {
      castShadow: false,
    });
    neonRim.rotation.y = Math.PI * 0.5;
    wGroup.add(neonRim);

    leanGroup.add(wGroup);
    wheels.push(wGroup);
  }

  // Rider seat socket inside leanGroup so rider leans naturally with bike!
  const seatNode = new THREE.Group();
  seatNode.position.set(0, 0.42, 0.18);
  leanGroup.add(seatNode);

  const ring = createInteractionRing(2.3, 0x00e5ff);
  root.add(ring);

  return {
    id: 'bike',
    type: 'bike',
    label: 'NEON-X1 SUPERBIKE',
    mesh: root,
    leanGroup,
    seatNode,
    ring,
    radius: 1.25,
    updateVisuals(dt, _elapsed, vState) {
      const wheelSpin = (vState.speed * dt) / 0.36;
      for (const w of wheels) w.rotation.x -= wheelSpin;

      // Realistic turn lean proportional to steering and speed
      const speedFactor = Math.min(1, Math.abs(vState.speed) / 20);
      const targetLean = vState.steerInput * speedFactor * 0.52;
      leanGroup.rotation.z = THREE.MathUtils.lerp(leanGroup.rotation.z, targetLean, dt * 10);
      barPivot.rotation.y = vState.steerInput * 0.32;

      const beamActive = vState.occupied || vState.isNight;
      headlight.intensity = vState.occupied ? 5.0 : vState.isNight ? 1.8 : 0;
      cone.visible = beamActive;
      coneMat.opacity = vState.occupied ? 0.16 : 0.08;
    },
  };
}

/**
 * (c) Civic Rescue Helicopter (local -Z = forward, spinning rotors + downward spotlight).
 */
function buildRescueHeli(mats) {
  const root = new THREE.Group();
  root.name = 'CivicRescueHelicopter';

  const tiltGroup = new THREE.Group();
  root.add(tiltGroup);

  const whiteMat = mats.makeToon({ color: 0xf4f7fc });
  const rescueOrangeMat = mats.makeToon({ color: 0xff6b2c });
  const intelBlueMat = mats.makeToon({ color: 0x0071c5 });
  const canopyMat = new THREE.MeshStandardMaterial({
    color: 0x1e4e73,
    roughness: 0.12,
    metalness: 0.55,
    transparent: true,
    opacity: 0.42,
    envMapIntensity: 1.6,
  });

  // Landing skids (bottom at y = 0)
  for (const sx of [-1.08, 1.08]) {
    const skid = makeMesh(new THREE.CylinderGeometry(0.065, 0.065, 4.4, 8), mats.darkConcrete, {
      edges: true,
    });
    skid.rotation.x = Math.PI * 0.5;
    skid.position.set(sx, 0.08, -0.2);
    tiltGroup.add(skid);

    for (const sz of [-1.1, 0.9]) {
      const leg = makeMesh(new THREE.CylinderGeometry(0.05, 0.05, 0.85, 6), mats.darkConcrete);
      leg.position.set(sx * 0.85, 0.45, sz);
      leg.rotation.z = sx > 0 ? 0.32 : -0.32;
      tiltGroup.add(leg);
    }
  }

  // Fuselage cabin & rescue stripe
  const fuselage = makeMesh(new THREE.BoxGeometry(2.1, 1.55, 4.2), whiteMat, {
    hull: 0.04,
    edges: true,
  });
  fuselage.position.set(0, 1.55, 0.1);
  tiltGroup.add(fuselage);

  const rescueBand = makeMesh(new THREE.BoxGeometry(2.14, 0.38, 4.24), rescueOrangeMat, {
    edges: true,
  });
  rescueBand.position.set(0, 1.15, 0.1);
  tiltGroup.add(rescueBand);

  const intelTrim = makeMesh(new THREE.BoxGeometry(2.14, 0.25, 4.24), intelBlueMat);
  intelTrim.position.set(0, 1.48, 0.1);
  tiltGroup.add(intelTrim);

  // Transparent forward cockpit bubble facing -Z
  const bubble = makeMesh(new THREE.BoxGeometry(1.92, 1.25, 1.65), canopyMat, {
    edges: true,
    castShadow: false,
  });
  bubble.position.set(0, 1.55, -2.15);
  bubble.rotation.x = 0.28;
  tiltGroup.add(bubble);

  // Upper turbine housing
  const turbine = makeMesh(new THREE.BoxGeometry(1.35, 0.65, 2.7), rescueOrangeMat, {
    hull: 0.03,
    edges: true,
  });
  turbine.position.set(0, 2.6, 0.45);
  tiltGroup.add(turbine);

  // Tail boom & vertical stabilizer
  const tailBoom = makeMesh(new THREE.BoxGeometry(0.55, 0.6, 4.9), whiteMat, {
    hull: 0.025,
    edges: true,
  });
  tailBoom.position.set(0, 1.85, 4.45);
  tiltGroup.add(tailBoom);

  const fin = makeMesh(new THREE.BoxGeometry(0.18, 1.55, 1.05), rescueOrangeMat, { edges: true });
  fin.position.set(0, 2.5, 6.75);
  fin.rotation.x = 0.24;
  tiltGroup.add(fin);

  // 4-Blade Main Rotor
  const mainRotor = new THREE.Group();
  mainRotor.position.set(0, 3.08, 0.15);
  const mast = makeMesh(new THREE.CylinderGeometry(0.18, 0.22, 0.42, 10), mats.darkConcrete);
  mainRotor.add(mast);

  for (let i = 0; i < 4; i++) {
    const blade = makeMesh(new THREE.BoxGeometry(0.32, 0.045, 5.4), mats.darkConcrete, {
      edges: true,
    });
    const ang = (i / 4) * Math.PI * 2;
    blade.rotation.y = ang;
    blade.position.set(Math.sin(ang) * 2.75, 0.15, Math.cos(ang) * 2.75);
    mainRotor.add(blade);
  }
  tiltGroup.add(mainRotor);

  // 4-Blade Tail Rotor
  const tailRotor = new THREE.Group();
  tailRotor.position.set(0.24, 2.45, 6.85);
  for (let i = 0; i < 4; i++) {
    const tBlade = makeMesh(new THREE.BoxGeometry(0.04, 0.16, 1.05), mats.yellowBus, {
      castShadow: false,
    });
    const ang = (i / 4) * Math.PI * 2;
    tBlade.rotation.x = ang;
    tBlade.position.set(0, Math.sin(ang) * 0.52, Math.cos(ang) * 0.52);
    tailRotor.add(tBlade);
  }
  tiltGroup.add(tailRotor);

  // Downward Rescue Spotlight + Volumetric Cone
  const spotLight = new THREE.SpotLight(0xd9f7ff, 0, 140, Math.PI * 0.22, 0.55, 1.1);
  spotLight.position.set(0, 0.85, -1.8);
  const spotTarget = new THREE.Object3D();
  spotTarget.position.set(0, -28, -8);
  tiltGroup.add(spotLight);
  tiltGroup.add(spotTarget);
  spotLight.target = spotTarget;

  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xa6efff,
    transparent: true,
    opacity: 0.14,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const beamCone = new THREE.Mesh(new THREE.ConeGeometry(5.5, 22, 18, 1, true), beamMat);
  beamCone.position.set(0, -10.2, -3.5);
  beamCone.rotation.x = -0.22;
  tiltGroup.add(beamCone);

  // Pilot seat inside bubble cockpit
  const seatNode = new THREE.Group();
  seatNode.position.set(0, 0.52, -1.35);
  tiltGroup.add(seatNode);

  const ring = createInteractionRing(3.8, 0x1bc5bd);
  root.add(ring);

  let rotorPower = 0;

  return {
    id: 'heli',
    type: 'heli',
    label: 'GARUDA RESCUE CHOPPER',
    mesh: root,
    tiltGroup,
    seatNode,
    ring,
    radius: 2.75,
    spotlightOn: true,
    getRotorPower() {
      return rotorPower;
    },
    updateVisuals(dt, _elapsed, vState) {
      const targetPower = vState.occupied || vState.airborne ? 1.0 : 0.0;
      rotorPower = THREE.MathUtils.lerp(rotorPower, targetPower, dt * (vState.occupied ? 2.6 : 0.9));
      mainRotor.rotation.y += rotorPower * 22 * dt;
      tailRotor.rotation.x += rotorPower * 28 * dt;

      // Forward pitch tilt & banking roll
      const targetPitch = -THREE.MathUtils.clamp(vState.forwardSpeed / 45, -1, 1) * 0.24;
      const targetRoll = THREE.MathUtils.clamp(vState.turnInput, -1, 1) * 0.26;
      tiltGroup.rotation.x = THREE.MathUtils.lerp(tiltGroup.rotation.x, targetPitch, dt * 6);
      tiltGroup.rotation.z = THREE.MathUtils.lerp(tiltGroup.rotation.z, targetRoll, dt * 6);

      const showSpot = this.spotlightOn && (vState.occupied || vState.isNight);
      spotLight.intensity = showSpot ? 6.5 : 0;
      beamCone.visible = showSpot;
    },
  };
}

/**
 * Vehicle manager handling spawning, F enter/exit, vehicle physics, and updates.
 */
export function createVehicleManager(scene, mats, { snapSurfaceY, resolveSlidingCollision }) {
  const car = buildSportsCar(mats);
  car.mesh.position.set(-316, 14.5, 122);
  car.yaw = 0;
  car.mesh.rotation.y = car.yaw;

  const bike = buildSuperbike(mats);
  bike.mesh.position.set(14, 0.1, 14);
  bike.yaw = Math.PI;
  bike.mesh.rotation.y = bike.yaw;

  const heli = buildRescueHeli(mats);
  heli.mesh.position.set(0, 10.65, 257);
  heli.yaw = 0;
  heli.mesh.rotation.y = heli.yaw;

  const vehicles = [car, bike, heli];
  for (const v of vehicles) {
    v.speed = 0;
    v.velY = 0;
    v.steerAngle = 0;
    v.steerInput = 0;
    v.accelInput = 0;
    v.braking = false;
    v.occupied = false;
    v.airborne = false;
    v.forwardSpeed = 0;
    v.turnInput = 0;
    v.driftSlip = 0;
    // Snap initial ground height cleanly
    v.mesh.position.y = snapSurfaceY(v.mesh.position.x, v.mesh.position.y, v.mesh.position.z, 5);
    scene.add(v.mesh);

    const dims =
      v.type === 'car'
        ? { halfW: 1.12, halfL: 2.38, maxY: 1.75 }
        : v.type === 'bike'
        ? { halfW: 0.56, halfL: 1.28, maxY: 1.45 }
        : { halfW: 2.05, halfL: 3.35, maxY: 3.4 };

    v.collider = {
      type: 'obb',
      tag: `veh_${v.id}`,
      active: true,
      cx: v.mesh.position.x,
      cz: v.mesh.position.z,
      halfW: dims.halfW,
      halfL: dims.halfL,
      ux: Math.cos(v.yaw),
      uz: -Math.sin(v.yaw),
      vx: Math.sin(v.yaw),
      vz: Math.cos(v.yaw),
      minY: v.mesh.position.y,
      maxY: v.mesh.position.y + dims.maxY,
      _height: dims.maxY,
    };
  }

  function syncVehicleCollider(v) {
    if (!v.collider) return;
    v.collider.cx = v.mesh.position.x;
    v.collider.cz = v.mesh.position.z;
    v.collider.ux = Math.cos(v.yaw);
    v.collider.uz = -Math.sin(v.yaw);
    v.collider.vx = Math.sin(v.yaw);
    v.collider.vz = Math.cos(v.yaw);
    v.collider.minY = v.mesh.position.y;
    v.collider.maxY = v.mesh.position.y + v.collider._height;
  }

  let activeVehicle = null;
  const tmpForward = new THREE.Vector3();
  const tmpVel = new THREE.Vector2();

  function getNearestAvailable(playerPos, maxDist = 5.5) {
    let best = null;
    let bestDist = maxDist;
    for (const v of vehicles) {
      if (v.occupied) continue;
      const d = Math.hypot(v.mesh.position.x - playerPos.x, v.mesh.position.z - playerPos.z);
      const dy = Math.abs(v.mesh.position.y - playerPos.y);
      if (d < bestDist && dy < 4.5) {
        best = v;
        bestDist = d;
      }
    }
    return best;
  }

  function enterVehicle(vehicle, hero) {
    if (!vehicle || vehicle.occupied) return false;
    activeVehicle = vehicle;
    vehicle.occupied = true;
    vehicle.ring.visible = false;

    // Parent human hero cleanly into the vehicle seat
    vehicle.seatNode.add(hero.mesh);
    hero.mesh.position.set(0, 0, 0);
    hero.mesh.rotation.set(0, 0, 0);
    hero.setState('vehicle');
    return true;
  }

  function exitVehicle(hero, colliders) {
    if (!activeVehicle) return null;
    const v = activeVehicle;
    v.occupied = false;
    v.ring.visible = true;

    // Pick safest exit side (left -> right -> behind -> ahead) that keeps player on deck/ground
    const exitYaw = v.yaw;
    const sideOffset = v.radius + 0.9;
    const candidates = [
      { dx: -Math.cos(exitYaw) * sideOffset, dz: Math.sin(exitYaw) * sideOffset },
      { dx: Math.cos(exitYaw) * sideOffset, dz: -Math.sin(exitYaw) * sideOffset },
      { dx: Math.sin(exitYaw) * (sideOffset + 1.4), dz: Math.cos(exitYaw) * (sideOffset + 1.4) },
      { dx: -Math.sin(exitYaw) * (sideOffset + 1.4), dz: -Math.cos(exitYaw) * (sideOffset + 1.4) },
    ];

    const exitPos = new THREE.Vector3(v.mesh.position.x, v.mesh.position.y, v.mesh.position.z);
    for (const c of candidates) {
      const testPos = new THREE.Vector3(
        v.mesh.position.x + c.dx,
        v.mesh.position.y,
        v.mesh.position.z + c.dz
      );
      resolveSlidingCollision(testPos, 0.55, colliders, 1.8, tmpVel.set(0, 0), v.collider?.tag);
      const sy = snapSurfaceY(testPos.x, v.mesh.position.y + 1.0, testPos.z, 3);
      if (Math.abs(sy - v.mesh.position.y) < 1.8 || v.type === 'heli') {
        exitPos.set(testPos.x, sy, testPos.z);
        break;
      }
    }
    resolveSlidingCollision(exitPos, 0.55, colliders, 1.8, null, v.collider?.tag);

    scene.add(hero.mesh);
    hero.mesh.position.copy(exitPos);
    hero.mesh.rotation.set(0, exitYaw, 0);
    hero.setState('idle');

    activeVehicle = null;
    return exitPos;
  }

  function updateGroundVehicle(v, dt, keys, colliders, analog = null) {
    const isCar = v.type === 'car';
    const maxFwd = isCar ? 62 : 68;
    const maxRev = isCar ? 18 : 10;
    const accel = isCar ? 38 : 48;
    const brakePower = isCar ? 54 : 58;
    const turnSpeed = isCar ? 2.15 : 2.55;

    let throttle = 0;
    let steer = 0;
    if (v.occupied) {
      if (keys.has('KeyW') || keys.has('ArrowUp')) throttle += 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) throttle -= 1;
      if (keys.has('KeyA') || keys.has('ArrowLeft')) steer += 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) steer -= 1;
      if (analog) {
        if (Math.abs(analog.y) > 0.001) {
          throttle = THREE.MathUtils.clamp(throttle + analog.y, -1, 1);
        }
        if (Math.abs(analog.x) > 0.001) {
          steer = THREE.MathUtils.clamp(steer - analog.x, -1, 1);
        }
      }
    }

    const handbrake = v.occupied && keys.has('Space');
    v.braking = handbrake || (throttle < 0 && v.speed > 1.5);
    v.accelInput = throttle;
    v.steerInput = THREE.MathUtils.lerp(v.steerInput, steer, 1 - Math.exp(-12 * dt));
    v.steerAngle = v.steerInput;

    if (throttle > 0.02) {
      const targetTop = maxFwd * Math.min(1, throttle);
      if (v.speed < targetTop) {
        v.speed = Math.min(targetTop, v.speed + accel * throttle * dt);
      } else {
        v.speed = THREE.MathUtils.lerp(v.speed, targetTop, Math.min(1, dt * 2.5));
      }
    } else if (throttle < -0.02) {
      const revMag = -throttle;
      if (v.speed > 1) {
        v.speed = Math.max(0, v.speed - brakePower * revMag * dt);
      } else {
        v.speed = Math.max(-maxRev * revMag, v.speed - accel * 0.7 * revMag * dt);
      }
    } else {
      const coastDrag = v.occupied ? 12 : 24;
      if (Math.abs(v.speed) <= coastDrag * dt) v.speed = 0;
      else v.speed -= Math.sign(v.speed) * coastDrag * dt;
    }

    if (handbrake) {
      v.speed *= Math.max(0, 1 - dt * 1.6);
    }

    // Speed-sensitive progressive steering (tight low-speed turns, planted high-speed stability)
    const speedRatio = Math.min(1, Math.abs(v.speed) / 8);
    const highSpeedSteerScale =
      1.0 - 0.44 * THREE.MathUtils.clamp((Math.abs(v.speed) - 14) / 48, 0, 1);
    const revSign = v.speed >= -0.1 ? 1 : -1;
    const driftBoost = handbrake && isCar ? 1.48 : 1.0;
    v.yaw += v.steerInput * turnSpeed * highSpeedSteerScale * driftBoost * speedRatio * revSign * dt;

    // Slight drift lateral momentum on Sports Car handbrake
    const targetSlip = handbrake && isCar ? v.steerInput * 0.28 : 0;
    v.driftSlip = THREE.MathUtils.lerp(v.driftSlip, targetSlip, 1 - Math.exp(-8.5 * dt));

    const moveYaw = v.yaw - v.driftSlip;
    tmpForward.set(-Math.sin(moveYaw), 0, -Math.cos(moveYaw));
    tmpVel.set(tmpForward.x * v.speed, tmpForward.z * v.speed);

    // Sub-step horizontal travel + multi-iteration OBB/circle collision so vehicles never clip
    const totalDx = tmpVel.x * dt;
    const totalDz = tmpVel.y * dt;
    const stepDist = Math.hypot(totalDx, totalDz);
    const subSteps = Math.max(1, Math.min(8, Math.ceil(stepDist / (v.radius * 0.35))));
    for (let s = 0; s < subSteps; s++) {
      v.mesh.position.x = THREE.MathUtils.clamp(
        v.mesh.position.x + totalDx / subSteps,
        -1165,
        1165
      );
      v.mesh.position.z = THREE.MathUtils.clamp(
        v.mesh.position.z + totalDz / subSteps,
        -1165,
        1165
      );
      resolveSlidingCollision(v.mesh.position, v.radius, colliders, 1.85, tmpVel, v.collider?.tag);
    }
    v.speed = Math.hypot(tmpVel.x, tmpVel.y) * Math.sign(v.speed || 1);
    if (Math.abs(v.speed) < 0.05) v.speed = 0;

    // Downward raycast from y + 60 onto walkableSurfaces + ramp slope pitching
    const surfaceY = snapSurfaceY(v.mesh.position.x, v.mesh.position.y, v.mesh.position.z, 2.8);
    if (v.mesh.position.y > surfaceY + 0.15) {
      v.velY -= 28 * dt;
      v.mesh.position.y += v.velY * dt;
      if (v.mesh.position.y <= surfaceY) {
        v.mesh.position.y = surfaceY;
        v.velY = 0;
      }
    } else {
      v.mesh.position.y = THREE.MathUtils.lerp(
        v.mesh.position.y,
        surfaceY,
        1 - Math.exp(-20 * dt)
      );
      v.velY = 0;
    }

    // Sample front & back surface heights for smooth ramp pitch tilt
    const probeDist = isCar ? 1.85 : 1.05;
    const fx = -Math.sin(v.yaw) * probeDist;
    const fz = -Math.cos(v.yaw) * probeDist;
    const frontY = snapSurfaceY(v.mesh.position.x + fx, v.mesh.position.y, v.mesh.position.z + fz, 2.6);
    const backY = snapSurfaceY(v.mesh.position.x - fx, v.mesh.position.y, v.mesh.position.z - fz, 2.6);
    const targetSlopePitch = THREE.MathUtils.clamp(
      Math.atan2(frontY - backY, probeDist * 2),
      -0.45,
      0.45
    );

    v.mesh.rotation.order = 'YXZ';
    v.mesh.rotation.y = v.yaw;
    v.mesh.rotation.x = THREE.MathUtils.lerp(
      v.mesh.rotation.x,
      targetSlopePitch,
      1 - Math.exp(-15 * dt)
    );
    syncVehicleCollider(v);
  }

  function updateHelicopter(v, dt, keys, colliders, analog = null) {
    let fwd = 0;
    let turn = 0;
    let lift = 0;
    if (v.occupied) {
      if (keys.has('KeyW') || keys.has('ArrowUp')) fwd += 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) fwd -= 1;
      if (keys.has('KeyA') || keys.has('ArrowLeft')) turn += 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) turn -= 1;
      if (analog) {
        if (Math.abs(analog.y) > 0.001) fwd = THREE.MathUtils.clamp(fwd + analog.y, -1, 1);
        if (Math.abs(analog.x) > 0.001) turn = THREE.MathUtils.clamp(turn - analog.x, -1, 1);
      }
      if (keys.has('Space')) lift += 1;
      if (keys.has('ShiftLeft') || keys.has('ShiftRight')) lift -= 1;
    }

    v.turnInput = THREE.MathUtils.lerp(v.turnInput, turn, dt * 6);
    v.yaw += turn * 1.65 * dt;

    const rotorReady = v.getRotorPower ? v.getRotorPower() : 1;
    if (lift > 0) {
      v.velY = THREE.MathUtils.lerp(v.velY, 22 * rotorReady, dt * 4.5);
    } else if (lift < 0) {
      v.velY = THREE.MathUtils.lerp(v.velY, -18, dt * 5.0);
    } else if (v.occupied) {
      v.velY = THREE.MathUtils.lerp(v.velY, 0, dt * 5.5);
    } else {
      v.velY -= 16 * dt;
    }

    const targetFwdSpeed = fwd * 52 * rotorReady;
    v.forwardSpeed = THREE.MathUtils.lerp(v.forwardSpeed, targetFwdSpeed, dt * (fwd !== 0 ? 3.5 : 2.2));
    v.speed = Math.abs(v.forwardSpeed);

    tmpForward.set(-Math.sin(v.yaw), 0, -Math.cos(v.yaw));
    tmpVel.set(tmpForward.x * v.forwardSpeed, tmpForward.z * v.forwardSpeed);

    v.mesh.position.x = THREE.MathUtils.clamp(v.mesh.position.x + tmpVel.x * dt, -1165, 1165);
    v.mesh.position.z = THREE.MathUtils.clamp(v.mesh.position.z + tmpVel.y * dt, -1165, 1165);
    v.mesh.position.y = THREE.MathUtils.clamp(v.mesh.position.y + v.velY * dt, 0, 260);

    resolveSlidingCollision(v.mesh.position, v.radius, colliders, 3.0, tmpVel, v.collider?.tag);

    // Prevent sinking below walkable surfaces (ground, flyover decks, or Intel Helipad)
    const floorY = snapSurfaceY(v.mesh.position.x, v.mesh.position.y, v.mesh.position.z, 2.5);
    if (v.mesh.position.y <= floorY + 0.05) {
      v.mesh.position.y = floorY;
      if (v.velY < 0) v.velY = 0;
      v.airborne = false;
    } else {
      v.airborne = true;
    }

    v.mesh.rotation.y = v.yaw;
    syncVehicleCollider(v);
  }

  return {
    vehicles,
    registerColliders(colliders) {
      for (const v of vehicles) {
        if (v.collider) colliders.push(v.collider);
      }
    },
    getActiveVehicle() {
      return activeVehicle;
    },
    getNearestAvailable,
    enterVehicle,
    exitVehicle,
    toggleSecondaryAction() {
      if (!activeVehicle) return null;
      if (activeVehicle.type === 'car') {
        activeVehicle.sirenActive = !activeVehicle.sirenActive;
        return activeVehicle.sirenActive ? 'SIREN ON' : 'SIREN OFF';
      }
      if (activeVehicle.type === 'heli') {
        activeVehicle.spotlightOn = !activeVehicle.spotlightOn;
        return activeVehicle.spotlightOn ? 'SPOTLIGHT ON' : 'SPOTLIGHT OFF';
      }
      return null;
    },
    update(dt, elapsed, keys, colliders, isNight, analog = null) {
      for (const v of vehicles) {
        if (v.type === 'heli') {
          updateHelicopter(v, dt, keys, colliders, analog);
        } else {
          updateGroundVehicle(v, dt, keys, colliders, analog);
        }
        v.isNight = isNight;
        v.updateVisuals(dt, elapsed, v);

        // Pulse ground interaction ring when unoccupied
        if (!v.occupied) {
          const pulse = 1 + Math.sin(elapsed * 4.2) * 0.06;
          v.ring.scale.set(pulse, pulse, 1);
          v.ring.material.opacity = 0.55 + Math.sin(elapsed * 4.2) * 0.25;
        }
      }
    },
  };
}
