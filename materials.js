import * as THREE from 'three';

/**
 * Deterministic PRNG for repeatable procedural textures without runtime flicker.
 */
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Creates a 4-step quantized DataTexture with NearestFilter for stylized
 * GTA cover-art cel shading on THREE.MeshToonMaterial.
 */
export function createToonGradientMap() {
  const steps = [58, 126, 198, 255];
  const data = new Uint8Array(steps.length * 4);
  for (let i = 0; i < steps.length; i++) {
    const v = steps[i];
    data[i * 4 + 0] = v;
    data[i * 4 + 1] = v;
    data[i * 4 + 2] = v;
    data[i * 4 + 3] = 255;
  }
  const tex = new THREE.DataTexture(data, steps.length, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

const hullOutlineMaterials = [];
const hullOutlineCache = new Map();
const edgeLineMaterialCache = new Map();
const edgeGeometryCache = new Map();
let globalOutlineScale = 1.0;

/**
 * Scales all cel-shaded BackSide hull ink outlines across the world in real time.
 */
export function setGlobalOutlineScale(scale) {
  globalOutlineScale = THREE.MathUtils.clamp(Number(scale) || 1.0, 0.35, 2.5);
  for (let i = 0; i < hullOutlineMaterials.length; i++) {
    const m = hullOutlineMaterials[i];
    m.uniforms.uThickness.value = m.userData.baseThickness * globalOutlineScale;
  }
}

/**
 * Custom BackSide hull outline material that extrudes along vertex normals
 * so both organic shapes and chamfered vehicles get crisp comic-book ink lines.
 */
export function createHullOutlineMaterial(thickness = 0.045, colorHex = 0x10131d) {
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uThickness: { value: thickness * globalOutlineScale },
    },
    vertexShader: `
      uniform float uThickness;
      void main() {
        #ifdef USE_INSTANCING
          vec4 worldPos = instanceMatrix * vec4(position, 1.0);
          vec3 worldNorm = normalize(mat3(instanceMatrix) * normal);
          vec3 extruded = worldPos.xyz + worldNorm * uThickness;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(extruded, 1.0);
        #else
          vec3 extruded = position + normalize(normal) * uThickness;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(extruded, 1.0);
        #endif
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      void main() {
        gl_FragColor = vec4(uColor, 1.0);
      }
    `,
    side: THREE.BackSide,
    depthWrite: true,
  });
  mat.userData.baseThickness = thickness;
  hullOutlineMaterials.push(mat);
  return mat;
}

/**
 * Attaches a BackSide inked hull outline mesh to a target mesh (sharing compiled ShaderMaterials).
 */
export function attachHullOutline(mesh, thickness = 0.045, colorHex = 0x10131d) {
  const key = `${Number(thickness).toFixed(4)}_${colorHex}`;
  let mat = hullOutlineCache.get(key);
  if (!mat) {
    mat = createHullOutlineMaterial(thickness, colorHex);
    hullOutlineCache.set(key, mat);
  }
  const outline = new THREE.Mesh(mesh.geometry, mat);
  outline.name = `${mesh.name || 'mesh'}_ink_hull`;
  outline.castShadow = false;
  outline.receiveShadow = false;
  mesh.add(outline);
  return outline;
}

/**
 * Attaches crisp dark inked EdgesGeometry architectural / vehicle trim lines.
 */
export function attachEdgeTrim(
  mesh,
  thresholdAngle = 24,
  colorHex = 0x111521,
  opacity = 0.78
) {
  const geoKey = `${mesh.geometry.uuid}_${thresholdAngle}`;
  let edgesGeom = edgeGeometryCache.get(geoKey);
  if (!edgesGeom) {
    edgesGeom = new THREE.EdgesGeometry(mesh.geometry, thresholdAngle);
    edgeGeometryCache.set(geoKey, edgesGeom);
  }
  const key = `${colorHex}_${Number(opacity).toFixed(2)}`;
  let lineMat = edgeLineMaterialCache.get(key);
  if (!lineMat) {
    lineMat = new THREE.LineBasicMaterial({
      color: colorHex,
      transparent: opacity < 1,
      opacity,
    });
    edgeLineMaterialCache.set(key, lineMat);
  }
  const lines = new THREE.LineSegments(edgesGeom, lineMat);
  lines.name = `${mesh.name || 'mesh'}_ink_edges`;
  lines.renderOrder = 1;
  mesh.add(lines);
  return lines;
}

function makeCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function finalizeTexture(canvas, { srgb = true, repeatX = 1, repeatY = 1, anisotropy = 8 } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

/**
 * High-res weathered Bengaluru asphalt road + matching bump/roughness maps.
 */
function buildAsphaltTextures(laneMode = 'arterial') {
  const size = 1024;
  const colorCanvas = makeCanvas(size, size);
  const ctx = colorCanvas.getContext('2d');

  const roughCanvas = makeCanvas(size, size);
  const rctx = roughCanvas.getContext('2d');

  const rand = mulberry32(laneMode === 'arterial' ? 4011 : 4099);

  // Base tarmac
  ctx.fillStyle = '#252934';
  ctx.fillRect(0, 0, size, size);
  rctx.fillStyle = '#cfcfcf';
  rctx.fillRect(0, 0, size, size);

  // Aggregate mineral speckle & weathered tar patches
  for (let i = 0; i < 16000; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const w = 1 + rand() * 3.2;
    const shade = Math.floor(28 + rand() * 34);
    ctx.fillStyle = `rgb(${shade}, ${shade + 2}, ${shade + 8})`;
    ctx.fillRect(x, y, w, w);

    const rShade = Math.floor(175 + rand() * 65);
    rctx.fillStyle = `rgb(${rShade}, ${rShade}, ${rShade})`;
    rctx.fillRect(x, y, w, w);
  }

  // Subtle tire wear bands along traffic lanes
  const tireBands = [0.18, 0.32, 0.68, 0.82];
  for (const band of tireBands) {
    const gx = band * size;
    const grad = ctx.createLinearGradient(gx - 42, 0, gx + 42, 0);
    grad.addColorStop(0, 'rgba(15,18,24,0)');
    grad.addColorStop(0.5, 'rgba(14,17,24,0.28)');
    grad.addColorStop(1, 'rgba(15,18,24,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(gx - 42, 0, 84, size);

    const rgrad = rctx.createLinearGradient(gx - 42, 0, gx + 42, 0);
    rgrad.addColorStop(0, 'rgba(140,140,140,0)');
    rgrad.addColorStop(0.5, 'rgba(115,115,115,0.5)');
    rgrad.addColorStop(1, 'rgba(140,140,140,0)');
    rctx.fillStyle = rgrad;
    rctx.fillRect(gx - 42, 0, 84, size);
  }

  // Tar crack veins
  ctx.strokeStyle = 'rgba(12, 14, 20, 0.72)';
  rctx.strokeStyle = 'rgb(80, 80, 80)';
  for (let c = 0; c < 18; c++) {
    let cx = rand() * size;
    let cy = rand() * size;
    ctx.lineWidth = 1.2 + rand() * 1.8;
    rctx.lineWidth = ctx.lineWidth;
    ctx.beginPath();
    rctx.beginPath();
    ctx.moveTo(cx, cy);
    rctx.moveTo(cx, cy);
    const segs = 6 + Math.floor(rand() * 8);
    for (let s = 0; s < segs; s++) {
      cx += (rand() - 0.5) * 70;
      cy += (rand() - 0.5) * 70;
      ctx.lineTo(cx, cy);
      rctx.lineTo(cx, cy);
    }
    ctx.stroke();
    rctx.stroke();
  }

  // Organic asphalt bump map + wet rain puddle masks (matte aggregate vs mirror-smooth puddles)
  const bumpCanvas = makeCanvas(size, size);
  const bctx = bumpCanvas.getContext('2d');
  bctx.drawImage(roughCanvas, 0, 0);

  for (let p = 0; p < 16; p++) {
    const px = (0.12 + rand() * 0.76) * size;
    const py = rand() * size;
    const prx = 28 + rand() * 58;
    const pry = 36 + rand() * 88;
    const rot = (rand() - 0.5) * 0.8;

    rctx.save();
    rctx.translate(px, py);
    rctx.rotate(rot);
    const pGrad = rctx.createRadialGradient(0, 0, prx * 0.25, 0, 0, Math.max(prx, pry));
    pGrad.addColorStop(0, 'rgba(6, 6, 6, 0.96)');
    pGrad.addColorStop(0.68, 'rgba(18, 18, 18, 0.88)');
    pGrad.addColorStop(1, 'rgba(195, 195, 195, 0)');
    rctx.fillStyle = pGrad;
    rctx.beginPath();
    rctx.ellipse(0, 0, prx, pry, 0, 0, Math.PI * 2);
    rctx.fill();
    rctx.restore();

    // Flatten bump inside puddle + slight dark wet tarmac rim
    bctx.save();
    bctx.translate(px, py);
    bctx.rotate(rot);
    bctx.fillStyle = 'rgba(128, 128, 128, 0.9)';
    bctx.beginPath();
    bctx.ellipse(0, 0, prx * 0.82, pry * 0.82, 0, 0, Math.PI * 2);
    bctx.fill();
    bctx.restore();

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(rot);
    const cGrad = ctx.createRadialGradient(0, 0, prx * 0.2, 0, 0, Math.max(prx, pry));
    cGrad.addColorStop(0, 'rgba(12, 16, 24, 0.44)');
    cGrad.addColorStop(0.75, 'rgba(16, 20, 28, 0.26)');
    cGrad.addColorStop(1, 'rgba(16, 20, 28, 0)');
    ctx.fillStyle = cGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, prx, pry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Edge yellow lines
  ctx.fillStyle = '#f6c42e';
  ctx.fillRect(20, 0, 14, size);
  ctx.fillRect(size - 34, 0, 14, size);

  if (laneMode === 'arterial') {
    // High-contrast double yellow median
    ctx.fillRect(size * 0.5 - 15, 0, 10, size);
    ctx.fillRect(size * 0.5 + 5, 0, 10, size);

    // Dashed white lane dividers & crisp edge reflectors
    ctx.fillStyle = '#f0f5ff';
    for (let y = 24; y < size; y += 128) {
      ctx.fillRect(size * 0.25 - 6, y, 12, 72);
      ctx.fillRect(size * 0.75 - 6, y, 12, 72);
    }
    ctx.fillStyle = '#f59e0b';
    for (let y = 40; y < size; y += 256) {
      ctx.fillRect(38, y, 8, 96);
      ctx.fillRect(size - 46, y, 8, 96);
    }
  } else {
    // Two-lane flyover / campus road center dashed line
    ctx.fillStyle = '#f4f8ff';
    for (let y = 20; y < size; y += 128) {
      ctx.fillRect(size * 0.5 - 7, y, 14, 74);
    }
  }

  return {
    map: finalizeTexture(colorCanvas, { srgb: true }),
    roughnessMap: finalizeTexture(roughCanvas, { srgb: false }),
    bumpMap: finalizeTexture(bumpCanvas, { srgb: false }),
  };
}

/**
 * Concrete sidewalk slabs with granite paver joints & bump map.
 */
function buildSidewalkTextures() {
  const size = 512;
  const colorCanvas = makeCanvas(size, size);
  const ctx = colorCanvas.getContext('2d');
  const bumpCanvas = makeCanvas(size, size);
  const bctx = bumpCanvas.getContext('2d');
  const rand = mulberry32(7102);

  ctx.fillStyle = '#9aa1ab';
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#c8c8c8';
  bctx.fillRect(0, 0, size, size);

  const cell = 64;
  for (let gx = 0; gx < size; gx += cell) {
    for (let gy = 0; gy < size; gy += cell) {
      const tint = Math.floor(-10 + rand() * 20);
      ctx.fillStyle = `rgb(${152 + tint}, ${156 + tint}, ${164 + tint})`;
      ctx.fillRect(gx + 2, gy + 2, cell - 4, cell - 4);

      const bVal = Math.floor(195 + rand() * 35);
      bctx.fillStyle = `rgb(${bVal}, ${bVal}, ${bVal})`;
      bctx.fillRect(gx + 2, gy + 2, cell - 4, cell - 4);

      // Grout joints
      ctx.strokeStyle = '#5f6672';
      ctx.lineWidth = 3;
      ctx.strokeRect(gx + 1, gy + 1, cell - 2, cell - 2);

      bctx.strokeStyle = '#484848';
      bctx.lineWidth = 3;
      bctx.strokeRect(gx + 1, gy + 1, cell - 2, cell - 2);
    }
  }

  // Subtle speckle
  for (let i = 0; i < 3200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(40,45,55,0.14)' : 'rgba(235,240,248,0.12)';
    ctx.fillRect(x, y, 2, 2);
  }

  return {
    map: finalizeTexture(colorCanvas, { srgb: true }),
    bumpMap: finalizeTexture(bumpCanvas, { srgb: false }),
  };
}

/**
 * Reflective glass IT curtain-wall facade with mullions, roughness map & night glow map.
 */
function buildGlassFacadeTextures({
  baseHex = '#235c88',
  paneHex = '#3b82b8',
  mullionHex = '#192230',
  glowColor = '#ffd58c',
  seed = 8811,
} = {}) {
  const size = 512;
  const colorCanvas = makeCanvas(size, size);
  const ctx = colorCanvas.getContext('2d');
  const roughCanvas = makeCanvas(size, size);
  const rctx = roughCanvas.getContext('2d');
  const emissiveCanvas = makeCanvas(size, size);
  const ectx = emissiveCanvas.getContext('2d');
  const rand = mulberry32(seed);

  ctx.fillStyle = mullionHex;
  ctx.fillRect(0, 0, size, size);
  rctx.fillStyle = '#cfcfcf';
  rctx.fillRect(0, 0, size, size);
  ectx.fillStyle = '#000000';
  ectx.fillRect(0, 0, size, size);

  const cols = 8;
  const rows = 8;
  const cw = size / cols;
  const rh = size / rows;

  for (let r = 0; r < rows; r++) {
    const floorLitBias = rand() > 0.28 ? 0.58 : 0.2;
    for (let c = 0; c < cols; c++) {
      const px = c * cw + 4;
      const py = r * rh + 5;
      const pw = cw - 8;
      const ph = rh - 10;

      const grad = ctx.createLinearGradient(px, py, px + pw, py + ph);
      grad.addColorStop(0, paneHex);
      grad.addColorStop(0.55, baseHex);
      grad.addColorStop(1, '#14334d');
      ctx.fillStyle = grad;
      ctx.fillRect(px, py, pw, ph);

      // Parallax-style recessed interior depth (inner ceiling bay, workstations, warm/cool depth)
      ctx.fillStyle = 'rgba(8, 16, 28, 0.42)';
      ctx.fillRect(px + 2, py + 2, pw - 4, ph * 0.36);
      ctx.fillStyle = 'rgba(14, 24, 38, 0.52)';
      ctx.fillRect(px + pw * 0.16, py + ph * 0.56, pw * 0.68, ph * 0.34);

      // Diagonal specular highlight stripe on glass pane
      ctx.fillStyle = 'rgba(210, 238, 255, 0.2)';
      ctx.beginPath();
      ctx.moveTo(px + 2, py + ph * 0.7);
      ctx.lineTo(px + pw * 0.65, py + 2);
      ctx.lineTo(px + pw * 0.9, py + 2);
      ctx.lineTo(px + pw * 0.25, py + ph);
      ctx.closePath();
      ctx.fill();

      // Glossy glass pane roughness (very low)
      rctx.fillStyle = '#141414';
      rctx.fillRect(px, py, pw, ph);

      // Lit office bay with recessed interior parallax bands for sunset/night bloom
      if (rand() < floorLitBias) {
        const roomCol = rand() > 0.22 ? glowColor : '#8be0ff';
        const roomGrad = ectx.createLinearGradient(px, py, px, py + ph);
        roomGrad.addColorStop(0, '#101824');
        roomGrad.addColorStop(0.28, roomCol);
        roomGrad.addColorStop(0.88, roomCol);
        roomGrad.addColorStop(1, '#121822');
        ectx.fillStyle = roomGrad;
        ectx.fillRect(px + 3, py + 4, pw - 6, ph - 8);
      }
    }
    // Spandrel floor slab band
    ctx.fillStyle = '#1d2736';
    ctx.fillRect(0, r * rh, size, 5);
    rctx.fillStyle = '#bcbcbc';
    rctx.fillRect(0, r * rh, size, 5);
  }

  return {
    map: finalizeTexture(colorCanvas, { srgb: true }),
    roughnessMap: finalizeTexture(roughCanvas, { srgb: false }),
    emissiveMap: finalizeTexture(emissiveCanvas, { srgb: true }),
  };
}

/**
 * Brick / weathered Bengaluru plaster shop & apartment facade texture + bump map.
 */
function buildBrickPlasterTextures({
  plasterColor = '#d8b78e',
  brickColor = '#9b4f3a',
  shutterColor = '#405368',
  seed = 9001,
} = {}) {
  const size = 512;
  const colorCanvas = makeCanvas(size, size);
  const ctx = colorCanvas.getContext('2d');
  const bumpCanvas = makeCanvas(size, size);
  const bctx = bumpCanvas.getContext('2d');
  const emissiveCanvas = makeCanvas(size, size);
  const ectx = emissiveCanvas.getContext('2d');
  const rand = mulberry32(seed);

  ctx.fillStyle = plasterColor;
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#a0a0a0';
  bctx.fillRect(0, 0, size, size);
  ectx.fillStyle = '#000000';
  ectx.fillRect(0, 0, size, size);

  // Subtle plaster grain
  for (let i = 0; i < 4200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.06)';
    ctx.fillRect(x, y, 3, 3);
  }

  // Exposed brick course band along lower/upper edge
  const brickH = 14;
  const brickW = 32;
  for (let by = size - 140; by < size; by += brickH) {
    const offset = ((by / brickH) % 2) * (brickW * 0.5);
    for (let bx = -brickW; bx < size + brickW; bx += brickW) {
      const shade = Math.floor(-12 + rand() * 24);
      ctx.fillStyle = brickColor;
      ctx.fillRect(bx + offset + 1, by + 1, brickW - 2, brickH - 2);
      ctx.fillStyle = `rgba(0,0,0,${shade < 0 ? 0.14 : 0.04})`;
      ctx.fillRect(bx + offset + 1, by + 1, brickW - 2, brickH - 2);

      bctx.fillStyle = '#dcdcdc';
      bctx.fillRect(bx + offset + 2, by + 2, brickW - 4, brickH - 4);
      bctx.strokeStyle = '#555555';
      bctx.strokeRect(bx + offset + 1, by + 1, brickW - 2, brickH - 2);
    }
  }

  // Commercial shop shutters at ground band
  for (let sx = 24; sx < size - 40; sx += 156) {
    ctx.fillStyle = shutterColor;
    ctx.fillRect(sx, size - 118, 120, 114);
    ctx.strokeStyle = '#18202c';
    ctx.lineWidth = 4;
    ctx.strokeRect(sx, size - 118, 120, 114);
    for (let slat = size - 108; slat < size - 8; slat += 10) {
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      ctx.fillRect(sx + 4, slat, 112, 2);
      bctx.fillStyle = '#606060';
      bctx.fillRect(sx + 4, slat, 112, 4);
    }
    // Shop fascia signboard glow
    ctx.fillStyle = rand() > 0.5 ? '#ff9d3b' : '#26c6da';
    ctx.fillRect(sx - 4, size - 148, 128, 24);
    ectx.fillStyle = rand() > 0.5 ? '#ff9d3b' : '#3ee0f0';
    ectx.fillRect(sx, size - 144, 120, 16);
  }

  // Upper residential/office windows with chajja sunshades
  for (let row = 0; row < 2; row++) {
    const wy = 48 + row * 140;
    for (let wx = 34; wx < size - 50; wx += 118) {
      ctx.fillStyle = '#263447';
      ctx.fillRect(wx, wy, 72, 82);
      ctx.strokeStyle = '#202632';
      ctx.lineWidth = 4;
      ctx.strokeRect(wx, wy, 72, 82);
      // Chajja ledge
      ctx.fillStyle = '#e7e1d6';
      ctx.fillRect(wx - 8, wy - 10, 88, 10);
      bctx.fillStyle = '#ffffff';
      bctx.fillRect(wx - 8, wy - 10, 88, 10);

      if (rand() > 0.35) {
        ectx.fillStyle = '#ffd088';
        ectx.fillRect(wx + 5, wy + 5, 62, 72);
      }
    }
  }

  return {
    map: finalizeTexture(colorCanvas, { srgb: true }),
    bumpMap: finalizeTexture(bumpCanvas, { srgb: false }),
    emissiveMap: finalizeTexture(emissiveCanvas, { srgb: true }),
  };
}

/**
 * Procedural animated water ripple texture for Bellandur Lake & storm drains.
 */
function buildWaterTextures(baseHex = '#196f85', foamHex = '#9ae3ec') {
  const size = 512;
  const colorCanvas = makeCanvas(size, size);
  const ctx = colorCanvas.getContext('2d');
  const bumpCanvas = makeCanvas(size, size);
  const bctx = bumpCanvas.getContext('2d');
  const rand = mulberry32(31415);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  // Stylized cel-shaded caustic loops & wave crests
  for (let i = 0; i < 140; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rx = 18 + rand() * 44;
    const ry = 8 + rand() * 16;

    ctx.strokeStyle = rand() > 0.25 ? 'rgba(155, 232, 245, 0.26)' : foamHex;
    ctx.lineWidth = 2 + rand() * 2;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rand() * Math.PI, 0, Math.PI * 2);
    ctx.stroke();

    bctx.strokeStyle = rand() > 0.5 ? '#c8c8c8' : '#4a4a4a';
    bctx.lineWidth = 3;
    bctx.beginPath();
    bctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    bctx.stroke();
  }

  return {
    map: finalizeTexture(colorCanvas, { srgb: true, repeatX: 12, repeatY: 12 }),
    bumpMap: finalizeTexture(bumpCanvas, { srgb: false, repeatX: 12, repeatY: 12 }),
  };
}

function buildShoreFoamTexture() {
  const size = 256;
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d');
  const rand = mulberry32(9911);

  ctx.clearRect(0, 0, size, size);
  for (let i = 0; i < 65; i++) {
    const x = rand() * size;
    const y = 30 + rand() * (size - 60);
    const rx = 14 + rand() * 34;
    const ry = 4 + rand() * 9;
    ctx.fillStyle = `rgba(225, 252, 255, ${0.22 + rand() * 0.34})`;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  return finalizeTexture(canvas, { srgb: true, repeatX: 16, repeatY: 1 });
}

function buildLightConeTexture() {
  const w = 128;
  const h = 256;
  const canvas = makeCanvas(w, h);
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, 'rgba(255, 224, 148, 0.55)');
  grad.addColorStop(0.45, 'rgba(255, 210, 128, 0.18)');
  grad.addColorStop(1, 'rgba(255, 195, 108, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
  return finalizeTexture(canvas, { srgb: true, repeatX: 1, repeatY: 1 });
}

function buildLampPoolTexture() {
  const size = 128;
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d');
  const r = size * 0.5;
  const grad = ctx.createRadialGradient(r, r, 4, r, r, r);
  grad.addColorStop(0, 'rgba(255, 218, 128, 0.72)');
  grad.addColorStop(0.42, 'rgba(255, 194, 96, 0.28)');
  grad.addColorStop(1, 'rgba(255, 170, 64, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return finalizeTexture(canvas, { srgb: true, repeatX: 1, repeatY: 1 });
}

function buildShopSignTexture() {
  const canvas = makeCanvas(512, 128);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#111827';
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = '#00e5ff';
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 496, 112);
  ctx.fillStyle = '#ffd147';
  ctx.font = 'bold 42px "Space Grotesk", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BENGALURU TECH MART · CAFE', 256, 64);
  return finalizeTexture(canvas, { srgb: true, repeatX: 1, repeatY: 1 });
}

function buildSurfaceNoiseBump(seed = 101) {
  const size = 256;
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d');
  const rand = mulberry32(seed);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 4800; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const v = Math.floor(96 + rand() * 64);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(x, y, 2 + rand() * 3, 2 + rand() * 3);
  }
  return finalizeTexture(canvas, { srgb: false, repeatX: 4, repeatY: 4 });
}

function attachRimLight(mat, strength = 0.14) {
  mat.customProgramCacheKey = () => `stylized_rim_${strength.toFixed(2)}`;
  mat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <dithering_fragment>',
      `
      vec3 rimView = normalize(vViewPosition);
      vec3 rimNorm = normalize(vNormal);
      float rimFactor = pow(1.0 - max(dot(rimNorm, rimView), 0.0), 3.1);
      gl_FragColor.rgb += vec3(0.42, 0.66, 0.98) * rimFactor * ${strength.toFixed(3)};
      #include <dithering_fragment>
      `
    );
  };
  return mat;
}

/**
 * CMRIT Red-earth laterite sports ground with crisp white football pitch lines.
 */
function buildSportsGroundTexture() {
  const canvas = makeCanvas(1024, 640);
  const ctx = canvas.getContext('2d');
  const rand = mulberry32(5521);

  ctx.fillStyle = '#b95c38';
  ctx.fillRect(0, 0, 1024, 640);

  for (let i = 0; i < 9000; i++) {
    const x = rand() * 1024;
    const y = rand() * 640;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(92,38,20,0.22)' : 'rgba(232,140,92,0.18)';
    ctx.fillRect(x, y, 4, 4);
  }

  // Football pitch markings
  ctx.strokeStyle = '#f5f2eb';
  ctx.lineWidth = 6;
  ctx.strokeRect(64, 56, 896, 528);

  // Center line & circle
  ctx.beginPath();
  ctx.moveTo(512, 56);
  ctx.lineTo(512, 584);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(512, 320, 76, 0, Math.PI * 2);
  ctx.stroke();

  // Penalty boxes
  ctx.strokeRect(64, 170, 130, 300);
  ctx.strokeRect(1024 - 64 - 130, 170, 130, 300);

  return finalizeTexture(canvas, { srgb: true });
}

/**
 * Vertical "Innovation Accelerated" banner texture for Intel Bengaluru Campus.
 */
export function createIntelBannerTexture() {
  const canvas = makeCanvas(256, 768);
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, 768);
  grad.addColorStop(0, '#0068b5');
  grad.addColorStop(0.55, '#0093e9');
  grad.addColorStop(1, '#003c71');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 768);

  // Crisp circuit traces
  ctx.strokeStyle = 'rgba(130, 225, 255, 0.32)';
  ctx.lineWidth = 4;
  for (let y = 40; y < 740; y += 90) {
    ctx.beginPath();
    ctx.moveTo(20, y);
    ctx.lineTo(95, y);
    ctx.lineTo(130, y + 35);
    ctx.lineTo(236, y + 35);
    ctx.stroke();
  }

  // Outer inked frame
  ctx.strokeStyle = '#0c1320';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 246, 758);

  // Bold stacked typography
  ctx.save();
  ctx.translate(128, 384);
  ctx.rotate(-Math.PI / 2);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 46px "Space Grotesk", Arial, sans-serif';
  ctx.fillStyle = '#08182e';
  ctx.fillText('INNOVATION ACCELERATED', 3, 3);
  ctx.fillStyle = '#ffffff';
  ctx.fillText('INNOVATION ACCELERATED', 0, 0);
  ctx.restore();

  // Small top Intel accent bar
  ctx.fillStyle = '#00c7fd';
  ctx.fillRect(28, 28, 200, 12);
  ctx.fillRect(28, 728, 200, 12);

  return finalizeTexture(canvas, { srgb: true });
}

/**
 * Rooftop Helipad decal canvas texture for Intel Bengaluru low-rise wing.
 */
export function createHelipadTexture() {
  const canvas = makeCanvas(512, 512);
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#2b3240';
  ctx.fillRect(0, 0, 512, 512);

  // Caution border ring
  ctx.strokeStyle = '#f2b728';
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.arc(256, 256, 210, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(256, 256, 174, 0, Math.PI * 2);
  ctx.stroke();

  // Bold H
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(166, 136, 42, 240);
  ctx.fillRect(304, 136, 42, 240);
  ctx.fillRect(166, 234, 180, 44);

  return finalizeTexture(canvas, { srgb: true });
}

/**
 * Highway gantry / station / campus plaque sign texture.
 */
export function createSignTexture(
  title,
  subtitle = '',
  bgColor = '#0c5c3e',
  accentColor = '#ffb838'
) {
  const canvas = makeCanvas(512, 192);
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, 512, 192);

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 492, 172);

  ctx.fillStyle = accentColor;
  ctx.fillRect(18, 18, 476, 12);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 40px "Space Grotesk", Arial, sans-serif';
  ctx.fillText(title, 256, subtitle ? 92 : 112, 464);

  if (subtitle) {
    ctx.fillStyle = accentColor;
    ctx.font = 'bold 24px "JetBrains Mono", monospace';
    ctx.fillText(subtitle, 256, 144, 464);
  }

  return finalizeTexture(canvas, { srgb: true });
}

/**
 * Master material factory returning cel-shaded toon materials, reflective IT glass,
 * road/sidewalk textures, animated water, and weather/night hooks.
 */
export function createMaterialLibrary() {
  const gradientMap = createToonGradientMap();

  const arterialTex = buildAsphaltTextures('arterial');
  const flyoverTex = buildAsphaltTextures('flyover');
  const sidewalkTex = buildSidewalkTextures();
  const sportsTex = buildSportsGroundTexture();
  const lakeTex = buildWaterTextures('#176b82', '#9fe7f0');
  const drainTex = buildWaterTextures('#264c56', '#7aa9b2');
  const shoreFoamTex = buildShoreFoamTexture();
  const lightConeTex = buildLightConeTexture();
  const lampPoolTex = buildLampPoolTexture();
  const shopSignTex = buildShopSignTexture();
  const stoneBump = buildSurfaceNoiseBump(303);
  const earthBump = buildSurfaceNoiseBump(707);

  const glassBlueTex = buildGlassFacadeTextures({
    baseHex: '#1b5583',
    paneHex: '#3588c4',
    seed: 1101,
  });
  const glassIntelTex = buildGlassFacadeTextures({
    baseHex: '#0f4c81',
    paneHex: '#2ca2e8',
    mullionHex: '#242d3b',
    glowColor: '#9be7ff',
    seed: 1202,
  });
  const brickWarmTex = buildBrickPlasterTextures({
    plasterColor: '#e2bd8d',
    brickColor: '#a24e39',
    seed: 2101,
  });
  const brickCreamTex = buildBrickPlasterTextures({
    plasterColor: '#eadbc2',
    brickColor: '#8d533c',
    shutterColor: '#2d5370',
    seed: 2202,
  });

  const roadMaterials = [];
  const emissiveWindows = [];
  const animatedWaters = [lakeTex, drainTex];

  const cachedToonMaterials = new Map();
  const makeToon = (params = {}) => {
    const {
      gradientMap: _ignoredGrad,
      clearcoat: _ignoredClearcoat,
      clearcoatRoughness: _ignoredClearcoatRough,
      roughness: _ignoredRoughness,
      metalness: _ignoredMetalness,
      envMapIntensity: _ignoredEnv,
      roughnessMap: _ignoredRoughMap,
      rimStrength = 0.12,
      ...rest
    } = params;
    const mat = new THREE.MeshToonMaterial({
      gradientMap,
      ...rest,
    });
    return rimStrength > 0 ? attachRimLight(mat, rimStrength) : mat;
  };
  const getSharedToon = (colorHex, side = THREE.FrontSide) => {
    const k = `${colorHex}_${side}`;
    let m = cachedToonMaterials.get(k);
    if (!m) {
      m = makeToon({ color: colorHex, side });
      cachedToonMaterials.set(k, m);
    }
    return m;
  };

  const roadArterial = new THREE.MeshPhysicalMaterial({
    map: arterialTex.map,
    roughnessMap: arterialTex.roughnessMap,
    bumpMap: arterialTex.bumpMap,
    bumpScale: 0.08,
    roughness: 0.84,
    metalness: 0.08,
    clearcoat: 0.08,
    clearcoatRoughness: 0.12,
    envMapIntensity: 0.95,
  });
  roadMaterials.push(roadArterial);

  const roadFlyover = new THREE.MeshPhysicalMaterial({
    map: flyoverTex.map,
    roughnessMap: flyoverTex.roughnessMap,
    bumpMap: flyoverTex.bumpMap,
    bumpScale: 0.08,
    roughness: 0.82,
    metalness: 0.08,
    clearcoat: 0.08,
    clearcoatRoughness: 0.12,
    envMapIntensity: 0.95,
  });
  roadMaterials.push(roadFlyover);

  const sidewalk = makeToon({
    map: sidewalkTex.map,
    bumpMap: sidewalkTex.bumpMap,
    bumpScale: 0.12,
    color: 0xffffff,
    roughness: 0.86,
    metalness: 0.02,
    clearcoat: 0,
    envMapIntensity: 0.45,
    rimStrength: 0,
  });

  const glassIT = new THREE.MeshStandardMaterial({
    map: glassBlueTex.map,
    roughnessMap: glassBlueTex.roughnessMap,
    emissiveMap: glassBlueTex.emissiveMap,
    emissive: new THREE.Color('#ffdca4'),
    emissiveIntensity: 0.35,
    roughness: 0.2,
    metalness: 0.45,
    envMapIntensity: 1.55,
  });
  emissiveWindows.push(glassIT);

  const glassIntel = new THREE.MeshStandardMaterial({
    map: glassIntelTex.map,
    roughnessMap: glassIntelTex.roughnessMap,
    emissiveMap: glassIntelTex.emissiveMap,
    emissive: new THREE.Color('#80dcff'),
    emissiveIntensity: 0.45,
    roughness: 0.16,
    metalness: 0.55,
    envMapIntensity: 1.7,
  });
  emissiveWindows.push(glassIntel);

  const brickWarm = new THREE.MeshStandardMaterial({
    map: brickWarmTex.map,
    bumpMap: brickWarmTex.bumpMap,
    bumpScale: 0.12,
    emissiveMap: brickWarmTex.emissiveMap,
    emissive: new THREE.Color('#ffcf85'),
    emissiveIntensity: 0.28,
    roughness: 0.78,
    metalness: 0.05,
  });
  emissiveWindows.push(brickWarm);

  const brickCream = new THREE.MeshStandardMaterial({
    map: brickCreamTex.map,
    bumpMap: brickCreamTex.bumpMap,
    bumpScale: 0.12,
    emissiveMap: brickCreamTex.emissiveMap,
    emissive: new THREE.Color('#ffcf85'),
    emissiveIntensity: 0.28,
    roughness: 0.78,
    metalness: 0.05,
  });
  emissiveWindows.push(brickCream);

  const lakeWater = new THREE.MeshPhysicalMaterial({
    map: lakeTex.map,
    bumpMap: lakeTex.bumpMap,
    bumpScale: 0.16,
    color: 0xffffff,
    roughness: 0.11,
    metalness: 0.38,
    clearcoat: 0.92,
    clearcoatRoughness: 0.06,
    envMapIntensity: 2.15,
    transparent: true,
    opacity: 0.93,
  });

  const shoreFoam = new THREE.MeshBasicMaterial({
    map: shoreFoamTex,
    color: 0xdffbff,
    transparent: true,
    opacity: 0.68,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const lampShaftMat = new THREE.MeshBasicMaterial({
    map: lightConeTex,
    color: 0xffd580,
    transparent: true,
    opacity: 0.16,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const lampPoolMat = new THREE.MeshBasicMaterial({
    map: lampPoolTex,
    color: 0xffcf70,
    transparent: true,
    opacity: 0.22,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });

  const shopSignGlow = new THREE.MeshStandardMaterial({
    map: shopSignTex,
    emissiveMap: shopSignTex,
    emissive: new THREE.Color('#ffffff'),
    emissiveIntensity: 0.85,
    roughness: 0.35,
  });

  const drainWater = new THREE.MeshStandardMaterial({
    map: drainTex.map,
    bumpMap: drainTex.bumpMap,
    bumpScale: 0.1,
    color: 0xffffff,
    roughness: 0.24,
    metalness: 0.25,
    envMapIntensity: 1.3,
    transparent: true,
    opacity: 0.9,
  });

  const groundEarth = makeToon({
    color: 0x3b5f3d,
    bumpMap: earthBump,
    bumpScale: 0.14,
    roughness: 0.92,
    metalness: 0.0,
    clearcoat: 0,
    envMapIntensity: 0.35,
    rimStrength: 0,
  });
  const urbanPlaza = makeToon({
    color: 0x525b68,
    bumpMap: stoneBump,
    bumpScale: 0.12,
    roughness: 0.88,
    metalness: 0.03,
    clearcoat: 0,
    envMapIntensity: 0.45,
    rimStrength: 0,
  });
  const concrete = makeToon({
    color: 0x9aa3b2,
    bumpMap: stoneBump,
    bumpScale: 0.08,
    roughness: 0.76,
  });
  const darkConcrete = makeToon({
    color: 0x5c6473,
    bumpMap: stoneBump,
    bumpScale: 0.08,
    roughness: 0.74,
  });
  const greyStone = makeToon({
    color: 0x6b7280,
    bumpMap: stoneBump,
    bumpScale: 0.1,
    roughness: 0.78,
  });
  const sandstone = makeToon({
    color: 0xd9b382,
    bumpMap: stoneBump,
    bumpScale: 0.09,
    roughness: 0.74,
  });
  const creamWall = makeToon({
    color: 0xf4ebd7,
    bumpMap: stoneBump,
    bumpScale: 0.06,
    roughness: 0.7,
  });
  const brownRotunda = makeToon({ color: 0x7b4e38 });
  const intelBlue = makeToon({ color: 0x0071c5 });
  const intelCyanGlow = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: new THREE.Color('#7de2ff'),
    emissiveIntensity: 1.35,
    roughness: 0.2,
    metalness: 0.1,
  });
  const cmritTeal = makeToon({ color: 0x16b5ad });
  const cmritSwanBlue = makeToon({ color: 0x2684ff });
  const metroWhite = makeToon({ color: 0xedf2f8 });
  const metroPurple = makeToon({ color: 0x7632a8 });
  const yellowBus = makeToon({ color: 0xf2b729 });
  const autoGreen = makeToon({ color: 0x1a8f49 });
  const bmtcBlue = makeToon({ color: 0x1d6fd6 });
  const redGround = makeToon({
    map: sportsTex,
    color: 0xffffff,
    roughness: 0.9,
    clearcoat: 0,
    envMapIntensity: 0.4,
    rimStrength: 0,
  });
  const palmTrunk = makeToon({ color: 0x7a553a, rimStrength: 0.08 });
  const palmLeaf = new THREE.MeshStandardMaterial({
    color: 0x2e8544,
    side: THREE.DoubleSide,
    roughness: 0.68,
    metalness: 0.04,
    envMapIntensity: 0.9,
  });
  const windUniforms = {
    uWindTime: { value: 0 },
    uWindAmp: { value: 0.09 },
  };
  palmLeaf.customProgramCacheKey = () => 'foliage_wind_sway_v1';
  palmLeaf.onBeforeCompile = (shader) => {
    shader.uniforms.uWindTime = windUniforms.uWindTime;
    shader.uniforms.uWindAmp = windUniforms.uWindAmp;
    shader.vertexShader =
      `uniform float uWindTime;\nuniform float uWindAmp;\n` +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float swayPhase = position.y * 1.4 + position.z * 0.9;
        #ifdef USE_INSTANCING
          swayPhase += instanceMatrix[3][0] * 0.15 + instanceMatrix[3][2] * 0.15;
        #endif
        transformed.x += sin(uWindTime + swayPhase) * uWindAmp;
        transformed.z += cos(uWindTime * 0.8 + swayPhase) * uWindAmp * 0.6;`
      );
  };
  const trussSteel = makeToon({ color: 0xcbd5e1 });

  const lampGlow = new THREE.MeshStandardMaterial({
    color: 0xfff3d4,
    emissive: new THREE.Color('#ffcf70'),
    emissiveIntensity: 1.4,
    roughness: 0.3,
  });

  const headlightGlow = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: new THREE.Color('#fff5cc'),
    emissiveIntensity: 1.6,
  });

  const taillightGlow = new THREE.MeshStandardMaterial({
    color: 0xff3b3b,
    emissive: new THREE.Color('#ff2424'),
    emissiveIntensity: 1.5,
  });

  return {
    gradientMap,
    makeToon,
    getSharedToon,
    roadArterial,
    roadFlyover,
    sidewalk,
    glassIT,
    glassIntel,
    brickWarm,
    brickCream,
    lakeWater,
    shoreFoam,
    lampShaftMat,
    lampPoolMat,
    shopSignGlow,
    drainWater,
    groundEarth,
    urbanPlaza,
    concrete,
    darkConcrete,
    greyStone,
    sandstone,
    creamWall,
    brownRotunda,
    intelBlue,
    intelCyanGlow,
    cmritTeal,
    cmritSwanBlue,
    metroWhite,
    metroPurple,
    yellowBus,
    autoGreen,
    bmtcBlue,
    redGround,
    palmTrunk,
    palmLeaf,
    trussSteel,
    lampGlow,
    headlightGlow,
    taillightGlow,
    /**
     * Registers cloned road materials so monsoon wetness updates all road segments.
     */
    registerRoadMaterial(mat) {
      roadMaterials.push(mat);
      return mat;
    },
    /**
     * Adjusts road specularity/wetness & puddle glossiness during Monsoon Rain.
     */
    setRainWetness(isRaining) {
      for (const mat of roadMaterials) {
        mat.roughness = isRaining ? 0.24 : 0.83;
        mat.metalness = isRaining ? 0.34 : 0.08;
        mat.clearcoat = isRaining ? 0.88 : 0.06;
        mat.clearcoatRoughness = isRaining ? 0.06 : 0.2;
        mat.envMapIntensity = isRaining ? 2.25 : 0.95;
      }
      lakeWater.roughness = isRaining ? 0.24 : 0.11;
    },
    /**
     * Adjusts emissive intensity across city windows, lamps, volumetric light cones, and Intel letters
     * according to the time-of-day preset.
     */
    setNightEmission(windowIntensity, lampIntensity) {
      for (const mat of emissiveWindows) {
        mat.emissiveIntensity = windowIntensity;
      }
      lampGlow.emissiveIntensity = lampIntensity;
      lampShaftMat.opacity = lampIntensity <= 0.25 ? 0.0 : Math.min(0.32, lampIntensity * 0.14);
      lampPoolMat.opacity = lampIntensity <= 0.25 ? 0.08 : Math.min(0.48, lampIntensity * 0.24);
      shopSignGlow.emissiveIntensity = Math.max(0.55, windowIntensity * 1.6);
      intelCyanGlow.emissiveIntensity = 0.95 + lampIntensity * 0.55;
    },
    /**
     * Animates Bellandur/Hebbal Lake ripples, shoreline foam & storm-drain water smoothly.
     */
    updateAnimated(elapsed, isRaining = false) {
      windUniforms.uWindTime.value = elapsed * (isRaining ? 2.6 : 1.45);
      windUniforms.uWindAmp.value = isRaining ? 0.16 : 0.085;
      lakeTex.map.offset.x = (elapsed * 0.015) % 1;
      lakeTex.map.offset.y = (Math.sin(elapsed * 0.25) * 0.02 + elapsed * 0.008) % 1;
      lakeTex.bumpMap.offset.x = (-elapsed * 0.02) % 1;
      lakeTex.bumpMap.offset.y = (elapsed * 0.014) % 1;

      shoreFoamTex.offset.x = (elapsed * 0.045) % 1;
      shoreFoamTex.offset.y = Math.sin(elapsed * 1.4) * 0.08;

      drainTex.map.offset.y = (elapsed * 0.065) % 1;
      drainTex.bumpMap.offset.y = (elapsed * 0.09) % 1;
    },
  };
}
