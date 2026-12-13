import * as THREE from 'three';
import { attachEdgeTrim, attachHullOutline } from './materials.js?v=20261212g';

/**
 * Intel® OpenVINO™ Tactical Mini Recon Drone & Thermal/Defect AR Vision Scanner (V key).
 * Launches an autonomous cel-shaded quad-rotor drone above the responder and projects
 * real-time bounding-box detections through rain and smoke.
 */
export function createAIVisionScanner(scene, camera, mats) {
  const overlayEl = document.getElementById('vision-overlay');
  const canvasEl = document.getElementById('vision-canvas');
  const badgeMetaEl = document.getElementById('vision-meta');
  const ctx = canvasEl ? canvasEl.getContext('2d') : null;

  // Build stylized cel-shaded Intel Recon Drone
  const drone = new THREE.Group();
  drone.name = 'OpenVINOReconDrone';

  const bodyMat = mats.makeToon({ color: 0xf0f6ff });
  const intelCyanMat = mats.makeToon({ color: 0x00b4ff });
  const darkArmMat = mats.makeToon({ color: 0x1d2536 });
  const glowRingMat = new THREE.MeshBasicMaterial({
    color: 0x00e5ff,
    transparent: true,
    opacity: 0.78,
  });

  const hull = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.18, 0.72), bodyMat);
  hull.castShadow = true;
  attachEdgeTrim(hull, 24);
  attachHullOutline(hull, 0.018);
  drone.add(hull);

  const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), intelCyanMat);
  canopy.scale.set(1, 0.55, 1.3);
  canopy.position.y = 0.1;
  attachHullOutline(canopy, 0.014);
  drone.add(canopy);

  const gimbal = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), darkArmMat);
  gimbal.position.set(0, -0.14, -0.22);
  drone.add(gimbal);

  const ledBeacon = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.25, 16), glowRingMat);
  ledBeacon.rotation.x = Math.PI * 0.5;
  ledBeacon.position.y = -0.11;
  drone.add(ledBeacon);

  const rotors = [];
  const rotorMat = new THREE.MeshBasicMaterial({
    color: 0x7de8ff,
    transparent: true,
    opacity: 0.55,
    side: THREE.DoubleSide,
  });
  for (const ax of [-0.42, 0.42]) {
    for (const az of [-0.42, 0.42]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.52), darkArmMat);
      arm.position.set(ax * 0.55, 0.02, az * 0.55);
      arm.rotation.y = Math.atan2(ax, az);
      drone.add(arm);

      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.02, 12), rotorMat);
      disc.position.set(ax, 0.09, az);
      drone.add(disc);
      rotors.push(disc);
    }
  }

  drone.visible = false;
  scene.add(drone);

  // Expanding ground thermal scan pulse beneath the Recon Drone
  const scanRingMat = new THREE.MeshBasicMaterial({
    color: 0x00e5ff,
    transparent: true,
    opacity: 0.45,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const scanRing = new THREE.Mesh(new THREE.RingGeometry(1.5, 2.1, 40), scanRingMat);
  scanRing.rotation.x = -Math.PI * 0.5;
  scanRing.visible = false;
  scene.add(scanRing);

  let active = false;
  let deployBlend = 0;
  const droneTarget = new THREE.Vector3();
  const tmpProj = new THREE.Vector3();
  const detections = [];

  function syncCanvasSize() {
    if (!canvasEl) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.floor(window.innerWidth * dpr);
    const h = Math.floor(window.innerHeight * dpr);
    if (canvasEl.width !== w || canvasEl.height !== h) {
      canvasEl.width = w;
      canvasEl.height = h;
    }
  }

  function toggle(forceState) {
    active = typeof forceState === 'boolean' ? forceState : !active;
    if (overlayEl) {
      overlayEl.classList.toggle('hidden', !active);
      overlayEl.style.display = active ? 'block' : 'none';
      overlayEl.setAttribute('aria-hidden', active ? 'false' : 'true');
    }
    drone.visible = active;
    scanRing.visible = active;
    if (active) {
      syncCanvasSize();
      deployBlend = 0;
      if (badgeMetaEl) {
        badgeMetaEl.textContent = 'OPENVINO™ AR VISION // SCANNING INFRASTRUCTURE...';
      }
    } else if (ctx && canvasEl) {
      ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);
    }
    return active;
  }

  function pushBoxIfVisible(wx, wy, wz, halfW, halfH, label, conf, colorHex, prio) {
    tmpProj.set(wx, wy, wz).project(camera);
    if (tmpProj.z <= 0 || tmpProj.z >= 1) return;
    if (Math.abs(tmpProj.x) > 1.05 || Math.abs(tmpProj.y) > 1.05) return;

    const dist = Math.hypot(wx - camera.position.x, wz - camera.position.z);
    if (dist > 220) return;

    const w = canvasEl.width;
    const h = canvasEl.height;
    const cx = (tmpProj.x * 0.5 + 0.5) * w;
    const cy = (-tmpProj.y * 0.5 + 0.5) * h;

    // Approximate perspective screen box size
    const scalePx = Math.max(24, Math.min(180, (h * 1.15) / Math.max(6, dist)));
    const bw = scalePx * halfW;
    const bh = scalePx * halfH;

    detections.push({
      cx,
      cy,
      bw,
      bh,
      label,
      conf,
      colorHex,
      prio,
      dist,
    });
  }

  function mapMissionScanTag(spec) {
    if (spec.type === 'fire' || spec.type === 'highrise_fire') {
      return { text: 'THERMAL BLAZE 192°C', conf: 97.6, color: '#ff4d4d' };
    }
    if (spec.type === 'drain' || spec.type === 'sluice') {
      return { text: 'BLOCKED STORM DRAIN', conf: 94.8, color: '#00e5ff' };
    }
    if (spec.type === 'spill_containment') {
      return { text: 'HAZMAT RUNOFF RISK', conf: 95.3, color: '#ffd147' };
    }
    if (spec.type === 'cabinet' || spec.type === 'signal' || spec.type === 'grid_sync') {
      return { text: 'GRID SHORT / ARCING', conf: 96.1, color: '#ff9d3b' };
    }
    if (spec.type === 'banyan') {
      return { text: 'LIVE 11kV OBSTRUCTION', conf: 93.4, color: '#ff6e40' };
    }
    if (spec.type === 'ambulance' || spec.type === 'hospital_escort') {
      return { text: 'ICU AMBULANCE CORRIDOR', conf: 98.2, color: '#3effb2' };
    }
    return { text: 'STRUCTURAL / PILEUP CRACK', conf: 95.4, color: '#ff6b57' };
  }

  function renderBoundingBoxes(elapsed, deviceName, latencyMs) {
    if (!ctx || !canvasEl) return;
    syncCanvasSize();
    const w = canvasEl.width;
    const h = canvasEl.height;
    ctx.clearRect(0, 0, w, h);

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    if (badgeMetaEl) {
      badgeMetaEl.textContent = `OPENVINO™ AR VISION // ${deviceName} FP16 · ${latencyMs.toFixed(1)}ms · ${detections.length} DETECTIONS`;
    }

    // Subtle AR horizon scan bar
    const sweepY = ((elapsed * 0.22) % 1) * h;
    const grad = ctx.createLinearGradient(0, sweepY - 24 * dpr, 0, sweepY + 8 * dpr);
    grad.addColorStop(0, 'rgba(0, 210, 255, 0)');
    grad.addColorStop(1, 'rgba(0, 210, 255, 0.14)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, sweepY - 24 * dpr, w, 32 * dpr);

    // Draw top 14 highest-priority detections
    detections.sort((a, b) => b.prio - a.prio || a.dist - b.dist);
    const limit = Math.min(14, detections.length);
    ctx.lineWidth = Math.max(1.5, 2 * dpr);
    ctx.font = `bold ${Math.round(10 * dpr)}px "JetBrains Mono", monospace`;

    const placedLabels = [];
    for (let i = 0; i < limit; i++) {
      const d = detections[i];
      const x0 = d.cx - d.bw * 0.5;
      const y0 = d.cy - d.bh * 0.5;
      const corner = Math.min(12 * dpr, d.bw * 0.28, d.bh * 0.28);

      ctx.strokeStyle = d.colorHex;
      ctx.beginPath();
      // Bracketed tactical OpenVINO detection corners
      ctx.moveTo(x0, y0 + corner);
      ctx.lineTo(x0, y0);
      ctx.lineTo(x0 + corner, y0);
      ctx.moveTo(x0 + d.bw - corner, y0);
      ctx.lineTo(x0 + d.bw, y0);
      ctx.lineTo(x0 + d.bw, y0 + corner);
      ctx.moveTo(x0 + d.bw, y0 + d.bh - corner);
      ctx.lineTo(x0 + d.bw, y0 + d.bh);
      ctx.lineTo(x0 + d.bw - corner, y0 + d.bh);
      ctx.moveTo(x0 + corner, y0 + d.bh);
      ctx.lineTo(x0, y0 + d.bh);
      ctx.lineTo(x0, y0 + d.bh - corner);
      ctx.stroke();

      const tag = `${d.label} · ${d.conf.toFixed(1)}%`;
      const tw = ctx.measureText(tag).width + 10 * dpr;
      const th = 16 * dpr;
      const lx = Math.max(8 * dpr, Math.min(w - tw - 8 * dpr, x0));
      let ly = Math.max(th + 4 * dpr, y0 - 4 * dpr);

      // De-overlap stacked AR Vision labels cleanly
      let tries = 0;
      let overlaps = true;
      while (overlaps && tries < 4) {
        overlaps = placedLabels.some(
          (b) => lx < b.x + b.w + 4 * dpr && lx + tw + 4 * dpr > b.x && ly - th < b.y + 3 * dpr && ly + 3 * dpr > b.y - th
        );
        if (overlaps) {
          ly -= th + 4 * dpr;
          tries++;
        }
      }
      if (overlaps || ly < th + 28 * dpr) continue;
      placedLabels.push({ x: lx, y: ly, w: tw });

      ctx.fillStyle = 'rgba(8, 14, 24, 0.82)';
      ctx.fillRect(lx, ly - th, tw, th);

      ctx.fillStyle = d.colorHex;
      ctx.fillText(tag, lx + 5 * dpr, ly - 4.5 * dpr);
    }
  }

  return {
    isActive: () => active,
    toggle,
    update(dt, elapsed, { actorPos, camYaw, scanSources, openvinoStats = {} }) {
      if (!active) return;

      deployBlend = Math.min(1, deployBlend + dt * 3.5);
      // Orbit smoothly slightly ahead & above the hero without obstructing camera view
      const aheadX = -Math.sin(camYaw) * 6.5;
      const aheadZ = -Math.cos(camYaw) * 6.5;
      const swayX = Math.cos(elapsed * 1.8) * 1.4;
      const swayZ = Math.sin(elapsed * 1.8) * 1.4;
      droneTarget.set(
        actorPos.x + aheadX + swayX,
        actorPos.y + 4.4 * deployBlend + Math.sin(elapsed * 3.2) * 0.22,
        actorPos.z + aheadZ + swayZ
      );
      if (deployBlend < 0.08) {
        drone.position.set(actorPos.x, actorPos.y + 1.8, actorPos.z);
      } else {
        drone.position.lerp(droneTarget, Math.min(1, dt * 6.5));
      }
      drone.rotation.y = camYaw + Math.sin(elapsed * 1.4) * 0.15;
      for (const r of rotors) {
        r.rotation.y += dt * 38;
      }

      // Ground thermal radar pulse ring under drone
      const pulse = 1 + ((elapsed * 1.6) % 1) * 7.5;
      scanRing.position.set(drone.position.x, actorPos.y + 0.18, drone.position.z);
      scanRing.scale.set(pulse, pulse, 1);
      scanRing.material.opacity = Math.max(0, 0.55 * (1 - ((elapsed * 1.6) % 1)));

      // Gather 3D scan detections
      detections.length = 0;

      if (scanSources?.missions) {
        for (const inst of scanSources.missions) {
          if (inst.solved) continue;
          const info = mapMissionScanTag(inst.spec);
          pushBoxIfVisible(
            inst.root.position.x,
            inst.root.position.y + 1.4,
            inst.root.position.z,
            2.4,
            1.9,
            info.text,
            info.conf,
            info.color,
            100
          );
        }
      }

      if (scanSources?.npcs) {
        const list = scanSources.npcs;
        for (let i = 0; i < list.length; i++) {
          const npc = list[i];
          if (!npc.mesh.visible) continue;
          const p = npc.mesh.position;
          const nearDanger = npc.celebrateTimer <= 0 && (npc.speechMood === 'alert' || npc.dodgeTimer > 0);
          pushBoxIfVisible(
            p.x,
            p.y + 0.95,
            p.z,
            0.8,
            1.45,
            nearDanger ? 'CIVILIAN EVAC ALERT' : 'PEDESTRIAN TRACKED',
            nearDanger ? 96.4 : 89.2 + (i % 7),
            nearDanger ? '#ffd147' : '#1bc5bd',
            nearDanger ? 75 : 30
          );
        }
      }

      if (scanSources?.traffic) {
        for (let i = 0; i < scanSources.traffic.length; i++) {
          const tr = scanSources.traffic[i];
          const p = tr.mesh.position;
          pushBoxIfVisible(
            p.x,
            p.y + 1.0,
            p.z,
            1.6,
            1.1,
            tr.yielded ? 'CORRIDOR YIELDING' : 'TRAFFIC FLOW NODE',
            tr.yielded ? 97.2 : 91.5,
            tr.yielded ? '#3effb2' : '#58b4ff',
            45
          );
        }
      }

      if (scanSources?.landmarks) {
        for (const lm of scanSources.landmarks) {
          pushBoxIfVisible(lm.x, lm.y + 5.5, lm.z, 3.6, 2.2, lm.label, 98.5, '#00c7fd', 60);
        }
      }

      const dev = openvinoStats.device || 'NPU';
      const lat = openvinoStats.latency_ms ?? 3.8;
      renderBoundingBoxes(elapsed, dev, lat);
    },
  };
}
