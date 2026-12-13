// Paper World — a 45 s procedural paper-craft short.
// Everything (textures, geometry, animation, camera) is generated here.
// Time is a pure function input: renderAt(t) is deterministic, so frames can be captured offline.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const params = new URLSearchParams(location.search);
const W = +params.get('w') || 1280, H = +params.get('h') || 720;
const DURATION = 45;

// ---------------------------------------------------------------- utils
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
let rand = mulberry32(20261212);
const R = (a = 0, b = 1) => a + (b - a) * rand();
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const prog = (t, a, b) => clamp((t - a) / (b - a));
const smooth = x => x * x * (3 - 2 * x);
const easeInOut = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const easeOut = x => 1 - Math.pow(1 - x, 3);
const spring = (x, k = 5, w = 11) => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-k * x) * Math.cos(w * x) * (1 - x * x * x);
const lerp = (a, b, x) => a + (b - a) * x;
const step12 = t => Math.floor(t * 12) / 12;               // stop-motion "on twos" time
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const updaters = [];
const onUpdate = f => updaters.push(f);

// ---------------------------------------------------------------- renderer
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1);
renderer.setSize(W, H);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.0;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000000);
const camera = new THREE.PerspectiveCamera(34, W / H, 0.03, 80);

// ---------------------------------------------------------------- paper textures
function makePaperTextures() {
  const S = 1024, rnd = mulberry32(99);
  const h = new Float32Array(S * S);
  for (const [cells, amp] of [[6, .45], [24, .25], [96, .14], [384, .08]]) {
    const g = new Float32Array(cells * cells).map(() => rnd());
    for (let y = 0; y < S; y++) {
      const fy = y / S * cells, iy = Math.floor(fy), ty = smooth(fy - iy);
      for (let x = 0; x < S; x++) {
        const fx = x / S * cells, ix = Math.floor(fx), tx = smooth(fx - ix);
        const a = g[(iy % cells) * cells + ix % cells], b = g[(iy % cells) * cells + (ix + 1) % cells];
        const c = g[((iy + 1) % cells) * cells + ix % cells], d = g[((iy + 1) % cells) * cells + (ix + 1) % cells];
        h[y * S + x] += amp * lerp(lerp(a, b, tx), lerp(c, d, tx), ty);
      }
    }
  }
  // fibres drawn on a canvas, tiled seamlessly
  const fc = document.createElement('canvas'); fc.width = fc.height = S;
  const cx = fc.getContext('2d');
  cx.fillStyle = '#808080'; cx.fillRect(0, 0, S, S);
  cx.lineCap = 'round';
  for (let i = 0; i < 9000; i++) {
    const x0 = rnd() * S, y0 = rnd() * S, ang = rnd() * Math.PI * 2, len = 8 + rnd() * 55;
    const bend = (rnd() - .5) * len * .8;
    const x1 = x0 + Math.cos(ang) * len, y1 = y0 + Math.sin(ang) * len;
    const mx = (x0 + x1) / 2 - Math.sin(ang) * bend, my = (y0 + y1) / 2 + Math.cos(ang) * bend;
    const light = rnd() < .55;
    cx.strokeStyle = light ? `rgba(255,255,255,${.05 + rnd() * .12})` : `rgba(0,0,0,${.04 + rnd() * .09})`;
    cx.lineWidth = .5 + rnd() * 1.3;
    for (let ox = -S; ox <= S; ox += S) for (let oy = -S; oy <= S; oy += S) {
      cx.beginPath(); cx.moveTo(x0 + ox, y0 + oy); cx.quadraticCurveTo(mx + ox, my + oy, x1 + ox, y1 + oy); cx.stroke();
    }
  }
  const fd = cx.getImageData(0, 0, S, S).data;
  for (let i = 0; i < S * S; i++) h[i] += (fd[i * 4] - 128) / 128 * .55 + (rnd() - .5) * .05;
  let mn = 1e9, mx = -1e9; for (const v of h) { mn = Math.min(mn, v); mx = Math.max(mx, v); }
  for (let i = 0; i < S * S; i++) h[i] = (h[i] - mn) / (mx - mn);

  const nData = new Uint8Array(S * S * 4), aData = new Uint8Array(S * S * 4);
  const str = 3.2;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = y * S + x;
    const l = h[y * S + (x + S - 1) % S], r = h[y * S + (x + 1) % S];
    const u = h[((y + S - 1) % S) * S + x], d = h[((y + 1) % S) * S + x];
    let nx = (l - r) * str, ny = (u - d) * str, nz = 1; const n = Math.hypot(nx, ny, nz);
    nData[i * 4] = (nx / n * .5 + .5) * 255; nData[i * 4 + 1] = (ny / n * .5 + .5) * 255; nData[i * 4 + 2] = (nz / n * .5 + .5) * 255; nData[i * 4 + 3] = 255;
    let a = .86 + .14 * h[i];
    if (rnd() < .0006) a *= .75;                          // tiny inclusions
    const v = clamp(a) * 255;
    aData[i * 4] = v; aData[i * 4 + 1] = v * .995; aData[i * 4 + 2] = v * .985; aData[i * 4 + 3] = 255;
  }
  const mk = (data, srgb) => {
    const t = new THREE.DataTexture(data, S, S, THREE.RGBAFormat);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(.9, .9);
    t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true;
    t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t;
  };
  // canvas copy of albedo for compositing (backdrop)
  const ac = document.createElement('canvas'); ac.width = ac.height = S;
  ac.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(aData.buffer), S, S), 0, 0);
  return { albedo: mk(aData, true), normal: mk(nData, false), albedoCanvas: ac };
}
const TEX = makePaperTextures();

const matCache = new Map();
function paperMat(color, o = {}) {
  const key = color + JSON.stringify(o);
  if (matCache.has(key)) return matCache.get(key);
  const m = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(color), map: TEX.albedo, normalMap: TEX.normal, normalScale: new THREE.Vector2(.55, .55),
    roughness: .88, metalness: 0, sheen: .22, sheenRoughness: .8, sheenColor: new THREE.Color(0xffffff),
    side: THREE.DoubleSide, ...o,
  });
  matCache.set(key, m); return m;
}
function edgeMat(color) { return paperMat('#' + new THREE.Color(color).lerp(new THREE.Color('#fffaf0'), .35).getHexString(), { normalScale: new THREE.Vector2(.2, .2) }); }

// a flat paper cut-out: shape in XY becomes a piece lying on the ground, extending toward -z, thickness up (+y)
function flatPiece(shape, color, thick = .012, extraMat) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false, curveSegments: 20 });
  g.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(g, [extraMat || paperMat(color), edgeMat(color)]);
  return m;
}
// standing card: shape in XY (vertical), centred thickness in z
let UV_SCALE = 1;   // small props get denser texture so fibres keep a believable size
function cardPiece(shape, color, thick = .008, mat) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false, curveSegments: 16 });
  if (UV_SCALE !== 1) { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * UV_SCALE, uv.getY(i) * UV_SCALE); }
  g.translate(0, 0, -thick / 2);
  return new THREE.Mesh(g, [mat || paperMat(color), edgeMat(color)]);
}
const shapeOf = pts => new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1])));
const shapeXZ = pts => shapeOf(pts.map(p => [p[0], -p[1]]));         // ground-plan points (x,z)
function blob(cx, cz, rx, rz, n = 72, amt = 1, seed = R(0, 100)) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2;
    const k = 1 + amt * (.1 * Math.sin(3 * a + seed) + .06 * Math.sin(5 * a + seed * 1.7) + .03 * Math.sin(11 * a + seed * 2.3));
    pts.push([cx + Math.cos(a) * rx * k, cz + Math.sin(a) * rz * k]);
  }
  return pts;
}
function zigzag(x0, x1, y, amp, n) {               // jagged cut edge from x0 to x1
  const pts = [];
  for (let i = 0; i <= n; i++) pts.push([lerp(x0, x1, i / n), y + (i % 2 ? amp : 0) + (i % 2 ? R(-.3, .3) * amp : 0)]);
  return pts;
}
// hinged flap: returns a group whose local frame has the hinge along x; flat content extends toward -z.
function makeHinge(parent, x, y, z, outX, outZ) {
  const hinge = new THREE.Group(); hinge.position.set(x, y, z); hinge.rotation.y = Math.atan2(-outX, -outZ); parent.add(hinge);
  const fold = new THREE.Group(); hinge.add(fold); return fold;
}

// ---------------------------------------------------------------- lights
const hemi = new THREE.HemisphereLight(0xdbe6ff, 0x3b2a1e, 0); scene.add(hemi);
const key = new THREE.DirectionalLight(0xfff0db, 0);
key.position.set(-5, 8.5, 6.5); key.castShadow = true;
key.shadow.mapSize.set(4096, 4096);
Object.assign(key.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: .5, far: 30 });
key.shadow.bias = -0.0003; key.shadow.normalBias = 0.012; key.shadow.radius = 3;
scene.add(key);
const rim = new THREE.DirectionalLight(0xbcd4ff, 0); rim.position.set(4, 5, -7); scene.add(rim);
const spot = new THREE.SpotLight(0xffeedd, 0, 0, .40, .85, 0);
spot.position.set(4.5, 8.5, 4.5); spot.castShadow = true; spot.shadow.mapSize.set(2048, 2048);
spot.shadow.bias = -0.0004; spot.shadow.normalBias = .01; spot.shadow.radius = 4;
scene.add(spot); scene.add(spot.target);

// ---------------------------------------------------------------- the sheet
const SW = 10, SD = 7, G = .024;   // sheet size, ground level for objects
const world = new THREE.Group(); scene.add(world);

const sheetGeo = new THREE.PlaneGeometry(SW, SD, 120, 84); sheetGeo.rotateX(-Math.PI / 2);
const sheetBase = sheetGeo.attributes.position.array.slice();
{ const uv = sheetGeo.attributes.uv, p = sheetBase; for (let i = 0; i < uv.count; i++) uv.setXY(i, p[i * 3] * .5, -p[i * 3 + 2] * .5); }
const sheet = new THREE.Mesh(sheetGeo, paperMat('#ece0c8', { normalScale: new THREE.Vector2(.7, .7) }));
sheet.castShadow = sheet.receiveShadow = true;
scene.add(sheet);

const UNF2 = [1.9, 3.4], UNF1 = [3.7, 5.2], LAND = [4.3, 6.7];   // folded in four at t=0, opened like a map
function updateSheet(t) {
  const a1 = Math.PI * (1 - easeInOut(prog(t, ...UNF1)));
  const a2 = Math.PI * (1 - easeInOut(prog(t, ...UNF2)));
  const eps = .006, e1 = eps / 2, e2 = eps * 1.5;
  const pos = sheetGeo.attributes.position.array;
  const land = easeInOut(prog(t, ...LAND));
  const sag = (1 - land) * .06 * Math.sin(t * 1.3);
  const ridge = smooth(prog(t, 6.2, 7.0));
  const f1 = a1 / Math.PI, f2 = a2 / Math.PI;
  const c1 = Math.cos(-a1), s1 = Math.sin(-a1), c2 = Math.cos(a2), s2 = Math.sin(a2);
  for (let i = 0; i < pos.length; i += 3) {
    let x = sheetBase[i], y = 0, z = sheetBase[i + 2];
    const x0 = x, z0 = z;
    // soft paper sag / breathing while floating
    y += sag * (x0 * x0 / 25 - .3) + (1 - land) * .025 * Math.sin(x0 * 1.1 + t * 1.7) * Math.cos(z0 * .9 + t);
    if (x0 < 0 && a1 > 0) { const yy = y - e1; const nx = x * c1 - yy * s1, ny = x * s1 + yy * c1; x = nx; y = ny + e1; }
    if (z0 < 0 && a2 > 0) { const yy = y - e2; const ny = yy * c2 - z * s2, nz = yy * s2 + z * c2; y = ny + e2; z = nz; }
    // memory of the folds once flat: faint ridges
    y += ridge * (.011 * Math.exp(-((x0 / .05) ** 2)) + .008 * Math.exp(-((z0 / .05) ** 2)));
    pos[i] = x - 2.5 * f1; pos[i + 1] = y; pos[i + 2] = z - 1.75 * f2;
  }
  sheetGeo.attributes.position.needsUpdate = true;
  sheetGeo.computeVertexNormals();
  const fl = 1 - land;
  sheet.position.y = 1.35 * fl;
  sheet.rotation.y = fl * (.22 * Math.sin(t * .5) - .05);
  sheet.rotation.x = fl * (.22 + .05 * Math.sin(t * .8));
  sheet.rotation.z = fl * .05 * Math.sin(t * .6 + 1);
}
onUpdate(updateSheet);

// ---------------------------------------------------------------- layout helpers
const blockers = [];              // circles {x,z,r} that trees must avoid
const colliders = [];             // solid things a walker bumps into (first-person mode)
const hillLayers = [];            // walkable stacked contours {pts, top}
const segBlockers = [];           // segments [x0,z0,x1,z1,r]
function distSeg(px, pz, x0, z0, x1, z1) {
  const dx = x1 - x0, dz = z1 - z0, l = dx * dx + dz * dz;
  const u = clamp(((px - x0) * dx + (pz - z0) * dz) / l);
  return Math.hypot(px - x0 - u * dx, pz - z0 - u * dz);
}
// falling-paper drop: object floats down with a little air sway
function dropIn(obj, t0, dur = .9, height = 1.2, sway = .25) {
  const base = obj.position.clone(), rot = obj.rotation.clone();
  const sx = R(-1, 1), sz = R(-1, 1);
  onUpdate(t => {
    obj.visible = t >= t0;
    const p = prog(t, t0, t0 + dur), e = easeOut(p);
    obj.position.y = base.y + height * (1 - e);
    obj.position.x = base.x + sway * sx * (1 - e) * Math.sin(p * 5);
    obj.position.z = base.z + sway * sz * (1 - e) * Math.cos(p * 4);
    obj.rotation.x = rot.x + .25 * sz * (1 - e) * Math.sin(p * 6);
    obj.rotation.z = rot.z + .25 * sx * (1 - e) * Math.cos(p * 5);
  });
}

// ---------------------------------------------------------------- meadow & base layers
// outline symmetric about the x axis: cut from the sheet, flipped over, it drops back into its own hole
const meadowPts = [];
for (let i = 0; i < 120; i++) {
  const a = i / 120 * Math.PI * 2;
  const k = 1 + .55 * (.1 * Math.cos(3 * a + 2.1) * Math.cos(a) * 0 + .09 * Math.cos(3 * a) + .05 * Math.cos(5 * a) + .025 * Math.cos(11 * a) + .04 * Math.cos(2 * a));
  meadowPts.push([Math.cos(a) * 4.5 * k, Math.sin(a) * 3.15 * k]);
}
const meadow = new THREE.Group(); world.add(meadow);
const meadowInner = new THREE.Group(); meadowInner.position.y = .002; meadow.add(meadowInner);
meadowInner.add(flatPiece(shapeXZ(meadowPts), '#8fa85a', .014));
const meadowBack = flatPiece(shapeXZ(meadowPts), '#ece0c8', .002); meadowBack.position.y = -.002; meadowInner.add(meadowBack);
const meadow2 = flatPiece(shapeXZ(blob(-.3, .4, 3.7, 2.55, 120, .7, 5.3)), '#9db564', .008); meadow2.position.y = .014;

// ---------------------------------------------------------------- river
const riverCurve = new THREE.CatmullRomCurve3([
  V3(-.7, 0, -3.55), V3(-.62, 0, -2.3), V3(-1.15, 0, -1.25), V3(-.85, 0, -.15), V3(.1, 0, .65), V3(1.35, 0, 1.15), V3(1.85, 0, 2.3), V3(2.95, 0, 3.55)
], false, 'centripetal');
const RN = 320;
const riverPts = [];
for (let i = 0; i <= RN; i++) {
  const u = i / RN, p = riverCurve.getPointAt(u), tg = riverCurve.getTangentAt(u);
  const w = (.17 + .1 * u) * (1 + .1 * Math.sin(u * 37) + .05 * Math.sin(u * 91));
  riverPts.push({ u, x: p.x, z: p.z, tx: tg.x, tz: tg.z, nx: -tg.z, nz: tg.x, w });
}
const riverDist = (x, z) => { let d = 1e9; for (const p of riverPts) d = Math.min(d, Math.hypot(x - p.x, z - p.z) - p.w); return d; };
function makeRiver() {
  const top = G + .006, bot = G - .004;
  const P = [], UV = [], I = [];
  riverPts.forEach(p => {
    const lx = p.x + p.nx * p.w, lz = p.z + p.nz * p.w, rx = p.x - p.nx * p.w, rz = p.z - p.nz * p.w;
    P.push(lx, top, lz, rx, top, rz, lx, bot, lz, rx, bot, rz);
    UV.push(lx * .5, lz * .5, rx * .5, rz * .5, lx * .5, lz * .5 + .01, rx * .5, rz * .5 + .01);
  });
  for (let i = 0; i < RN; i++) {
    const a = i * 4, b = a + 4;
    I.push(a, b, a + 1, a + 1, b, b + 1);           // top
    I.push(a, a + 2, b, b, a + 2, b + 2);           // left wall
    I.push(a + 1, b + 1, a + 3, a + 3, b + 1, b + 3); // right wall
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2));
  g.setIndex(I); g.computeVertexNormals();
  const mesh = new THREE.Mesh(g, paperMat('#5f93b4', { roughness: .7, sheen: .3 }));
  world.add(mesh);
  // the roll at the unrolling tip
  const roll = new THREE.Group();
  const rollMesh = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 40, 1), [paperMat('#5f93b4'), paperMat('#8fb8cf'), paperMat('#8fb8cf')]);
  rollMesh.rotation.z = Math.PI / 2; roll.add(rollMesh); world.add(roll);
  // wave slivers
  const waves = [];
  for (let i = 0; i < 70; i++) {
    const len = R(.07, .16), wd = R(.008, .016);
    const s = shapeOf([[-len / 2, 0], [-len / 4, wd], [len / 4, wd * 1.1], [len / 2, 0], [len / 4, wd * .4], [-len / 4, wd * .3]]);
    const m = flatPiece(s, i % 3 ? '#a9d0e4' : '#e9f3f6', .003);
    world.add(m); waves.push({ m, u0: R(0, 1), off: R(-.6, .6), sp: R(.006, .012) });
  }
  const T0 = 12.7, T1 = 15.9;
  onUpdate(t => {
    const p = easeInOut(prog(t, T0, T1));
    mesh.visible = t >= T0;
    const k = Math.floor(p * RN);
    g.setDrawRange(0, k * 18);
    const rp = riverPts[Math.min(k, RN)];
    const r = .012 + .055 * Math.sqrt(1 - p);
    roll.visible = t >= T0 - .3 && p < 1;
    roll.position.set(rp.x, top + r, rp.z);
    roll.rotation.y = Math.atan2(rp.nx, rp.nz) + Math.PI / 2;
    rollMesh.scale.set(r, rp.w * 2.04, r);
    rollMesh.rotation.x = -p * 30;
    if (t < T0) { roll.position.y = top + r + 1.2 * easeOut(prog(T0, t, T0 + .01)) * (1 - prog(t, T0 - .3, T0)); }
    const ts = step12(t);
    for (const w of waves) {
      const u = (w.u0 + w.sp * ts) % 1;
      const i = Math.floor(u * RN), q = riverPts[i];
      w.m.visible = u < p - .01 && t > T0;
      w.m.position.set(q.x + q.nx * q.w * w.off, top + .0005, q.z + q.nz * q.w * w.off);
      w.m.rotation.y = Math.atan2(-q.tz, q.tx) ;
    }
  });
}
makeRiver();

// ---------------------------------------------------------------- mountains (die-cut nets that fold up)
const cutMat = new THREE.MeshBasicMaterial({ color: 0x1d1512 });
const sparkMat = new THREE.MeshBasicMaterial({ color: 0xfff3c8 });
sparkMat.color.multiplyScalar(6);
function makeCutLine(pts, y, w = .007) {
  // resample polyline into small steps
  const res = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, z0] = pts[i], [x1, z1] = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / .02));
    for (let j = 0; j < n; j++) res.push([lerp(x0, x1, j / n), lerp(z0, z1, j / n)]);
  }
  res.push(pts[pts.length - 1]);
  const P = [], I = [];
  for (let i = 0; i < res.length; i++) {
    const a = res[Math.max(0, i - 1)], b = res[Math.min(res.length - 1, i + 1)];
    let dx = b[0] - a[0], dz = b[1] - a[1]; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
    P.push(res[i][0] - dz * w, y, res[i][1] + dx * w, res[i][0] + dz * w, y, res[i][1] - dx * w);
    if (i < res.length - 1) { const k = i * 2; I.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I);
  const mesh = new THREE.Mesh(g, cutMat);
  const spark = new THREE.Mesh(new THREE.SphereGeometry(.014, 12, 8), sparkMat);
  return { mesh, spark, set(p) { const n = Math.floor(p * (res.length - 1)); g.setDrawRange(0, n * 6); const q = res[n]; spark.position.set(q[0], y + .01, q[1]); spark.visible = p > 0 && p < 1; mesh.visible = p > 0; } };
}
let mtCount = 0;
function makeMountain(cx, cz, r, h, n, palette, t0) {
  const g = new THREE.Group(); g.position.set(cx, G + (mtCount++) * .0025, cz); world.add(g);
  blockers.push({ x: cx, z: cz, r: r * 1.05 });
  colliders.push({ x: cx, z: cz, r: r * .8 });
  const rot0 = R(0, 6.28), ap = r * Math.cos(Math.PI / n), he = r * Math.sin(Math.PI / n);
  const s = Math.hypot(ap, h), final = Math.PI - Math.atan2(h, ap);
  const folds = [], outline = [];
  const net = new THREE.Group(); g.add(net);
  for (let i = 0; i < n; i++) {
    const th = rot0 + (i + .5) * 2 * Math.PI / n, nx = Math.cos(th), nz = Math.sin(th);
    const fold = makeHinge(net, nx * ap, 0, nz * ap, nx, nz);
    fold.add(flatPiece(shapeOf([[-he, 0], [he, 0], [0, s]]), palette[i % palette.length], .014));
    // green forest skirt (layered on the outer face)
    const f1 = R(.2, .3);
    const skirt = shapeOf([[-he, 0], [he, 0], ...zigzag(he * (1 - f1), -he * (1 - f1), s * f1, s * .05, 9)]);
    const sk = flatPiece(skirt, '#5b7a52', .006); sk.position.y = -.0075; fold.add(sk);
    // mid strata band
    const f2 = f1 + R(.12, .2), f3 = f2 + .05;
    const band = shapeOf([[-he * (1 - f2), s * f2], [he * (1 - f2), s * f2], [he * (1 - f3), s * f3], [-he * (1 - f3), s * f3]]);
    const bd = flatPiece(band, '#6d7b8f', .004); bd.position.y = -.0065; fold.add(bd);
    if (h > 1.3) {
      const k = R(.32, .42) * Math.min(1, h / 2);
      const snow = shapeOf([...zigzag(-he * k, he * k, s * (1 - k), -s * .045, 7).map(p => [p[0], p[1]]), [0, s]].reverse());
      const sn = flatPiece(snow, '#f6f1e7', .007); sn.position.y = -.0085; fold.add(sn);
    }
    folds.push(fold);
    const tx = -nz, tz = nx;
    const c1 = [nx * ap - tx * he, nz * ap - tz * he], c2 = [nx * ap + tx * he, nz * ap + tz * he];
    outline.push(c1, [nx * ap + nx * s, nz * ap + nz * s], c2);
  }
  outline.push(outline[0]);
  // the net falls like a paper flower and closes as it comes down: lands already folded
  const fall = 1.7;
  dropIn(net, t0, fall, 2.6 + h * .4, .12);
  onUpdate(t => {
    g.visible = t >= t0;
    folds.forEach((f, i) => { f.rotation.x = final * easeInOut(prog(t, t0 + .05 + i * .05, t0 + fall - .2 + i * .04)); });
  });
}
const MT = ['#8798ad', '#7688a0', '#97a6b9', '#8293a9'];
makeMountain(-3.75, -2.45, .95, 1.55, 5, MT, 9.6);
makeMountain(-2.2, -2.65, 1.12, 2.35, 6, MT, 10.0);
makeMountain(.85, -2.6, 1.0, 2.0, 5, MT, 10.4);
makeMountain(2.55, -2.35, .82, 1.45, 4, MT, 10.8);
makeMountain(3.85, -2.05, .72, 1.15, 5, MT, 11.15);
makeMountain(-1.45, -1.75, .48, .7, 4, ['#7f9474', '#8ea283'], 11.5);
makeMountain(1.85, -1.55, .5, .82, 5, ['#7f9474', '#8ea283'], 11.8);

// ---------------------------------------------------------------- the meadow is cut out of the sheet and flipped over
{
  const T_CUT = [6.75, 8.0], T_FLIP = [8.05, 9.35];
  const outline = [...meadowPts, meadowPts[0]].map(([x, z]) => [x, -z]);   // as seen before the flip (mirrored = same, symmetric)
  const cut = makeCutLine(outline, .0185, .014);
  world.add(cut.mesh); world.add(cut.spark);
  const hole = flatPiece(shapeXZ(meadowPts), '#000', .0006, new THREE.MeshBasicMaterial({ color: 0x030202 })); hole.material[1] = hole.material[0]; hole.position.y = .0205; world.add(hole);
  dropIn(meadow2, T_FLIP[1] - .1, .9, 1.0, .3);
  meadowInner.add(meadow2);
  onUpdate(t => {
    meadow.visible = t >= T_CUT[0] - .05;
    cut.set(prog(t, ...T_CUT));
    if (t > T_FLIP[0]) { cut.mesh.visible = false; cut.spark.visible = false; }
    const p = prog(t, ...T_FLIP), e = easeInOut(p);
    const th = Math.PI * (1 - e);
    meadow.rotation.x = th;
    meadow.position.y = 3.5 * Math.sin(th) + .016 * (1 - Math.cos(th)) / 2 + .0002;
    hole.visible = p > 0 && p < 1;
  });
}

// ---------------------------------------------------------------- layered contour hills
function makeHill(cx, cz, R0, L, cols, t0) {
  blockers.push({ x: cx, z: cz, r: R0 * 1.25 });
  const seed = R(0, 100);
  for (let i = 0; i < L; i++) {
    const f = Math.pow(1 - i / L, .8);
    const pts = blob(cx + i * .035, cz - i * .02, R0 * 1.3 * f, R0 * f, 64, 1.1, seed + i * .4);
    const m = flatPiece(shapeXZ(pts), cols[i % cols.length], .045);
    m.position.y = G + i * .046;
    hillLayers.push({ pts, top: G + i * .046 + .045 });
    world.add(m);
    dropIn(m, t0 + i * .13, .55, .7, .05);
  }
}
makeHill(-3.35, -.55, .95, 7, ['#6f9150', '#7c9c58', '#88a863', '#95b26b'], 9.2);
makeHill(3.45, -.75, .85, 6, ['#7a9a55', '#86a55f', '#93b069'], 9.45);
makeHill(-.15, -1.3, .4, 4, ['#87a560', '#95b26b'], 9.7);

// ---------------------------------------------------------------- village
const glowMat = new THREE.MeshStandardMaterial({ color: 0x2b2633, emissive: new THREE.Color(0xffa850), emissiveIntensity: 0, roughness: .9 });
const houses = [];
function makeHouse(x, z, w, d, h, rh, wallCol, roofCol, rotY, t0) {
  const g = new THREE.Group(); g.position.set(x, G, z); g.rotation.y = rotY; world.add(g);
  blockers.push({ x, z, r: Math.max(w, d) * .9 });
  colliders.push({ x, z, r: Math.max(w, d) * .62 });
  const thick = .011;
  const floor = flatPiece(shapeOf([[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]]), '#c9b79a', .004); g.add(floor);
  const walls = [];
  const deco = (fold, shp, col, off = .0, mat) => { const m = flatPiece(shp, col, .003, mat); m.position.y = -.004 - off; fold.add(m); return m; };
  const rect = (x0, y0, x1, y1) => shapeOf([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
  // gable walls (front +z, back -z)
  for (const sgn of [1, -1]) {
    const f = makeHinge(g, 0, 0, sgn * d / 2, 0, sgn);
    f.add(flatPiece(shapeOf([[-w / 2, 0], [w / 2, 0], [w / 2, h], [0, h + rh], [-w / 2, h]]), wallCol, thick));
    if (sgn > 0) {
      deco(f, rect(-.03, 0, .03, .09), '#6b4632');                                   // door
      deco(f, rect(-.032, .088, .032, .097), '#4f3426', .001);
      const win = new THREE.Shape(); win.absarc(0, h + rh * .45, .025, 0, Math.PI * 2);
      deco(f, win, '#000', 0, glowMat);
    } else {
      deco(f, rect(-w * .3, h * .45, -w * .3 + .055, h * .45 + .055), '#000', 0, glowMat);
    }
    walls.push({ f, a: Math.PI / 2 });
  }
  // side walls with roofs
  const L = Math.hypot(w / 2, rh) + .025, beta = Math.atan2(rh, w / 2);
  const roofs = [];
  for (const sgn of [1, -1]) {
    const f = makeHinge(g, sgn * w / 2, 0, 0, sgn, 0);
    f.add(flatPiece(rect(-d / 2, 0, d / 2, h), wallCol, thick));
    for (let k = 0; k < 2; k++) deco(f, rect(-d * .32 + k * d * .4, h * .4, -d * .32 + k * d * .4 + .05, h * .4 + .06), '#000', 0, glowMat);
    deco(f, rect(-d / 2, h * .92, d / 2, h), '#' + new THREE.Color(wallCol).multiplyScalar(.85).getHexString());
    walls.push({ f, a: Math.PI / 2 });
    const rh_ = new THREE.Group(); rh_.position.set(0, 0, -h); f.add(rh_);
    const rf = new THREE.Group(); rh_.add(rf);
    const rw = d + .09;
    rf.add(flatPiece(rect(-rw / 2, -.03, rw / 2, L), roofCol, .012));
    // scalloped shingle rows on the outer face
    const dark = '#' + new THREE.Color(roofCol).multiplyScalar(.68).getHexString();
    const rows = 4;
    for (let j = 0; j < rows; j++) {
      const y0 = -.03 + j * (L / rows), y1 = y0 + L / rows + .012, nS = 7, sw = rw / nS;
      const pts = [[-rw / 2, y1], [-rw / 2, y0 + .01]];
      for (let s2 = 0; s2 < nS; s2++) {
        const xa = -rw / 2 + s2 * sw;
        for (let q = 0; q <= 6; q++) { const an = Math.PI + q / 6 * Math.PI; pts.push([xa + sw / 2 + Math.cos(an) * sw / 2, y0 + .01 + Math.sin(an) * .02]); }
      }
      pts.push([rw / 2, y0 + .01], [rw / 2, y1]);
      const m = flatPiece(shapeOf(pts), j % 2 ? roofCol : dark, .0025);
      m.position.y = -.004 - (rows - j) * .0012; rf.add(m);
    }
    roofs.push({ f: rf, a: Math.PI / 2 - beta });
  }
  // chimney
  const chim = new THREE.Mesh(new THREE.BoxGeometry(.035, .09, .035), paperMat('#b9a58a'));
  chim.position.set(w * .22, h + rh * .7, -d * .2); g.add(chim);
  houses.push(g);
  dropIn(g, t0 - .7, .6, .8, .1);
  onUpdate(t => {
    walls.forEach((wl, i) => wl.f.rotation.x = wl.a * spring(prog(t, t0 + i * .12, t0 + .8 + i * .12), 6, 9));
    roofs.forEach((rf, i) => rf.f.rotation.x = rf.a * easeInOut(prog(t, t0 + .95 + i * .15, t0 + 1.6 + i * .15)));
    const cp = prog(t, t0 + 1.7, t0 + 2.1);
    chim.visible = cp > 0; chim.scale.y = Math.max(.001, spring(cp)); chim.position.y = h + rh * .55 + .045 * chim.scale.y;
  });
}
const WALLS = ['#f1e6cf', '#eadcc2', '#f3e9d8', '#e8d7bd', '#efe1c9'];
const ROOFS = ['#b85a3f', '#c27150', '#a9503b', '#9c5a46', '#c0643f'];
const houseSpots = [[.75, -.55, .2], [1.45, -.3, -.15], [1.05, .2, .1], [2.1, .05, .35], [1.8, -.95, -.2], [-1.95, .75, .5], [-2.3, -.05, -.1]];
houseSpots.forEach(([x, z, r], i) => makeHouse(x, z, R(.3, .38), R(.26, .32), R(.2, .25), R(.11, .15), WALLS[i % 5], ROOFS[i % 5], r, 19.4 + i * .45));

// ---------------------------------------------------------------- bridge
let bridgeInfo;
{
  let best = 1e9, bi = 0;
  riverPts.forEach((p, i) => { const d = Math.hypot(p.x + .55, p.z - .35); if (d < best) { best = d; bi = i; } });
  const p = riverPts[bi];
  const span = p.w * 2 + .38, width = .15, archH = .2, N = 26;
  const g = new THREE.Group(); g.position.set(p.x, G, p.z); g.rotation.y = Math.atan2(-p.nz, p.nx); world.add(g);
  bridgeInfo = { x: p.x, z: p.z, dx: p.nx, dz: p.nz, span, archH, bi };
  const planks = [];
  const plankMat = paperMat('#a87a52');
  for (let i = 0; i < N; i++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(span / N * .86, .008, width * R(.94, 1)), plankMat);
    g.add(m); planks.push(m);
  }
  const rails = [];
  for (const s of [-1, 1]) for (let i = 0; i <= 10; i++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(.008, .05, .008), paperMat('#8a5d3c'));
    g.add(m); rails.push({ m, s, x: -span / 2 + .04 + i * (span - .08) / 10, i });
  }
  const railTop = [];
  for (const s of [-1, 1]) for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(1, .008, .01), paperMat('#8a5d3c')); g.add(m); railTop.push({ m, s, i }); }
  const yAt = (x, a) => a * (1 - (2 * x / span) ** 2);
  bridgeInfo.yAt = x => yAt(x, archH);
  const T0 = 22.6;
  onUpdate(t => {
    g.visible = t > T0 - 1;
    const a = archH * spring(prog(t, T0, T0 + 1.2), 4.5, 9);
    const drop = 1 - easeOut(prog(t, T0 - 1, T0));
    planks.forEach((m, i) => {
      const x = -span / 2 + (i + .5) * span / N;
      const y = yAt(x, a), dy = -8 * x / (span * span) * a;
      m.position.set(x, y + .004 + drop * (.8 + i * .03), 0); m.rotation.z = Math.atan(dy);
    });
    rails.forEach(r => {
      const p2 = spring(prog(t, T0 + 1 + r.i * .05, T0 + 1.5 + r.i * .05));
      r.m.visible = p2 > 0; r.m.scale.y = Math.max(.01, p2);
      r.m.position.set(r.x, yAt(r.x, a) + .008 + .025 * p2, r.s * width / 2 * .9);
    });
    railTop.forEach(r => {
      const p2 = easeOut(prog(t, T0 + 1.6 + r.i * .05, T0 + 1.9 + r.i * .05));
      const x0 = -span / 2 + .04 + r.i * (span - .08) / 10, x1 = x0 + (span - .08) / 10;
      const y0 = yAt(x0, a) + .056, y1 = yAt(x1, a) + .056;
      r.m.visible = p2 > 0; r.m.scale.x = Math.max(.001, Math.hypot(x1 - x0, y1 - y0) * p2);
      r.m.position.set(lerp(x0, (x0 + x1) / 2, p2), lerp(y0, (y0 + y1) / 2, p2), r.s * width / 2 * .9);
      r.m.rotation.z = Math.atan2(y1 - y0, x1 - x0);
    });
  });
}

// ---------------------------------------------------------------- windmill
{
  const x = 2.75, z = .95;
  blockers.push({ x, z, r: .4 });
  colliders.push({ x, z, r: .2 });
  const g = new THREE.Group(); g.position.set(x, G, z); world.add(g);
  const prof = [[.17, 0], [.15, .25], [.12, .5], [.11, .56]].map(p => new THREE.Vector2(p[0], p[1]));
  const towerG = new THREE.Group(); g.add(towerG);
  const tower = new THREE.Mesh(new THREE.LatheGeometry(prof, 8), paperMat('#efe4cf', { flatShading: true }));
  towerG.add(tower);
  const band = new THREE.Mesh(new THREE.LatheGeometry([[.152, .24], [.153, .27]].map(p => new THREE.Vector2(...p)), 8), paperMat('#b85a3f', { flatShading: true }));
  towerG.add(band);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(.14, .17, 8), paperMat('#a9503b', { flatShading: true }));
  cap.position.y = .64; towerG.add(cap);
  const door = new THREE.Mesh(new THREE.PlaneGeometry(.05, .09), paperMat('#6b4632')); door.position.set(0, .045, .166); door.rotation.x = -.07; towerG.add(door);
  const hub = new THREE.Group(); hub.position.set(0, .54, .16); towerG.add(hub);
  const blades = [];
  for (let i = 0; i < 4; i++) {
    const bl = new THREE.Group(); hub.add(bl);
    const s = shapeOf([[.03, -.035], [.34, -.035], [.34, .035], [.03, .035]]);
    for (let a = 0; a < 3; a++) for (let b = 0; b < 2; b++) {
      const hx = .06 + a * .093, hy = -.028 + b * .032;
      const hole = new THREE.Path(); hole.moveTo(hx, hy); hole.lineTo(hx + .08, hy); hole.lineTo(hx + .08, hy + .024); hole.lineTo(hx, hy + .024); s.holes.push(hole);
    }
    const m = cardPiece(s, '#f4ece0', .006); m.position.z = .01 + i * .002; bl.add(m);
    const spar = new THREE.Mesh(new THREE.BoxGeometry(.36, .01, .01), paperMat('#8a5d3c')); spar.position.set(.18, 0, .016 + i * .002); bl.add(spar);
    blades.push(bl);
  }
  const brad = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, .01, 16), new THREE.MeshStandardMaterial({ color: 0xc9a24a, metalness: .9, roughness: .35 }));
  brad.rotation.x = Math.PI / 2; brad.position.z = .03; hub.add(brad);
  const T0 = 21.2;
  dropIn(g, T0 - .4, .4, .3, 0);
  onUpdate(t => {
    const p = prog(t, T0, T0 + 1.1);
    towerG.scale.set(1, Math.max(.02, spring(p, 4, 10)), 1);
    const open = easeInOut(prog(t, T0 + 1.1, T0 + 1.9));
    const spinT = Math.max(0, t - (T0 + 1.9));
    const spin = .35 * spinT * spinT / (1 + spinT * .5);   // gentle acceleration
    blades.forEach((b, i) => { b.visible = t > T0 + .9; b.rotation.z = -Math.PI / 2 + i * Math.PI / 2 * open - spin; });
  });
}

// ---------------------------------------------------------------- walking path (village -> bridge -> left bank)
const B = bridgeInfo;
const pathPts = [
  [1.35, .45],
  [B.x - B.dx * (B.span / 2 + .25), B.z - B.dz * (B.span / 2 + .25)],
  [B.x - B.dx * B.span / 2, B.z - B.dz * B.span / 2],
  [B.x + B.dx * B.span / 2, B.z + B.dz * B.span / 2],
  [B.x + B.dx * (B.span / 2 + .3), B.z + B.dz * (B.span / 2 + .3)],
  [-2.1, .25],
];
// make the path go from the village (east) to the west bank; flip bridge direction if needed
if (pathPts[2][0] < pathPts[3][0]) { const a = pathPts[2], b = pathPts[3]; pathPts[2] = b; pathPts[3] = a; const c = pathPts[1], d = pathPts[4]; pathPts[1] = [b[0] + (b[0] - a[0]) * .25, b[1] + (b[1] - a[1]) * .25]; pathPts[4] = [a[0] - (b[0] - a[0]) * .3, a[1] - (b[1] - a[1]) * .3]; }
for (let i = 0; i < pathPts.length - 1; i++) segBlockers.push([...pathPts[i], ...pathPts[i + 1], .2]);
const pathLen = []; { let L = 0; pathLen.push(0); for (let i = 1; i < pathPts.length; i++) { L += Math.hypot(pathPts[i][0] - pathPts[i - 1][0], pathPts[i][1] - pathPts[i - 1][1]); pathLen.push(L); } }
function pathAt(d) {
  d = clamp(d, 0, pathLen[pathLen.length - 1] - 1e-4);
  let i = 0; while (pathLen[i + 1] < d) i++;
  const u = (d - pathLen[i]) / (pathLen[i + 1] - pathLen[i]);
  const [x0, z0] = pathPts[i], [x1, z1] = pathPts[i + 1];
  let x = lerp(x0, x1, u), z = lerp(z0, z1, u), y = G;
  // on the bridge?
  const bx = (x - B.x) * B.dx + (z - B.z) * B.dz;
  const off = Math.abs((x - B.x) * -B.dz + (z - B.z) * B.dx);
  if (Math.abs(bx) < B.span / 2 && off < .1) y = G + B.yAt(bx) + .012;
  return { x, y, z, dx: x1 - x0, dz: z1 - z0 };
}
// stepping-stone path pieces
{
  const total = pathLen[pathLen.length - 1];
  for (let d = .05; d < total; d += .055) {
    const p = pathAt(d);
    if (p.y > G + .001) continue;
    if (riverDist(p.x, p.z) < .03) continue;
    const s = new THREE.Shape(); s.absellipse(0, 0, R(.017, .026), R(.014, .02), 0, Math.PI * 2, false, R(0, 3));
    const m = flatPiece(s, R() < .5 ? '#d9ccb2' : '#cbbd9f', .004);
    m.position.set(p.x + R(-.02, .02), G, p.z + R(-.02, .02)); world.add(m);
    dropIn(m, 21.8 + d * .25, .3, .2, 0);
  }
}

// ---------------------------------------------------------------- paper puppets (split-pin joints)
const bradMat = new THREE.MeshStandardMaterial({ color: 0xd4ad55, metalness: .85, roughness: .3 });
function makePuppet(cols, kind = 'person') {
  UV_SCALE = 6;
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const T = .0045;
  const legs = [], arms = [];
  const brad = (x, y, z) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(.0032, .0032, .002, 10), bradMat); b.rotation.x = Math.PI / 2; b.position.set(x, y, z); body.add(b); };
  if (kind === 'person') {
    for (const s of [-1, 1]) {
      const lg = new THREE.Group(); lg.position.set(0, .052, s * .004); body.add(lg);
      const l = cardPiece(shapeOf([[-.007, 0], [.007, 0], [.006, -.05], [.014, -.052], [.014, -.046], [-.006, -.046]].map(p => [p[0], p[1]])), cols.legs, T);
      lg.add(l); legs.push(lg);
    }
    const torso = cardPiece(shapeOf(cols.dress ? [[-.026, .046], [.026, .046], [.012, .108], [-.012, .108]] : [[-.016, .048], [.016, .048], [.017, .108], [-.015, .108]]), cols.body, T);
    body.add(torso);
    const head = new THREE.Shape(); head.absarc(0, 0, .019, 0, Math.PI * 2);
    const hd = cardPiece(head, '#e9c6a4', T); hd.position.set(.003, .128, 0); body.add(hd);
    const nose = cardPiece(shapeOf([[.016, -.004], [.026, -.001], [.016, .004]]), '#e9c6a4', T); nose.position.set(.003, .128, 0); body.add(nose);
    const hair = cardPiece(shapeOf(cols.hat ? [[-.024, .006], [.024, .006], [.016, .012], [.012, .03], [-.012, .03], [-.016, .012]] : [[-.02, -.006], [-.016, .016], [.004, .021], [.019, .008], [.002, .012], [-.008, 0]]), cols.hair, T);
    hair.position.set(.003, .128, .0005); body.add(hair);
    const am = new THREE.Group(); am.position.set(0, .1, .006); body.add(am);
    am.add(cardPiece(shapeOf([[-.005, 0], [.005, 0], [.004, -.045], [-.004, -.045]]), cols.body2 || cols.body, T)); arms.push(am);
    brad(0, .1, .009); brad(0, .052, .008);
  } else { // dog
    const torso = cardPiece(shapeOf([[-.03, .025], [.028, .025], [.03, .045], [-.028, .047]]), cols.body, T); body.add(torso);
    const hd = cardPiece(shapeOf([[.022, .04], [.045, .048], [.05, .06], [.038, .072], [.028, .07], [.022, .062]]), cols.body, T); body.add(hd);
    const ear = cardPiece(shapeOf([[.03, .07], [.038, .07], [.03, .052]]), cols.legs, T); ear.position.z = .003; body.add(ear);
    const tail = cardPiece(shapeOf([[-.028, .04], [-.05, .066], [-.044, .068], [-.026, .046]]), cols.body, T); body.add(tail);
    for (const [x, s] of [[-.02, -1], [-.02, 1], [.02, -1], [.02, 1]]) {
      const lg = new THREE.Group(); lg.position.set(x, .03, s * .004); body.add(lg);
      lg.add(cardPiece(shapeOf([[-.005, 0], [.005, 0], [.005, -.03], [-.005, -.03]]), cols.legs, T)); legs.push(lg);
    }
    brad(-.02, .03, .006); brad(.02, .03, .006);
  }
  UV_SCALE = 1;
  return { g, body, legs, arms, tail: null };
}
function walker(cols, kind, tStart, speed, d0 = 1.15) {
  const pp = makePuppet(cols, kind); world.add(pp.g);
  const total = pathLen[pathLen.length - 1];
  const ph = R(0, 6);
  onUpdate(t => {
    const ts = step12(t);
    const d = d0 + Math.max(0, ts - tStart - .5) * speed;
    pp.g.visible = ts >= tStart && d < total;
    pp.g.scale.set(1, Math.max(.01, spring(prog(t, tStart, tStart + .6), 5, 12)), 1);
    if (!pp.g.visible) return;
    const p = pathAt(Math.max(0, d)), q = pathAt(Math.max(0, d) + .03);
    pp.g.position.set(p.x, p.y, p.z);
    pp.g.rotation.y = -Math.atan2(q.z - p.z, q.x - p.x);
    pp.g.rotation.z = Math.atan2(q.y - p.y, Math.hypot(q.x - p.x, q.z - p.z));
    const c = ts * speed * 55 + ph;
    pp.body.position.y = Math.abs(Math.sin(c)) * .005;
    pp.body.rotation.z = Math.sin(c) * .05;
    pp.legs.forEach((l, i) => l.rotation.z = Math.sin(c + (i % 2) * Math.PI + (i > 1 ? Math.PI : 0)) * (kind === 'dog' ? .5 : .45));
    pp.arms.forEach(a => a.rotation.z = -Math.sin(c) * .5);
  });
}
walker({ body: '#c4443a', legs: '#3c3a48', hair: '#4a3022', dress: true }, 'person', 21.6, .13);
walker({ body: '#3f6f8f', body2: '#335c78', legs: '#2f2c35', hair: '#2b2a2e', hat: true }, 'person', 22.0, .125, 1.05);
walker({ body: '#d9a441', legs: '#5a3d2b' }, 'dog', 23.6, .165, 1.0);
walker({ body: '#6c8a4a', legs: '#3e3a35', hair: '#c9a15a' }, 'person', 23.0, .115);
walker({ body: '#8c5a8f', legs: '#2f2c35', hair: '#2b211c', dress: true }, 'person', 24.6, .13, 1.0);

// ---------------------------------------------------------------- paper boat
{
  const g = new THREE.Group(); world.add(g);
  const s = .8;
  const P = [], tri = (a, b, c) => P.push(...a, ...b, ...c);
  const k0 = [-.07, 0, 0], k1 = [.07, 0, 0];
  const tl0 = [-.11, .045, .032], tl1 = [.11, .045, .032], tr0 = [-.11, .045, -.032], tr1 = [.11, .045, -.032];
  tri(k0, k1, tl1); tri(k0, tl1, tl0); tri(k0, tr1, k1); tri(k0, tr0, tr1);
  tri(k0, tl0, tr0); tri(k1, tr1, tl1);
  tri([-.075, .045, .004], [.075, .045, .004], [0, .135, .001]); tri([-.075, .045, -.004], [.075, .045, -.004], [0, .135, -.001]);
  tri([-.075, .045, .004], [0, .135, .001], [-.075, .045, -.004]);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P.map(v => v * s), 3));
  const uv = []; for (let i = 0; i < P.length / 3; i++) uv.push(P[i * 3] * 4, P[i * 3 + 1] * 4 + P[i * 3 + 2] * 4); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.computeVertexNormals();
  const boat = new THREE.Mesh(geo, paperMat('#f7f2e8', { flatShading: true })); g.add(boat);
  // a little printed stripe on the hull
  const SP = .036, UB = bridgeInfo.bi / RN, T0 = 24.5, T1 = Math.min(44, 29.6 + (.985 - UB) / SP);
  onUpdate(t => {
    const ts = step12(t);
    const u = clamp(UB + (ts - 29.6) * SP, 0, .985);
    g.visible = t > T0 - .1 && t < T1;
    const i = Math.floor(u * RN), q = riverPts[i];
    g.position.set(q.x + q.nx * q.w * .25 * Math.sin(ts * .7), G + .008 + .004 * Math.sin(ts * 5), q.z + q.nz * q.w * .25 * Math.sin(ts * .7));
    g.rotation.y = Math.atan2(-q.tz, q.tx);
    g.rotation.x = .08 * Math.sin(ts * 3.1); g.rotation.z = .05 * Math.sin(ts * 2.3);
    const pop = spring(prog(t, T0 - .1, T0 + .5));
    g.scale.setScalar(Math.max(.01, pop));
  });
}

// ---------------------------------------------------------------- sheep near the windmill
function makeSheep(x, z, rot, t0) {
  const g = new THREE.Group(); g.position.set(x, G, z); g.rotation.y = rot; world.add(g);
  const card = new THREE.Group(); g.add(card);
  UV_SCALE = 6;
  const woolMat = paperMat('#f7f3ea');
  for (let i = 0; i < 7; i++) {
    const c = new THREE.Shape(); c.absarc(0, 0, R(.017, .024), 0, Math.PI * 2);
    const m = cardPiece(c, '#f7f3ea', .004, woolMat);
    m.position.set(R(-.03, .03), R(.04, .062), (i % 2 ? 1 : -1) * .0025 * (i % 3)); card.add(m);
  }
  const head = new THREE.Group(); head.position.set(.035, .055, .004); card.add(head);
  head.add(cardPiece(shapeOf([[0, -.006], [.03, -.012], [.034, -.004], [.02, .012], [0, .01]]), '#2d2a2a', .004));
  for (const lx of [-.022, -.008, .012, .024]) { const l = cardPiece(shapeOf([[-.003, 0], [.003, 0], [.003, .035], [-.003, .035]]), '#2d2a2a', .004); l.position.set(lx, 0, (lx > 0 ? -1 : 1) * .003); card.add(l); }
  UV_SCALE = 1;
  blockers.push({ x, z, r: .1 });
  colliders.push({ x, z, r: .045 });
  const ph = R(0, 10);
  onUpdate(t => {
    const p = prog(t, t0, t0 + .7);
    g.visible = t > t0;
    card.rotation.x = -Math.PI / 2 * (1 - spring(p, 5, 11));
    const ts = step12(t);
    head.rotation.z = -.5 * smooth(clamp(Math.sin(ts * .8 + ph) * 3 - 1.5)) ;
  });
}
[[3.2, 1.75, .3], [3.55, 1.45, 2.8], [2.35, 1.65, -.4], [3.0, 2.15, 1.2], [2.55, 2.4, 3.6]].forEach(([x, z, r], i) => makeSheep(x, z, r, 23.4 + i * .18));

// ---------------------------------------------------------------- crop fields with growing rows
function makeField(x, z, w, d, rot, col, rowCol, t0) {
  const g = new THREE.Group(); g.position.set(x, G, z); g.rotation.y = rot; world.add(g);
  blockers.push({ x, z, r: Math.max(w, d) * .62 });
  g.add(flatPiece(shapeOf([[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]]), col, .006));
  const rows = [];
  const n = Math.floor(d / .07);
  for (let i = 0; i < n; i++) {
    const rz = -d / 2 + (i + .5) * d / n;
    const pts = [[-w / 2 + .03, 0]]; const m2 = 24;
    for (let k = 0; k <= m2; k++) pts.push([lerp(-w / 2 + .03, w / 2 - .03, k / m2), .012 + (k % 2) * .012 * R(.6, 1.2)]);
    pts.push([w / 2 - .03, 0]);
    const c = cardPiece(shapeOf(pts), rowCol, .004); c.position.z = -rz; g.add(c); rows.push(c);
  }
  dropIn(g, t0 - .5, .5, .6, .05);
  onUpdate(t => rows.forEach((r, i) => { const p = spring(prog(t, t0 + i * .07, t0 + .6 + i * .07), 5, 12); r.visible = p > 0; r.scale.y = Math.max(.01, p); }));
}
makeField(-.55, 2.45, .75, .65, .12, '#c9b267', '#e1c97a', 23.0);
makeField(.45, 2.7, .6, .6, -.08, '#9d7b55', '#7d5e3f', 23.4);
makeField(-.2, 1.65, .55, .45, .2, '#a9bd68', '#c2d27c', 23.8);

// ---------------------------------------------------------------- forest (pop-up cards)
function pineShape(h, wdt) {
  const tiers = 3, pts = [];
  const tw = wdt * .1, tb = h * .14;
  const right = [[tw, 0], [tw, tb]];
  for (let j = 0; j < tiers; j++) {
    const y0 = tb + j * (h - tb) * .27, ww = wdt * (1 - j * .26) / 2;
    right.push([ww, y0], [ww * .42, y0 + (h - tb) * .27 * 1.15]);
  }
  right.push([0, h]);
  return right;
}
function makeTree(x, z, kind, t0) {
  const g = new THREE.Group(); g.position.set(x, G, z); g.rotation.y = R(0, Math.PI); world.add(g);
  const stand = new THREE.Group(); g.add(stand);
  const h = kind === 'pine' ? R(.32, .6) : R(.25, .38), wdt = kind === 'pine' ? h * R(.5, .62) : h * .75;
  const greens = kind === 'pine' ? ['#3f6b4c', '#4a7752', '#365f45', '#527d55'] : (R() < .2 ? ['#d08a3e', '#c9773a'] : ['#7fa04f', '#8fae58', '#6e9247']);
  const c0 = greens[Math.floor(R(0, greens.length))], c1 = greens[Math.floor(R(0, greens.length))];
  let right;
  if (kind === 'pine') right = pineShape(h, wdt);
  else { right = [[.012, 0], [.012, h * .4]]; for (let i = 0; i <= 14; i++) { const a = -Math.PI / 2 + i / 14 * Math.PI; right.push([Math.cos(a) * wdt / 2 * (1 + .06 * Math.sin(i * 3)), h * .62 + Math.sin(a) * h * .36]); } }
  const full = [...right, ...right.slice().reverse().map(p => [-p[0], p[1]])];
  const main = cardPiece(shapeOf(full), c0, .006); stand.add(main);
  // trunk overlay
  const tr = cardPiece(shapeOf([[-.012, 0], [.012, 0], [.01, h * .3], [-.01, h * .3]]), '#7a5236', .004); tr.position.z = .005; stand.add(tr);
  const halves = [];
  for (const s of [1, -1]) {
    const hg = new THREE.Group(); stand.add(hg);
    const hp = [[0, 0], ...right.map(p => [p[0] * .93 * s, p[1] * .97]), [0, h * .97]];
    const m = cardPiece(shapeOf(hp), c1, .006); m.position.z = s * .0065; hg.add(m);
    halves.push(hg);
  }
  const ph = R(0, 6);
  onUpdate(t => {
    g.visible = t > t0;
    const p = prog(t, t0, t0 + .75), p2 = prog(t, t0 + .3, t0 + .95);
    stand.rotation.x = -Math.PI / 2 * (1 - spring(p, 4.5, 11));
    halves.forEach(hg => hg.rotation.y = -Math.PI / 2 * spring(p2, 5, 10));
    // gentle breeze, stepped like stop motion
    stand.rotation.z = .02 * Math.sin(step12(t) * 1.3 + ph) * p;
  });
}
{
  const candidates = [];
  let tries = 0;
  const placed = [];
  while (candidates.length < 120 && tries++ < 6000) {
    const x = R(-4.4, 4.4), z = R(-1.9, 3.0);
    if ((x / 4.25) ** 2 + (z / 3.0) ** 2 > 1) continue;
    if (riverDist(x, z) < .14) continue;
    if (blockers.some(b => Math.hypot(x - b.x, z - b.z) < b.r)) continue;
    if (segBlockers.some(s => distSeg(x, z, s[0], s[1], s[2], s[3]) < s[4])) continue;
    if (placed.some(p => Math.hypot(x - p[0], z - p[1]) < .2)) continue;
    // cluster into woods: denser on the left and right, sparse in the middle
    const dens = Math.max(smooth(clamp((-x - 1.4) / 1.2)), smooth(clamp((x - 2.3) / 1.0)) * .9, .18);
    if (R() > dens) continue;
    placed.push([x, z]);
  }
  placed.sort((a, b) => a[0] - b[0]);
  placed.forEach(([x, z]) => colliders.push({ x, z, r: .05 }));
  placed.forEach(([x, z]) => makeTree(x, z, R() < .72 ? 'pine' : 'round', 15.7 + (x + 4.5) / 9 * 3.8 + R(0, .35)));
}

// ---------------------------------------------------------------- sky theatre: backdrop, distant ranges, sun, clouds
{
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 1024;
  const c = cv.getContext('2d');
  const gr = c.createLinearGradient(0, 0, 0, 1024);
  gr.addColorStop(0, '#7fa6c4'); gr.addColorStop(.55, '#b9d0dc'); gr.addColorStop(.85, '#ead9bf'); gr.addColorStop(1, '#f2dcb8');
  c.fillStyle = gr; c.fillRect(0, 0, 1024, 1024);
  c.globalCompositeOperation = 'multiply'; c.drawImage(TEX.albedoCanvas, 0, 0, 1024, 1024);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const back = new THREE.Mesh(new THREE.CylinderGeometry(11, 11, 8, 64, 1, true, Math.PI * .32, Math.PI * 1.36),
    new THREE.MeshPhysicalMaterial({ map: tex, normalMap: TEX.normal, normalScale: new THREE.Vector2(.4, .4), roughness: .9, side: THREE.BackSide, sheen: .3 }));
  back.position.set(0, 4, 6.2); back.receiveShadow = true;
  scene.add(back);
  const T0 = 17.6;
  onUpdate(t => { back.visible = t > T0; back.position.y = 4 + 9 * (1 - easeOut(prog(t, T0, T0 + 1.6))); });
  // distant layered ranges (vertical cards)
  const cols = ['#b4c3d0', '#a2b4c4', '#8fa3b6'];
  cols.forEach((col, k) => {
    const pts = [[-8, 0]]; let x = -8;
    while (x < 8) { x += R(.5, 1.2); pts.push([x, R(.7, 1.9) - k * .35]); }
    pts.push([8, 0]);
    const m = cardPiece(shapeOf(pts), col, .02); m.position.set(0, 0, -4.4 + k * .35); scene.add(m);
    const tk = T0 + .7 + k * .25;
    onUpdate(t => { m.visible = t > tk; m.rotation.x = -Math.PI / 2 * (1 - spring(prog(t, tk, tk + .9), 5, 9)); });
  });
  // sun on a wire
  const sun = new THREE.Group(); scene.add(sun);
  const disc = new THREE.Shape(); disc.absarc(0, 0, .42, 0, Math.PI * 2);
  const sunMat = paperMat('#f4b23f', { emissive: new THREE.Color('#f39a2c'), emissiveIntensity: .25 });
  sun.add(cardPiece(disc, '#f4b23f', .02, sunMat));
  const rays = []; for (let i = 0; i < 32; i++) { const a = i / 32 * Math.PI * 2, r = i % 2 ? .52 : .66; rays.push([Math.cos(a) * r, Math.sin(a) * r]); }
  const rayM = cardPiece(shapeOf(rays), '#e98a37', .015); rayM.position.z = -.03; sun.add(rayM);
  const wire = new THREE.Mesh(new THREE.CylinderGeometry(.004, .004, 10, 6), new THREE.MeshStandardMaterial({ color: 0x222222, roughness: .5, metalness: .6 }));
  wire.position.y = 5.4; sun.add(wire);
  onUpdate(t => {
    const rise = easeInOut(prog(t, 18.6, 22.5)), set = easeInOut(prog(t, 35.5, 41.5));
    sun.visible = t > 18.4;
    sun.position.set(lerp(-1.2, 2.2, rise) + set * 1.5, lerp(-.8, 3.3, rise) - set * 3.2, -3.85);
    rayM.rotation.z = step12(t) * .08;
  });
  // clouds on strings
  [[-2.8, 3.0, -3.2], [1.2, 3.6, -3.5], [3.6, 2.9, -2.9], [-.6, 3.9, -3.7]].forEach(([x, y, z], i) => {
    const g = new THREE.Group(); scene.add(g);
    for (let l = 0; l < 2; l++) {
      const pts = []; const n = 5 + Math.floor(R(0, 3)); const w = R(.5, .8) * (1 - l * .25);
      const s = new THREE.Shape(); s.moveTo(-w, 0);
      for (let k = 0; k < n; k++) { const x0 = -w + k * 2 * w / n, x1 = x0 + 2 * w / n; s.absarc((x0 + x1) / 2, 0, (x1 - x0) / 2 * R(1, 1.6), Math.PI, 0, true); }
      s.lineTo(-w, 0);
      const m = cardPiece(s, l ? '#ffffff' : '#ece8e0', .012); m.position.set(l * .08, -l * .03, l * .03); g.add(m);
    }
    const str = new THREE.Mesh(new THREE.CylinderGeometry(.0025, .0025, 8, 5), new THREE.MeshStandardMaterial({ color: 0xe8e2d6 }));
    str.position.y = 4.1; g.add(str);
    const ph = R(0, 6), tk = 19.6 + i * .3;
    onUpdate(t => {
      g.visible = t > tk;
      const ts = step12(t);
      g.position.set(x + .05 * Math.sin(ts * .4 + ph), y + 6 * (1 - spring(prog(t, tk, tk + 1.4), 4, 8)) + .03 * Math.sin(ts * .9 + ph), z);
      g.rotation.y = .1 * Math.sin(ts * .5 + ph);
    });
  });
}

// ---------------------------------------------------------------- origami cranes
function makeCrane(col) {
  const P = [], tri = (a, b, c) => P.push(...a, ...b, ...c);
  const F = [.05, 0, 0], Bk = [-.05, 0, 0], K = [0, -.035, 0], Kl = [0, -.03, .012], Kr = [0, -.03, -.012];
  tri(F, Bk, Kl); tri(Bk, F, Kr);
  tri([.03, 0, .003], [.05, 0, 0], [.12, .085, 0]); tri([.03, 0, -.003], [.12, .085, 0], [.05, 0, 0]);
  tri([.12, .085, 0], [.108, .085, .002], [.14, .066, 0]);
  tri([-.03, 0, .003], [-.13, .075, 0], [-.05, 0, 0]); tri([-.03, 0, -.003], [-.05, 0, 0], [-.13, .075, 0]);
  const body = new THREE.BufferGeometry(); body.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); body.computeVertexNormals();
  const mat = paperMat(col, { flatShading: true });
  const g = new THREE.Group(); g.add(new THREE.Mesh(body, mat));
  const wings = [];
  for (const s of [1, -1]) {
    const wg = new THREE.Group(); g.add(wg);
    const wp = [[-.035, 0, 0], [.035, 0, 0], [-.01, .012, s * .075], [.035, 0, 0], [-.01, .012, s * .075], [-.04, .0, s * .16]];
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(wp.flat(), 3)); geo.computeVertexNormals();
    wg.add(new THREE.Mesh(geo, mat)); wings.push({ wg, s });
  }
  return { g, wings };
}
{
  const flock = [
    { col: '#d9573e', off: V3(0, 0, 0), ph: 0 },
    { col: '#f3ede2', off: V3(-.35, .12, .28), ph: 1.7 },
    { col: '#3e7c8c', off: V3(-.55, -.05, -.25), ph: 3.1 },
  ];
  const curve = new THREE.CatmullRomCurve3([V3(-5, 2.0, -2.6), V3(-1.9, .95, -.5), V3(-.5, .55, .25), V3(.5, .52, 1.3), V3(2.8, 1.2, 4.2)]);
  flock.forEach(f => {
    const c = makeCrane(f.col); scene.add(c.g); c.g.scale.setScalar(1.25);
    onUpdate(t => {
      const ts = step12(t);
      const u = prog(ts, 27.2 + f.ph * .12, 33.0 + f.ph * .12);
      c.g.visible = u > 0 && u < 1;
      if (!c.g.visible) return;
      const p = curve.getPointAt(u), q = curve.getPointAt(Math.min(1, u + .01));
      c.g.position.copy(p).add(f.off); c.g.position.y += .04 * Math.sin(ts * 2 + f.ph);
      c.g.lookAt(q.clone().add(f.off)); c.g.rotateY(-Math.PI / 2);
      const fl = Math.sin(ts * 9 + f.ph);
      c.wings.forEach(w => w.wg.rotation.x = w.s * (.15 + .75 * fl));
    });
  });
}

// ---------------------------------------------------------------- hot-air balloon (paper lantern gores)
{
  const g = new THREE.Group(); world.add(g);
  const prof = []; for (let i = 0; i <= 16; i++) { const y = i / 16; const r = .2 * Math.pow(Math.sin(Math.PI * Math.min(1, y * .92 + .08)), .7) * (y < .2 ? .55 + y * 2.25 : 1); prof.push(new THREE.Vector2(Math.max(.03, r), y * .42)); }
  prof[16].x = .001;
  const envelope = new THREE.Group(); g.add(envelope); envelope.position.y = .14;
  const gores = 12;
  const balloonMats = [];
  for (let i = 0; i < gores; i++) {
    const col = i % 2 ? '#f3e7cf' : '#d4503b';
    const m = paperMat(col, { emissive: new THREE.Color(i % 2 ? '#ffcf8a' : '#ff7a3a'), emissiveIntensity: 0 });
    balloonMats.push(m);
    envelope.add(new THREE.Mesh(new THREE.LatheGeometry(prof, 3, i / gores * Math.PI * 2, Math.PI * 2 / gores), m));
  }
  const basket = new THREE.Mesh(new THREE.BoxGeometry(.06, .045, .06), paperMat('#9a6a42')); basket.position.y = .022; g.add(basket);
  const lm = new THREE.LineBasicMaterial({ color: 0x3a2c22 });
  for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    const lg = new THREE.BufferGeometry().setFromPoints([V3(a * .028, .045, b * .028), V3(a * .045, .155, b * .045)]);
    g.add(new THREE.Line(lg, lm));
  }
  const x0 = 1.55, z0 = -.25;
  blockers.push({ x: x0, z: z0, r: .12 });
  onUpdate(t => {
    const inflate = spring(prog(t, 26.2, 27.6), 4, 8);
    g.visible = t > 26.0;
    envelope.scale.set(Math.max(.05, inflate), Math.max(.05, inflate * .95 + .05 * Math.sin(t * 8) * (1 - inflate)), Math.max(.05, inflate));
    const ts = step12(t);
    const lift = easeInOut(prog(ts, 27.8, 44));
    g.position.set(x0 + lift * 1.4 + .03 * Math.sin(ts), G + lift * 3.4, z0 - lift * .9);
    g.rotation.y = ts * .15;
    const dusk = smooth(prog(t, 36.5, 40));
    balloonMats.forEach((m, i) => m.emissiveIntensity = dusk * (i % 2 ? .55 : .35));
  });
}

// ---------------------------------------------------------------- shadows on everything
scene.traverse(o => { if (o.isMesh && o.material !== cutMat && o.material !== sparkMat) { o.castShadow = true; o.receiveShadow = true; } });

// ---------------------------------------------------------------- camera choreography
// [time, position, target]
const rc = (k, h) => { const q = riverPts[Math.min(RN, bridgeInfo.bi + k)]; return [q.x, G + h, q.z]; };
const BR = [bridgeInfo.x, G + .12, bridgeInfo.z];
const CAM = [
  [0.0, [0.4, 2.9, 6.6], [0, 1.3, 0]],
  [2.6, [1.2, 3.6, 8.3], [0, 1.25, 0]],
  [4.8, [1.6, 4.6, 10.2], [0, .9, 0]],
  [7.4, [0.5, 7.6, 8.4], [0, 0, .2]],
  [9.4, [0.3, 8.0, 10.2], [0, .8, -.6]],
  [11.4, [-1.2, 3.8, 3.8], [-1.0, .7, -2.2]],
  [13.4, [0.6, 2.3, .6], [-.8, .2, -1.6]],
  [15.9, [1.6, 1.3, 3.8], [.2, .15, .6]],
  [18.2, [-4.6, .55, 3.7], [-2.8, .35, .7]],
  [21.4, [-.5, 1.15, 2.5], [1.2, .3, -.1]],
  [24.6, [2.4, .85, 1.9], [1.1, .25, -.2]],
  [27.8, rc(72, .42), BR],
  [31.2, rc(36, .28), [BR[0], BR[1] + .03, BR[2]]],
  [34.8, [3.3, .95, 3.6], [2.0, .3, 2.2]],
  [38.8, [1.0, 2.0, 5.4], [.3, .7, .3]],
  [45.0, [0, 9.5, 10.5], [0, -.2, -.2]],
];
function camAt(t) {
  const n = CAM.length;
  let i = 0; while (i < n - 2 && CAM[i + 1][0] <= t) i++;
  const [t0, p0, q0] = CAM[i], [t1, p1, q1] = CAM[i + 1];
  const u = clamp((t - t0) / (t1 - t0));
  const tan = (k, idx) => {
    const a = CAM[Math.max(0, k - 1)], b = CAM[Math.min(n - 1, k + 1)];
    if (k === 0 || k === n - 1) return [0, 0, 0];
    return [0, 1, 2].map(j => (b[idx][j] - a[idx][j]) / (b[0] - a[0]) * .8);
  };
  const herm = (idx) => {
    const m0 = tan(i, idx), m1 = tan(i + 1, idx), dt = t1 - t0, A = CAM[i][idx], Bb = CAM[i + 1][idx];
    const u2 = u * u, u3 = u2 * u;
    return [0, 1, 2].map(j => (2 * u3 - 3 * u2 + 1) * A[j] + (u3 - 2 * u2 + u) * dt * m0[j] + (-2 * u3 + 3 * u2) * Bb[j] + (u3 - u2) * dt * m1[j]);
  };
  return { p: herm(1), q: herm(2) };
}
// tiny handheld-rig breathing so it feels photographed
// free exploration camera (live player only)
const free = { on: false, controls: null, keys: new Set() };
// first-person walk (live player only)
const fp = { on: false, x: 1.15, z: .75, y: G, yaw: 0, pitch: 0, bob: 0, eye: .115 };
function insidePoly(x, z, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, zi] = pts[i], [xj, zj] = pts[j];
    if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}
function groundAt(x, z) {
  const B = bridgeInfo;
  const along = (x - B.x) * B.dx + (z - B.z) * B.dz, side = (x - B.x) * -B.dz + (z - B.z) * B.dx;
  if (Math.abs(along) < B.span / 2 && Math.abs(side) < .07) return G + B.yAt(along) + .012;
  let y = G;
  for (const h of hillLayers) if (h.top > y && insidePoly(x, z, h.pts)) y = h.top;
  return y;
}
function updateCamera(t) {
  if (fp.on) return 1.1;
  if (free.on) return camera.position.distanceTo(free.controls.target);
  const { p, q } = camAt(t);
  camera.position.set(...p);
  camera.position.x += .006 * Math.sin(t * .9) ; camera.position.y += .005 * Math.sin(t * 1.3 + 1);
  camera.lookAt(...q);
  const ov = params.get('cam');
  if (ov) { const c = ov.split(',').map(Number); camera.position.set(c[0], c[1], c[2]); camera.lookAt(c[3], c[4], c[5]); return Math.hypot(c[0] - c[3], c[1] - c[4], c[2] - c[5]); }
  return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
}

// ---------------------------------------------------------------- post-processing
const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
const composer = new EffectComposer(renderer, rt);
composer.addPass(new RenderPass(scene, camera));
const gtao = new GTAOPass(scene, camera, W, H);
gtao.updateGtaoMaterial({ radius: .18, distanceExponent: 1.5, thickness: 1, scale: 1.2, samples: 16, distanceFallOff: 1 });
gtao.blendIntensity = .9;
if (!params.has('nogtao')) composer.addPass(gtao);
const sanitize = new ShaderPass({
  uniforms: { tDiffuse: { value: null } },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform sampler2D tDiffuse; varying vec2 vUv;
    void main(){ vec4 c=texture2D(tDiffuse,vUv); bvec4 bad=isnan(c); if(any(bad)||any(isinf(c.rgb))) c=vec4(0.,0.,0.,1.); gl_FragColor=vec4(clamp(c.rgb,0.,40.),c.a); }`,
});
composer.addPass(sanitize);
const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), .3, .45, 1.6);
if (!params.has('nobloom')) composer.addPass(bloom);
const bokeh = new BokehPass(scene, camera, { focus: 5, aperture: .0035, maxblur: .006 });
if (!params.has('nobokeh')) composer.addPass(bokeh);
composer.addPass(new OutputPass());
const finish = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, time: { value: 0 }, fade: { value: 1 }, res: { value: new THREE.Vector2(W, H) } },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float time, fade; uniform vec2 res; varying vec2 vUv;
    float hash(vec2 p){ p=fract(p*vec2(443.897,441.423)); p+=dot(p,p.yx+19.19); return fract((p.x+p.y)*p.x); }
    void main(){
      vec4 c=texture2D(tDiffuse,vUv);
      vec2 d=vUv-.5; d.x*=res.x/res.y;
      float v=smoothstep(1.15,.35,length(d)); c.rgb*=mix(.55,1.,v);
      float g=hash(floor(vUv*res/1.5)+fract(time*7.13)*vec2(91.7,37.3))-.5;
      c.rgb+=g*.035*(1.-.5*dot(c.rgb,vec3(.33)));
      c.rgb*=fade;
      gl_FragColor=c;
    }`,
});
composer.addPass(finish);

// ---------------------------------------------------------------- global look over time
const cKeyDay = new THREE.Color(0xfff0db), cKeyDusk = new THREE.Color(0xff8c4a);
const bgDark = new THREE.Color(0x000000), bgWarm = new THREE.Color(0x14100d);
function updateLook(t) {
  const on = smooth(prog(t, .2, 1.8));
  const day = smooth(prog(t, 6.3, 8.4));
  const dusk = smooth(prog(t, 35.5, 40.5));
  const night = smooth(prog(t, 41, 44.5));
  spot.intensity = 5.2 * on * (1 - .85 * day) + 3.4 * night;
  spot.target.position.set(0, lerp(1.2, 0, day), 0);
  spot.angle = lerp(.62, .66, Math.max(day, night));
  key.intensity = 4.2 * day * (1 - .45 * dusk) * (1 - .8 * night);
  key.color.copy(cKeyDay).lerp(cKeyDusk, dusk);
  key.position.set(lerp(-5, -7.5, dusk), lerp(8.5, 3.2, dusk), lerp(6.5, 2.0, dusk));
  rim.intensity = .9 * day * (1 - .5 * night);
  rim.color.set(0xbcd4ff).lerp(new THREE.Color(0xb48cff), dusk);
  hemi.intensity = .07 * on * (1 - day) + .38 * day * (1 - .55 * dusk) * (1 - .7 * night);
  hemi.color.set(0xdbe6ff).lerp(new THREE.Color(0x9c7fb8), dusk);
  scene.background.copy(bgDark).lerp(bgWarm, day * (1 - night));
  glowMat.emissiveIntensity = 2.6 * smooth(prog(t, 37, 40));
  finish.uniforms.fade.value = smooth(prog(t, 0, .8)) * (1 - smooth(prog(t, 44.0, 45)));
}

// ---------------------------------------------------------------- frame
function renderAt(t) {
  for (const f of updaters) f(t);
  updateLook(t);
  const dist = updateCamera(t);
  bokeh.uniforms.focus.value = dist;
  bokeh.uniforms.aperture.value = fp.on ? .0012 : .0035 * clamp(2.2 / dist, .35, 1.5);
  finish.uniforms.time.value = t;
  composer.render();
}
window.renderAt = renderAt;
window.camDbg = t => { renderAt(t); return [camera.position.toArray().map(v=>+v.toFixed(2)), bridgeInfo.bi]; };
window.DURATION = DURATION;
window.ready = true;
console.log('BRIDGE', bridgeInfo.x.toFixed(2), bridgeInfo.z.toFixed(2), bridgeInfo.dx.toFixed(2), bridgeInfo.dz.toFixed(2), 'path', JSON.stringify(pathPts.map(p=>p.map(v=>+v.toFixed(2)))));

if (!params.has('capture')) {
  const fixed = params.get('t');
  if (fixed !== null) renderAt(+fixed);
  else {
    // live player: space = pause, arrows = seek, drag the bar to scrub
    const ui = document.createElement('div');
    ui.style.cssText = 'position:fixed;left:0;right:0;bottom:0;display:flex;gap:10px;align-items:center;padding:8px 14px;background:linear-gradient(transparent,rgba(0,0,0,.7));color:#eee;font:13px system-ui;opacity:.25;transition:opacity .3s';
    ui.onmouseenter = () => ui.style.opacity = 1; ui.onmouseleave = () => ui.style.opacity = .25;
    ui.innerHTML = '<button id="pp" style="width:34px;background:none;border:1px solid #888;color:#eee;border-radius:4px;cursor:pointer">❚❚</button><input id="sc" type="range" min="0" max="' + DURATION + '" step="0.01" value="0" style="flex:1"><span id="tc" style="width:90px;text-align:right;font-variant-numeric:tabular-nums"></span><span id="fp" style="width:60px;color:#999"></span>';
    document.body.appendChild(ui);
    const pp = ui.querySelector('#pp'), sc = ui.querySelector('#sc'), tc = ui.querySelector('#tc'), fp = ui.querySelector('#fp');
    let t = 0, playing = true, last = performance.now(), frames = 0, fpsT = last;
    const setPlaying = p => { playing = p; pp.textContent = p ? '❚❚' : '▶'; };
    pp.onclick = () => setPlaying(!playing);
    sc.oninput = () => { t = +sc.value; };
    addEventListener('keydown', e => {
      if (e.code === 'Space') { setPlaying(!playing); e.preventDefault(); }
      if (e.code === 'ArrowRight') t = Math.min(DURATION - .01, t + (e.shiftKey ? 5 : 1));
      if (e.code === 'ArrowLeft') t = Math.max(0, t - (e.shiftKey ? 5 : 1));
    });
    // ---- free camera
    const fb = document.createElement('button');
    fb.style.cssText = 'background:none;border:1px solid #888;color:#eee;border-radius:4px;cursor:pointer;padding:2px 8px';
    ui.insertBefore(fb, ui.querySelector('#tc'));
    const help = document.createElement('div');
    help.style.cssText = 'position:fixed;top:10px;left:12px;color:#ddd;font:12px/1.5 system-ui;background:rgba(0,0,0,.45);padding:8px 10px;border-radius:6px;pointer-events:none;display:none';
    help.innerHTML = '<b>Caméra libre</b><br>glisser : tourner · clic droit / Maj+glisser : déplacer · molette : zoom<br>Z Q S D / W A : avancer, côtés · R / F : monter, descendre · Maj : plus vite<br>C : revenir à la caméra du film';
    document.body.appendChild(help);
    const controls = new OrbitControls(camera, renderer.domElement);
    Object.assign(controls, { enabled: false, enableDamping: true, dampingFactor: .08, minDistance: .12, maxDistance: 14, maxPolarAngle: Math.PI * .495, zoomSpeed: .8, screenSpacePanning: false });
    free.controls = controls;
    const setFree = on => {
      free.on = on; controls.enabled = on; fb.textContent = on ? '🎬 Film (C)' : '🎥 Libre (C)'; help.style.display = on ? 'block' : 'none';
      if (on) { const { q } = camAt(t); controls.target.set(...q); controls.update(); }
    };
    setFree(false);
    fb.onclick = () => setFree(!free.on);
    addEventListener('keydown', e => {
      if (e.code === 'KeyC') setFree(!free.on);
      free.keys.add(e.code); if (e.shiftKey) free.keys.add('Shift');
    });
    addEventListener('keyup', e => { free.keys.delete(e.code); if (!e.shiftKey) free.keys.delete('Shift'); });
    addEventListener('blur', () => free.keys.clear());
    const fwd = new THREE.Vector3(), right = new THREE.Vector3(), move = new THREE.Vector3();
    const flyStep = dt => {
      const k = free.keys; move.set(0, 0, 0);
      camera.getWorldDirection(fwd); fwd.y = 0; fwd.normalize(); right.crossVectors(fwd, camera.up).normalize();
      if (k.has('KeyW') || k.has('KeyZ')) move.add(fwd);
      if (k.has('KeyS')) move.sub(fwd);
      if (k.has('KeyD')) move.add(right);
      if (k.has('KeyA') || k.has('KeyQ')) move.sub(right);
      if (k.has('KeyR') || k.has('KeyE')) move.y += 1;
      if (k.has('KeyF')) move.y -= 1;
      if (move.lengthSq() === 0) return;
      const d = camera.position.distanceTo(controls.target);
      move.normalize().multiplyScalar(dt * clamp(d * .3, .25, 1.6) * (k.has('Shift') ? 3 : 1));
      camera.position.add(move); controls.target.add(move);
      // stay inside the set: in front of the sky backdrop, above the table
      const c = controls.target, lim = { x: 6, z0: -3.8, z1: 6, y: 5 };
      const nx = clamp(c.x, -lim.x, lim.x), nz = clamp(c.z, lim.z0, lim.z1), ny = clamp(c.y, 0, lim.y);
      camera.position.x += nx - c.x; camera.position.y += ny - c.y; camera.position.z += nz - c.z; c.set(nx, ny, nz);
    };
    // ---- first-person walk
    const wb = document.createElement('button');
    wb.style.cssText = fb.style.cssText;
    ui.insertBefore(wb, ui.querySelector('#tc'));
    const help2 = document.createElement('div');
    help2.style.cssText = help.style.cssText;
    help2.innerHTML = '<b>Promenade</b><br>clic : capturer la souris (Échap pour la libérer) · ou glisser pour regarder<br>Z Q S D / W A S D : marcher · Maj : courir<br>V : revenir à la caméra du film';
    document.body.appendChild(help2);
    const cross = document.createElement('div');
    cross.style.cssText = 'position:fixed;left:50%;top:50%;width:6px;height:6px;margin:-3px;border-radius:50%;border:1px solid rgba(255,255,255,.7);pointer-events:none;display:none';
    document.body.appendChild(cross);
    const baseFov = camera.fov;
    const setWalk = on => {
      if (on && free.on) setFree(false);
      fp.on = on; wb.textContent = on ? '🎬 Film (V)' : '🚶 Marcher (V)';
      help2.style.display = on ? 'block' : 'none'; cross.style.display = on ? 'block' : 'none';
      camera.fov = on ? 68 : baseFov; camera.updateProjectionMatrix();
      if (on) {
        if (t < 26) { t = 26; }                       // the village needs to exist
        Object.assign(fp, { x: 1.15, z: .78, yaw: .12, pitch: -.04 });      // facing the village, looking north
        for (const c of colliders) { const dx = fp.x - c.x, dz = fp.z - c.z, d = Math.hypot(dx, dz); if (d < c.r + .03) { fp.x = c.x + dx / (d || 1) * (c.r + .03); fp.z = c.z + dz / (d || 1) * (c.r + .03); } }
        fp.y = groundAt(fp.x, fp.z);
      } else if (document.pointerLockElement) document.exitPointerLock();
    };
    setWalk(false);
    wb.onclick = e => { e.stopPropagation(); setWalk(!fp.on); };
    const _setFree = setFree;
    fb.onclick = () => { if (fp.on) setWalk(false); _setFree(!free.on); };
    addEventListener('keydown', e => { if (e.code === 'KeyV') setWalk(!fp.on); if (e.code === 'KeyC' && fp.on) setWalk(false); });
    const cv = renderer.domElement;
    let dragging = false;
    cv.addEventListener('click', () => { if (fp.on && !document.pointerLockElement) cv.requestPointerLock?.(); });
    cv.addEventListener('pointerdown', () => { dragging = true; });
    addEventListener('pointerup', () => { dragging = false; });
    addEventListener('mousemove', e => {
      if (!fp.on) return;
      if (document.pointerLockElement === cv || dragging) {
        fp.yaw -= e.movementX * .0025; fp.pitch = clamp(fp.pitch - e.movementY * .0025, -1.3, 1.3);
      }
    });
    const walkStep = dt => {
      const k = free.keys;
      let f = 0, r = 0;
      if (k.has('KeyW') || k.has('KeyZ')) f += 1;
      if (k.has('KeyS')) f -= 1;
      if (k.has('KeyD')) r += 1;
      if (k.has('KeyA') || k.has('KeyQ')) r -= 1;
      const len = Math.hypot(f, r), run = k.has('Shift') ? 2.4 : 1, sp = .32 * run;
      if (len > 0) {
        const fx = -Math.sin(fp.yaw), fz = -Math.cos(fp.yaw), rx = Math.cos(fp.yaw), rz = -Math.sin(fp.yaw);
        let nx = fp.x + (fx * f + rx * r) / len * sp * dt, nz = fp.z + (fz * f + rz * r) / len * sp * dt;
        // push out of solid things, keep on the sheet
        const me = .03;
        for (let it = 0; it < 2; it++) for (const c of colliders) {
          const dx = nx - c.x, dz = nz - c.z, d = Math.hypot(dx, dz), m = c.r + me;
          if (d < m && d > 1e-6) { nx = c.x + dx / d * m; nz = c.z + dz / d * m; }
        }
        nx = clamp(nx, -4.85, 4.85); nz = clamp(nz, -3.4, 3.4);
        // only small steps up (paper layers, bridge planks); walls of stacked hills are climbable one layer at a time
        const gy = groundAt(nx, nz);
        if (gy - fp.y < .06) { fp.x = nx; fp.z = nz; }
        fp.bob += dt * 9 * run;
      }
      const gy = groundAt(fp.x, fp.z);
      fp.y += (gy - fp.y) * Math.min(1, dt * 12);
      const bob = len > 0 ? Math.sin(fp.bob) * .004 * run : 0;
      camera.position.set(fp.x, fp.y + fp.eye + bob, fp.z);
      camera.rotation.set(fp.pitch, fp.yaw, 0, 'YXZ');
    };
    const loop = now => {
      const dt = Math.min(.1, (now - last) / 1000); last = now;
      if (fp.on) walkStep(dt);
      if (free.on) { flyStep(dt); controls.update(); camera.position.y = Math.max(.03, camera.position.y); camera.position.z = Math.max(-4.2, camera.position.z); }
      if (playing) t = (t + dt) % DURATION;
      renderAt(t);
      sc.value = t; tc.textContent = t.toFixed(2) + ' / ' + DURATION + 's';
      frames++; if (now - fpsT > 1000) { fp.textContent = frames + ' fps'; frames = 0; fpsT = now; }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
}
