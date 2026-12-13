// Moteur figé : cette scène a été écrite pour une version antérieure du moteur commun (../../moteur/engine.js).
// Moteur « monde de papier » en boucle — générique, réutilisé tel quel d'un événement à l'autre.
// Un livre animé fermé repose dans le noir ; la couverture s'ouvre, la page de titre tourne, la double page se dresse
// et le monde se lève du pli ; l'événement historique se joue ; puis la page se relève en pressant le décor, l'épilogue
// apparaît et la couverture revient : l'état à t = D est celui de t = 0, la boucle est parfaite.
// renderAt(t) est une fonction pure du temps : capture image par image et lecture interactive donnent la même chose.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Version du moteur. Une version figée (moteur/versions/<x.y.z>/) ne change plus jamais ; pour engine.js, c'est la
// prochaine version à figer : augmente-la (ajout de brique → mineure, changement de rendu → majeure) avant ./diorama figer.
export const VERSION = '0.9.0';

export { THREE };
export const params = new URLSearchParams(location.search);
const CAPTURE = params.has('capture');
const W = +params.get('w') || innerWidth, H = +params.get('h') || innerHeight;

// ================================================================ utilitaires
export function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
let rand = mulberry32(1789);
export const seed = s => { rand = mulberry32(s); };
export const R = (a = 0, b = 1) => a + (b - a) * rand();
export const pick = arr => arr[Math.floor(rand() * arr.length)];
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, x) => a + (b - a) * x;
export const prog = (t, a, b) => clamp((t - a) / (b - a));
export const smooth = x => x * x * (3 - 2 * x);
export const easeInOut = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
export const easeOut = x => 1 - Math.pow(1 - x, 3);
export const spring = (x, k = 5, w = 11) => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-k * x) * Math.cos(w * x) * (1 - x * x * x);
export const mod = (a, n) => ((a % n) + n) % n;
export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ================================================================ chronologie de la boucle
// À régler dans scene.js avec timeline({...}) AVANT de construire quoi que ce soit.
export const TL = {
  D: 36,
  cover: [1.0, 2.4],       // la couverture bascule en arrière
  flyleaf: [2.8, 3.8],     // la page de titre tourne
  spread: [3.9, 5.9],      // la double page s'ouvre à 90° : la page du ciel se dresse, le monde sort du pli
  build: [5.6, 14.5],      // le monde se construit (chaque pièce se pose, se plie, se dresse)
  press: [27.0, 30.0],     // la page du sol se relève contre le ciel en pressant le décor : l'épilogue apparaît
  close: [32.4, 35.0],     // la couverture revient d'un geste en ramassant toutes les pages : livre fermé
};
export function timeline(o) { Object.assign(TL, o); }
// temps stop-motion (12 i/s) pour pantins et mécanismes
// temps saccadé à 12 i/s, pour les GESTES uniquement (membres, ailes, hélices, vagues, flammes) ;
// jamais pour une trajectoire : un objet qui traverse l'écran par paliers paraît buggé, pas stop-motion
export const step12 = t => Math.floor(t * 12) / 12;
// phase 0..1 d'un phénomène qui fait n cycles entiers par boucle
export const cyc = (t, n = 1) => mod(t / TL.D * n, 1);
// sinus « d'environ rate rad/s », arrondi à un nombre entier de cycles par boucle → raccord parfait
export const osc = (t, rate, ph = 0) => Math.sin(2 * Math.PI * Math.max(1, Math.round(rate * TL.D / (2 * Math.PI))) * t / TL.D + ph);
// apparition d'un élément construit entre a et b : 0 → 1 pendant [a,b], puis 1 jusqu'à la fin de la boucle
// (le repli dans le livre est géré par run() pour tout enfant de `world` : il n'y a rien à défaire à la main).
export const life = (t, a, b) => prog(t, a, b);
// déroulé de l'action pendant l'événement : images-clés [[t, valeur]] (nombre ou tableau), lissées,
// valeur tenue avant la première et après la dernière clé (la page qui se referme s'occupe de la remise à zéro)
export function track(keys, ease = smooth) {
  return t => {
    if (t <= keys[0][0]) return keys[0][1];
    let i = 0; while (i < keys.length - 1 && keys[i + 1][0] <= t) i++;
    if (i === keys.length - 1) return keys[i][1];
    const [ta, va] = keys[i], [tb, vb] = keys[i + 1], u = ease(prog(t, ta, tb));
    return Array.isArray(va) ? va.map((v, k) => lerp(v, vb[k], u)) : lerp(va, vb, u);
  };
}

// ================================================================ rendu
export const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(CAPTURE ? 1 : Math.min(devicePixelRatio, 1.5));
renderer.setSize(W, H, !CAPTURE);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping;
document.body.appendChild(renderer.domElement);

export const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000000);
export const camera = new THREE.PerspectiveCamera(34, W / H, 0.07, 60);   // near assez loin : précision de profondeur pour les pièces fines superposées
export const world = new THREE.Group(); scene.add(world);

// ================================================================ textures de papier procédurales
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
  // fibres tracées sur un canvas, tuilées sans couture
  const fc = document.createElement('canvas'); fc.width = fc.height = S;
  const cx = fc.getContext('2d', { willReadFrequently: true });
  cx.fillStyle = '#808080'; cx.fillRect(0, 0, S, S); cx.lineCap = 'round';
  for (let i = 0; i < 9000; i++) {
    const x0 = rnd() * S, y0 = rnd() * S, ang = rnd() * Math.PI * 2, len = 8 + rnd() * 55;
    const bend = (rnd() - .5) * len * .8, x1 = x0 + Math.cos(ang) * len, y1 = y0 + Math.sin(ang) * len;
    const mx = (x0 + x1) / 2 - Math.sin(ang) * bend, my = (y0 + y1) / 2 + Math.cos(ang) * bend;
    cx.strokeStyle = rnd() < .55 ? `rgba(255,255,255,${.05 + rnd() * .12})` : `rgba(0,0,0,${.04 + rnd() * .09})`;
    cx.lineWidth = .5 + rnd() * 1.3;
    const bx0 = Math.min(x0, x1, mx) - 2, bx1 = Math.max(x0, x1, mx) + 2, by0 = Math.min(y0, y1, my) - 2, by1 = Math.max(y0, y1, my) + 2;
    for (let ox = -S; ox <= S; ox += S) for (let oy = -S; oy <= S; oy += S) { if (bx1 + ox < 0 || bx0 + ox > S || by1 + oy < 0 || by0 + oy > S) continue; cx.beginPath(); cx.moveTo(x0 + ox, y0 + oy); cx.quadraticCurveTo(mx + ox, my + oy, x1 + ox, y1 + oy); cx.stroke(); }
  }
  const fd = cx.getImageData(0, 0, S, S).data;
  for (let i = 0; i < S * S; i++) h[i] += (fd[i * 4] - 128) / 128 * .55 + (rnd() - .5) * .05;
  let mn = 1e9, mx = -1e9; for (const v of h) { mn = Math.min(mn, v); mx = Math.max(mx, v); }
  for (let i = 0; i < S * S; i++) h[i] = (h[i] - mn) / (mx - mn);
  const nData = new Uint8Array(S * S * 4), aData = new Uint8Array(S * S * 4), str = 3.2;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = y * S + x;
    const l = h[y * S + (x + S - 1) % S], r = h[y * S + (x + 1) % S], u = h[((y + S - 1) % S) * S + x], d = h[((y + 1) % S) * S + x];
    const nx = (l - r) * str, ny = (u - d) * str, n = Math.hypot(nx, ny, 1);
    nData[i * 4] = (nx / n * .5 + .5) * 255; nData[i * 4 + 1] = (ny / n * .5 + .5) * 255; nData[i * 4 + 2] = (1 / n * .5 + .5) * 255; nData[i * 4 + 3] = 255;
    let a = .86 + .14 * h[i]; if (rnd() < .0006) a *= .75;           // petites inclusions
    const v = clamp(a) * 255; aData[i * 4] = v; aData[i * 4 + 1] = v * .995; aData[i * 4 + 2] = v * .985; aData[i * 4 + 3] = 255;
  }
  const mk = (data, srgb) => {
    const t = new THREE.DataTexture(data, S, S, THREE.RGBAFormat);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(.9, .9);
    t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true;
    t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t;
  };
  const ac = document.createElement('canvas'); ac.width = ac.height = S;
  ac.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(aData.buffer), S, S), 0, 0);
  return { albedo: mk(aData, true), normal: mk(nData, false), albedoCanvas: ac };
}
export const TEX = makePaperTextures();

const matCache = new Map();
// papier mat à fibres ; o = propriétés MeshPhysicalMaterial (emissive, flatShading…)
export function paperMat(color, o = {}) {
  const key = color + JSON.stringify(o);
  if (matCache.has(key)) return matCache.get(key);
  const m = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(color), map: TEX.albedo, normalMap: TEX.normal, normalScale: new THREE.Vector2(.8, .8),
    roughness: .9, metalness: 0, sheen: .35, sheenRoughness: .7, sheenColor: new THREE.Color(0xfff6e8),
    side: THREE.DoubleSide, ...o,
  });
  paperDetail(m); m.userData.paper = !o.flatShading && !o.emissive && !o.vertexColors;
  matCache.set(key, m); return m;
}
// grain du papier à deux échelles : la texture de base (fibres longues, ondulations) + une seconde lecture 5,3× plus fine
// (dent du papier, fibres courtes) qui garde du détail en très gros plan, et une marbrure basse fréquence de la teinte
export function paperDetail(m) {
  m.customProgramCacheKey = () => 'paper-detail';
  m.onBeforeCompile = sh => {
    sh.fragmentShader = sh.fragmentShader
      .replace('vec4 sampledDiffuseColor = texture2D( map, vMapUv );',
        `vec4 sampledDiffuseColor = texture2D( map, vMapUv );
        float pdFine = texture2D( map, vMapUv * 5.3 + vec2( .37, .11 ) ).r;
        float pdMacro = texture2D( map, vMapUv * .21 + vec2( .7, .3 ) ).r;
        sampledDiffuseColor.rgb *= ( .62 + .4 * pdFine ) * ( .9 + .12 * pdMacro );`)
      .replace('vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;',
        `vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
        vec3 mapD = texture2D( normalMap, vNormalMapUv * 5.3 + vec2( .37, .11 ) ).xyz * 2.0 - 1.0;
        vec3 mapM = texture2D( normalMap, vNormalMapUv * .23 + vec2( .13, .51 ) ).xyz * 2.0 - 1.0;
        mapN = vec3( mapN.xy + mapD.xy * .85 + mapM.xy * 1.6, mapN.z );`);
  };
  return m;
}
// ---- cuisson : fusionne les pièces de papier STATIQUES d'un assemblage en un seul objet (couleur de chaque pièce
// et de sa tranche gardée par sommet). Même rendu, un seul appel de dessin au lieu de dizaines : indispensable dès
// qu'une maquette compte des centaines de pièces. skip = sous-groupes animés à laisser tels quels (bras, charnières…).
let BAKED = null;
export function bake(root, { skip = [] } = {}) {
  BAKED = BAKED || paperMat('#ffffff', { vertexColors: true });
  root.updateMatrixWorld(true);
  const inv = root.matrixWorld.clone().invert(), geos = [], drop = [], skipSet = new Set(skip), rel = new THREE.Matrix4();
  const walk = o => {
    for (const c of o.children) {
      if (skipSet.has(c)) continue;
      if (c.isMesh && c.visible) {
        const mats = Array.isArray(c.material) ? c.material : [c.material];
        if (mats.every(m => m.userData.paper)) {
          const g = c.geometry.index ? c.geometry.toNonIndexed() : c.geometry.clone(), n = g.attributes.position.count, col = new Float32Array(n * 3);
          const grs = g.groups.length ? g.groups : [{ start: 0, count: n, materialIndex: 0 }];
          for (const gr of grs) { const cc = (mats[gr.materialIndex || 0] || mats[0]).color; for (let i = gr.start; i < Math.min(n, gr.start + gr.count); i++) { col[i * 3] = cc.r; col[i * 3 + 1] = cc.g; col[i * 3 + 2] = cc.b; } }
          for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
          if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(n * 2), 2));
          g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.clearGroups();
          g.applyMatrix4(rel.multiplyMatrices(inv, c.matrixWorld)); geos.push(g); drop.push(c);
          continue;
        }
      }
      walk(c);
    }
  };
  walk(root);
  if (geos.length < 2) return null;
  // retrait groupé par parent (remove() un par un recherche et décale le tableau des enfants à chaque fois)
  const parents = new Map(); for (const o of drop) { const p = o.parent; (parents.get(p) || parents.set(p, new Set()).get(p)).add(o); }
  for (const [p, out] of parents) { const keep = p.children.filter(c => !out.has(c)); p.children.length = 0; for (const c of keep) p.children.push(c); for (const o of out) { o.parent = null; o.dispatchEvent({ type: 'removed' }); p.dispatchEvent({ type: 'childremoved', child: o }); } }
  const m = new THREE.Mesh(mergeGeometries(geos), BAKED); m.castShadow = m.receiveShadow = true; root.add(m);
  return m;
}
// tranche du carton : plus claire (âme blanche)
export function edgeMat(color) { return paperMat('#' + new THREE.Color(color).lerp(new THREE.Color('#fffaf0'), .35).getHexString(), { normalScale: new THREE.Vector2(.2, .2) }); }
export const shade = (hex, k) => '#' + new THREE.Color(hex).multiplyScalar(k).getHexString();
export const jitter = (hex, amt = .05) => '#' + new THREE.Color(hex).offsetHSL(R(-amt, amt) * .2, R(-amt, amt), R(-amt, amt)).getHexString();
export const bradMat = new THREE.MeshStandardMaterial({ color: 0xd4ad55, metalness: .85, roughness: .3 });
export const glowMats = [];      // matériaux émissifs (fenêtres, lanternes) : allumés via LOOK.glow
export const glowMat = (color = 0xffa850) => { const m = new THREE.MeshStandardMaterial({ color: 0x2b2633, emissive: new THREE.Color(color), emissiveIntensity: 0, roughness: .9 }); glowMats.push(m); return m; };

// ================================================================ pièces de papier
export const G = .024;           // niveau du sol : dessus de la pièce de sol collée sur la page (la page est en y = 0)
// ---- découpe à la main : chaque contour est rééchantillonné (pas de longs segments droits parfaits) et légèrement
// ondulé, comme un tracé au scalpel ; CUT.amp règle l'irrégularité (0 = découpe laser), CUT.torn = bord déchiré.
export const CUT = { amp: 1 };
function resample(pts, step) {
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length], L = a.distanceTo(b), n = Math.max(1, Math.ceil(L / step));
    for (let k = 0; k < n; k++) out.push(new THREE.Vector2(lerp(a.x, b.x, k / n), lerp(a.y, b.y, k / n)));
  }
  return out;
}
// décale chaque point le long de la normale du contour : amp × bruit (basse fréquence + grain), en préservant les angles vifs
function wobble(pts, amp, { torn = false } = {}) {
  if (amp <= 0 || pts.length < 3) return pts;
  const n = pts.length, ph1 = R(0, 99), ph2 = R(0, 99), out = []; let sLen = 0;
  for (let i = 0; i < n; i++) {
    const p = pts[i], a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n];
    const t1 = p.clone().sub(a).normalize(), t2 = b.clone().sub(p).normalize();
    if (i) sLen += p.distanceTo(a);
    if (t1.dot(t2) < .55) { out.push(p.clone()); continue; }                      // angle vif : on ne l'arrondit pas
    const tg = t1.add(t2).normalize(), nrm = new THREE.Vector2(tg.y, -tg.x);
    const lo = Math.sin(sLen * 23 + ph1) * .5 + Math.sin(sLen * 61 + ph2) * .3;
    const hi = torn ? (Math.sin(sLen * 410 + ph2) * .45 + (R() - .5) * .9) : (R() - .5) * .35;
    out.push(p.clone().addScaledVector(nrm, amp * (lo + hi)));
  }
  return out;
}
const bbDiag = pts => { const b = new THREE.Box2().setFromPoints(pts); return b.max.distanceTo(b.min); };
export function handCut(shape, { amp = CUT.amp, torn = false, segs = 18 } = {}) {
  if (shape.userData?.exact) return shape;
  const ex = shape.extractPoints(segs), size = bbDiag(ex.shape);
  const a = amp * (torn ? Math.min(.0035, size * .012) : Math.min(.0009, size * .0055)), step = torn ? Math.min(.006, Math.max(.0025, size / 60)) : Math.max(.004, Math.min(.03, size / 14));
  const aa = torn ? Math.min(a, step * .3) : a;           // jamais plus que le pas : un contour qui se recoupe se triangule mal
  const fix = pts => wobble(resample(pts, step), aa, { torn });
  const sh = new THREE.Shape(fix(ex.shape));
  ex.holes.forEach(h => sh.holes.push(new THREE.Path(fix(h))));
  return sh;
}
// normales de la tranche lissées entre facettes voisines (< 50°) : une courbe découpée reste une courbe, pas un polygone
const _sides = new Map();
// (chemin chaud : appelée pour chaque pièce. Sommets repérés au 1/100 000 près par une clé entière, calculée une fois)
const _q = v => { const r = Math.round(v * 1e5); return r === 0 ? 0 : r; };
function smoothSides(g) {
  const pos = g.attributes.position, nor = g.attributes.normal, P = pos.array, n = pos.count, side = new Uint8Array(n);
  for (const gr of g.groups) if (gr.materialIndex === 1) side.fill(1, gr.start, Math.min(n, gr.start + gr.count));
  const fn = new Array(n), keys = new Array(n); _sides.clear();
  for (let i = 0; i < n; i += 3) {
    if (!side[i]) continue;
    const a = 3 * i, ux = P[a + 3] - P[a], uy = P[a + 4] - P[a + 1], uz = P[a + 5] - P[a + 2], wx = P[a + 6] - P[a], wy = P[a + 7] - P[a + 1], wz = P[a + 8] - P[a + 2];
    const f = new THREE.Vector3(uy * wz - uz * wy, uz * wx - ux * wz, ux * wy - uy * wx); if (f.lengthSq() < 1e-14) continue; f.normalize();
    for (let k = 0; k < 3; k++) {
      const j = i + k, b = 3 * j, k1 = (_q(P[b]) + 8388608) * 16777216 + _q(P[b + 1]) + 8388608, k2 = _q(P[b + 2]); fn[j] = f;
      let m = _sides.get(k1); if (!m) _sides.set(k1, m = new Map());
      let l = m.get(k2); if (!l) m.set(k2, l = []); l.push(f); keys[j] = l;
    }
  }
  const N = nor.array;
  for (let i = 0; i < n; i++) {
    const f = fn[i]; if (!f) continue; let x = 0, y = 0, z = 0;
    for (const o of keys[i]) if (o.x * f.x + o.y * f.y + o.z * f.z > .64) { x += o.x; y += o.y; z += o.z; }
    const L = Math.hypot(x, y, z) || 1; N[3 * i] = x / L; N[3 * i + 1] = y / L; N[3 * i + 2] = z / L;
  }
  nor.needsUpdate = true;
}
// géométrie de pièce : découpe à la main + léger biseau (la tranche accroche la lumière comme un vrai bord de carton)
function pieceGeo(shape, thick, segs, { cut = true, torn = false } = {}) {
  const sh = cut ? handCut(shape, { torn, segs }) : shape;
  const bev = thick >= .004 && !torn ? Math.min(thick * .22, .0011) : 0;
  const g = new THREE.ExtrudeGeometry(sh, bev ? { depth: thick - 2 * bev, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelOffset: -bev, bevelSegments: 2, curveSegments: segs }
    : { depth: thick, bevelEnabled: false, curveSegments: segs });
  if (bev) g.translate(0, 0, bev);
  smoothSides(g);
  return g;
}
// pièce découpée posée à plat : forme dans le plan XY → couchée sur le sol (y devient -z), épaisseur vers le haut
export function flatPiece(shape, color, thick = .012, faceMat, opt) {
  const g = pieceGeo(shape, thick, 20, opt);
  if (UV_SCALE !== 1) { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * UV_SCALE, uv.getY(i) * UV_SCALE); }
  g.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(g, [faceMat || paperMat(color), edgeMat(color)]); m.castShadow = m.receiveShadow = true; return m;
}
// carte debout : forme dans le plan XY (verticale), épaisseur centrée en z
let UV_SCALE = 1;   // petites pièces : texture plus dense pour garder des fibres à la bonne taille
export const uvScale = s => { UV_SCALE = s; };
export function cardPiece(shape, color, thick = .008, faceMat, opt) {
  const g = pieceGeo(shape, thick, 16, opt);
  if (UV_SCALE !== 1) { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * UV_SCALE, uv.getY(i) * UV_SCALE); }
  g.translate(0, 0, -thick / 2);
  const m = new THREE.Mesh(g, [faceMat || paperMat(color), edgeMat(color)]); m.castShadow = m.receiveShadow = true; return m;
}
// tourillon / baguette / fil tendu entre deux points (mâts, haubans, rambardes, gréement, rayons de roue)
const rodMats = new Map();
export function rod(parent, a, b, r = .003, color = '#b58c5c', { metal = false, segs = 8 } = {}) {
  const A = Array.isArray(a) ? V3(...a) : a, B = Array.isArray(b) ? V3(...b) : b, L = A.distanceTo(B);
  const key = color + metal;
  if (!rodMats.has(key)) rodMats.set(key, metal ? new THREE.MeshStandardMaterial({ color: new THREE.Color(color), metalness: .7, roughness: .35 }) : paperMat(color));
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, segs, 1), rodMats.get(key));
  m.position.copy(A).add(B).multiplyScalar(.5); m.quaternion.setFromUnitVectors(V3(0, 1, 0), B.clone().sub(A).normalize());
  m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
}
// carte cintrée : une bande de papier (largeur w selon x, longueur L selon z) courbée selon un profil y(u), u ∈ [0, 1] le long de x
// (ailes cambrées, voiles, toits en tuile, coques) ; épaisseur réelle, tranche plus claire
export function curvedCard(w, L, profile, color, { thick = .003, nx = 24, nz = 2, outline = null } = {}) {
  const g = new THREE.BoxGeometry(w, thick, L, nx, 1, nz), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = clamp(p.getX(i) / w + .5), v = clamp(p.getZ(i) / L + .5);
    let x = p.getX(i), z = p.getZ(i);
    if (outline) { const k = outline(u, v); x *= k[0]; z = z * k[1]; }
    p.setXYZ(i, x, p.getY(i) + profile(u, v), z);
  }
  g.computeVertexNormals();
  const mats = [edgeMat(color), edgeMat(color), paperMat(color), paperMat(color), edgeMat(color), edgeMat(color)];
  const m = new THREE.Mesh(g, mats); m.castShadow = m.receiveShadow = true; return m;
}
// papier déchiré posé à plat (pts dans le plan x, z) : bord fibreux irrégulier + liseré blanc de l'âme du papier,
// visible là où la couche colorée s'est arrachée. Renvoie un groupe.
export function tornPiece(pts, color, thick = .008, { fringe = '#f7f0e0', w = .0035 } = {}) {
  const g = new THREE.Group();
  const top = flatPiece(shapeXZ(pts), color, thick, null, { torn: true }); g.add(top);
  const n = pts.length, cx = pts.reduce((a, p) => a + p[0], 0) / n, cz = pts.reduce((a, p) => a + p[1], 0) / n;
  const out = pts.map(([x, z], i) => { const [ax, az] = pts[(i - 1 + n) % n], [bx, bz] = pts[(i + 1) % n]; let nx = bz - az, nz = -(bx - ax); const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l; if (nx * (x - cx) + nz * (z - cz) < 0) { nx = -nx; nz = -nz; } return [x + nx * w, z + nz * w]; });
  const core = flatPiece(shapeXZ(out), fringe, thick * .55, null, { torn: true }); core.position.y = -.0002; g.add(core);
  bake(g); return g;
}
export const shapeOf = pts => new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1])));
export const shapeXZ = pts => shapeOf(pts.map(p => [p[0], -p[1]]));      // points du plan au sol (x, z)
export const rect = (x0, y0, x1, y1) => shapeOf([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
export const circle = (r, x = 0, y = 0) => { const s = new THREE.Shape(); s.absarc(x, y, r, 0, Math.PI * 2); return s; };
// contour organique fermé (collines, étangs, places)
export function blob(cx, cz, rx, rz, n = 72, amt = 1, sd = R(0, 100)) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, k = 1 + amt * (.1 * Math.sin(3 * a + sd) + .06 * Math.sin(5 * a + sd * 1.7) + .03 * Math.sin(11 * a + sd * 2.3));
    pts.push([cx + Math.cos(a) * rx * k, cz + Math.sin(a) * rz * k]);
  }
  return pts;
}
// contour symétrique par rapport à l'axe x : découpé puis retourné autour de x, il retombe dans son propre trou
export function symBlob(rx, rz, n = 120, k = [.09, .05, .025, .04]) {
  const pts = [];
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, s = 1 + .55 * (k[0] * Math.cos(3 * a) + k[1] * Math.cos(5 * a) + k[2] * Math.cos(11 * a) + k[3] * Math.cos(2 * a)); pts.push([Math.cos(a) * rx * s, Math.sin(a) * rz * s]); }
  return pts;
}
// bord découpé aux ciseaux cranteurs
export function zigzag(x0, x1, y, amp, n) {
  const pts = []; for (let i = 0; i <= n; i++) pts.push([lerp(x0, x1, i / n), y + (i % 2 ? amp * (1 + R(-.3, .3)) : 0)]); return pts;
}
// charnière : groupe dont le repère local a la charnière le long de x ; le contenu à plat s'étend vers -z ; plier = rotation.x
export function makeHinge(parent, x, y, z, outX, outZ) {
  const hinge = new THREE.Group(); hinge.position.set(x, y, z); hinge.rotation.y = Math.atan2(-outX, -outZ); parent.add(hinge);
  const fold = new THREE.Group(); hinge.add(fold); return fold;
}
export const group = (parent = world) => { const g = new THREE.Group(); parent.add(g); return g; };

// ================================================================ animation
const updaters = [];
export const onUpdate = f => updaters.push(f);
export const blockers = [];      // cercles {x, z, r} évités par les éléments éparpillés (arbres, herbes)
export const isFree = (x, z, pad = 0) => !blockers.some(b => Math.hypot(x - b.x, z - b.z) < b.r + pad);

// chute d'une feuille de papier : l'objet descend en se balançant 
// L'inclinaison est bornée par la taille de l'objet : son bord le plus bas ne descend jamais sous sa position finale
// (sinon une grande pièce qui se balance traverse le sol en atterrissant).
export function dropIn(obj, t0, dur = .9, height = 1.2, sway = .25) {
  const base = obj.position.clone(), rot = obj.rotation.clone(), sx = R(-1, 1), sz = R(-1, 1);
  const size = new THREE.Box3().setFromObject(obj).getSize(new THREE.Vector3());
  const r = Math.max(.02, Math.hypot(size.x, size.z) / 2), tilt = Math.min(.25, .6 * height / r);
  onUpdate(t => {
    const p = life(t, t0, t0 + dur), e = easeOut(p);
    obj.visible = p > 0;
    obj.position.y = base.y + height * (1 - e);
    obj.position.x = base.x + sway * sx * (1 - e) * Math.sin(p * 5);
    obj.position.z = base.z + sway * sz * (1 - e) * Math.cos(p * 4);
    obj.rotation.x = rot.x + tilt * sz * (1 - e) * Math.sin(p * 6);
    obj.rotation.z = rot.z + tilt * sx * (1 - e) * Math.cos(p * 5);
  });
}
// carte qui se redresse depuis le sol (pop-up) : obj a sa base à y = 0, la carte est dans le plan XY
export function popUp(obj, t0, dur = .7) {
  const holder = new THREE.Group(); (obj.parent || world).add(holder); holder.position.copy(obj.position); holder.rotation.y = obj.rotation.y;
  obj.position.set(0, 0, 0); obj.rotation.y = 0; holder.add(obj);
  onUpdate(t => { const p = life(t, t0, t0 + dur); holder.visible = p > 0; obj.rotation.x = -Math.PI / 2 * (1 - spring(p, 4.5, 11)); });
  return holder;
}

// ================================================================ le livre animé (pop-up)
// Le diorama est un livre animé posé sur une table dans le noir. Toutes les couches tournent autour d'un même axe de
// reliure (la gouttière, parallèle à x, en y = 0, z = BOOK.Zg) ; chaque couche est à une distance d fixe de cet axe,
// ce qui garantit qu'aucune couche n'en traverse une autre tant que leurs angles restent ordonnés :
//   couverture ≥ page de garde ≥ page du ciel ≥ page du sol ≥ 0.
// Ouverture : la couverture bascule en arrière, la page de titre tourne, la double page s'ouvre à 90° (page du ciel
// debout, page du sol à plat) et le monde se lève du pli. Fin : la page du sol se relève contre le ciel en pressant
// le décor (chaque pièce se couche au moment où la page la touche), l'épilogue apparaît, puis la couverture revient
// d'un seul geste en ramassant toutes les pages : livre fermé = image de t = 0.
export const BOOK = {
  W: 12.4, L: 9, Zg: -4.6,
  Tu: .168, Tl: .163, leaf: .012, fly: .004, board: .05, over: .12,
  paper: '#efe6d3', cloth: '#2b3a4e', gold: '#d6b05a', ink: '#2a211b', ground: '#d6bf8e',
  title: '', subtitle: '', epilogue: null, built: false,
};
const HALF_PI = Math.PI / 2;
// angles des couches (rad) : 0 = couchée vers +z (livre fermé), π/2 = debout, π = couchée derrière la reliure
export function bookAngles(t) {
  const e = easeInOut;
  if (t >= TL.close[0]) {                                  // la couverture revient et ramasse toutes les pages d'un geste
    const c = Math.PI * (1 - e(prog(t, ...TL.close)));
    return { cover: c, fly: Math.min(Math.PI, c), sky: Math.min(HALF_PI, c), leaf: Math.min(HALF_PI, c) };
  }
  return {
    cover: Math.PI * e(prog(t, ...TL.cover)),
    fly: Math.PI * e(prog(t, ...TL.flyleaf)),
    sky: HALF_PI * e(prog(t, ...TL.spread)),
    leaf: HALF_PI * e(prog(t, ...TL.press)),
  };
}
// ---- impressions : canevas papier (encre multipliée par la fibre du papier)
const PX = 2048;
function sheetCanvas(w, h, bg) {
  const cv = document.createElement('canvas'); cv.width = PX; cv.height = Math.round(PX * h / w);
  const c = cv.getContext('2d'); c.fillStyle = bg; c.fillRect(0, 0, cv.width, cv.height);
  return { cv, c, w: cv.width, h: cv.height };
}
function paperGrain(P, tiles = 9) {
  const { c, w, h } = P, s = w / tiles;
  c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = .55;
  for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s) c.drawImage(TEX.albedoCanvas, x, y, s, s);
  c.restore();
}
function canvasTex(cv) { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function grainNormal(rx, ry) { const n = TEX.normal.clone(); n.repeat.set(rx, ry); n.needsUpdate = true; return n; }
function printMat(P, { w = BOOK.W, h = BOOK.L, ns = .45, rough = .86, extra = {} } = {}) {
  paperGrain(P);
  const m = new THREE.MeshPhysicalMaterial({ map: canvasTex(P.cv), normalMap: grainNormal(w * .9, h * .9), normalScale: new THREE.Vector2(ns, ns),
    roughness: rough, sheen: .3, sheenRoughness: .7, sheenColor: new THREE.Color(0xfff6e8), ...extra });
  m.userData.print = P; return m;
}
const font = (px, { italic = false, weight = 400, fam = 'Georgia, "Times New Roman", serif' } = {}) => `${italic ? 'italic ' : ''}${weight} ${Math.round(px)}px ${fam}`;
function spaced(c, text, x, y, px, track = .12) {               // capitales espacées, centrées sur x
  const chars = [...text], ws = chars.map(ch => c.measureText(ch).width), tot = ws.reduce((a, b) => a + b, 0) + track * px * (chars.length - 1);
  let cx = x - tot / 2; c.textAlign = 'left';
  chars.forEach((ch, i) => { c.fillText(ch, cx, y); cx += ws[i] + track * px; });
  c.textAlign = 'center';
}
function wrapLines(c, text, maxW) {
  const out = [];
  for (const para of String(text).split(/\n/)) {
    let line = '';
    for (const word of para.split(/\s+/).filter(Boolean)) { const tr = line ? line + ' ' + word : word; if (c.measureText(tr).width > maxW && line) { out.push(line); line = word; } else line = tr; }
    out.push(line);
  }
  return out;
}
// filets et fleurons d'imprimeur
export function rule(c, x, y, w, col, { orn = true } = {}) {
  c.save(); c.strokeStyle = c.fillStyle = col; c.lineWidth = Math.max(1.5, w * .004);
  c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x - w * .06, y); c.moveTo(x + w * .06, y); c.lineTo(x + w / 2, y); c.stroke();
  if (orn) { const r = w * .022; c.beginPath(); c.moveTo(x - r * 1.6, y); c.lineTo(x, y - r); c.lineTo(x + r * 1.6, y); c.lineTo(x, y + r); c.closePath(); c.fill();
    for (const s of [-1, 1]) { c.beginPath(); c.arc(x + s * w * .045, y, r * .35, 0, Math.PI * 2); c.fill(); } }
  c.restore();
}
// gravure par défaut : rose des vents hachurée (convient à tout lieu, toute époque)
export function compassRose(c, cx, cy, r, col) {
  c.save(); c.strokeStyle = c.fillStyle = col; c.lineWidth = Math.max(1, r * .012);
  for (const k of [1, .92, .55]) { c.beginPath(); c.arc(cx, cy, r * k, 0, Math.PI * 2); c.stroke(); }
  for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2, l = i % 6 ? .96 : .9; c.beginPath(); c.moveTo(cx + Math.cos(a) * r * l, cy + Math.sin(a) * r * l); c.lineTo(cx + Math.cos(a) * r * .92, cy + Math.sin(a) * r * .92); c.stroke(); }
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2 - Math.PI / 2, L = i % 2 ? r * .55 : r * .88, wd = i % 2 ? r * .08 : r * .12;
    const tip = [cx + Math.cos(a) * L, cy + Math.sin(a) * L], l = [cx + Math.cos(a - HALF_PI) * wd, cy + Math.sin(a - HALF_PI) * wd], rr = [cx + Math.cos(a + HALF_PI) * wd, cy + Math.sin(a + HALF_PI) * wd];
    c.beginPath(); c.moveTo(cx, cy); c.lineTo(...l); c.lineTo(...tip); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(cx, cy); c.lineTo(...rr); c.lineTo(...tip); c.closePath(); c.stroke();
    for (let k = 1; k < 9; k++) { const u = k / 9; c.beginPath(); c.moveTo(cx + (rr[0] - cx) * (1 - u) + (tip[0] - cx) * u, cy + (rr[1] - cy) * (1 - u) + (tip[1] - cy) * u); c.lineTo(cx + (tip[0] - cx) * u, cy + (tip[1] - cy) * u); c.stroke(); }
  }
  c.font = font(r * .16, { weight: 700 }); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('N', cx, cy - r * 1.1);
  c.restore();
}
// ---- couverture toilée : un seul dessin, rendu en couleur, en masque d'or (métal/rugosité) et en relief
function coverDesign(c, w, h, mode) {
  const B = BOOK, gold = mode === 'color' ? B.gold : mode === 'orm' ? 'rgb(255,125,255)' : '#000';
  c.save(); c.strokeStyle = c.fillStyle = gold; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  const m = w * .055;
  c.lineWidth = w * .004; c.strokeRect(m, m, w - 2 * m, h - 2 * m);
  c.lineWidth = w * .0016; c.strokeRect(m + w * .012, m + w * .012, w - 2 * m - w * .024, h - 2 * m - w * .024);
  for (const [x, y] of [[m, m], [w - m, m], [m, h - m], [w - m, h - m]]) { const r = w * .016; c.beginPath(); c.moveTo(x - r, y); c.lineTo(x, y - r); c.lineTo(x + r, y); c.lineTo(x, y + r); c.closePath(); c.fill(); }
  let px = w * .062; c.font = font(px, { weight: 700 });
  const lines = wrapLines(c, B.title.toUpperCase(), w * .7).slice(0, 3);
  while (lines.some(l => c.measureText(l).width > w * .78) && px > 20) { px *= .92; c.font = font(px, { weight: 700 }); }
  lines.forEach((l, i) => spaced(c, l, w / 2, h * .2 + i * px * 1.25, px, .1));
  const yr = h * .2 + lines.length * px * 1.25 - px * .3;
  rule(c, w / 2, yr, w * .36, gold);
  const r = Math.min(w, h) * .17, cy = h * .56;
  if (B.emblem) B.emblem(c, w / 2, cy, r, gold); else compassRose(c, w / 2, cy, r, gold);
  c.font = font(w * .026, { italic: true });
  wrapLines(c, B.subtitle, w * .7).slice(0, 2).forEach((l, i) => c.fillText(l, w / 2, h * .83 + i * w * .034));
  c.restore();
}
function clothCanvas(col, w, h) {
  const P = sheetCanvas(w, h, col), { c } = P, rnd = mulberry32(7);
  const base = new THREE.Color(col);
  for (let y = 0; y < P.h; y += 3) { c.fillStyle = `rgba(${rnd() < .5 ? '255,255,255' : '0,0,0'},${.025 + rnd() * .03})`; c.fillRect(0, y, P.w, 1.5); }
  for (let x = 0; x < P.w; x += 3) { c.fillStyle = `rgba(${rnd() < .5 ? '255,255,255' : '0,0,0'},${.02 + rnd() * .03})`; c.fillRect(x, 0, 1.5, P.h); }
  for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(0,0,0,${.03 + rnd() * .05})`; c.beginPath(); c.ellipse(rnd() * P.w, rnd() * P.h, 20 + rnd() * 140, 10 + rnd() * 80, rnd() * 3, 0, Math.PI * 2); c.fill(); }   // usure, taches
  const g = c.createRadialGradient(P.w / 2, P.h / 2, P.w * .2, P.w / 2, P.h / 2, P.w * .75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.28)'); c.fillStyle = g; c.fillRect(0, 0, P.w, P.h);
  base.getHex();
  return P;
}
function clothMat(design) {
  const W = BOOK.W + 2 * BOOK.over, L = BOOK.L + BOOK.over;
  const col = clothCanvas(BOOK.cloth, W, L), orm = sheetCanvas(W, L, 'rgb(255,235,0)'), bump = sheetCanvas(W, L, '#fff');
  // anti-crénelage du lettrage : le masque d'or et le relief sont adoucis (un bord net au pixel près scintille en
  // reflet métallique dès que la couverture est vue de loin ou en biais), l'or reste satiné plutôt que miroir
  orm.c.filter = 'blur(1.6px)'; bump.c.filter = 'blur(3px)';
  if (design) { coverDesign(col.c, col.w, col.h, 'color'); coverDesign(orm.c, orm.w, orm.h, 'orm'); coverDesign(bump.c, bump.w, bump.h, 'bump'); }
  if (design) BOOK.coverCanvases = { couleur: col.cv, or: orm.cv, relief: bump.cv };   // exportés pour l'étagère (window.exportCover)
  const tex = cv => { const t = new THREE.CanvasTexture(cv); t.anisotropy = 16; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; return t; };
  const map = canvasTex(col.cv); map.anisotropy = 16;
  return new THREE.MeshPhysicalMaterial({ map, roughnessMap: tex(orm.cv), metalnessMap: tex(orm.cv), roughness: 1, metalness: 1, bumpMap: tex(bump.cv), bumpScale: 1.2,
    sheen: .6, sheenRoughness: .6, sheenColor: new THREE.Color(BOOK.cloth).lerp(new THREE.Color(0xffffff), .5) });
}
function edgesMat(col = BOOK.paper) {                      // tranche des pages : feuillets serrés
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 512; const c = cv.getContext('2d'), rnd = mulberry32(11);
  c.fillStyle = col; c.fillRect(0, 0, 64, 512);
  for (let y = 0; y < 512; y += 2 + rnd() * 2) { c.fillStyle = `rgba(80,60,40,${.08 + rnd() * .18})`; c.fillRect(0, y, 64, .8); }
  const t = canvasTex(cv); t.wrapS = THREE.RepeatWrapping; t.repeat.set(30, 1);
  return new THREE.MeshPhysicalMaterial({ map: t, roughness: .95, sheen: .2 });
}
function marbled() {                                        // papier de garde imprimé : semis de fleurons sur treillis, à l'encre sépia
  const P = sheetCanvas(BOOK.W + 2 * BOOK.over, BOOK.L + BOOK.over, '#e4d6b8'), { c, w, h } = P, st = w / 26;
  c.strokeStyle = c.fillStyle = 'rgba(110,62,44,.75)'; c.lineWidth = 2;
  for (let k = -h; k < w + h; k += st) { c.beginPath(); c.moveTo(k, 0); c.lineTo(k + h, h); c.moveTo(k, h); c.lineTo(k + h, 0); c.stroke(); }
  for (let y = 0; y <= h + st; y += st) for (let x = ((y / st) % 2) * st / 2; x <= w + st; x += st) {
    const cx = x, cy = y + st / 2;
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; c.beginPath(); c.ellipse(cx + Math.cos(a) * st * .13, cy + Math.sin(a) * st * .13, st * .11, st * .045, a, 0, Math.PI * 2); c.fill(); }
    c.beginPath(); c.arc(cx, cy, st * .04, 0, Math.PI * 2); c.fillStyle = '#e4d6b8'; c.fill(); c.fillStyle = 'rgba(110,62,44,.75)';
  }
  return printMat(P, { w: BOOK.W, h: BOOK.L });
}
// ---- pages imprimées
function groundPrint() {
  const B = BOOK, P = sheetCanvas(B.W, B.L, B.ground), { c, w, h } = P, rnd = mulberry32(21), base = new THREE.Color(B.ground);
  for (let i = 0; i < 900; i++) {                         // lavis d'aquarelle
    const col = base.clone().offsetHSL((rnd() - .5) * .03, (rnd() - .5) * .12, (rnd() - .5) * .12), r = 30 + rnd() * 200, x = rnd() * w, y = rnd() * h;
    const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `#${col.getHexString()}55`); g.addColorStop(1, `#${col.getHexString()}00`); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  c.strokeStyle = `#${base.clone().multiplyScalar(.82).getHexString()}`; c.globalAlpha = .25; c.lineWidth = 2;
  for (let i = 0; i < 260; i++) { const x = rnd() * w, y = rnd() * h, l = 20 + rnd() * 70; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y - 6, x + l, y + rnd() * 4); c.stroke(); }
  c.globalAlpha = 1;
  const v = c.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(0,0,0,.12)'); v.addColorStop(.25, 'rgba(0,0,0,0)'); v.addColorStop(.92, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.1)'); c.fillStyle = v; c.fillRect(0, 0, w, h);
  { // l'illustration se fond dans la marge de papier, comme une aquarelle imprimée à fond perdu adouci
    const pc = new THREE.Color(B.paper), pr = `${Math.round(pc.r * 255)},${Math.round(pc.g * 255)},${Math.round(pc.b * 255)}`;
    for (const [x0, y0, x1, y1] of [[0, 0, w * .1, 0], [w, 0, w * .9, 0], [0, h, 0, h * .9]]) {
      const gg = c.createLinearGradient(x0, y0, x1, y1); gg.addColorStop(0, `rgba(${pr},.85)`); gg.addColorStop(1, `rgba(${pr},0)`); c.fillStyle = gg; c.fillRect(0, 0, w, h);
    }
  }
  c.fillStyle = B.ink; c.globalAlpha = .75; c.textAlign = 'center'; c.font = font(w * .014, { italic: true });
  c.fillText(B.subtitle, w / 2, h * .975); c.font = font(w * .011); c.fillText('— 7 —', w * .93, h * .975); c.globalAlpha = 1;
  return printMat(P);
}
function skyPrint(cols) {
  const B = BOOK, P = sheetCanvas(B.W, B.L, cols[0]), { c, w, h } = P, rnd = mulberry32(33);
  const g = c.createLinearGradient(0, 0, 0, h); cols.forEach((col, i) => g.addColorStop(Math.pow(i / (cols.length - 1), .8), col)); c.fillStyle = g; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) {                         // nuages lavés à l'aquarelle, imprimés au fond
    const x = rnd() * w, y = h * (.1 + rnd() * .55), r = 60 + rnd() * 220; const gg = c.createRadialGradient(x, y, 0, x, y, r);
    gg.addColorStop(0, 'rgba(255,255,255,.22)'); gg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gg; c.beginPath(); c.ellipse(x, y, r * 1.8, r * .5, 0, 0, Math.PI * 2); c.fill();
  }
  c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 1.5;
  for (let y = 0; y < h * .7; y += 7) { c.beginPath(); c.moveTo(0, y + Math.sin(y) * 2); c.lineTo(w, y + Math.cos(y) * 2); c.stroke(); }   // trame de gravure
  return P;
}
function titlePrint() {
  const B = BOOK, P = sheetCanvas(B.W, B.L, B.paper), { c, w, h } = P;
  c.fillStyle = c.strokeStyle = B.ink; c.textAlign = 'center';
  c.lineWidth = 2; c.strokeRect(w * .08, h * .07, w * .84, h * .86); c.lineWidth = 1; c.strokeRect(w * .09, h * .083, w * .82, h * .834);
  c.font = font(w * .016); spaced(c, 'LIVRE ANIMÉ', w / 2, h * .16, w * .016, .4);
  let px = w * .05; c.font = font(px, { weight: 700 });
  const lines = wrapLines(c, B.title, w * .7).slice(0, 3); lines.forEach((l, i) => c.fillText(l, w / 2, h * .26 + i * px * 1.2));
  const yr = h * .26 + lines.length * px * 1.2 - px * .2; rule(c, w / 2, yr, w * .3, B.ink);
  const box = [w * .3, yr + h * .05, w * .4, h * .4];
  if (B.frontispiece) B.frontispiece(c, ...box, B.ink); else compassRose(c, w / 2, box[1] + box[3] / 2, box[3] * .42, B.ink);
  c.font = font(w * .02, { italic: true }); wrapLines(c, B.subtitle, w * .6).slice(0, 2).forEach((l, i) => c.fillText(l, w / 2, h * .86 + i * w * .026));
  return printMat(P);
}
function halfTitlePrint() {
  const B = BOOK, P = sheetCanvas(B.W, B.L, B.paper), { c, w, h } = P;
  c.fillStyle = B.ink; c.textAlign = 'center'; c.font = font(w * .022, { italic: true }); c.fillText(B.title, w / 2, h * .42);
  rule(c, w / 2, h * .46, w * .16, B.ink);
  return printMat(P);
}
function epilogueTextPrint() {
  const B = BOOK, E = B.epilogue || {}, P = sheetCanvas(B.W, B.L, B.paper), { c, w, h } = P;
  c.fillStyle = B.ink; c.textAlign = 'center';
  c.font = font(w * .034, { weight: 700 }); spaced(c, (E.title || 'Épilogue').toUpperCase(), w / 2, h * .16, w * .034, .18);
  rule(c, w / 2, h * .2, w * .22, B.ink);
  const px = w * .02, colW = w * .62, x0 = (w - colW) / 2; c.font = font(px); c.textAlign = 'left';
  let y = h * .28; const paras = String(E.text || B.subtitle).split(/\n\s*\n/);
  paras.forEach((para, pi) => {
    const ls = wrapLines(c, para.replace(/\s+/g, ' '), colW);
    ls.forEach((l, i) => {                                  // justifié, sauf la dernière ligne du paragraphe
      const words = l.split(' '), last = i === ls.length - 1;
      if (last || words.length < 2) c.fillText(l, x0 + (i === 0 ? px * 1.5 : 0), y);
      else { const tw = words.reduce((a, wd) => a + c.measureText(wd).width, 0), gap = (colW - tw) / (words.length - 1); let x = x0; words.forEach(wd => { c.fillText(wd, x, y); x += c.measureText(wd).width + gap; }); }
      y += px * 1.5;
    });
    y += px * (pi < paras.length - 1 ? .7 : 0);
  });
  c.textAlign = 'center'; c.font = font(w * .011); c.fillText('— 8 —', w / 2, h * .95);
  return printMat(P);
}
function epilogueArtPrint() {
  const B = BOOK, E = B.epilogue || {}, P = sheetCanvas(B.W, B.L, B.paper), { c, w, h } = P;
  c.fillStyle = c.strokeStyle = B.ink; c.textAlign = 'center';
  const box = [w * .22, h * .1, w * .56, h * .56];
  c.lineWidth = 2; c.strokeRect(box[0] - 12, box[1] - 12, box[2] + 24, box[3] + 24);
  if (E.illustration) E.illustration(c, ...box, B.ink); else compassRose(c, w / 2, box[1] + box[3] / 2, box[3] * .4, B.ink);
  c.font = font(w * .018, { italic: true }); wrapLines(c, E.caption || '', w * .55).slice(0, 3).forEach((l, i) => c.fillText(l, w / 2, h * .74 + i * w * .024));
  rule(c, w / 2, h * .84, w * .14, B.ink);
  c.font = font(w * .02, { weight: 700 }); spaced(c, 'FIN', w / 2, h * .9, w * .02, .5);
  return printMat(P);
}
// ---- une couche du livre : boîte entre d0 et d1 (distance à l'axe de reliure), de s = 0 (reliure) à s = len
// faces = { top, bottom, side } ; topUp / bottomUp : sens de lecture des impressions (vrai = le haut de l'image est au bout s = len)
function bookLayer(d0, d1, { top, bottom, side, sideX = side, wide = 0, len = BOOK.L, topUp = false, bottomUp = true }) {
  const W2 = BOOK.W / 2 + wide, g = new THREE.BoxGeometry(2 * W2, d1 - d0, len, 2, 1, 2);
  g.translate(0, (d0 + d1) / 2, len / 2);
  const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), d = p.getY(i), s = p.getZ(i), u = (x + W2) / (2 * W2), q = (d - d0) / (d1 - d0);
    if (n.getY(i) > .5) uv.setXY(i, u, topUp ? s / len : 1 - s / len);
    else if (n.getY(i) < -.5) uv.setXY(i, u, bottomUp ? s / len : 1 - s / len);
    else if (Math.abs(n.getX(i)) > .5) uv.setXY(i, s / len, q);
    else uv.setXY(i, u, q);
  }
  const pivot = new THREE.Group(); pivot.position.set(0, 0, BOOK.Zg); scene.add(pivot);
  const m = new THREE.Mesh(g, [sideX, sideX, top, bottom, side, side]); m.castShadow = m.receiveShadow = true; pivot.add(m);
  return pivot;
}
// popupBook({ title, subtitle, cloth, gold, paper, ground, ink, w, l, gutter,
//             emblem(c, cx, cy, r, col), frontispiece(c, x, y, w, h, ink),
//             epilogue: { title, text, caption, illustration(c, x, y, w, h, ink) } })
// À appeler en tête de scene.js, avant toute pièce : fixe la taille des pages (le monde doit tenir dans
// x ∈ [-W/2, W/2], z ∈ [gutter, gutter + L]) et imprime toutes les pages.
export function popupBook(o = {}) {
  const B = Object.assign(BOOK, { W: o.w ?? BOOK.W, L: o.l ?? BOOK.L, Zg: o.gutter ?? BOOK.Zg }, o);
  const { Tu, Tl, leaf, fly, board, over } = B, edge = edgesMat(), plain = printMat(sheetCanvas(B.W, B.L, B.paper)), cloth = clothMat(false);
  // en bas, fixes : plat inférieur, bloc de pages (sa page du dessus = illustration de l'épilogue)
  const back = bookLayer(-Tl - leaf - board, -Tl - leaf, { top: cloth, bottom: cloth, side: cloth, wide: over, len: B.L + over });
  const lower = bookLayer(-Tl - leaf, -leaf, { top: epilogueArtPrint(), bottom: plain, side: edge });
  // la page du sol (carton épais) : recto = paysage imprimé sous le décor, verso = texte de l'épilogue
  const leafL = bookLayer(-leaf, 0, { top: groundPrint(), bottom: epilogueTextPrint(), side: edge, bottomUp: true });
  // en haut, mobiles : bloc du ciel (son dessous = ciel imprimé), page de titre, couverture
  B.skyMat = printMat(skyPrint(['#6f9cc4', '#a9c6da', '#e6dcc6']), { extra: { emissive: new THREE.Color(0xffffff), emissiveIntensity: 0 } });
  B.skyMat.emissiveMap = B.skyMat.map;
  const upper = bookLayer(0, Tu, { top: halfTitlePrint(), bottom: B.skyMat, side: edge, bottomUp: true });
  const flyL = bookLayer(Tu, Tu + fly, { top: titlePrint(), bottom: plain, side: plain });
  const cover = bookLayer(Tu + .003, Tu + .003 + board, { top: clothMat(true), bottom: marbled(), side: cloth, wide: over, len: B.L + over });
  // dos toilé : ruban courbe tendu entre l'arête du plat inférieur et celle de la couverture
  const N = 24, W2 = B.W / 2 + over, spG = new THREE.BufferGeometry(), sp = new Float32Array((N + 1) * 2 * 3), suv = [], sidx = [];
  for (let i = 0; i <= N; i++) { suv.push(0, i / N, 1, i / N); if (i < N) { const k = i * 2; sidx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
  spG.setAttribute('position', new THREE.BufferAttribute(sp, 3)); spG.setAttribute('uv', new THREE.Float32BufferAttribute(suv, 2)); spG.setIndex(sidx);
  const spine = new THREE.Mesh(spG, new THREE.MeshPhysicalMaterial({ map: cloth.map, color: 0xbbbbbb, roughness: .9, sheen: .6, sheenColor: cloth.sheenColor, side: THREE.DoubleSide }));
  spine.castShadow = true; scene.add(spine);
  const dOut = Tu + .003 + board, dBack = Tl + leaf + board;
  // table : feutre sombre sous le livre
  const table = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ color: 0x2a2019, roughness: .92 }));
  table.rotation.x = -HALF_PI; table.position.y = -dBack - .0015; table.receiveShadow = true; scene.add(table);
  B.layers = { back, lower, leaf: leafL, upper, fly: flyL, cover };
  B.built = true;
  onUpdate(t => {
    const a = bookAngles(t);
    cover.rotation.x = -a.cover; flyL.rotation.x = -a.fly; upper.rotation.x = -a.sky; leafL.rotation.x = -a.leaf;
    // le dos : courbe de Bézier dans le plan (y, z), extrudée en x
    const Pb = [-dBack, B.Zg], Pf = [dOut * Math.cos(a.cover), B.Zg - dOut * Math.sin(a.cover)];
    const C1 = [Pb[0], Pb[1] - .16], C2 = [Pf[0] - Math.sin(a.cover) * .16, Pf[1] - Math.cos(a.cover) * .16];
    for (let i = 0; i <= N; i++) {
      const u = i / N, v = 1 - u, b0 = v * v * v, b1 = 3 * v * v * u, b2 = 3 * v * u * u, b3 = u * u * u;
      const y = b0 * Pb[0] + b1 * C1[0] + b2 * C2[0] + b3 * Pf[0], z = b0 * Pb[1] + b1 * C1[1] + b2 * C2[1] + b3 * Pf[1];
      sp.set([-W2, y, z, W2, y, z], i * 6);
    }
    spG.attributes.position.needsUpdate = true; spG.computeVertexNormals(); spG.computeBoundingSphere();
  });
  return B;
}
// la page du ciel se réimprime aux couleurs de la scène (appelé par skyTheatre)
function repaintSky(cols) {
  if (!BOOK.built) return;
  const P = skyPrint(cols); paperGrain(P);
  BOOK.skyMat.map.image = P.cv; BOOK.skyMat.map.needsUpdate = true;
}
// le sol de la scène : pièce collée sur la page (visible dès l'ouverture), et une seconde couche déchirée qui se pose
export function groundPiece({ pts, color = '#8fa85a', second = null, t0 = TL.build[0] }) {
  const g = group(); g.position.y = .002;
  g.add(flatPiece(shapeXZ(pts), color, .014));
  if (second) { const m2 = tornPiece(second.pts, second.color, .008); m2.position.y = .014; g.add(m2); dropIn(m2, t0, .9, 1.0, .3); }
  return g;
}
// ---- repli du monde dans le livre : appelé par run() une fois la scène construite.
// Chaque enfant de `world` est enveloppé dans un groupe à matrice manuelle qui (1) le porte avec la page du sol quand
// elle se relève, (2) le couche puis l'aplatit dès que la page opposée l'atteindrait : sa hauteur ne dépasse jamais
// s·tan(angle libre), s = distance à la reliure. Les pièces accrochées à la page du ciel (userData.onPanel : soleil,
// nuages) rentrent dans la page de la même façon. Aucune pièce ne peut traverser une page, quel que soit le diorama.
export function foldWorldIntoBook() {
  const B = BOOK, Zg = B.Zg, wraps = [];
  for (const f of updaters) f(TL.press[0] - .01);
  scene.updateMatrixWorld(true);
  for (const c of [...world.children]) {
    if (c.userData.noFold) continue;
    const box = new THREE.Box3().setFromObject(c); if (box.isEmpty()) continue;
    const wrap = new THREE.Group(); wrap.matrixAutoUpdate = false; world.add(wrap); wrap.add(c);
    const panel = !!c.userData.onPanel, sz = box.getSize(new THREE.Vector3());
    wraps.push({
      wrap, panel,
      s0: Math.max(.05, box.min.z - Zg), H: Math.max(.002, box.max.y),     // côté sol
      y0: Math.max(.05, box.min.y), Pz: Math.max(.002, box.max.z - Zg),    // côté ciel
      zF: box.max.z, dz: sz.z, tall: box.max.y > .1 && box.max.y > .5 * Math.min(sz.x, sz.z),
    });
  }
  const M = new THREE.Matrix4(), T = new THREE.Matrix4();
  // budget angulaire de chaque côté : tout l'angle quand le livre est grand ouvert, puis ~55 % côté sol et ~40 % côté ciel
  const share = (g, lo) => g * (lo + (1 - lo) * smooth(Math.pow(clamp(g / HALF_PI), 6)));
  return t => {
    const a = bookAngles(t), gap = Math.max(0, a.sky - a.leaf);
    const tw = Math.tan(Math.min(1.5707, share(gap, .56))) * .94, tp = Math.tan(Math.min(1.5707, share(gap, .4))) * .94;
    for (const w of wraps) {
      w.wrap.visible = gap > .004;
      if (!w.wrap.visible) continue;
      if (w.panel) {                                  // accroché au ciel : suit la page, rentre vers elle
        const k = clamp(w.y0 * tp / w.Pz, .004, 1);
        M.makeTranslation(0, 0, Zg).multiply(T.makeRotationX(-(a.sky - HALF_PI)))
          .multiply(T.makeScale(1, 1, k)).multiply(T.makeTranslation(0, 0, -Zg));
      } else {                                        // posé sur le sol : porté par la page, couché puis aplati au contact
        const allow = w.s0 * tw, ratio = clamp(allow / w.H), fa = w.tall ? (1 - ratio) * 1.25 : 0;
        const H2 = w.H * Math.cos(fa) + w.dz * Math.sin(fa), k = clamp(allow / H2, .004, 1);
        M.makeTranslation(0, 0, Zg).multiply(T.makeRotationX(-a.leaf)).multiply(T.makeTranslation(0, 0, -Zg))
          .multiply(T.makeTranslation(0, 0, w.zF)).multiply(T.makeScale(1, k, 1)).multiply(T.makeRotationX(fa)).multiply(T.makeTranslation(0, 0, -w.zF));
      }
      w.wrap.matrix.copy(M); w.wrap.matrixWorldNeedsUpdate = true;
    }
  };
}

// ================================================================ bâtisseurs de papier
// collines en courbes de niveau (couches de carton empilées)
export const hillLayers = [];
export function contourHill(cx, cz, R0, L, cols, t0, { step = .046, stretch = 1.3, torn = false } = {}) {
  blockers.push({ x: cx, z: cz, r: R0 * 1.25 });
  const sd = R(0, 100);
  for (let i = 0; i < L; i++) {
    const f = Math.pow(1 - i / L, .8), pts = blob(cx + i * .035, cz - i * .02, R0 * stretch * f, R0 * f, 180, 1.1, sd + i * .4);
    const m = torn ? tornPiece(pts, cols[i % cols.length], step - .001) : flatPiece(shapeXZ(pts), cols[i % cols.length], step - .001); m.position.y = G + i * step; world.add(m);
    hillLayers.push({ pts, top: G + (i + 1) * step - .001 });
    dropIn(m, t0 + i * .13, .55, .7, .05);
  }
}
function insidePoly(x, z, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, zi] = pts[i], [xj, zj] = pts[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) inside = !inside; }
  return inside;
}
// hauteur du sol en (x, z) : sommet de la couche de colline la plus haute
// boîte englobante de chaque couche, recalculée si son contour change : on ne teste le polygone que si (x, z) y tombe
function inBox(h, x, z) {
  let b = h._bb;
  if (!b || b.pts !== h.pts || b.n !== h.pts.length) {
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (const [px, pz] of h.pts) { if (px < x0) x0 = px; if (px > x1) x1 = px; if (pz < z0) z0 = pz; if (pz > z1) z1 = pz; }
    b = h._bb = { pts: h.pts, n: h.pts.length, x0, x1, z0, z1 };
  }
  return x >= b.x0 && x <= b.x1 && z >= b.z0 && z <= b.z1;
}
export function groundAt(x, z) {
  let y = G;
  for (const h of hillLayers) if (h.top > y && inBox(h, x, z) && insidePoly(x, z, h.pts)) y = h.top;
  return y;
}
// montagne / pyramide / tente : patron en étoile qui tombe comme une fleur de papier et se referme en atterrissant
let peakCount = 0;
export function foldedPeak(cx, cz, r, h, n, palette, t0, { skirt = '#5b7a52', band = '#6d7b8f', snow = h > 1.3, y = G } = {}) {
  const g = group(); g.position.set(cx, y + (peakCount++) * .0025, cz);
  blockers.push({ x: cx, z: cz, r: r * 1.05 });
  const rot0 = R(0, 6.28), ap = r * Math.cos(Math.PI / n), he = r * Math.sin(Math.PI / n);
  const s = Math.hypot(ap, h), final = Math.PI - Math.atan2(h, ap), folds = [];
  const net = group(g);
  for (let i = 0; i < n; i++) {
    const th = rot0 + (i + .5) * 2 * Math.PI / n, nx = Math.cos(th), nz = Math.sin(th);
    const fold = makeHinge(net, nx * ap, 0, nz * ap, nx, nz);
    fold.add(flatPiece(shapeOf([[-he, 0], [he, 0], [0, s]]), palette[i % palette.length], .014));
    if (skirt) { const f1 = R(.2, .3); const sk = flatPiece(shapeOf([[-he, 0], [he, 0], ...zigzag(he * (1 - f1), -he * (1 - f1), s * f1, s * .05, 9)]), skirt, .006); sk.position.y = -.0075; fold.add(sk); }
    if (band) { const f2 = R(.32, .5), f3 = f2 + .05; const bd = flatPiece(shapeOf([[-he * (1 - f2), s * f2], [he * (1 - f2), s * f2], [he * (1 - f3), s * f3], [-he * (1 - f3), s * f3]]), band, .004); bd.position.y = -.0065; fold.add(bd); }
    if (snow) { const k = R(.32, .42) * Math.min(1, h / 2); const sn = flatPiece(shapeOf([...zigzag(-he * k, he * k, s * (1 - k), -s * .045, 7), [0, s]].reverse()), '#f6f1e7', .007); sn.position.y = -.0085; fold.add(sn); }
    folds.push(fold);
  }
  const fall = 1.7;
  dropIn(net, t0, fall, 2.6 + h * .4, .12);
  onUpdate(t => folds.forEach((f, i) => { f.rotation.x = final * easeInOut(life(t, t0 + .05 + i * .05, t0 + fall - .2 + i * .04)); }));
  return g;
}
// maison / hangar / chapelle : patron à charnières (pignons, longs pans, toit à écailles) dont les fenêtres s'allument
export function foldHouse({ x, z, w = .34, d = .29, h = .22, rh = .13, wall = '#efe1c9', roof = '#b85a3f', rot = 0, t0, door = '#6b4632', round = true, chimney = true, shingles = true, glow = 0xffa850, planks = false }) {
  const g = group(); g.position.set(x, groundAt(x, z), z); g.rotation.y = rot;
  blockers.push({ x, z, r: Math.max(w, d) * .9 });
  const thick = .011, gm = glowMat(glow);
  g.add(flatPiece(rect(-w / 2, -d / 2, w / 2, d / 2), '#c9b79a', .004));
  const walls = [], roofs = [], roofHolders = [];
  const deco = (fold, shp, col, off = 0, m) => { const p = flatPiece(shp, col, .003, m); p.position.y = -.004 - off; fold.add(p); return p; };
  const plankLines = (fold, x0, x1, y0, y1) => { if (!planks) return; for (let px = x0 + .03; px < x1 - .01; px += .03) deco(fold, rect(px - .0015, y0, px + .0015, y1), shade(wall, .8), .0005); };
  for (const sgn of [1, -1]) {
    const f = makeHinge(g, 0, 0, sgn * d / 2, 0, sgn);
    f.add(flatPiece(shapeOf([[-w / 2, 0], [w / 2, 0], [w / 2, h], [0, h + rh], [-w / 2, h]]), wall, thick));
    plankLines(f, -w / 2, w / 2, 0, h);
    if (sgn > 0) {
      const dw = Math.min(.03, w * .1), dh = Math.min(.09, h * .45);
      deco(f, rect(-dw, 0, dw, dh), door, .001); deco(f, rect(-dw - .002, dh - .002, dw + .002, dh + .007), shade(door, .75), .0015);
      if (round) deco(f, circle(Math.min(.025, rh * .2), 0, h + rh * .45), '#000', .001, gm);
    } else deco(f, rect(-w * .3, h * .45, -w * .3 + .055, h * .45 + .055), '#000', .001, gm);
    walls.push(f);
  }
  const Lr = Math.hypot(w / 2, rh) + .025, beta = Math.atan2(rh, w / 2);
  for (const sgn of [1, -1]) {
    const f = makeHinge(g, sgn * w / 2, 0, 0, sgn, 0);
    f.add(flatPiece(rect(-d / 2, 0, d / 2, h), wall, thick));
    plankLines(f, -d / 2, d / 2, 0, h);
    const nWin = Math.max(1, Math.round(d / .15));
    for (let k = 0; k < nWin; k++) { const wx = -d / 2 + (k + .5) * d / nWin; deco(f, rect(wx - .025, h * .4, wx + .025, h * .4 + .06), '#000', .001, gm); }
    deco(f, rect(-d / 2, h * .92, d / 2, h), shade(wall, .85), .001);
    walls.push(f);
    const rh_ = new THREE.Group(); rh_.position.set(0, 0, -h); f.add(rh_); roofHolders.push(rh_);
    const rf = new THREE.Group(); rh_.add(rf);
    const rw = d + .09;
    rf.add(flatPiece(rect(-rw / 2, -.03, rw / 2, Lr), roof, .012));
    if (shingles) {
      const dark = shade(roof, .68), rows = 4;
      for (let j = 0; j < rows; j++) {
        const y0 = -.03 + j * (Lr / rows), y1 = y0 + Lr / rows + .012, nS = Math.max(4, Math.round(rw / .055)), sw = rw / nS;
        const pts = [[-rw / 2, y1], [-rw / 2, y0 + .01]];
        for (let s2 = 0; s2 < nS; s2++) { const xa = -rw / 2 + s2 * sw; for (let q = 0; q <= 6; q++) { const an = Math.PI + q / 6 * Math.PI; pts.push([xa + sw / 2 + Math.cos(an) * sw / 2, y0 + .01 + Math.sin(an) * .02]); } }
        pts.push([rw / 2, y0 + .01], [rw / 2, y1]);
        const m = flatPiece(shapeOf(pts), j % 2 ? roof : dark, .0025); m.position.y = -.004 - (rows - j) * .0012; rf.add(m);
      }
    }
    roofs.push(rf);
  }
  roofs.forEach(f => bake(f)); walls.forEach(f => bake(f, { skip: roofHolders }));
  let chim = null;
  if (chimney) { chim = new THREE.Mesh(new THREE.BoxGeometry(.035, .09, .035), paperMat('#b9a58a')); chim.position.set(w * .22, h + rh * .7, -d * .2); g.add(chim); }
  dropIn(g, t0 - .7, .6, .8, .1);
  onUpdate(t => {
    walls.forEach((f, i) => f.rotation.x = Math.PI / 2 * spring(life(t, t0 + i * .12, t0 + .8 + i * .12), 6, 9));
    roofs.forEach((f, i) => f.rotation.x = (Math.PI / 2 - beta) * easeInOut(life(t, t0 + .95 + i * .15, t0 + 1.6 + i * .15)));
    if (chim) { const cp = life(t, t0 + 1.7, t0 + 2.1); chim.visible = cp > 0; chim.scale.y = Math.max(.001, spring(cp)); chim.position.y = h + rh * .55 + .045 * chim.scale.y; }
  });
  // sommet de cheminée en coordonnées monde (pour brancher une fumée)
  const chimneyTop = () => { const v = V3(w * .22, h + rh * .55 + .09, -d * .2); v.applyAxisAngle(V3(0, 1, 0), rot); return v.add(V3(x, groundAt(x, z), z)); };
  return { g, chimneyTop, w, d, h, rh };
}
// arbre pop-up : une carte et deux demi-cartes encastrées à 90° qui s'ouvrent. kind : 'pine' | 'round' | 'palm' | 'cypress'
export function popTree(x, z, kind, t0, { h, colors } = {}) {
  const g = group(); g.position.set(x, groundAt(x, z), z); g.rotation.y = R(0, Math.PI);
  const stand = group(g);
  h = h || (kind === 'pine' ? R(.32, .6) : kind === 'palm' ? R(.35, .5) : kind === 'cypress' ? R(.4, .6) : R(.25, .38));
  const wdt = kind === 'pine' ? h * R(.5, .62) : kind === 'cypress' ? h * .28 : h * .75;
  const greens = colors || (kind === 'pine' || kind === 'cypress' ? ['#3f6b4c', '#4a7752', '#365f45', '#527d55'] : R() < .2 ? ['#d08a3e', '#c9773a'] : ['#7fa04f', '#8fae58', '#6e9247']);
  const c0 = pick(greens), c1 = pick(greens);
  let right;
  if (kind === 'pine') {
    const tw = wdt * .1, tb = h * .14; right = [[tw, 0], [tw, tb]];
    for (let j = 0; j < 3; j++) { const y0 = tb + j * (h - tb) * .27, ww = wdt * (1 - j * .26) / 2; right.push([ww, y0], [ww * .42, y0 + (h - tb) * .27 * 1.15]); }
    right.push([0, h]);
  } else if (kind === 'palm') {
    right = [[.008, 0], [.006, h * .72]]; for (let i = 0; i <= 8; i++) { const a = -.3 + i / 8 * 1.4; right.push([Math.cos(a) * h * .3 * (i % 2 ? .6 : 1), h * .72 + Math.sin(a) * h * .18 * (i % 2 ? .5 : 1)]); }
    right.push([0, h * .95]);
  } else if (kind === 'cypress') {
    right = [[.008, 0], [.008, h * .08]]; for (let i = 0; i <= 10; i++) { const a = i / 10; right.push([wdt / 2 * Math.sin(Math.PI * Math.pow(a, .7)) * (1 + .08 * (i % 2)), h * (.08 + .92 * a)]); }
  } else { right = [[.012, 0], [.012, h * .4]]; for (let i = 0; i <= 14; i++) { const a = -Math.PI / 2 + i / 14 * Math.PI; right.push([Math.cos(a) * wdt / 2 * (1 + .06 * Math.sin(i * 3)), h * .62 + Math.sin(a) * h * .36]); } }
  const full = [...right, ...right.slice().reverse().map(p => [-p[0], p[1]])];
  stand.add(cardPiece(shapeOf(full), c0, .006));
  if (kind === 'round' || kind === 'pine') { const tr = cardPiece(shapeOf([[-.012, 0], [.012, 0], [.01, h * .3], [-.01, h * .3]]), '#7a5236', .004); tr.position.z = .005; stand.add(tr); }
  const halves = [];
  for (const s of [1, -1]) {
    const hg = group(stand), hp = [[0, 0], ...right.map(p => [p[0] * .93 * s, p[1] * .97]), [0, h * .97]];
    const m = cardPiece(shapeOf(hp), c1, .006); m.position.z = s * .0065; hg.add(m); halves.push(hg);
  }
  const ph = R(0, 6);
  onUpdate(t => {
    const p = life(t, t0, t0 + .75), p2 = life(t, t0 + .3, t0 + .95);
    g.visible = p > 0;
    stand.rotation.x = -Math.PI / 2 * (1 - spring(p, 4.5, 11));
    halves.forEach(hg => hg.rotation.y = -Math.PI / 2 * spring(p2, 5, 10));
    stand.rotation.z = .02 * osc(step12(t), 1.3, ph) * p;          // brise, en stop-motion
  });
  return g;
}
// touffe d'herbe / roseaux / oyats : petite carte crantée qui se dresse
function bladeCard(w, h, n, col) {
  // brins effilés et arqués, reliés par une bande à la base (découpés d'un seul tenant au scalpel)
  const pts = [[-w / 2, 0]];
  for (let i = 0; i < n; i++) {
    const xa = -w / 2 + i * w / n, xb = xa + w / n, hh = h * R(.5, 1.15), bend = R(-.35, .35) * hh, bw = (xb - xa) * .42;
    const xm = (xa + xb) / 2;
    for (let k = 0; k <= 4; k++) { const u = k / 4; pts.push([xm - bw * (1 - u) + bend * u * u, h * .12 + (hh - h * .12) * u]); }
    for (let k = 3; k >= 0; k--) { const u = k / 4; pts.push([xm + bw * (1 - u) + bend * u * u + .0004, h * .12 + (hh - h * .12) * u]); }
  }
  pts.push([w / 2, 0]);
  const sh = shapeOf(pts); return cardPiece(sh, col, .0022, null, { cut: false });
}
export function grassTuft(x, z, t0, { color = '#8f9a52', h = .06, w = .07 } = {}) {
  uvScale(6);
  const g = group(); g.position.set(x, groundAt(x, z), z); g.rotation.y = R(0, Math.PI);
  const cards = [];
  for (let l = 0; l < 3; l++) {
    const c = bladeCard(w * [1, .8, .7][l], h * [1, .85, .75][l], 9 + Math.floor(R(0, 5)), jitter(shade(color, [1, .82, 1.12][l]), .06));
    const hold = new THREE.Group(); hold.rotation.y = [0, 1.05, -1.1][l]; hold.position.set(R(-.006, .006), 0, R(-.006, .006)); hold.add(c); g.add(hold); cards.push(c);
  }
  uvScale(1);
  const inner = new THREE.Group(); g.add(inner); [...g.children].filter(c => c !== inner).forEach(c => inner.add(c)); bake(inner);
  const ph = R(0, 6);
  onUpdate(t => { const p = life(t, t0, t0 + .5); g.visible = p > 0; inner.scale.y = Math.max(.01, spring(p)); inner.rotation.x = .07 * osc(step12(t), 2.2, ph) * p; inner.rotation.z = .05 * osc(step12(t), 1.7, ph + 1) * p; });
  return g;
}
// petits éclats de décor posés à plat : galets, coquillages, brindilles, copeaux — papier déchiré, posés en cascade
export function litter(n, [x0, x1, z0, z1], t0, { colors = ['#bfb4a0', '#9d927f', '#d8cdb8'], size = [.008, .022], accept = () => true, span = 1.5 } = {}) {
  scatter(n, [x0, x1, z0, z1], (x, z, i) => {
    const r = R(...size), pts = blob(0, 0, r * R(1, 1.7), r, 24, 1.6);
    const m = tornPiece(pts, pick(colors), R(.0025, .005), { w: .0012 }); m.position.set(x, groundAt(x, z), z); m.rotation.y = R(0, 6); world.add(m);
    dropIn(m, t0 + (i / n) * span + R(0, .15), .35, .25, .02);
  }, { minDist: size[1] * 1.6, accept });
}
// collage du sol : pièces de papier déchiré de teintes voisines, très fines, qui cassent les grands aplats
// Les pièces ne se chevauchent jamais entre elles (deux papiers à la même hauteur = z-fighting) ; chacune devient
// une couche du sol (groundAt) : tout ce qui est posé ensuite (traces, rides, galets, herbe, pantins) repose dessus.
export function patches(n, [x0, x1, z0, z1], colors, t0, { size = [.15, .45], accept = () => true, span = 1.2 } = {}) {
  const placed = []; let tries = 0;
  while (placed.length < n && tries++ < n * 80) {
    const x = R(x0, x1), z = R(z0, z1), r = R(...size), ex = r * R(1, 1.8), ext = ex * 1.25 + .02;
    if (!accept(x, z) || !isFree(x, z, ext) || placed.some(p => Math.hypot(x - p.x, z - p.z) < ext + p.ext)) continue;
    const g0 = groundAt(x, z); if ([0, 1, 2, 3, 4, 5, 6, 7].some(k => groundAt(x + Math.cos(k * .785) * ext, z + Math.sin(k * .785) * ext) !== g0)) continue;   // à cheval sur une colline : non
    const rot = R(0, 6), local = blob(0, 0, ex, r, 90, 1.8), c = Math.cos(rot), sn = Math.sin(rot);
    const y = g0 + .0002, m = tornPiece(local, pick(colors), .0022, { w: .0025 });
    m.position.set(x, y, z); m.rotation.y = rot; world.add(m);
    // contour en coordonnées monde (rotation.y : x' = x cos + z sin, z' = -x sin + z cos)
    hillLayers.push({ pts: local.map(([a, b]) => [x + a * c + b * sn, z - a * sn + b * c]), top: y + .0022 });
    placed.push({ x, z, ext, m });
  }
  placed.forEach((p, j) => dropIn(p.m, t0 + (j / placed.length) * span, .45, .5, .08));
}
// traces de pas (ou de sabots) : petites empreintes découpées le long d'un chemin [[x, z], ...]
export function footprints(path, t0, { color = '#c29a62', stride = .045, w = .009, l = .016, span = 1 } = {}) {
  const curve = new THREE.CatmullRomCurve3(path.map(p => V3(p[0], 0, p[1]))), L = curve.getLength(), n = Math.floor(L / stride);
  const fp = group();
  for (let i = 0; i < n; i++) {
    const u = i / n, p = curve.getPointAt(u), tg = curve.getTangentAt(u), side = i % 2 ? 1 : -1;
    const x = p.x - tg.z * side * .012, z = p.z + tg.x * side * .012;
    const m = flatPiece(shapeOf(blob(0, 0, l / 2, w / 2, 16, .6).map(([a, b]) => [a, b])), color, .0012, null, { cut: false });
    m.position.set(x, groundAt(x, z) + .0003, z); m.rotation.y = -Math.atan2(tg.z, tg.x); fp.add(m);
  }
  const per = fp.children[0].geometry.attributes.position.count, baked = bake(fp);
  onUpdate(t => { const k = Math.round(n * prog(t, t0, t0 + span)); fp.visible = k > 0; if (baked) baked.geometry.setDrawRange(0, k * per); });
}
// rides de sable / sillons : fines bandes de papier ondulées collées à plat
export function ripples(x, z, len, count, t0, { color = '#d9b77c', gap = .045, rot = 0, w = .006 } = {}) {
  // chaque ride reste sur UNE couche : si elle chevaucherait une marche de colline ou une pièce de collage, on la raccourcit
  const g = group(); g.position.set(x, 0, z); g.rotation.y = rot;
  const c = Math.cos(rot), sn = Math.sin(rot), W = (a, b) => [x + a * c + b * sn, z - a * sn + b * c];
  for (let i = 0; i < count; i++) {
    const L = len * R(.55, 1), off = R(-.1, .1), ph = R(0, 6);
    const at = u => { const xx = -L / 2 + L * u + off, zz = (i - count / 2) * gap + .012 * Math.sin(u * 7 + ph); return [xx, zz]; };
    const y0 = groundAt(...W(...at(.5)));
    let u0 = .5, u1 = .5;
    while (u0 > 0 && groundAt(...W(...at(u0 - .02))) === y0) u0 -= .02;
    while (u1 < 1 && groundAt(...W(...at(u1 + .02))) === y0) u1 += .02;
    if (u1 - u0 < .2) continue;
    const top = [], bot = [];
    for (let k = 0; k <= 40; k++) { const u = lerp(u0 + .02, u1 - .02, k / 40), [xx, zz] = at(u), ww = w * Math.sin(Math.PI * k / 40) ** .5; top.push([xx, zz - ww / 2]); bot.unshift([xx, zz + ww / 2]); }
    const m = flatPiece(shapeXZ([...top, ...bot]), jitter(color, .04), .0018, null, { cut: false }); m.position.y = y0 + .0004; g.add(m);
  }
  bake(g); dropIn(g, t0, .5, .2, .01);
  return g;
}
// éparpiller : appelle fn(x, z, i) sur des points libres d'un rectangle, avec densité optionnelle
export function scatter(n, [x0, x1, z0, z1], fn, { minDist = .15, accept = () => true, density = () => 1, pad = 0 } = {}) {
  const placed = []; let tries = 0;
  while (placed.length < n && tries++ < n * 60) {
    const x = R(x0, x1), z = R(z0, z1);
    if (!accept(x, z) || !isFree(x, z, pad) || placed.some(p => Math.hypot(x - p[0], z - p[1]) < minDist) || R() > density(x, z)) continue;
    placed.push([x, z]);
  }
  placed.sort((a, b) => a[0] - b[0]);
  return placed.map(([x, z], i) => fn(x, z, i));
}
// ruban de papier qui se déroule (rivière, mer, route, rail, chemin) avec le rouleau visible à son extrémité
// waves : copeaux de papier qui glissent dessus (cycles entiers par boucle)
export function ribbon(points, { width = () => .2, color = '#5f93b4', t0, t1, waves = 0, waveCols = ['#a9d0e4', '#e9f3f6'], flow = 2, y = G, thick = .01, waveSide = .7 } = {}) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => V3(p[0], 0, p[1])), false, 'centripetal');
  const N = 320, pts = [];
  for (let i = 0; i <= N; i++) { const u = i / N, p = curve.getPointAt(u), tg = curve.getTangentAt(u); pts.push({ u, x: p.x, z: p.z, tx: tg.x, tz: tg.z, nx: -tg.z, nz: tg.x, w: width(u) }); }
  const top = y + thick * .6, bot = y - thick * .4, P = [], UV = [], I = [];
  pts.forEach(p => {
    const lx = p.x + p.nx * p.w, lz = p.z + p.nz * p.w, rx = p.x - p.nx * p.w, rz = p.z - p.nz * p.w;
    P.push(lx, top, lz, rx, top, rz, lx, bot, lz, rx, bot, rz);
    UV.push(lx * .5, lz * .5, rx * .5, rz * .5, lx * .5, lz * .5 + .01, rx * .5, rz * .5 + .01);
  });
  for (let i = 0; i < N; i++) { const a = i * 4, b = a + 4; I.push(a, b, a + 1, a + 1, b, b + 1, a, a + 2, b, b, a + 2, b + 2, a + 1, b + 1, a + 3, a + 3, b + 1, b + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setIndex(I); g.computeVertexNormals();
  const mesh = new THREE.Mesh(g, paperMat(color, { roughness: .7, sheen: .3 })); world.add(mesh);
  const roll = group(), light = shade(color, 1.35);
  const rollMesh = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 40, 1), [paperMat(color), paperMat(light), paperMat(light)]);
  rollMesh.rotation.z = Math.PI / 2; roll.add(rollMesh);
  const ws = [];
  for (let i = 0; i < waves; i++) {
    const len = R(.07, .16), wd = R(.008, .016);
    const m = flatPiece(shapeOf([[-len / 2, 0], [-len / 4, wd], [len / 4, wd * 1.1], [len / 2, 0], [len / 4, wd * .4], [-len / 4, wd * .3]]), waveCols[i % waveCols.length], .003);
    m.userData.noShadow = true; world.add(m); ws.push({ m, u0: R(0, 1), off: R(-waveSide, waveSide), n: flow * (1 + (i % 3)) });
  }
  const dist = (x, z) => { let d = 1e9; for (const p of pts) d = Math.min(d, Math.hypot(x - p.x, z - p.z) - p.w); return d; };
  onUpdate(t => {
    const p = easeInOut(life(t, t0, t1)), k = Math.floor(p * N);
    mesh.visible = p > 0; g.setDrawRange(0, k * 18);
    const rp = pts[Math.min(k, N)], r = .012 + .055 * Math.sqrt(1 - p);
    roll.visible = p > 0 && p < 1;
    roll.position.set(rp.x, top + r, rp.z); roll.rotation.y = Math.atan2(rp.nx, rp.nz) + Math.PI / 2;
    rollMesh.scale.set(r, rp.w * 2.04, r); rollMesh.rotation.x = -p * 30;
    const ts = step12(t);
    for (const w of ws) {
      const u = mod(w.u0 + cyc(ts, w.n), 1), q = pts[Math.floor(u * N)];
      w.m.visible = u < p - .01;
      w.m.position.set(q.x + q.nx * q.w * w.off, top + .0005, q.z + q.nz * q.w * w.off);
      w.m.rotation.y = Math.atan2(-q.tz, q.tx);
    }
  });
  return { curve, pts, dist, top };
}
// champ labouré avec rangs qui poussent
export function field(x, z, w, d, rot, col, rowCol, t0) {
  const g = group(); g.position.set(x, G, z); g.rotation.y = rot;
  blockers.push({ x, z, r: Math.max(w, d) * .62 });
  g.add(flatPiece(rect(-w / 2, -d / 2, w / 2, d / 2), col, .006));
  const rows = [], n = Math.floor(d / .07);
  for (let i = 0; i < n; i++) {
    const rz = -d / 2 + (i + .5) * d / n, pts = [[-w / 2 + .03, 0]];
    for (let k = 0; k <= 24; k++) pts.push([lerp(-w / 2 + .03, w / 2 - .03, k / 24), .012 + (k % 2) * .012 * R(.6, 1.2)]);
    pts.push([w / 2 - .03, 0]);
    const c = cardPiece(shapeOf(pts), rowCol, .004); c.position.z = -rz; g.add(c); rows.push(c);
  }
  dropIn(g, t0 - .5, .5, .6, .05);
  onUpdate(t => rows.forEach((r, i) => { const p = spring(life(t, t0 + i * .07, t0 + .6 + i * .07), 5, 12); r.visible = p > 0; r.scale.y = Math.max(.01, p); }));
  return g;
}
// théâtre du ciel : toile de fond peinte, chaînes lointaines en cartes, soleil (ou lune) et nuages suspendus à des fils
// le ciel : imprimé sur la page debout du livre ; devant lui, des lointains en cartes qui se dressent sur la page du sol,
// un soleil qui monte dans une fente et des nuages montés sur des languettes qui sortent de la page en s'ouvrant.
export function skyTheatre({ t0 = 9, skyGlow = .35, sky = ['#7fa6c4', '#b9d0dc', '#ead9bf', '#f2dcb8'], ranges = ['#b4c3d0', '#a2b4c4', '#8fa3b6'], rangeH = [.7, 1.9], sun = { color: '#f4b23f', rays: '#e98a37', pos: [2.2, 3.3] }, clouds = 4, cloudCol = ['#ece8e0', '#ffffff'], backZ = null } = {}) {
  const Zg = BOOK.Zg, W2 = BOOK.W / 2 - .06;
  backZ = Math.max(backZ ?? Zg + .2, Zg + .15);
  repaintSky(sky);
  onUpdate(t => { if (BOOK.skyMat) BOOK.skyMat.emissiveIntensity = skyGlow * dayAmount(t); });
  const tabMat = paperMat('#efe6d3');
  // languette de papier pliée qui relie une pièce à la page du ciel (le mécanisme qui la fait sortir quand on ouvre)
  const tab = (g, z, w = .06, h = .05) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, Math.max(.01, z - Zg)), tabMat); m.position.set(0, 0, -(z - Zg) / 2 - .01); m.userData.noShadow = true; g.add(m); };
  ranges.forEach((col, k) => {
    const pts = [[-W2, 0]]; let x = -W2, yv = R(...rangeH); while (x < W2) { x += R(.08, .22); yv = clamp(yv + R(-.12, .12), rangeH[0], rangeH[1]); pts.push([Math.min(x, W2), Math.max(.05, yv - k * .3)]); } pts.push([W2, 0]);   // jamais sous la page (y < 0)
    const m = cardPiece(shapeOf(pts), col, .02); m.position.set(0, .001, backZ + k * .32); world.add(m);
    const tk = t0 + .7 + k * .25;
    onUpdate(t => { const p = life(t, tk, tk + .9); m.visible = p > 0; m.rotation.x = -Math.PI / 2 * (1 - spring(p, 5, 9)); });
  });
  const popOut = (g, z, ph = 0) => onUpdate(t => {             // la pièce sort de la page avec un léger rebond quand la double page s'ouvre
    const p = spring(prog(t, TL.spread[1] - .5 + ph, TL.spread[1] + .5 + ph), 4, 10);
    g.visible = t >= TL.spread[1] - .5 + ph; g.position.z = Zg + (z - Zg) * Math.max(.02, p);
  });
  let sunG = null;
  if (sun) {
    sunG = group(world); sunG.userData.onPanel = true;
    const sunMat = paperMat(sun.color, { emissive: new THREE.Color(sun.color), emissiveIntensity: .25 });
    const disc = cardPiece(circle(.42), sun.color, .02, sunMat); sunG.add(disc);
    const rays = []; for (let i = 0; i < 32; i++) { const a = i / 32 * Math.PI * 2, r = i % 2 ? .52 : .66; rays.push([Math.cos(a) * r, Math.sin(a) * r]); }
    const rayM = sun.rays ? cardPiece(shapeOf(rays), sun.rays, .015) : null; if (rayM) { rayM.position.z = -.03; sunG.add(rayM); }
    const z = Zg + .45; tab(sunG, z, .1, .1);
    popOut(sunG, z);
    onUpdate(t => {
      const p = easeInOut(life(t, t0 + 1, t0 + 4.5));
      sunG.position.x = lerp(sun.pos[0] - 1.2, sun.pos[0], p); sunG.position.y = lerp(.9, sun.pos[1], p);
      sunG.visible = sunG.visible && p > 0;
      if (rayM) rayM.rotation.z = cyc(step12(t), 1) * Math.PI * 2 / 8;
    });
  }
  for (let i = 0; i < clouds; i++) {
    const x = lerp(-3.2, 3.6, i / Math.max(1, clouds - 1)) + R(-.4, .4), y = R(2.6, 3.8), z = Zg + R(.6, 1.3);
    const g = group(world); g.userData.onPanel = true; g.position.set(x, y, z);
    const inner = group(g);
    for (let l = 0; l < 2; l++) {
      const n = 5 + Math.floor(R(0, 3)), w = R(.5, .8) * (1 - l * .25), s = new THREE.Shape(); s.moveTo(-w, 0);
      for (let k = 0; k < n; k++) { const x0 = -w + k * 2 * w / n, x1 = x0 + 2 * w / n; s.absarc((x0 + x1) / 2, 0, (x1 - x0) / 2 * R(1, 1.6), Math.PI, 0, true); }
      s.lineTo(-w, 0);
      const m = cardPiece(s, cloudCol[l % cloudCol.length], .012); m.position.set(l * .08, -l * .03, -l * .06); inner.add(m);
    }
    tab(g, z, .08, .06);
    popOut(g, z, i * .12);
    const ph = R(0, 6);
    onUpdate(t => { const ts = step12(t); inner.position.set(.04 * osc(ts, .4, ph), .025 * osc(ts, .9, ph), 0); inner.rotation.z = .03 * osc(ts, .5, ph); });
  }
  return { sun: sunG };
}
// fumée / vapeur / poussière de papier : disques découpés qui montent en boucle depuis getPos(t)
// boulette de papier de soie froissé : sphère à facettes cabossée (chaque facette = un pli)
const crumpleCache = [];
export function crumpleGeo(v = 0) {
  if (crumpleCache[v]) return crumpleCache[v];
  const g = new THREE.IcosahedronGeometry(1, 3), p = g.attributes.position, rnd = mulberry32(17 + v * 31), k = [rnd() * 9, rnd() * 9, rnd() * 9];
  const memo = new Map();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), id = `${x.toFixed(4)},${y.toFixed(4)},${z.toFixed(4)}`;
    if (!memo.has(id)) memo.set(id, .78 + .16 * Math.sin(x * 3.1 + k[0]) * Math.sin(y * 2.7 + k[1]) + .1 * Math.sin(z * 5.3 + k[2] + x * 2) + rnd() * .14);
    const r = memo.get(id); p.setXYZ(i, x * r, y * r * .86, z * r);
  }
  const uv = []; for (let i = 0; i < p.count; i++) uv.push(p.getX(i) * .08 + p.getZ(i) * .05, p.getY(i) * .08);
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
  return (crumpleCache[v] = g);
}
export function paperSmoke(getPos, { t0, count = 6, rise = .45, size = .03, color = '#e9e4da', cycles = 8, drift = [.15, 0], on = () => 1 } = {}) {
  const puffs = [];
  for (let i = 0; i < count; i++) {
    const g = new THREE.Group(); world.add(g);
    for (let k = 0; k < 3; k++) {          // grappe de 3 boulettes de tailles différentes
      const m = new THREE.Mesh(crumpleGeo((i + k) % 4), paperMat(k === 1 ? shade(color, .96) : color, { flatShading: true, roughness: .95, emissive: new THREE.Color(color), emissiveIntensity: .18 }));
      m.scale.setScalar(size * [1, .72, .58][k] * R(.85, 1.15)); m.position.set(k ? R(-.9, .9) * size : 0, k ? R(-.3, .5) * size : 0, k ? R(-.9, .9) * size : 0);
      m.rotation.set(R(0, 6), R(0, 6), R(0, 6)); m.castShadow = true; g.add(m);
    }
    puffs.push({ m: g, ph: i / count, s: R(-1, 1) });
  }
  onUpdate(t => {
    const k = life(t, t0, t0 + .5) * on(t), p0 = getPos(t), ts = step12(t);
    for (const q of puffs) {
      const u = mod(cyc(ts, cycles) + q.ph, 1);
      q.m.visible = k > 0 && u > .03;
      q.m.position.set(p0.x + drift[0] * u + q.s * .02 * u, p0.y + rise * u, p0.z + drift[1] * u);
      q.m.scale.setScalar(Math.max(.01, k * (.4 + 1.4 * u) * Math.min(1, (1 - u) * 6)));
      q.m.rotation.set(q.s * u * 2, q.s + u * 3, u * 1.3);
    }
  });
}
// fanion / drapeau en papier qui ondule (n cycles entiers par boucle) ; dir = orientation (rad) du côté flottant
export function paperFlag(x, z, t0, { colors = ['#1f3a8a', '#f2efe6', '#c0272d'], vertical = true, w = .16, h = .1, pole = .4, cycles = 30, dir = 0 } = {}) {
  const g = group(); g.position.set(x, groundAt(x, z), z); g.rotation.y = dir;
  const poleM = new THREE.Mesh(new THREE.CylinderGeometry(.004, .005, pole, 6), paperMat('#8a5d3c')); poleM.position.y = pole / 2; g.add(poleM);
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 160; const cx = cv.getContext('2d');
  colors.forEach((c, i) => { cx.fillStyle = c; vertical ? cx.fillRect(i * 256 / colors.length, 0, 256 / colors.length + 1, 160) : cx.fillRect(0, i * 160 / colors.length, 256, 160 / colors.length + 1); });
  cx.globalCompositeOperation = 'multiply'; cx.drawImage(TEX.albedoCanvas, 0, 0, 256, 160);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  const geo = new THREE.PlaneGeometry(w, h, 16, 4); geo.translate(w / 2, 0, 0);
  const base = geo.attributes.position.array.slice();
  const cloth = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ map: tx, normalMap: TEX.normal, roughness: .9, sheen: .3, side: THREE.DoubleSide }));
  cloth.position.y = pole - h / 2; g.add(cloth);
  onUpdate(t => {
    const p = life(t, t0, t0 + .8); g.visible = p > 0; g.scale.y = Math.max(.01, spring(p)); cloth.scale.x = Math.max(.01, easeOut(life(t, t0 + .5, t0 + 1.1)));
    const pos = geo.attributes.position.array, c = cyc(step12(t), cycles) * Math.PI * 2;
    for (let i = 0; i < pos.length; i += 3) { const k = base[i] / w; pos[i + 2] = Math.sin(k * 6 - c) * .012 * k; }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
  });
  return g;
}
// grue en origami (oiseaux, mouettes) : renvoie { g, flap(t, ph, rate) } — l'avant est +x
export function origamiBird(col = '#f3ede2', scale = 1) {
  const P = [], tri = (a, b, c) => P.push(...a, ...b, ...c);
  const F = [.05, 0, 0], Bk = [-.05, 0, 0], Kl = [0, -.03, .012], Kr = [0, -.03, -.012];
  tri(F, Bk, Kl); tri(Bk, F, Kr);
  tri([.03, 0, .003], [.05, 0, 0], [.12, .085, 0]); tri([.03, 0, -.003], [.12, .085, 0], [.05, 0, 0]);
  tri([.12, .085, 0], [.108, .085, .002], [.14, .066, 0]);
  tri([-.03, 0, .003], [-.13, .075, 0], [-.05, 0, 0]); tri([-.03, 0, -.003], [-.05, 0, 0], [-.13, .075, 0]);
  const body = new THREE.BufferGeometry(); body.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); body.computeVertexNormals();
  const m = paperMat(col, { flatShading: true }), g = new THREE.Group(); g.add(new THREE.Mesh(body, m)); g.scale.setScalar(scale);
  const wings = [];
  for (const s of [1, -1]) {
    const wg = new THREE.Group(); g.add(wg);
    const wp = [[-.035, 0, 0], [.035, 0, 0], [-.01, .012, s * .075], [.035, 0, 0], [-.01, .012, s * .075], [-.04, 0, s * .16]];
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(wp.flat(), 3)); geo.computeVertexNormals();
    wg.add(new THREE.Mesh(geo, m)); wings.push({ wg, s });
  }
  return { g, flap: (t, ph = 0, rate = 9) => { const f = osc(step12(t), rate, ph); wings.forEach(w => w.wg.rotation.x = w.s * (.15 + .75 * f)); } };
}
// bateau plié en papier (avant = +x)
export function paperBoat(col = '#f7f2e8', s = .8) {
  const P = [], tri = (a, b, c) => P.push(...a, ...b, ...c);
  const k0 = [-.07, 0, 0], k1 = [.07, 0, 0], tl0 = [-.11, .045, .032], tl1 = [.11, .045, .032], tr0 = [-.11, .045, -.032], tr1 = [.11, .045, -.032];
  tri(k0, k1, tl1); tri(k0, tl1, tl0); tri(k0, tr1, k1); tri(k0, tr0, tr1); tri(k0, tl0, tr0); tri(k1, tr1, tl1);
  tri([-.075, .045, .004], [.075, .045, .004], [0, .135, .001]); tri([-.075, .045, -.004], [.075, .045, -.004], [0, .135, -.001]); tri([-.075, .045, .004], [0, .135, .001], [-.075, .045, -.004]);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P.map(v => v * s), 3));
  const uv = []; for (let i = 0; i < P.length / 3; i++) uv.push(P[i * 3] * 4, P[i * 3 + 1] * 4 + P[i * 3 + 2] * 4); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, paperMat(col, { flatShading: true }));
}

// ================================================================ pantins de papier (attaches parisiennes)
// o : { body, body2 (manches), legs, hair, skin, dress, belt, beard, cockade,
//       hat: 'cap'|'top'|'tricorne'|'bicorne'|'kepi'|'bonnet'|'helmet'|'turban', hatColor, scale }
// kind : 'person' | 'dog' | 'horse'. Le pantin vit dans le plan XY, son avant est +x. Taille d'une personne ≈ .15.
export function puppet(o = {}, kind = 'person') {
  uvScale(6);
  const s = o.scale || 1, T = .0045;
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body); g.scale.setScalar(s);
  const legs = [], arms = [];
  const bradGeo = new THREE.SphereGeometry(.0034, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2.4); bradGeo.scale(1, .45, 1);
  const brad = (x, y, z) => { for (const sg of [1, -1]) { const b = new THREE.Mesh(bradGeo, bradMat); b.rotation.x = sg * Math.PI / 2; b.position.set(x, y, sg * z); b.castShadow = true; body.add(b); } };
  const skin = o.skin || '#e9c6a4';
  // détail collé sur les deux faces d'une pièce (œil, bouton, revers…) : la pièce est vue des deux côtés
  const both = (parent, shp, col, z0, th = .0012, mat) => { for (const sg of [1, -1]) { const m = cardPiece(shp, col, th, mat, { cut: false }); m.position.z = sg * (z0 + th / 2); parent.add(m); } };
  if (kind === 'person') {
    const legC = o.legs || '#3c3a48', shoe = o.shoes || '#2a211c', bodyC = o.body || '#c4443a', shirt = o.shirt || '#efe9dc';
    for (const side of [-1, 1]) {
      const lg = new THREE.Group(); lg.position.set(0, .052, side * .004); body.add(lg);
      const lc = side < 0 ? shade(legC, .85) : legC;
      lg.add(cardPiece(shapeOf([[-.0072, 0], [.0068, 0], [.0062, -.022], [.0058, -.044], [-.0056, -.044], [-.0062, -.022]]), lc, T));
      both(lg, shapeOf([[-.0062, -.0425], [.0062, -.0425], [.0075, -.046], [.0155, -.0485], [.0158, -.0525], [-.0068, -.0525], [-.007, -.046]]), shoe, T / 2);   // chaussure
      both(lg, rect(-.0062, -.0225, .0062, -.0205), shade(lc, .8), T / 2, .0006);                                        // pli du genou
      legs.push(lg);
    }
    // torse : veste cintrée + chemise visible au col + revers + boutons en attaches
    const torso = o.dress ? [[-.027, .046], [-.012, .07], [-.014, .09], [-.017, .104], [-.008, .11], [.008, .11], [.016, .104], [.014, .09], [.013, .07], [.027, .046]]
      : [[-.016, .048], [.016, .048], [.0175, .07], [.017, .098], [.012, .108], [-.011, .108], [-.016, .099], [-.0155, .07]];
    body.add(cardPiece(shapeOf(torso), bodyC, T));
    if (o.bustle) { const bu = cardPiece(shapeOf([[-.018, .052], [-.032, .06], [-.037, .072], [-.032, .084], [-.02, .09], [-.01, .088]]), shade(bodyC, .88), T); bu.position.z = -.0004; body.add(bu);   // tournure (1880s)
      both(body, shapeOf([[-.03, .063], [-.036, .072], [-.033, .074], [-.027, .066]]), shade(bodyC, .7), T / 2, .0007); }
    both(body, shapeOf([[-.004, .108], [.008, .108], [.004, .094], [.002, .094]]), shirt, T / 2);                        // plastron
    both(body, shapeOf([[.0025, .108], [.0075, .108], [.0045, .088]]), shade(bodyC, .78), T / 2 + .0006, .0008);       // revers
    if (o.tie) both(body, shapeOf([[.0025, .106], [.0055, .106], [.0048, .093], [.004, .091], [.0032, .093]]), o.tie, T / 2 + .0012, .0006);
    if (!o.dress) for (let k = 0; k < 3; k++) both(body, circle(.0014, .009, .066 + k * .011), o.buttons || '#d9c27a', T / 2, .0009);
    if (o.dress) both(body, shapeOf([[-.025, .049], [.025, .049], [.023, .054], [-.023, .054]]), shade(bodyC, .75), T / 2, .0008);   // ourlet
    both(body, rect(-.0165, .0485, .0165, .052), shade(bodyC, .72), T / 2, .0006);                                     // bas de veste
    if (o.belt) both(body, rect(-.017, .056, .017, .063), o.belt, T / 2, .0012);
    // tête : visage de profil, oreille, œil, sourcil, joue, cheveux crantés
    const head = new THREE.Group(); head.position.set(.003, .128, 0); body.add(head);
    head.add(cardPiece(shapeOf([[.006, -.019], [-.006, -.008], [-.004, -.016]]), shade(skin, .9), T));                 // cou
    head.add(cardPiece(circle(.019), skin, T));
    head.add(cardPiece(shapeOf([[.016, -.004], [.0255, -.0015], [.0245, .001], [.016, .005]]), skin, T));             // nez
    head.add(cardPiece(shapeOf([[.006, -.019], [.016, -.013], [.012, -.008]]), skin, T));                              // menton
    both(head, circle(.0046, -.003, -.001), shade(skin, .88), T / 2);                                                   // oreille
    both(head, circle(.002, -.003, -.001), shade(skin, .72), T / 2 + .0008, .0006);
    both(head, circle(.0021, .011, .004), '#1c1614', T / 2, .0008);                                                     // œil
    both(head, rect(.0075, .0078, .0145, .0092), o.hair || '#4a3022', T / 2, .0007);                                  // sourcil
    both(head, circle(.0034, .01, -.006), '#e39b86', T / 2, .0005);                                                     // joue
    both(head, shapeOf([[.012, -.0115], [.019, -.0105], [.0175, -.009], [.012, -.0095]]), '#a5584c', T / 2, .0006);   // bouche
    const hairPts = [[-.021, -.008], [-.0195, .012], [-.01, .02], [.004, .0215], [.016, .014], [.019, .007], [.012, .0095], [.009, .0065], [.006, .0098], [.002, .0062], [-.002, .009], [-.007, .004], [-.009, -.002], [-.013, -.004], [-.015, -.009]];
    const hair = cardPiece(shapeOf(hairPts), o.hair || '#4a3022', T); hair.position.z = .0005; head.add(hair);
    if (o.mustache) both(head, shapeOf([[.012, -.0085], [.022, -.0075], [.0205, -.0055], [.013, -.006]]), o.mustache, T / 2 + .0003, .0008);
    const HATS = {
      cap: [[-.022, .008], [.03, .008], [.03, .012], [.016, .014], [.012, .026], [-.014, .026], [-.02, .014]],
      top: [[-.026, .01], [.026, .01], [.026, .015], [.016, .015], [.016, .05], [-.016, .05], [-.016, .015], [-.026, .015]],
      tricorne: [[-.03, .006], [.03, .006], [.02, .022], [0, .016], [-.02, .022]],
      bicorne: [[-.034, .01], [.034, .01], [.012, .03], [-.012, .03]],
      kepi: [[-.02, .008], [.03, .006], [.03, .01], [.018, .012], [.016, .034], [-.018, .03]],
      bonnet: [[-.022, .006], [.022, .006], [.016, .026], [-.006, .036], [-.034, .03], [-.02, .02]],
      helmet: [[-.024, .002], [.024, .002], [.02, .02], [0, .028], [-.02, .02]],
      turban: [[-.022, .004], [.022, .004], [.024, .02], [.008, .032], [-.014, .03], [-.024, .018]],
      boater: [[-.028, .01], [.03, .01], [.03, .0135], [.016, .0135], [.016, .026], [-.016, .026], [-.016, .0135], [-.028, .0135]],   // canotier
      bowler: [[-.024, .008], [.027, .008], [.027, .011], [.017, .013], [.015, .026], [.006, .031], [-.008, .031], [-.016, .025], [-.019, .013], [-.024, .011]],   // melon
      lady: [[-.03, .011], [.032, .011], [.03, .0155], [.016, .017], [.014, .027], [.004, .03], [-.006, .036], [-.009, .03], [-.014, .027], [-.016, .017], [-.029, .0155]],   // chapeau de dame à bord, aigrette
    };
    if (HATS[o.hat]) {
      const hc = o.hatColor || '#2b2a2e', hm = cardPiece(shapeOf(HATS[o.hat]), hc, T); hm.position.z = .001; head.add(hm);
      const ys = HATS[o.hat].map(p => p[1]), y0 = Math.min(...ys);
      both(head, rect(-.019, y0 + .0035, .019, y0 + .0065), o.hatBand || shade(hc, .6), T / 2 + .001, .0007);          // ruban
      if (o.cockade) both(head, circle(.004, .01, .016), o.cockade, T / 2 + .001);
    }
    if (o.beard) both(head, shapeOf([[.004, -.004], [.02, -.006], [.016, -.018], [.01, -.026], [-.002, -.02], [-.004, -.01]]), o.beard, T / 2, .0012);
    // bras : manche + revers de manche + main en moufle
    for (const side of [-1, 1]) {
      const am = new THREE.Group(); am.position.set(0, .1, side * .006); body.add(am);
      const col = o.body2 || bodyC, ac = side < 0 ? shade(col, .82) : col;
      am.add(cardPiece(shapeOf([[-.0055, .002], [.0055, .002], [.0048, -.022], [.0044, -.042], [-.0044, -.042], [-.0048, -.022]]), ac, T));
      both(am, rect(-.0046, -.0425, .0046, -.0395), shirt, T / 2, .0008);
      am.add(cardPiece(shapeOf([[-.0042, -.041], [.0042, -.041], [.0052, -.047], [.0036, -.0525], [-.0012, -.0535], [-.0046, -.048]]), skin, T));
      both(am, shapeOf([[.0036, -.044], [.0068, -.046], [.006, -.048], [.0034, -.0475]]), skin, T / 2, .0008);         // pouce
      arms.push(am);
    }
    brad(0, .1, .009); brad(0, .052, .008);
    g.userData.head = head;
  } else if (kind === 'dog') {
    const c = o.body || '#d9a441', l = o.legs || '#5a3d2b';
    body.add(cardPiece(shapeOf([[-.03, .025], [.028, .025], [.03, .045], [-.028, .047]]), c, T));
    body.add(cardPiece(shapeOf([[.022, .04], [.045, .048], [.05, .06], [.038, .072], [.028, .07], [.022, .062]]), c, T));
    const ear = cardPiece(shapeOf([[.03, .07], [.038, .07], [.03, .052]]), l, T); ear.position.z = .003; body.add(ear);
    body.add(cardPiece(shapeOf([[-.028, .04], [-.05, .066], [-.044, .068], [-.026, .046]]), c, T));
    for (const [x, side] of [[-.02, -1], [-.02, 1], [.02, -1], [.02, 1]]) { const lg = new THREE.Group(); lg.position.set(x, .03, side * .004); body.add(lg); lg.add(cardPiece(rect(-.005, -.03, .005, 0), side < 0 ? shade(l, .8) : l, T)); legs.push(lg); }
    brad(-.02, .03, .006); brad(.02, .03, .006);
  } else if (kind === 'horse') {
    const c = o.body || '#7a5236', l = o.legs || '#2b211c';
    body.add(cardPiece(shapeOf([[-.07, .07], [.05, .07], [.06, .1], [-.06, .105], [-.075, .09]]), c, T));
    body.add(cardPiece(shapeOf([[.04, .09], [.07, .14], [.1, .13], [.105, .118], [.075, .11], [.06, .085]]), c, T));
    const mane = cardPiece(shapeOf([[.035, .1], [.06, .145], [.05, .148], [.028, .105]]), l, T); mane.position.z = .003; body.add(mane);
    body.add(cardPiece(shapeOf([[-.072, .095], [-.1, .06], [-.09, .058], [-.068, .085]]), l, T));
    for (const [x, side] of [[-.055, -1], [-.055, 1], [.04, -1], [.04, 1]]) { const lg = new THREE.Group(); lg.position.set(x, .075, side * .005); body.add(lg); lg.add(cardPiece(shapeOf([[-.007, 0], [.007, 0], [.006, -.07], [.01, -.075], [-.006, -.075]]), side < 0 ? shade(c, .8) : c, T)); legs.push(lg); }
    brad(-.055, .075, .008); brad(.04, .075, .008);
  }
  uvScale(1);
  const head = g.userData.head;
  [...legs, ...arms].forEach(l => bake(l)); if (head) bake(head);
  bake(body, { skip: [...legs, ...arms, head].filter(Boolean) });
  return { g, body, legs, arms, kind, s };
}
// pose d'un pantin (temps saccadé). mode : walk · run · idle · cheer · push · point · wave · sit
export function posePuppet(p, t, mode = 'walk', ph = 0) {
  const ts = step12(t), rate = mode === 'run' ? 16 : 9, c = osc(ts, rate, ph), c2 = osc(ts, rate, ph + Math.PI / 2);
  const moving = mode === 'walk' || mode === 'run' || mode === 'push', amp = mode === 'run' ? .7 : moving ? .45 : 0;
  if (p.kind === 'person') { p.legs[0].rotation.z = c * amp; p.legs[1].rotation.z = -c * amp; }
  else p.legs.forEach((l, i) => l.rotation.z = (i === 0 || i === 3 ? 1 : -1) * c * (moving ? .5 : 0));
  p.body.position.y = moving ? Math.abs(c) * .005 : 0;
  p.body.rotation.z = mode === 'run' ? -.12 : mode === 'push' ? -.2 : moving ? c * .05 : 0;
  if (!p.arms.length) return;
  const [back, front] = p.arms;
  back.rotation.z = -c * amp * 1.1; front.rotation.z = c * amp * 1.1;
  if (mode === 'idle') { back.rotation.z = .05 * osc(ts, 1.1, ph); front.rotation.z = -.05 * osc(ts, .9, ph + 1); }
  if (mode === 'cheer') { const k = .5 + .5 * c2; back.rotation.z = 2.4 + .4 * k; front.rotation.z = 2.7 - .5 * k; p.body.position.y = Math.max(0, c2) * .012; }
  if (mode === 'wave') { back.rotation.z = 0; front.rotation.z = 2.6 + .35 * osc(ts, 14, ph); }
  if (mode === 'push') { back.rotation.z = front.rotation.z = 1.4; }
  if (mode === 'point') { front.rotation.z = 1.55; back.rotation.z = 0; }
  if (mode === 'sit') { p.legs.forEach(l => l.rotation.z = 1.5); p.body.position.y = -.045; }
}
// acteur : pantin qui se dresse à t0 puis suit des images-clés [[t, [x, z]], ...].
// La pose se déduit de la vitesse (idle / walk / run) ; pose(t, auto) peut la forcer ; face(t) → [x, z] point regardé à l'arrêt.
export function actor(p, keys, t0, { pose, face, ph = R(0, 6), yAt = groundAt, parent = world } = {}) {
  parent.add(p.g);
  const pos = track(keys, x => x);
  onUpdate(t => {
    const a = life(t, t0, t0 + .6); p.g.visible = a > 0;
    // trajectoire en temps continu (la caméra la suit : à 12 i/s elle sauterait à l'écran) ;
    // seuls les gestes (jambes, bras) restent en stop-motion, dans posePuppet
    const q0 = pos(t), q1 = pos(t + .1), vx = q1[0] - q0[0], vz = q1[1] - q0[1], v = Math.hypot(vx, vz) / .1;
    p.g.position.set(q0[0], yAt(q0[0], q0[1]), q0[1]);
    p.g.scale.y = Math.max(.01, spring(a, 5, 12)) * p.s;
    let m = v > .35 ? 'run' : v > .02 ? 'walk' : 'idle';
    if (pose) m = pose(t, m) || m;
    if (v > .02) p.g.rotation.y = -Math.atan2(vz, vx);
    else if (face) { const [fx, fz] = face(t); p.g.rotation.y = -Math.atan2(fz - q0[1], fx - q0[0]); }
    posePuppet(p, t, m, ph);
  });
  return p;
}

// ================================================================ lumières
export const lights = {
  hemi: new THREE.HemisphereLight(0xdbe6ff, 0x3b2a1e, 0),
  key: new THREE.DirectionalLight(0xfff0db, 0),
  rim: new THREE.DirectionalLight(0xbcd4ff, 0),
  spot: new THREE.SpotLight(0xffeedd, 0, 0, .40, .85, 0),
};
{
  const { key, spot, rim } = lights;
  key.position.set(-5, 8.5, 6.5); key.castShadow = true; key.shadow.mapSize.set(4096, 4096);
  Object.assign(key.shadow.camera, { left: -7.6, right: 7.6, top: 7.6, bottom: -7.6, near: .5, far: 34 });
  key.shadow.bias = -0.0002; key.shadow.normalBias = 0.006; key.shadow.radius = 2.5; key.shadow.blurSamples = 12;
  rim.position.set(4, 5, -7);
  spot.position.set(4.5, 8.5, 4.5); spot.castShadow = true; spot.shadow.mapSize.set(2048, 2048); spot.shadow.bias = -0.0004; spot.shadow.normalBias = .01; spot.shadow.radius = 4;
  Object.values(lights).forEach(l => scene.add(l)); scene.add(spot.target);
}
// ambiance : un projecteur dans le noir tant que le livre est fermé, la lumière du jour une fois le monde construit.
// LOOK se règle dans scene.js ; run({ look: t => ({...}) }) peut surcharger à chaque instant (orage, crépuscule, nuit).
export const LOOK = { key: '#fff0db', keyDir: [-5, 8.5, 6.5], hemi: '#dbe6ff', rim: '#bcd4ff', bg: '#14100d', keyI: 4.2, hemiI: .38, rimI: .9, glow: 0, spotI: 5.2 };
// jour : se lève avec la double page, baisse quand la page presse le décor (lumière de lecture pour l'épilogue), s'éteint à la fermeture
export const dayAmount = t => smooth(prog(t, TL.spread[0] + .3, TL.spread[1] + .6)) * (1 - .6 * smooth(prog(t, TL.press[0] + 1.6, TL.press[1] + .3)) - .4 * smooth(prog(t, TL.close[0], TL.close[0] + 1.6)));
// le projecteur suit ce qu'on lit : le livre fermé, la double page qui s'ouvre, puis l'épilogue
const spotAim = t => {
  const a = smooth(prog(t, TL.spread[0], TL.spread[1])), b = smooth(prog(t, TL.press[0] + 1, TL.press[1])), c = smooth(prog(t, TL.close[0] + .4, TL.close[1]));
  const e = Math.max(0, b - c), o = Math.max(0, a - Math.max(b, c));
  return [0, .2 + 1.0 * o + 3.0 * e, -.4 - 1.2 * o - 3.4 * e];
};
function updateLook(t, extra) {
  const L = { ...LOOK, ...(extra || {}) }, { key, spot, rim, hemi } = lights, day = dayAmount(t);
  spot.intensity = L.spotI * (1 - .85 * day);
  spot.target.position.set(...spotAim(t)); spot.angle = .66;
  key.intensity = L.keyI * day; key.color.set(L.key); key.position.set(...L.keyDir);
  rim.intensity = L.rimI * day; rim.color.set(L.rim);
  hemi.intensity = .07 * (1 - day) + L.hemiI * day; hemi.color.set(L.hemi);
  scene.background.set(0x000000).lerp(new THREE.Color(L.bg), day);
  glowMats.forEach(m => m.emissiveIntensity = L.glow * day);
}

// ================================================================ post-production
const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
const composer = new EffectComposer(renderer, rt);
composer.addPass(new RenderPass(scene, camera));
const gtao = new GTAOPass(scene, camera, W, H);
gtao.updateGtaoMaterial({ radius: .18, distanceExponent: 1.5, thickness: 1, scale: 1.2, samples: 16, distanceFallOff: 1 });
gtao.blendIntensity = .9;
if (!params.has('nogtao')) composer.addPass(gtao);
composer.addPass(new ShaderPass({ uniforms: { tDiffuse: { value: null } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: 'uniform sampler2D tDiffuse; varying vec2 vUv; void main(){ vec4 c=texture2D(tDiffuse,vUv); if(any(isnan(c))||any(isinf(c.rgb))) c=vec4(0.,0.,0.,1.); gl_FragColor=vec4(clamp(c.rgb,0.,40.),c.a); }' }));
export const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), .3, .45, 1.6);
if (!params.has('nobloom')) composer.addPass(bloom);
export const bokeh = new BokehPass(scene, camera, { focus: 5, aperture: .0035, maxblur: .006 });
if (!params.has('nobokeh')) composer.addPass(bokeh);
composer.addPass(new OutputPass());
export const finish = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, time: { value: 0 }, res: { value: new THREE.Vector2(W, H) } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float time; uniform vec2 res; varying vec2 vUv;
    float hash(vec2 p){ p=fract(p*vec2(443.897,441.423)); p+=dot(p,p.yx+19.19); return fract((p.x+p.y)*p.x); }
    void main(){ vec4 c=texture2D(tDiffuse,vUv); vec2 d=vUv-.5; d.x*=res.x/res.y;
      c.rgb*=mix(.55,1.,smoothstep(1.15,.35,length(d)));
      c.rgb+=(hash(floor(vUv*res/1.5)+fract(time*7.13)*vec2(91.7,37.3))-.5)*.035*(1.-.5*dot(c.rgb,vec3(.33)));
      gl_FragColor=c; }`,
});
composer.addPass(finish);

// ================================================================ caméra : boucle fermée d'images-clés [t, [x,y,z], [tx,ty,tz]]
export function cameraLoop(keys) {
  const D = TL.D, n = keys.length;
  const get = i => { const k = mod(i, n), w = Math.floor(i / n), e = keys[k]; return { t: e[0] + w * D, p: e[1], q: e[2] }; };
  return t => {
    t = mod(t, D);
    let i = -1; for (let j = 0; j < n; j++) if (keys[j][0] <= t) i = j;
    const a = get(i - 1), b = get(i), c = get(i + 1), d = get(i + 2);
    const dt = c.t - b.t, u = clamp((t - b.t) / dt), u2 = u * u, u3 = u2 * u;
    const h = f => [0, 1, 2].map(j => {
      const m0 = (c[f][j] - a[f][j]) / (c.t - a.t) * dt * .8, m1 = (d[f][j] - b[f][j]) / (d.t - b.t) * dt * .8;
      return (2 * u3 - 3 * u2 + 1) * b[f][j] + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * c[f][j] + (u3 - u2) * m1;
    });
    return { p: h('p'), q: h('q') };
  };
}

function resize() {
  if (CAPTURE) return;
  renderer.setSize(innerWidth, innerHeight); composer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); finish.uniforms.res.value.set(innerWidth, innerHeight);
}

// ================================================================ lecteur + caméra libre
// run({ title, subtitle, camera: [[t, [pos], [cible]], ...], look: t => ({ ...surcharges de LOOK }), aperture })
export function run(cfg) {
  const D = TL.D, camFn = cameraLoop(cfg.camera);
  scene.traverse(o => { if (o.isMesh && !o.userData.noShadow) { o.castShadow = true; o.receiveShadow = true; } else if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
  // ---- repli du monde dans le livre (voir foldWorldIntoBook)
  const updateFold = BOOK.built ? foldWorldIntoBook() : () => {};
  const free = { on: false, controls: null, keys: new Set() };
  function updateCamera(t) {
    if (free.on) return camera.position.distanceTo(free.controls.target);
    const { p, q } = camFn(t);
    camera.position.set(p[0] + .006 * osc(t, .9), p[1] + .005 * osc(t, 1.3, 1), p[2]);     // respiration de caméra tenue
    camera.lookAt(...q);
    const ov = params.get('cam');
    if (ov) { const c = ov.split(',').map(Number); camera.position.set(c[0], c[1], c[2]); camera.lookAt(c[3], c[4], c[5]); return Math.hypot(c[0] - c[3], c[1] - c[4], c[2] - c[5]); }
    return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
  }
  function renderAt(t) {
    t = mod(t, D);
    for (const f of updaters) f(t);
    updateFold(t);
    updateLook(t, cfg.look?.(t));
    const dist = updateCamera(t);
    bokeh.uniforms.focus.value = dist;
    bokeh.uniforms.aperture.value = (cfg.aperture ?? .0035) * clamp(2.2 / dist, .35, 1.5);
    finish.uniforms.time.value = t;
    composer.render();
  }
  // ---- audit des apparitions : une pièce posée dans world sans life() ni bâtisseur est visible dès l'ouverture
  // du livre (elle flotte au-dessus de la page avant que le monde ne se construise). On simule la chronologie
  // sans rendre d'image et on liste toute pièce en relief déjà visible au début de la double page.
  function auditAppearances({ at = Math.min(TL.build[0], TL.spread[1]) - .02, minTop = .06, minSize = .004 } = {}) {
    const box = new THREE.Box3(), size = new THREE.Vector3(), sc = new THREE.Vector3(), out = [];
    for (const f of updaters) f(at); updateFold(at);
    world.updateMatrixWorld(true);
    world.children.forEach((child, idx) => {
      let panel = false; child.traverse(o => { if (o.userData.onPanel) panel = true; });
      if (panel || child.userData.noFold) return;
      child.traverseVisible(o => {
        if (!o.isMesh || o.userData.noAudit) return;
        let p = o, on = false; while (p && p !== world) { if (p.userData.onPanel) on = true; p = p.parent; }
        if (on) return;
        o.getWorldScale(sc); if (Math.min(Math.abs(sc.x), Math.abs(sc.y), Math.abs(sc.z)) < .05) return;   // encore « écrasée » par son apparition
        const m = Array.isArray(o.material) ? o.material[0] : o.material;
        if (m && (m.opacity === 0 || m.visible === false)) return;
        box.setFromObject(o); box.getSize(size);
        if (box.max.y < minTop || Math.max(size.x, size.y, size.z) < minSize) return;
        out.push({ worldChild: idx, name: o.name || child.name || '', color: m?.color ? '#' + m.color.getHexString() : '', top: +box.max.y.toFixed(3),
          center: box.getCenter(new THREE.Vector3()).toArray().map(v => +v.toFixed(2)), size: size.toArray().map(v => +v.toFixed(3)) });
      });
    });
    return { at, count: out.length, items: out };
  }
  window.auditAppearances = auditAppearances;
  // couverture à plat, pour l'étagère : couleur, masque d'or (G = rugosité, B = métal) et relief, réduits à w pixels de large
  window.exportCover = (w = 1024) => Object.fromEntries(Object.entries(BOOK.coverCanvases || {}).map(([k, cv]) => {
    const c = document.createElement('canvas'); c.width = w; c.height = Math.round(w * cv.height / cv.width);
    c.getContext('2d').drawImage(cv, 0, 0, c.width, c.height);
    return [k, c.toDataURL(k === 'couleur' ? 'image/jpeg' : 'image/png', .9)];
  }));
  window.renderAt = renderAt; window.DURATION = D; window.camAt = t => camFn(t); window.ready = true;
  if (!CAPTURE) setTimeout(() => {
    const r = auditAppearances(); renderAt(0);
    if (r.count) console.warn(`⚠ ${r.count} pièce(s) visible(s) avant la construction (t = ${r.at.toFixed(2)} s) : enveloppe-les dans life() / un bâtisseur`, r.items);
  }, 0);
  if (CAPTURE) return;
  const fixed = params.get('t');
  if (fixed !== null) { renderAt(+fixed); return; }

  addEventListener('resize', resize); resize();
  const css = document.createElement('style');
  css.textContent = `
  .pw-ui{position:fixed;left:0;right:0;bottom:0;display:flex;gap:10px;align-items:center;padding:10px 16px;background:linear-gradient(transparent,rgba(0,0,0,.75));color:#eee;font:13px system-ui;opacity:.3;transition:opacity .3s}
  .pw-ui:hover{opacity:1} .pw-ui button{background:rgba(255,255,255,.06);border:1px solid #777;color:#eee;border-radius:5px;cursor:pointer;padding:3px 10px;font:inherit}
  .pw-bib{color:#e3c48a;text-decoration:none;font:italic 14px Georgia,serif;white-space:nowrap;padding-right:6px} .pw-bib:hover{color:#f6dfa6}
  .pw-ui input{flex:1;accent-color:#e3c48a} .pw-tc{width:96px;text-align:right;font-variant-numeric:tabular-nums}
  .pw-title{position:fixed;top:18px;left:22px;color:#f3e7cf;font:600 22px Georgia,serif;text-shadow:0 2px 8px #000;pointer-events:none;transition:opacity .6s}
  .pw-title small{display:block;font:italic 15px Georgia,serif;opacity:.8;margin-top:3px}
  .pw-help{position:fixed;top:18px;right:18px;color:#ddd;font:12px/1.6 system-ui;background:rgba(0,0,0,.5);padding:9px 12px;border-radius:7px;pointer-events:none;display:none}
  .pw-hidden{opacity:0!important;pointer-events:none}`;
  document.head.appendChild(css);
  const title = document.createElement('div'); title.className = 'pw-title';
  title.innerHTML = `${cfg.title || ''}<small>${cfg.subtitle || ''}</small>`; document.body.appendChild(title);
  const ui = document.createElement('div'); ui.className = 'pw-ui';
  ui.innerHTML = `<a class="pw-bib" href="../../" title="Retour à la bibliothèque">← Bibliothèque</a><button id="pp">❚❚</button><input id="sc" type="range" min="0" max="${D}" step="0.01" value="0"><span class="pw-tc" id="tc"></span><button id="fb"></button><span id="fps" style="width:54px;color:#999"></span>`;
  document.body.appendChild(ui);
  const help = document.createElement('div'); help.className = 'pw-help';
  help.innerHTML = '<b>Caméra libre</b><br>glisser : tourner · clic droit : déplacer · molette : zoom<br>Z Q S D / W A S D : se déplacer · R / F : monter / descendre · Maj : vite<br>clic sur un objet : centrer et faire la mise au point<br>Espace : pause · ← → : ±1 s · H : masquer l\'interface<br>C : revenir au film';
  document.body.appendChild(help);
  const $ = id => ui.querySelector('#' + id);
  let t = 0, playing = true, last = performance.now(), frames = 0, fpsT = last, hidden = false;
  const setPlaying = p => { playing = p; $('pp').textContent = p ? '❚❚' : '▶'; };
  $('pp').onclick = () => setPlaying(!playing);
  $('sc').oninput = () => { t = +$('sc').value; };
  const controls = new OrbitControls(camera, renderer.domElement);
  Object.assign(controls, { enabled: false, enableDamping: true, dampingFactor: .08, minDistance: .12, maxDistance: 16, maxPolarAngle: Math.PI * .495, zoomSpeed: .8, screenSpacePanning: false });
  free.controls = controls;
  const setFree = on => {
    free.on = on; controls.enabled = on; $('fb').textContent = on ? '🎬 Film (C)' : '🎥 Caméra libre (C)';
    help.style.display = on && !hidden ? 'block' : 'none';
    if (on) { const { q } = camFn(t); controls.target.set(...q); controls.update(); }
  };
  setFree(false);
  $('fb').onclick = () => setFree(!free.on);
  addEventListener('keydown', e => {
    if (e.code === 'Space') { setPlaying(!playing); e.preventDefault(); }
    if (e.code === 'ArrowRight') t = mod(t + (e.shiftKey ? 5 : 1), D);
    if (e.code === 'ArrowLeft') t = mod(t - (e.shiftKey ? 5 : 1), D);
    if (e.code === 'KeyC') setFree(!free.on);
    if (e.code === 'KeyH') { hidden = !hidden; [ui, title].forEach(el => el.classList.toggle('pw-hidden', hidden)); help.style.display = free.on && !hidden ? 'block' : 'none'; }
    free.keys.add(e.code); if (e.shiftKey) free.keys.add('Shift');
  });
  addEventListener('keyup', e => { free.keys.delete(e.code); if (!e.shiftKey) free.keys.delete('Shift'); });
  addEventListener('blur', () => free.keys.clear());
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(); let downAt = null;
  renderer.domElement.addEventListener('pointerdown', e => { downAt = [e.clientX, e.clientY]; });
  renderer.domElement.addEventListener('pointerup', e => {
    if (!free.on || !downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 4) return;
    ndc.set(e.clientX / innerWidth * 2 - 1, -e.clientY / innerHeight * 2 + 1); ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(scene.children, true).find(h => { let o = h.object; while (o) { if (!o.visible) return false; o = o.parent; } return true; });
    if (hit) { controls.target.copy(hit.point); controls.update(); }
  });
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
    if (!move.lengthSq()) return;
    move.normalize().multiplyScalar(dt * clamp(camera.position.distanceTo(controls.target) * .3, .25, 1.6) * (k.has('Shift') ? 3 : 1));
    camera.position.add(move); controls.target.add(move);
  };
  const loop = now => {
    const dt = Math.min(.1, (now - last) / 1000); last = now;
    if (free.on) { flyStep(dt); controls.update(); camera.position.y = Math.max(.03, camera.position.y); }
    if (playing) t = mod(t + dt, D);
    renderAt(t);
    $('sc').value = t; $('tc').textContent = `${t.toFixed(1)} / ${D} s ↻`;
    frames++; if (now - fpsT > 1000) { $('fps').textContent = frames + ' fps'; frames = 0; fpsT = now; }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
