// L'envers du décor : l'établi du maquettiste, où les pièces de papier des dioramas sont posées hors de leur scène.
// Un plateau par livre (tapis de découpe, chevalets étiquetés, l'affiche du livre épinglée au liège avec ses patrons),
// les grandes pièces au fond, les petites devant. Survol : la pièce se soulève ; clic : on l'examine sous la lampe.
// Comme l'étagère, cette page n'exécute jamais le code d'un diorama : elle lit les fiches et les fichiers .glb que
// ./diorama coulisses <nom> a exportés (dioramas/<nom>/coulisses/). Le grain du papier, absent des .glb, est refait ici.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { L, t as TL, tr, LANGUES, changerLangue } from './langues.js';
import { poignee, feuilletBas, hauteurFeuillet } from './feuillet.js';
import { banc, mesure, Lampes, Flux, liberer, LEGER, TACTILE, alleger } from './socle.js';

const C = {
  fr: { titrePage: 'L’envers du décor — dioramas en papier', marque: 'Dioramas en papier', titre: 'L’envers du décor', retour: '← La bibliothèque',
    compte: (p, l) => `${p} pièce${p > 1 ? 's' : ''} sortie${p > 1 ? 's' : ''} de ${l} livre${l > 1 ? 's' : ''}`,
    pied: 'Survolez une pièce pour la nommer · cliquez pour l’examiner · molette ou flèches pour longer l’établi',
    piedTactile: 'Touchez une pièce pour l’examiner · glissez de côté pour longer l’établi',
    touchesTactile: 'Un doigt : tourner · deux doigts : approcher',
    chargement: 'On allume l’atelier…', charge: (n, k) => `On déballe les pièces… ${k} / ${n}`, pose: 'On dispose l’établi…',
    pieces: n => `${n} pièce${n > 1 ? 's' : ''}`, livres: n => `${n} livre${n > 1 ? 's' : ''}`, chercher: 'Chercher un livre, une pièce…', livre: 'Livre', taille: 'Taille', posee: 'Posée à', page: 'Double page',
    voir: 'La voir dans son livre', reposer: 'La reposer', touches: 'Glisser pour tourner · molette pour approcher · ← → pièce voisine · Échap pour reposer',
    precedente: 'Pièce précédente', suivante: 'Pièce suivante', sommaire: 'Les plateaux', fermer: 'Fermer', plateauPrec: 'Plateau précédent', plateauSuiv: 'Plateau suivant', sur: (i, n) => `${i} / ${n}`, cm: v => `${v} cm de haut (à l’échelle du livre)`, reduite: n => `réduite au 1/${n}`, reduiteLong: n => `posée ici réduite au 1/${n} : elle ne tiendrait pas sur l’établi`, s: v => `${v} s de la scène`,
    vide: 'Aucune pièce sur l’établi pour l’instant.<br>Balise des pièces dans un scene.js (<code>obj.userData.coulisses = { nom, note }</code>),<br>puis lance <code>./diorama coulisses &lt;nom&gt;</code>.' },
  en: { titrePage: 'Behind the scenes — paper dioramas', marque: 'Paper dioramas', titre: 'Behind the scenes', retour: '← The library',
    compte: (p, l) => `${p} piece${p > 1 ? 's' : ''} taken out of ${l} book${l > 1 ? 's' : ''}`,
    pied: 'Hover a piece to name it · click to examine it · scroll or arrow keys to walk along the bench',
    piedTactile: 'Tap a piece to examine it · swipe sideways to walk along the bench',
    touchesTactile: 'One finger: turn · two fingers: zoom',
    chargement: 'Switching on the workshop…', charge: (n, k) => `Unpacking the pieces… ${k} / ${n}`, pose: 'Laying out the bench…',
    pieces: n => `${n} piece${n > 1 ? 's' : ''}`, livres: n => `${n} book${n > 1 ? 's' : ''}`, chercher: 'Search a book, a piece…', livre: 'Book', taille: 'Size', posee: 'Posed at', page: 'Spread',
    voir: 'See it in its book', reposer: 'Put it down', touches: 'Drag to turn · scroll to zoom · ← → next piece · Esc to put down',
    precedente: 'Previous piece', suivante: 'Next piece', sommaire: 'The benches', fermer: 'Close', plateauPrec: 'Previous bench', plateauSuiv: 'Next bench', sur: (i, n) => `${i} / ${n}`, cm: v => `${v} cm tall (at the book’s scale)`, reduite: n => `scaled 1:${n}`, reduiteLong: n => `shown here at 1:${n}: it would not fit on the bench`, s: v => `${v} s into the scene`,
    vide: 'No pieces on the bench yet.<br>Tag pieces in a scene.js (<code>obj.userData.coulisses = { nom, note }</code>),<br>then run <code>./diorama coulisses &lt;name&gt;</code>.' },
}[L];

// ---------------------------------------------------------------- outils
function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const SERIF = "'Iowan Old Style', 'Palatino Linotype', Palatino, 'Book Antiqua', Georgia, serif";
function canvas(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return { cv, c: cv.getContext('2d'), w, h }; }
function tex(cv, { srgb = true, repeat = null } = {}) {
  const t = new THREE.CanvasTexture(cv); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}
const loadTex = url => new Promise(res => new THREE.TextureLoader().load(url, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; res(t); }, undefined, () => res(null)));
const speckle = (c, w, h, n, rnd, a = .05) => { for (let i = 0; i < n; i++) { c.fillStyle = `rgba(${rnd() < .5 ? '255,255,255' : '0,0,0'},${a * (.4 + rnd())})`; c.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 2); } };

// ---------------------------------------------------------------- le grain du papier (celui du moteur, en plus léger)
const FIB = (() => {
  const S = 512, rnd = mulberry32(99), h = new Float32Array(S * S), sm = x => x * x * (3 - 2 * x);
  for (const [cells, amp] of [[6, .45], [24, .25], [96, .14]]) {
    const g = new Float32Array(cells * cells).map(() => rnd());
    for (let y = 0; y < S; y++) { const fy = y / S * cells, iy = Math.floor(fy), ty = sm(fy - iy);
      for (let x = 0; x < S; x++) { const fx = x / S * cells, ix = Math.floor(fx), tx = sm(fx - ix);
        const a = g[(iy % cells) * cells + ix % cells], b = g[(iy % cells) * cells + (ix + 1) % cells], c = g[((iy + 1) % cells) * cells + ix % cells], d = g[((iy + 1) % cells) * cells + (ix + 1) % cells];
        h[y * S + x] += amp * lerp(lerp(a, b, tx), lerp(c, d, tx), ty); } }
  }
  const { cv, c } = canvas(S, S); c.fillStyle = '#808080'; c.fillRect(0, 0, S, S); c.lineCap = 'round';
  for (let i = 0; i < 3000; i++) { const x0 = rnd() * S, y0 = rnd() * S, an = rnd() * 6.283, len = 5 + rnd() * 30;
    c.strokeStyle = rnd() < .55 ? `rgba(255,255,255,${.05 + rnd() * .12})` : `rgba(0,0,0,${.04 + rnd() * .09})`; c.lineWidth = .5 + rnd();
    for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { c.beginPath(); c.moveTo(x0 + ox, y0 + oy); c.quadraticCurveTo(x0 + ox + Math.cos(an) * len * .5 + (rnd() - .5) * 8, y0 + oy + Math.sin(an) * len * .5, x0 + ox + Math.cos(an) * len, y0 + oy + Math.sin(an) * len); c.stroke(); } }
  const fd = c.getImageData(0, 0, S, S).data;
  for (let i = 0; i < S * S; i++) h[i] += (fd[i * 4] - 128) / 128 * .55;
  let mn = 1e9, mx = -1e9; for (const v of h) { mn = Math.min(mn, v); mx = Math.max(mx, v); }
  const nD = new Uint8Array(S * S * 4), aD = new Uint8Array(S * S * 4);
  for (let i = 0; i < S * S; i++) h[i] = (h[i] - mn) / (mx - mn);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = y * S + x;
    const nx = (h[y * S + (x + S - 1) % S] - h[y * S + (x + 1) % S]) * 3.2, ny = (h[((y + S - 1) % S) * S + x] - h[((y + 1) % S) * S + x]) * 3.2, n = Math.hypot(nx, ny, 1);
    nD.set([(nx / n * .5 + .5) * 255, (ny / n * .5 + .5) * 255, (1 / n * .5 + .5) * 255, 255], i * 4);
    const v = (.86 + .14 * h[i]) * 255; aD.set([v, v * .995, v * .985, 255], i * 4); }
  const mk = (d, srgb) => { const t = new THREE.DataTexture(d, S, S, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(.9, .9);
    t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
  return { albedo: mk(aD, true), normal: mk(nD, false) };
})();
// même double lecture du grain que paperDetail() du moteur
function paperDetail(m) {
  m.customProgramCacheKey = () => 'paper-detail';
  m.onBeforeCompile = sh => {
    sh.fragmentShader = sh.fragmentShader
      .replace('vec4 sampledDiffuseColor = texture2D( map, vMapUv );', `vec4 sampledDiffuseColor = texture2D( map, vMapUv );
        float pdFine = texture2D( map, vMapUv * 5.3 + vec2( .37, .11 ) ).r; float pdMacro = texture2D( map, vMapUv * .21 + vec2( .7, .3 ) ).r;
        sampledDiffuseColor.rgb *= ( .62 + .4 * pdFine ) * ( .9 + .12 * pdMacro );`)
      .replace('vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;', `vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
        vec3 mapD = texture2D( normalMap, vNormalMapUv * 5.3 + vec2( .37, .11 ) ).xyz * 2.0 - 1.0;
        vec3 mapM = texture2D( normalMap, vNormalMapUv * .23 + vec2( .13, .51 ) ).xyz * 2.0 - 1.0;
        mapN = vec3( mapN.xy + mapD.xy * .85 + mapM.xy * 1.6, mapN.z );`);
  };
  return m;
}
const sansGrain = m => { m.onBeforeCompile = () => {}; m.customProgramCacheKey = () => 'papier-imprime'; return m; };
const paper = (color, o = {}) => paperDetail(new THREE.MeshPhysicalMaterial({ color, map: FIB.albedo, normalMap: FIB.normal, normalScale: new THREE.Vector2(.8, .8),
  roughness: .9, sheen: .35, sheenRoughness: .7, sheenColor: new THREE.Color(0xfff6e8), side: THREE.DoubleSide, ...o }));
// une pièce exportée : on lui rend son grain (les .glb ne portent que la couleur).
// Une pièce posée en réduction (k < 1) garde un grain de vraie taille : la texture se répète k fois moins.
const fibres = new Map();
const fibresA = k => { if (k === 1) return FIB; if (!fibres.has(k)) { const c = t => { const x = t.clone(); x.repeat.multiplyScalar(k); PARTAGE.add(x); return x; }; fibres.set(k, { albedo: c(FIB.albedo), normal: c(FIB.normal) }); } return fibres.get(k); };
function habiller(m, k = 1) {
  if (m.userData.papier) {
    let detail = false; const F = fibresA(k);
    if (!m.map) { m.map = F.albedo; detail = true; }
    if (!m.normalMap) { m.normalMap = F.normal; m.normalScale = new THREE.Vector2(.8, .8); }
    if (detail) paperDetail(m);
    if ('sheen' in m && !m.sheen) { m.sheen = .35; m.sheenRoughness = .7; m.sheenColor = new THREE.Color(0xfff6e8); }
    else if (m.sheen) m.sheen = m.userData.sheen ?? .35;     // glTF perd l'intensité du lustre (le chargeur met 1 : un voile blanc sur les couleurs)
  }
  if (m.userData.lueur) m.emissiveIntensity = .7;
  m.side = THREE.DoubleSide; m.needsUpdate = true;
}

// ---------------------------------------------------------------- matières de l'atelier
function woodMat(seed, repeat) {
  const { cv, c, w, h } = canvas(1024, 256), rnd = mulberry32(seed);
  c.fillStyle = '#5a3a22'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) { const o = rnd() * h, amp = 2 + rnd() * 8, f = .003 + rnd() * .008, ph = rnd() * 6;
    c.strokeStyle = `rgba(${rnd() < .6 ? '25,10,3' : '150,100,60'},${.08 + rnd() * .16})`; c.lineWidth = .6 + rnd() * 2.4; c.beginPath();
    for (let s = 0; s <= w; s += 6) { const v = o + amp * Math.sin(s * f + ph); s ? c.lineTo(s, v) : c.moveTo(s, v); } c.stroke(); }
  // l'établi a vécu : taches de colle, traits de crayon, entailles de scalpel
  for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(230,220,190,${.05 + rnd() * .08})`; c.beginPath(); c.ellipse(rnd() * w, rnd() * h, 3 + rnd() * 14, 2 + rnd() * 8, rnd() * 3, 0, 7); c.fill(); }
  for (let i = 0; i < 40; i++) { c.strokeStyle = `rgba(20,10,5,${.15 + rnd() * .2})`; c.lineWidth = .7; c.beginPath(); const x = rnd() * w, y = rnd() * h, a = rnd() * 6; c.moveTo(x, y); c.lineTo(x + Math.cos(a) * (10 + rnd() * 50), y + Math.sin(a) * (4 + rnd() * 10)); c.stroke(); }
  speckle(c, w, h, 4000, rnd, .05);
  const map = tex(cv, { repeat });
  return new THREE.MeshPhysicalMaterial({ map, roughness: .62, clearcoat: .2, clearcoatRoughness: .6, bumpMap: map, bumpScale: .5 });
}
function corkMat(L) {
  const { cv, c, w, h } = canvas(512, 512), rnd = mulberry32(31);
  c.fillStyle = '#9a7048'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) { const s = .6 + rnd() * 2.4; c.fillStyle = `rgba(${rnd() < .5 ? '60,35,15' : '200,160,110'},${.12 + rnd() * .3})`; c.beginPath(); c.ellipse(rnd() * w, rnd() * h, s, s * (.5 + rnd() * .6), rnd() * 3, 0, 7); c.fill(); }
  for (let i = 0; i < 60; i++) { c.fillStyle = 'rgba(30,15,5,.6)'; c.beginPath(); c.arc(rnd() * w, rnd() * h, .8, 0, 7); c.fill(); }   // anciens trous d'épingle
  const map = tex(cv, { repeat: [L / 1.1, 1] });
  return new THREE.MeshStandardMaterial({ map, roughness: 1, bumpMap: map, bumpScale: 1.2 });
}
function wallMat(L) {
  const { cv, c, w, h } = canvas(512, 512), rnd = mulberry32(7);
  c.fillStyle = '#2b231c'; c.fillRect(0, 0, w, h); speckle(c, w, h, 14000, rnd, .05);
  return new THREE.MeshStandardMaterial({ map: tex(cv, { repeat: [(L + 8) / 2.5, 2] }), roughness: .95 });
}
// tapis de découpe : vert, quadrillé ; un carreau de 0,8 × 0,8 qui se répète sur tous les plateaux
function matMat() {
  const S = 256, { cv, c } = canvas(S, S), rnd = mulberry32(hash('tapis')), n = 20, step = S / n;
  c.fillStyle = '#2f5a49'; c.fillRect(0, 0, S, S);
  for (let i = 0; i < n; i++) { c.fillStyle = i % 5 ? 'rgba(220,240,225,.07)' : 'rgba(230,245,230,.17)'; const w = i % 5 ? 1 : 1.6; c.fillRect(i * step, 0, w, S); c.fillRect(0, i * step, S, w); }
  for (let i = 0; i < 40; i++) { c.strokeStyle = `rgba(200,225,210,${.05 + rnd() * .1})`; c.lineWidth = .6; c.beginPath(); const x = rnd() * S, y = rnd() * S, a = rnd() * 6; c.moveTo(x, y); c.lineTo(x + Math.cos(a) * (8 + rnd() * 40), y + Math.sin(a) * (8 + rnd() * 40)); c.stroke(); }   // traits de lame
  speckle(c, S, S, 800, rnd, .04);
  return new THREE.MeshStandardMaterial({ map: tex(cv, { repeat: [1, 1] }), roughness: .8 });
}
const brass = new THREE.MeshPhysicalMaterial({ color: '#c9a050', metalness: 1, roughness: .3, clearcoat: .3 });
const steel = new THREE.MeshPhysicalMaterial({ color: '#c8ccd0', metalness: 1, roughness: .25 });
const kraft = '#c8a878';

// ---------------------------------------------------------------- textes sur papier
function fitText(c, txt, maxW, size, style = 'italic') {
  let s = size; do { c.font = `${style} ${s}px ${SERIF}`; s -= 2; } while (c.measureText(txt).width > maxW && s > 12); return s + 2;
}
function wrap(c, txt, maxW) { const out = []; let line = ''; for (const w of txt.split(' ')) { const t = line ? line + ' ' + w : w; if (c.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; } out.push(line); return out; }
// chevalet : carte kraft pliée, le nom de la pièce et son numéro
function chevalet(nom, num, k = 1) {
  const { cv, c, w, h } = canvas(640, 220), rnd = mulberry32(hash(nom));
  c.fillStyle = kraft; c.fillRect(0, 0, w, h); speckle(c, w, h, 5000, rnd, .08);
  c.strokeStyle = 'rgba(70,40,20,.35)'; c.lineWidth = 2; c.strokeRect(14, 14, w - 28, h - 28);
  c.fillStyle = '#3a2414'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = `13px ${SERIF}`; c.fillStyle = 'rgba(58,36,20,.7)'; c.font = `italic 26px ${SERIF}`; c.fillText(`n° ${num}${k < 1 ? ` · ${C.reduite(Math.round(1 / k))}` : ''}`, w / 2, 46);
  c.fillStyle = '#2e1c10'; fitText(c, nom, w - 70, 50); const lines = wrap(c, nom, w - 70);
  if (lines.length > 1) { fitText(c, lines.reduce((a, b) => a.length > b.length ? a : b), w - 70, 40); }
  const L2 = wrap(c, nom, w - 70).slice(0, 2); L2.forEach((l, i) => c.fillText(l, w / 2, 120 + (i - (L2.length - 1) / 2) * 44));
  const W = .2, H = W * h / w, g = new THREE.Group(), a = .55;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(W, H), paper('#ffffff', { map: tex(cv), normalScale: new THREE.Vector2(.4, .4) }));
  sansGrain(face.material);                                                    // le texte garde sa netteté
  face.position.set(0, H / 2 * Math.cos(a), H / 2 * Math.sin(a)); face.rotation.x = -a; g.add(face);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(W, H), paper(kraft)); back.position.set(0, H / 2 * Math.cos(a), -H / 2 * Math.sin(a)); back.rotation.x = a; g.add(back);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}
// Polaroïd de l'affiche du livre, avec sa légende
function polaroid(img, titre, sous) {
  const { cv, c, w, h } = canvas(600, 520), rnd = mulberry32(hash(titre));
  c.fillStyle = '#f2ece0'; c.fillRect(0, 0, w, h); speckle(c, w, h, 3000, rnd, .04);
  if (img?.image) { const iw = w - 48, ih = iw * 9 / 16; c.drawImage(img.image, 24, 24, iw, ih); c.fillStyle = 'rgba(255,240,210,.08)'; c.fillRect(24, 24, iw, ih); }
  else { c.fillStyle = '#2a2420'; c.fillRect(24, 24, w - 48, (w - 48) * 9 / 16); }
  c.fillStyle = '#2a1d12'; c.textAlign = 'center'; fitText(c, titre, w - 60, 38); c.fillText(titre, w / 2, 400);
  c.fillStyle = 'rgba(42,29,18,.65)'; fitText(c, sous, w - 60, 24); c.fillText(sous, w / 2, 448);
  const W = .42, m = new THREE.Mesh(new THREE.PlaneGeometry(W, W * h / w), new THREE.MeshStandardMaterial({ map: tex(cv), roughness: .7 }));
  m.receiveShadow = true; m.castShadow = true; return m;
}
// patron : feuille de papier calque, contours découpés en trait plein et plis en pointillés, numéros de pièces
function patron(seed, couleurs) {
  const { cv, c, w, h } = canvas(420, 560), rnd = mulberry32(seed);
  c.fillStyle = '#ece4d2'; c.fillRect(0, 0, w, h); speckle(c, w, h, 3000, rnd, .05);
  c.strokeStyle = 'rgba(80,110,160,.18)'; c.lineWidth = 1; for (let y = 40; y < h; y += 22) { c.beginPath(); c.moveTo(20, y); c.lineTo(w - 20, y); c.stroke(); }
  for (let k = 0; k < 5; k++) {
    const cx = 60 + rnd() * (w - 120), cy = 60 + rnd() * (h - 120), r = 30 + rnd() * 55, n = 3 + Math.floor(rnd() * 5), pts = [];
    for (let i = 0; i < n; i++) { const a = i / n * 6.283 + rnd() * .5; pts.push([cx + Math.cos(a) * r * (.7 + rnd() * .4), cy + Math.sin(a) * r * (.7 + rnd() * .4)]); }
    c.fillStyle = couleurs[k % couleurs.length] + '55'; c.strokeStyle = '#3a2a1c'; c.lineWidth = 1.6; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); c.stroke();
    c.setLineDash([5, 4]); c.strokeStyle = 'rgba(160,40,30,.7)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(...pts[0]); c.lineTo(...pts[Math.floor(n / 2)]); c.stroke(); c.setLineDash([]);
    c.fillStyle = '#3a2a1c'; c.font = `italic 18px ${SERIF}`; c.fillText(String.fromCharCode(65 + k), cx - 5, cy + 6);
  }
  c.font = `italic 15px ${SERIF}`; c.fillStyle = 'rgba(58,42,28,.7)'; c.fillText('plier ‒ ‒ ‒   couper ——', 24, h - 22);
  const W = .3, m = new THREE.Mesh(new THREE.PlaneGeometry(W, W * h / w, 4, 6), paper('#ffffff', { map: tex(cv) }));
  sansGrain(m.material); m.receiveShadow = true; m.castShadow = true;
  const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, .008 * Math.max(0, -p.getY(i) / (W * h / w)) ** 2 * (rnd() * .5 + 1));   // le bas gondole
  m.geometry.computeVertexNormals();
  return m;
}
// enseigne de famille : bande de carton noir, lettres dorées, épinglée en haut du liège
function enseigne(nom) {
  const { cv, c, w, h } = canvas(768, 150), rnd = mulberry32(hash(nom));
  c.fillStyle = '#1f1a16'; c.fillRect(0, 0, w, h); speckle(c, w, h, 3000, rnd, .06);
  c.strokeStyle = 'rgba(216,178,92,.6)'; c.lineWidth = 3; c.strokeRect(12, 12, w - 24, h - 24);
  c.fillStyle = '#d8b25c'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `600 64px ${SERIF}`;
  const T = nom.toUpperCase(); let s = 64; while (c.measureText(T).width > w - 90 && s > 24) { s -= 4; c.font = `600 ${s}px ${SERIF}`; } c.fillText(T, w / 2, h / 2 + 4);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(.62, .62 * h / w), sansGrain(paper('#ffffff', { map: tex(cv), sheen: 0 })));
  m.castShadow = m.receiveShadow = true;
  const g = new THREE.Group(); g.add(m); for (const sx of [-.27, .27]) { const p = punaise('#d8b25c'); p.scale.setScalar(.7); p.position.set(sx, 0, .002); g.add(p); }
  return g;
}
function punaise(color) {
  const g = new THREE.Group(), m = new THREE.MeshPhysicalMaterial({ color, roughness: .35, clearcoat: .8 });
  const head = new THREE.Mesh(new THREE.CylinderGeometry(.011, .013, .008, 16), m); head.rotation.x = Math.PI / 2; head.position.z = .012; g.add(head);
  const knob = new THREE.Mesh(new THREE.CylinderGeometry(.006, .009, .012, 12), m); knob.rotation.x = Math.PI / 2; knob.position.z = .022; g.add(knob);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g;
}

// ---------------------------------------------------------------- outils de l'établi
function scalpel() {
  const g = new THREE.Group();
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(.006, .0055, .15, 8), new THREE.MeshPhysicalMaterial({ color: '#d8d4c8', metalness: .9, roughness: .4 })); handle.rotation.z = Math.PI / 2; g.add(handle);
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(.0068, .0068, .05, 12), new THREE.MeshStandardMaterial({ color: '#2b2b2b', roughness: .9 })); grip.rotation.z = Math.PI / 2; grip.position.x = .03; g.add(grip);
  const bs = new THREE.Shape(); bs.moveTo(0, 0); bs.lineTo(.03, .002); bs.lineTo(.036, -.004); bs.lineTo(0, -.006);
  const blade = new THREE.Mesh(new THREE.ExtrudeGeometry(bs, { depth: .0006, bevelEnabled: false }), steel); blade.position.set(-.09, .003, 0); blade.rotation.y = Math.PI; g.add(blade);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); g.position.y = .0068; return g;
}
function regle(L = .6) {
  const { cv, c, w, h } = canvas(1024, 64); c.fillStyle = '#b9bdc2'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#1a1a1a'; for (let i = 0; i <= 60; i++) { const x = 10 + i * (w - 20) / 60; c.fillRect(x, 0, 1.4, i % 10 ? (i % 5 ? 12 : 20) : 28); if (!(i % 10)) { c.font = '14px sans-serif'; c.fillText(String(i), x + 3, 44); } }
  const m = new THREE.Mesh(new THREE.BoxGeometry(L, .002, .032), [steel, steel, new THREE.MeshPhysicalMaterial({ map: tex(cv), metalness: .85, roughness: .35 }), steel, steel, steel]);
  m.position.y = .001; m.castShadow = m.receiveShadow = true; return m;
}
function potDeColle() {
  const g = new THREE.Group(), glass = new THREE.MeshPhysicalMaterial({ color: '#e8e4d8', roughness: .15, transmission: .6, thickness: .01, transparent: true, opacity: .9 });
  const jar = new THREE.Mesh(new THREE.CylinderGeometry(.03, .028, .055, 24, 1, true), glass); jar.position.y = .0275; g.add(jar);
  const glue = new THREE.Mesh(new THREE.CylinderGeometry(.0275, .0265, .032, 24), new THREE.MeshPhysicalMaterial({ color: '#f4efe2', roughness: .2, clearcoat: 1 })); glue.position.y = .017; g.add(glue);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(.032, .032, .012, 24), new THREE.MeshStandardMaterial({ color: '#a8352c', roughness: .5 })); lid.position.set(.07, .006, .02); g.add(lid);
  const brush = new THREE.Group(); const st = new THREE.Mesh(new THREE.CylinderGeometry(.003, .0045, .12, 8), new THREE.MeshStandardMaterial({ color: '#7a3b22', roughness: .5 })); st.position.y = .06; brush.add(st);
  const fer = new THREE.Mesh(new THREE.CylinderGeometry(.0045, .0042, .018, 10), brass); fer.position.y = -.004; brush.add(fer);
  const poil = new THREE.Mesh(new THREE.ConeGeometry(.0045, .02, 10), new THREE.MeshStandardMaterial({ color: '#d8cdb8', roughness: .9 })); poil.position.y = -.022; poil.rotation.x = Math.PI; brush.add(poil);
  brush.position.set(.005, .05, 0); brush.rotation.z = -.35; g.add(brush);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g;
}
function crayon() {
  const g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.CylinderGeometry(.0035, .0035, .14, 6), new THREE.MeshStandardMaterial({ color: '#d9a531', roughness: .6 })); b.rotation.z = Math.PI / 2; g.add(b);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(.0035, .016, 6), new THREE.MeshStandardMaterial({ color: '#e8c9a0', roughness: .8 })); tip.rotation.z = Math.PI / 2; tip.position.x = .078; g.add(tip);
  g.position.y = .0035; g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g;
}
// attaches parisiennes (le moteur en met à toutes ses articulations) et chutes de papier aux couleurs du livre
function attache() {
  const g = new THREE.Group(), hd = new THREE.Mesh(new THREE.SphereGeometry(.006, 14, 8, 0, 6.283, 0, 1.2), brass); g.add(hd);
  for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.BoxGeometry(.003, .0006, .022), brass); l.position.set(s * .0016, .0004, .012); l.rotation.y = s * .2; g.add(l); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g;
}
function chute(color, rnd) {
  const n = 4 + Math.floor(rnd() * 3), pts = [];
  for (let i = 0; i < n; i++) { const a = i / n * 6.283 + rnd() * .6, r = .02 + rnd() * .03; pts.push(new THREE.Vector2(Math.cos(a) * r * 1.6, Math.sin(a) * r)); }
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: .0015, bevelEnabled: false }), paper(color));
  m.rotation.x = -Math.PI / 2; m.position.y = .0005; m.castShadow = m.receiveShadow = true; return m;
}

// ---------------------------------------------------------------- scène
const cvs = document.getElementById('scene');
// léger (téléphone) : pas de passes d'effets, anticrénelage natif, ombres PCF simples et plus petites
const renderer = new THREE.WebGLRenderer({ canvas: cvs, antialias: LEGER, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(LEGER ? 1.25 : 1.5, devicePixelRatio)); renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = LEGER ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1;     // le rendu du moteur : les couleurs des pièces restent celles de leur livre
const scene = new THREE.Scene(); scene.background = new THREE.Color('#0b0806'); scene.fog = new THREE.Fog('#0b0806', 6, 14);
{ const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .2; }
const FOV = 30, camera = new THREE.PerspectiveCamera(FOV, innerWidth / innerHeight, .01, 40);
const composer = LEGER ? null : new EffectComposer(renderer, new THREE.WebGLRenderTarget(innerWidth, innerHeight, { type: THREE.HalfFloatType, samples: 4 }));
if (composer) {
  composer.addPass(new RenderPass(scene, camera));
  const gtao = new GTAOPass(scene, camera, innerWidth, innerHeight);
  { const setSize = gtao.setSize.bind(gtao); gtao.setSize = (w, h) => setSize(Math.ceil(w / 2), Math.ceil(h / 2)); gtao.setSize(innerWidth, innerHeight); }   // occlusion à demi-résolution gtao.updateGtaoMaterial({ radius: .12, distanceExponent: 1.4, thickness: .5, scale: 1, samples: 16 }); composer.addPass(gtao);
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), .18, .5, .93));
  composer.addPass(new OutputPass());
}
const rendre = () => composer ? composer.render() : renderer.render(scene, camera);
scene.add(new THREE.HemisphereLight('#fff1e0', '#2a1c12', .35));          // lumière à peine chaude : les couleurs des pièces restent les leurs
const fill = new THREE.DirectionalLight('#fff0dc', .35); fill.position.set(-3, 5, 6); scene.add(fill);
const controls = new OrbitControls(camera, cvs); controls.enabled = false; controls.enableDamping = true; controls.dampingFactor = .08; controls.enablePan = false; controls.autoRotateSpeed = .7;

const ui = { noir: document.getElementById('noir'), msg: document.querySelector('#noir .msg'), filet: document.querySelector('#noir .filet'),
  bulle: document.getElementById('bulle'), fiche: document.getElementById('fiche'), nav: document.getElementById('plateaux'), compte: document.getElementById('compte'), barre: document.getElementById('barre') };
function textes() {
  document.documentElement.lang = L; document.title = C.titrePage;
  for (const el of document.querySelectorAll('[data-c]')) el.textContent = C[el.dataset.c];
  for (const el of document.querySelectorAll('[data-langues]')) {
    el.innerHTML = LANGUES.map(l => `<button data-l="${l}" class="${l === L ? 'actif' : ''}" lang="${l}">${l.toUpperCase()}</button>`).join('');
    el.onclick = e => { const l = e.target.dataset?.l; if (l && l !== L) changerLangue(l); };
  }
}
if (TACTILE) document.querySelector('footer[data-c="pied"]')?.setAttribute('data-c', 'piedTactile');
textes();

// ---------------------------------------------------------------- chargement : les fiches tout de suite, les pièces plateau par plateau
// Les fiches pieces.json (quelques Ko) suffisent à disposer tout l'établi : la taille de chaque pièce y est notée.
// Les .glb, l'affiche, les chevalets et les objets posés ne se chargent que pour le plateau regardé et ses voisins ;
// tant qu'un plateau n'est pas là, ses pièces attendent emballées dans du papier kraft.
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);       // les .glb sont compressés par ./diorama coulisses
async function charger() {
  const cat = banc(await fetch('catalogue.json', { cache: 'no-cache' }).then(r => r.json()), b => b.coulisses);
  const livres = ordonner((cat.livres || []).filter(b => b.coulisses && !b.essai));
  let k = 0; ui.filet.classList.remove('indetermine');
  const fiches = await Promise.all(livres.map(b => fetch(b.coulisses + v(b)).then(r => r.ok ? r.json() : null, () => null)
    .then(f => { k++; ui.msg.textContent = C.charge(livres.length, k); ui.filet.style.setProperty('--p', k / livres.length); return f; })));
  return livres.map((b, i) => ({ b, f: fiches[i] })).filter(x => x.f?.pieces?.length);
}

// la version du livre dans l'adresse : une republication change l'adresse, le navigateur ne ressert pas l'ancienne pièce
const v = b => b.version ? `?v=${encodeURIComponent(b.version)}` : '';
// même ordre que l'étagère : par famille ; les événements par date, les autres par titre (sans l'article)
const FAMS = ['evenement', 'lieu', 'science', 'fiction'], familleDe = b => b.famille;
const cleTitre = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/^(l'|l’|le |la |les |un |une |the |a |an )/i, '').toLowerCase();
const ordonner = L => [...L].sort((a, b) => FAMS.indexOf(familleDe(a)) - FAMS.indexOf(familleDe(b))
  || (familleDe(a) === 'evenement' ? (a.annee ?? 1e9) - (b.annee ?? 1e9) : 0) || cleTitre(tr(a, 'titre')).localeCompare(cleTitre(tr(b, 'titre'))));

// ---------------------------------------------------------------- disposition de l'établi (sans rien charger)
const pieces = [], plateaux = [], sections = [];
const BACK = -.98, GAP = .14; let FRONT = 1;
const HMAX = .62, LMAX = .9;          // encombrement maximal d'une pièce sur l'établi (hauteur, emprise)
function disposer(lots) {
  let x = 0;
  for (const lot of lots) {
    // une nouvelle famille : un peu de bois nu, et son enseigne épinglée au liège
    const fam = familleDe(lot.b);
    if (sections.at(-1)?.id !== fam) { if (sections.length) x += .5; sections.push({ id: fam, x0: x, debut: plateaux.length }); }
    const items = lot.f.pieces.map((p, i) => ({ p, num: i + 1, vraie: new THREE.Vector3(...(p.taille || [.1, .1, .1])) }));
    // les pièces trop grandes pour l'établi (une tour, un navire) y sont posées en réduction : 1/2, 1/3… au plus juste
    for (const it of items) { const k = Math.min(1, HMAX / it.vraie.y, LMAX / Math.max(it.vraie.x, it.vraie.z)); it.k = k < 1 ? 1 / Math.ceil(1 / k - 1e-6) : 1; it.size = it.vraie.clone().multiplyScalar(it.k); }
    for (const it of items) it.grand = it.size.y > .22 || Math.max(it.size.x, it.size.z) > .3;
    const fond = items.filter(it => it.grand).sort((a, b) => b.size.y - a.size.y), devant = items.filter(it => !it.grand);
    // au fond, les grandes pièces, la plus haute au centre ; devant, les petites alignées avec leur chevalet
    const centre = []; fond.forEach((it, i) => i % 2 ? centre.push(it) : centre.unshift(it));
    const wF = centre.reduce((a, it) => a + it.size.x + GAP, -GAP), wD = devant.reduce((a, it) => a + Math.max(it.size.x, .21) + .05, -.05);
    const W = Math.max(wF, wD, 1.2) + .7, x0 = x, cx = x0 + W / 2;
    const dF = Math.max(0, ...centre.map(it => it.size.z)), frontF = BACK + .1 + dF;
    let px = cx - wF / 2;
    for (const it of centre) { it.pos = new THREE.Vector3(px + it.size.x / 2, 0, BACK + .1 + it.size.z / 2 + (dF - it.size.z) * .5); it.label = new THREE.Vector3(it.pos.x, 0, frontF + .07); px += it.size.x + GAP; }
    const zD = frontF + (centre.length ? .26 : 0) + .06;
    px = cx - wD / 2;
    const dD = Math.max(.07, ...devant.map(it => it.size.z)), zL = zD + dD + .07;        // les chevalets du premier rang, alignés
    for (const it of devant) { const w = Math.max(it.size.x, .21); it.pos = new THREE.Vector3(px + w / 2, 0, zD + (dD - it.size.z) * .3 + it.size.z / 2); it.label = new THREE.Vector3(it.pos.x, 0, zL); px += w + .05; }
    const zMax = Math.max(frontF + .15, devant.length ? zL + .06 : 0), pl = { lot, x0, W, cx, zMax, items: [...centre, ...devant], h: Math.max(.3, ...items.map(it => it.size.y)) };
    for (const it of pl.items) it.plateau = pl;
    pl.famille = fam; plateaux.push(pl); x += W;
  }
  return x;
}

// ce qui ne se libère jamais : matières partagées par tous les plateaux
const kraftMat = paper(kraft), ficelleMat = new THREE.MeshStandardMaterial({ color: '#cbb48c', roughness: 1 }), pinceMat = woodMat(11, [.1, .1]);
const PARTAGE = new Set([FIB.albedo, FIB.normal, kraftMat, ficelleMat, pinceMat, brass, steel]);
const colisGeo = new THREE.BoxGeometry(1, 1, 1);
// lampes : deux projecteurs à ombre pour tout l'établi, qui suivent le plateau regardé
const lampes = new Lampes(scene, 2, () => { const sp = new THREE.SpotLight('#ffe9cc', 0, 6, .75, .75, 1.4); sp.castShadow = true; sp.shadow.mapSize.setScalar(LEGER ? 1024 : 2048); sp.shadow.bias = -.0002; sp.shadow.normalBias = .01; sp.shadow.radius = 3; return sp; });

function construire(lots) {
  const longueur = disposer(lots), x0 = -.6, x1 = longueur + .6, L = x1 - x0, front = Math.max(.6, ...plateaux.map(p => p.zMax)) + .26;            // une bande devant pour les outils
  FRONT = front;
  // l'établi
  const top = new THREE.Mesh(new THREE.BoxGeometry(L, .06, front - BACK + .02), woodMat(3, [L / 2.2, 1])); top.position.set((x0 + x1) / 2, -.03, (front + BACK) / 2 - .01);
  top.receiveShadow = true; scene.add(top);
  const apron = new THREE.Mesh(new THREE.BoxGeometry(L, .12, .04), woodMat(5, [L / 2.2, .3])); apron.position.set((x0 + x1) / 2, -.12, front - .03); scene.add(apron);
  // le mur, le liège
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(L + 8, 5), wallMat(L)); wall.position.set((x0 + x1) / 2, 1.5, BACK - .03); wall.receiveShadow = true; scene.add(wall);
  const cork = new THREE.Mesh(new THREE.BoxGeometry(L - .1, 1.25, .015), corkMat(L)); cork.position.set((x0 + x1) / 2, .85, BACK - .015); cork.receiveShadow = true; scene.add(cork);
  const lath = woodMat(9, [L / 3, .1]);
  for (const y of [.22, 1.48]) { const b = new THREE.Mesh(new THREE.BoxGeometry(L - .08, .03, .03), lath); b.position.set((x0 + x1) / 2, y, BACK); b.castShadow = b.receiveShadow = true; scene.add(b); }
  // la ficelle tendue le long du liège, où sèchent les nuanciers
  const twine = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 40 }, (_, i) => { const u = i / 39, xx = lerp(x0 + .1, x1 - .1, u); return new THREE.Vector3(xx, 1.0 - .03 * Math.sin(u * Math.PI * Math.max(1, Math.round(L / 1.5))) ** 2, BACK + .03); })), Math.min(2000, Math.ceil(L * 60)), .0022, 5),
    ficelleMat); twine.castShadow = true; scene.add(twine);
  for (const s of sections) { const e = enseigne(TL.familles[s.id]?.nom || s.id); e.position.set(s.x0 + .62, 1.24, BACK + .01); e.rotation.z = (hash(s.id) % 7 - 3) * .006; scene.add(e); }
  const tapis = matMat();
  for (const pl of plateaux) {
    const rnd = mulberry32(hash(pl.lot.b.id) ^ 77);
    // tapis de découpe (une seule texture, répétée)
    const mw = pl.W - .14, md = front - BACK - .16, mt = tapis.clone(); mt.map = tapis.map.clone(); mt.map.repeat.set(mw / .8, md / .8); mt.map.needsUpdate = true;
    const mat = new THREE.Mesh(new THREE.BoxGeometry(mw, .004, md), mt);
    mat.position.set(pl.cx, .002, BACK + .08 + md / 2); mat.rotation.y = (rnd() - .5) * .015; mat.receiveShadow = true; scene.add(mat);
    // les pièces emballées, en attendant leur plateau
    pl.colis = new THREE.Group(); scene.add(pl.colis);
    for (const it of pl.items) {
      const c = new THREE.Mesh(colisGeo, kraftMat); c.scale.set(Math.max(.03, it.size.x * .8), Math.max(.03, it.size.y * .45), Math.max(.03, it.size.z * .8));
      c.position.set(it.pos.x, c.scale.y / 2 + .004, it.pos.z); c.rotation.y = (rnd() - .5) * .3; c.castShadow = c.receiveShadow = true; pl.colis.add(c);
    }
    pl.lieu = lampes.lieu(new THREE.Vector3(pl.cx - .3, 2.3, front + .9), new THREE.Vector3(pl.cx, .2, (front + BACK) / 2 - .1), 9);
  }
  return { x0, x1, front };
}

// garnir un plateau : ses pièces, chevalets, affiche, patrons, nuancier et outils ; tout dans un groupe qu'on libère d'un coup
async function garnir(i) {
  const pl = plateaux[i], lot = pl.lot, base = lot.b.coulisses.replace(/[^/]+$/, '');
  const [affiche, ...objets] = await Promise.all([lot.b.images?.affiche ? loadTex(lot.b.images.affiche) : null,
    ...pl.items.map(it => loader.loadAsync(base + it.p.fichier + v(lot.b)).then(g => g.scene, () => null))]);
  const G = new THREE.Group(), rnd = mulberry32(hash(lot.b.id)), front = FRONT;
  pl.items.forEach((it, k) => { it.obj = objets[k]; });
  const cols = palette(pl);
  for (const it of pl.items) {
    if (!it.obj) continue;
    const g = new THREE.Group(); g.add(it.obj); g.position.copy(it.pos); g.position.y = .004; it.obj.scale.setScalar(it.k); G.add(g);
    it.obj.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; for (const m of [].concat(o.material)) habiller(m, it.k); o.userData.piece = it; } });
    it.g = g; it.y0 = .004; it.lift = 0;
    const ch = chevalet(it.p.nom, it.num, it.k); ch.position.copy(it.label); ch.position.y = .004; ch.rotation.y = (rnd() - .5) * .12; G.add(ch);
  }
  // l'affiche du livre et deux patrons, épinglés au liège
  const titre = tr(lot.b, 'titre'), sous = [tr(lot.b, 'date') || lot.b.annee, tr(lot.b, 'lieu')].filter(Boolean).join(' · ');
  const pol = polaroid(affiche, titre, sous); affiche?.dispose(); pol.position.set(pl.x0 + .4, .66, BACK + .012); pol.rotation.z = (rnd() - .5) * .08; G.add(pol);
  const pp = punaise('#b8322a'); pp.position.set(pl.x0 + .4, .83, BACK + .012); G.add(pp);
  for (let k = 0; k < 2; k++) {
    const pa = patron(hash(lot.b.id) + k, cols); pa.position.set(pl.x0 + pl.W - .28 - k * .24, .6 - k * .05, BACK + .01 + k * .003); pa.rotation.z = (rnd() - .5) * .12; G.add(pa);
    const pn = punaise(['#2f5e9c', '#e0b33a'][k]); pn.position.set(pa.position.x, pa.position.y + .18, BACK + .015 + k * .003); G.add(pn);
  }
  // nuancier : bandes de papier aux couleurs des pièces, pincées sur la ficelle
  cols.forEach((col, i) => {
    const xx = pl.cx - (cols.length - 1) * .055 / 2 + i * .055, strip = new THREE.Mesh(new THREE.PlaneGeometry(.04, .13), paper(col));
    strip.position.set(xx, 1.0 - .075, BACK + .035); strip.rotation.z = (rnd() - .5) * .1; strip.castShadow = true; G.add(strip);
    const pin = new THREE.Mesh(new THREE.BoxGeometry(.008, .03, .008), pinceMat); pin.position.set(xx, .995, BACK + .04); pin.castShadow = true; G.add(pin);
  });
  // les outils, posés là où on les a laissés
  const sc = scalpel(); sc.position.set(pl.x0 + .32, .004, front - .13); sc.rotation.y = .3 + rnd() * .3; G.add(sc);
  const rg = regle(Math.min(.6, pl.W * .35)); rg.position.set(pl.cx - pl.W * .12, .004, front - .09); rg.rotation.y = (rnd() - .5) * .1; G.add(rg);
  const pot = potDeColle(); pot.position.set(pl.x0 + pl.W - .22, .004, front - .14); G.add(pot);
  const cr = crayon(); cr.position.set(pl.cx + pl.W * .2, .004, front - .1); cr.rotation.y = 1.9 + rnd(); G.add(cr);
  for (let i = 0; i < 7; i++) { const a = attache(); a.position.set(pl.x0 + .12 + rnd() * (pl.W - .24), .004 + .001, front - .04 - rnd() * .14); a.rotation.y = rnd() * 6; G.add(a); }
  for (let i = 0; i < 6; i++) { const ch = chute(cols[i % cols.length], rnd); ch.position.set(pl.x0 + .1 + rnd() * (pl.W - .2), .005 + i * .0002, front - .05 - rnd() * .15); ch.rotation.z = rnd() * 6; G.add(ch); }
  // première apparition : on compile hors de la vue, puis on déballe
  alleger(G);
  try { await renderer.compileAsync(G, camera, scene); } catch {}
  scene.add(G); pl.colis.visible = false;
  for (const it of pl.items) if (it.g) pieces.push(it);
  renderer.shadowMap.needsUpdate = true; reveil(400);
  return G;
}
function vider(G, i) {
  const pl = plateaux[i];
  for (const it of pl.items) { const k = pieces.indexOf(it); if (k >= 0) pieces.splice(k, 1); it.g = it.obj = null; if (survol === it) survol = null; }
  liberer(G, PARTAGE); pl.colis.visible = true; renderer.shadowMap.needsUpdate = true; reveil(300);
}
// le plateau regardé d'abord, puis ses voisins ; cinq au plus en mémoire
const etabli = new Flux({ charger: garnir, liberer: vider, garder: LEGER ? 3 : 5, parallele: 1 });
const demander = i => etabli.vouloir([i, i + 1, i - 1, i + 2, i - 2].filter(k => k >= 0 && k < plateaux.length));

// couleurs dominantes des pièces d'un livre (pour le nuancier et les chutes)
function palette(pl) {
  const n = new Map();
  for (const it of pl.items) it.obj?.traverse(o => { if (!o.isMesh) return; for (const m of [].concat(o.material)) { if (!m.color) continue;
    const c = m.color.clone(); if (m.vertexColors && o.geometry.attributes.color) { const a = o.geometry.attributes.color; for (let i = 0; i < a.count; i += Math.max(1, a.count >> 6)) { c.setRGB(a.getX(i), a.getY(i), a.getZ(i)); add(c); } } else add(c); } });
  function add(c) { const hsl = {}; c.getHSL(hsl); if (hsl.l < .08 || hsl.l > .93) return; const k = '#' + c.getHexString(); n.set(k, (n.get(k) || 0) + 1); }
  const out = []; for (const [k] of [...n].sort((a, b) => b[1] - a[1])) { const c = new THREE.Color(k); if (out.every(o => { const d = new THREE.Color(o); return Math.abs(d.r - c.r) + Math.abs(d.g - c.g) + Math.abs(d.b - c.b) > .25; })) out.push(k); if (out.length >= 7) break; }
  return out.length ? out : ['#c8a878', '#8a6a48', '#d8cbb0'];
}

// ---------------------------------------------------------------- caméra
const cam = { from: null, to: null, t0: 0, dur: 1, pos: new THREE.Vector3(), tgt: new THREE.Vector3(), off: 0, offTo: 0, offFrom: 0, offY: 0, offYTo: 0, offYFrom: 0 };
let mode = 'etabli', courant = 0, inspectee = null, souris = { x: 0, y: 0 }, parallaxe = new THREE.Vector2();
// sur grand écran, le sommaire occupe la gauche : l'établi se cadre dans ce qui reste (décalage de l'image vers la droite)
const gauche = () => innerWidth > 900 && ui.nav.offsetWidth ? ui.nav.getBoundingClientRect().right + 8 : 0;
const decalEtabli = () => -gauche() / 2;
// cadrage : la plus courte distance (le long d'une direction fixe) qui fait tenir tout le plateau dans l'image
const camTest = new THREE.PerspectiveCamera(FOV, 1, .01, 40);
function vuePlateau(i) {
  const droit = innerWidth / innerHeight < .8;                         // téléphone tenu droit : on regarde l'établi plus d'en haut
  const pl = plateaux[i], dir = new THREE.Vector3(0, droit ? 1.35 : .52, 1).normalize();
  const box = [pl.x0 + .04, pl.x0 + pl.W - .04, 0, pl.h + .04, BACK + .06, FRONT - .04], pts = [];
  for (const x of box.slice(0, 2)) for (const y of box.slice(2, 4)) for (const z of box.slice(4)) pts.push(new THREE.Vector3(x, y, z));
  const tgt = new THREE.Vector3(pl.cx, pl.h * .32, (box[4] + box[5]) / 2 + .04), v = new THREE.Vector3();
  camTest.aspect = innerWidth / innerHeight; camTest.updateProjectionMatrix();
  // marges : l'en-tête en haut, le pied (ou la barre des plateaux) en bas, mesurés en coordonnées d'écran (-1 … 1)
  const mx = innerWidth > 900 ? .92 * (innerWidth - gauche()) / innerWidth : droit ? 1.02 : .96, hd = document.querySelector('header .marque')?.getBoundingClientRect().bottom || 0;
  const haut = Math.min(.8, 1 - 2 * (hd + 12) / innerHeight), bas = -Math.min(.9, 1 - 2 * (innerWidth > 900 ? 48 : 84) / innerHeight);
  const tient = d => { camTest.position.copy(tgt).addScaledVector(dir, d); camTest.lookAt(tgt); camTest.updateMatrixWorld();
    return pts.every(p => { v.copy(p).project(camTest); return Math.abs(v.x) < mx && v.y < haut && v.y > bas && v.z < 1; }); };
  let a = .5, b = 12; for (let k = 0; k < 30; k++) { const m = (a + b) / 2; tient(m) ? b = m : a = m; }
  // si c'est la largeur qui limite, il reste de la marge en hauteur : on recentre le plateau entre l'en-tête et le pied
  tient(b); let y0 = 1, y1 = -1; for (const p of pts) { v.copy(p).project(camTest); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
  const dy = ((haut + bas) / 2 - (y0 + y1) / 2) * b * Math.tan(FOV / 2 * Math.PI / 180), up = new THREE.Vector3(0, 1, 0).applyQuaternion(camTest.quaternion);
  tgt.addScaledVector(up, -dy);
  // en portrait la caméra recule bien plus loin (le plateau doit tenir en largeur) : le brouillard recule d'autant
  const recul = camTest.aspect < .8 ? Math.max(0, b - 4.5) : 0; scene.fog.near = 6 + recul; scene.fog.far = 14 + recul;
  return { pos: tgt.clone().addScaledVector(dir, b), tgt };
}
function vuePiece(it, fh = 1, fw = 1) {      // fh, fw : part de la hauteur et de la largeur de l'écran laissée libre par la fiche
  const b = new THREE.Box3().setFromObject(it.g), ctr = b.getCenter(new THREE.Vector3()), r = Math.max(.03, b.getSize(new THREE.Vector3()).length() / 2);
  const tv = Math.tan(FOV / 2 * Math.PI / 180), demi = Math.min(Math.atan(tv * fh), Math.atan(tv * innerWidth / innerHeight * fw));
  const d = r / Math.sin(demi) * 1.05, dir = new THREE.Vector3(.35, .45, 1).normalize();
  return { pos: ctr.clone().addScaledVector(dir, d), tgt: ctr, r };
}
// off, offY : décalage de l'image (en pixels) pour que le sujet se centre à côté de la fiche, ou au-dessus d'elle
function voler(v, dur = 1.2, off = 0, offY = 0) {
  cam.from = { pos: camera.position.clone(), tgt: cam.tgt.clone() }; cam.to = v; cam.t0 = performance.now(); cam.dur = dur * 1000;
  cam.offFrom = cam.off; cam.offTo = off; cam.offYFrom = cam.offY; cam.offYTo = offY; reveil(dur * 1000 + 300);
}
function allerA(i) {
  courant = clamp(i, 0, plateaux.length - 1);
  marquer();
  demander(courant); voler(vuePlateau(courant), 1.2, decalEtabli(), 0);
}

// ---------------------------------------------------------------- sommaire : familles repliables, livres, recherche
function sommaire() {
  const fams = sections.map(s => ({ ...s, pls: plateaux.map((p, i) => ({ p, i })).filter(x => x.p.famille === s.id) }));
  ui.nav.innerHTML = `<div class="entete"><span>${C.sommaire}</span><button type="button" class="fermer-sommaire" aria-label="${esc(C.fermer)}"><svg viewBox="0 0 16 16"><path d="M3 3l10 10M13 3 3 13"/></svg></button></div>
    <label class="recherche"><svg viewBox="0 0 16 16"><circle cx="6.5" cy="6.5" r="5"/><path d="M10.5 10.5 15 15"/></svg><input id="cherche" type="search" placeholder="${C.chercher}" autocomplete="off" enterkeyhint="search"></label>
    <div class="liste-livres">` + fams.map(f => `<div class="fam" data-f="${f.id}">
    <button class="tete" data-i="${f.debut}">${esc(TL.familles[f.id]?.nom || f.id)}<span>${C.livres(f.pls.length)}</span></button>
    <div class="liste">${f.pls.map(({ p, i }) => `<button data-i="${i}" data-q="${esc([tr(p.lot.b, 'titre'), tr(p.lot.b, 'lieu'), p.lot.b.annee, ...p.items.map(it => it.p.nom)].join(' ').toLowerCase())}">${esc(tr(p.lot.b, 'titre'))}<span>${C.pieces(p.items.length)}</span></button>`).join('')}</div></div>`).join('') + '</div>';
  ui.nav.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.classList.contains('fermer-sommaire')) { ouvrirSommaire(false); return; }
    if (b.closest('.liste')) ouvrirSommaire(false);
    if (b.classList.contains('tete') && b.parentElement.classList.contains('ouverte') && !ui.nav.classList.contains('filtre')) { b.parentElement.classList.remove('ouverte'); return; } allerA(+b.dataset.i); };
  const cherche = ui.nav.querySelector('#cherche');
  cherche.oninput = () => {
    const q = cherche.value.trim().toLowerCase(); ui.nav.classList.toggle('filtre', !!q);
    for (const b of ui.nav.querySelectorAll('.liste button')) b.hidden = !!q && !b.dataset.q.includes(q);
    for (const f of ui.nav.querySelectorAll('.fam')) f.hidden = !!q && !f.querySelector('.liste button:not([hidden])');
    const premier = ui.nav.querySelector('.liste button:not([hidden])'); if (q && premier) allerA(+premier.dataset.i);
  };
  cherche.onkeydown = e => { e.stopPropagation(); if (e.key === 'Escape') { cherche.value = ''; cherche.oninput(); cherche.blur(); ouvrirSommaire(false); } };
}
function marquer() {
  const fam = plateaux[courant]?.famille;
  for (const f of ui.nav.querySelectorAll('.fam')) f.classList.toggle('ouverte', f.dataset.f === fam);
  for (const b of ui.nav.querySelectorAll('.liste button')) b.classList.toggle('actif', +b.dataset.i === courant);
  ui.nav.querySelector('.liste button.actif')?.scrollIntoView({ block: 'nearest' });
  const pl = plateaux[courant]; if (!pl) return;
  ui.barre.querySelector('b').textContent = tr(pl.lot.b, 'titre');
  ui.barre.querySelector('small').textContent = `${C.pieces(pl.items.length)} · ${C.sur(courant + 1, plateaux.length)}`;
  ui.barre.querySelector('#avant').disabled = courant === 0; ui.barre.querySelector('#apres').disabled = courant === plateaux.length - 1;
}
// sur téléphone et tablette, le sommaire monte du bas quand on touche le titre de la barre
function ouvrirSommaire(o) {
  document.body.classList.toggle('sommaire', o); ui.barre.querySelector('#choisir').setAttribute('aria-expanded', o);
  if (o) ui.nav.querySelector('.liste button.actif')?.scrollIntoView({ block: 'center' });
}
ui.barre.querySelector('#avant').onclick = () => allerA(courant - 1);
ui.barre.querySelector('#apres').onclick = () => allerA(courant + 1);
ui.barre.querySelector('#choisir').onclick = () => ouvrirSommaire(!document.body.classList.contains('sommaire'));
document.getElementById('voile').onclick = () => ouvrirSommaire(false);
ui.barre.querySelector('#avant').setAttribute('aria-label', C.plateauPrec); ui.barre.querySelector('#apres').setAttribute('aria-label', C.plateauSuiv);
poignee(ui.fiche, () => reposer());

// ---------------------------------------------------------------- examen d'une pièce
const FLECHE_G = '<svg viewBox="0 0 16 16"><path d="M10 3 5 8l5 5"/></svg>', FLECHE_D = '<svg viewBox="0 0 16 16"><path d="m6 3 5 5-5 5"/></svg>';
function examiner(it) {
  inspectee = it; mode = 'examen'; document.body.classList.add('inspecte'); document.body.classList.remove('sommaire'); ui.bulle.classList.remove('visible');
  const b = it.plateau.lot.b;
  const h = Math.round(it.vraie.y * 50 * 10) / 10;          // 1 unité ≈ 50 cm de maquette ; la vraie taille, pas celle de la réduction
  ui.fiche.innerHTML = `<button class="poignee" type="button" aria-label="${esc(TL.deplier)}"></button>
    <button class="fermer" type="button" aria-label="${esc(C.reposer)}" title="${esc(C.reposer)}"><svg viewBox="0 0 16 16"><path d="M3 3l10 10M13 3 3 13"/></svg></button>
    <div class="defile"><div class="surtitre">${esc(tr(b, 'titre'))}</div><h2>${esc(it.p.nom)}</h2>${it.p.note ? `<p class="note">${esc(it.p.note)}</p>` : ''}
    <dl><dt>${C.livre}</dt><dd>${esc(tr(b, 'titre'))}${b.date || b.annee ? ` · ${esc(tr(b, 'date') || b.annee)}` : ''}</dd>
    <dt>${C.taille}</dt><dd>${C.cm(h)}${it.k < 1 ? `<br><i>${C.reduiteLong(Math.round(1 / it.k))}</i>` : ''}</dd><dt>${C.posee}</dt><dd>${C.s(it.p.t)}${(b.pages || 1) > 1 ? ` · ${C.page} ${it.p.page}` : ''}</dd></dl>
    <p class="touches">${TACTILE ? C.touchesTactile : C.touches}</p></div>
    <div class="actions"><button class="voisine" id="prec" type="button" aria-label="${esc(C.precedente)}" title="${esc(C.precedente)}">${FLECHE_G}</button>
      <a class="principal" id="voir" href="${b.url}">${C.voir}</a>
      <button class="voisine" id="suiv" type="button" aria-label="${esc(C.suivante)}" title="${esc(C.suivante)}">${FLECHE_D}</button></div>`;
  ui.fiche.classList.remove('deplie'); ui.fiche.classList.add('visible');
  // la pièce se cadre dans ce que la fiche laisse voir : au-dessus d'elle (téléphone en portrait) ou à sa gauche
  const hb = hauteurFeuillet(), lc = hb ? 0 : ui.fiche.offsetWidth + 24;
  const v = vuePiece(it, hb ? (innerHeight - hb) / innerHeight : 1, lc ? (innerWidth - lc) / innerWidth : 1);
  controls.enabled = false; voler(v, 1.3, lc / 2, hb / 2);
  controls.minDistance = v.r * .7; controls.maxDistance = v.r * 8;
  ui.fiche.querySelector('.fermer').onclick = reposer;
  document.getElementById('prec').onclick = () => voisine(-1); document.getElementById('suiv').onclick = () => voisine(1);
  cvs.classList.add('tourne'); cvs.classList.remove('main');
}
// pièce voisine, d'un plateau à l'autre : si le plateau suivant est encore emballé, on attend qu'il soit déballé
async function voisine(d) {
  const tous = plateaux.flatMap(p => p.items), i = tous.indexOf(inspectee), n = tous[(i + d + tous.length) % tous.length], k = plateaux.indexOf(n.plateau);
  courant = k; marquer(); demander(k);
  if (!n.g) { await etabli.attendre(k); if (mode !== 'examen' || courant !== k) return; }
  if (n.g) examiner(n);
}
function reposer() {
  if (mode !== 'examen') return;
  mode = 'etabli'; inspectee = null; controls.enabled = false; controls.autoRotate = false;
  document.body.classList.remove('inspecte'); ui.fiche.classList.remove('visible'); cvs.classList.remove('tourne');
  voler(vuePlateau(courant), 1.2, decalEtabli(), 0);
}
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------------------------------------------------------------- survol, clic, clavier, molette
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(); let survol = null, appui = null;
function pick(e) {
  ndc.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera);
  const hit = ray.intersectObjects(pieces.map(p => p.g), true).find(h => h.object.userData.piece);
  return hit ? hit.object.userData.piece : null;
}
cvs.addEventListener('pointermove', e => {
  souris = { x: e.clientX / innerWidth - .5, y: e.clientY / innerHeight - .5 }; reveil(600);
  if (mode !== 'etabli' || cam.to) return;
  const it = pick(e);
  if (it !== survol) { survol = it; cvs.classList.toggle('main', !!it); }
  if (it) { ui.bulle.innerHTML = `<b>${esc(it.p.nom)}</b><small>${esc(tr(it.plateau.lot.b, 'titre'))}</small>`; ui.bulle.style.left = Math.min(innerWidth - 330, e.clientX + 18) + 'px'; ui.bulle.style.top = (e.clientY + 18) + 'px'; ui.bulle.classList.add('visible'); }
  else ui.bulle.classList.remove('visible');
});
cvs.addEventListener('pointerdown', e => { appui = { x: e.clientX, y: e.clientY, t: performance.now() }; if (mode === 'examen') controls.autoRotate = false; });
cvs.addEventListener('pointerup', e => {
  if (!appui) return;
  const dx = e.clientX - appui.x, dy = e.clientY - appui.y;
  // au doigt, sur l'établi : un geste de côté passe au plateau voisin
  if (e.pointerType === 'touch' && mode === 'etabli' && Math.abs(dx) > 50 && Math.abs(dx) > 1.5 * Math.abs(dy) && performance.now() - appui.t < 900) { appui = null; allerA(courant - Math.sign(dx)); return; }
  if (Math.hypot(dx, dy) > (e.pointerType === 'touch' ? 12 : 5)) return; appui = null;
  if (mode === 'etabli') { const it = pick(e); if (it) { survol = null; it.lift = 0; examiner(it); } }
});
cvs.addEventListener('pointerleave', () => { survol = null; ui.bulle.classList.remove('visible'); });
let roue = 0, roueT = 0;
addEventListener('wheel', e => {
  if (mode !== 'etabli' || !plateaux.length) return;
  roue += e.deltaY + e.deltaX; const now = performance.now();
  if (Math.abs(roue) > 60 && now - roueT > 700) { allerA(courant + Math.sign(roue)); roue = 0; roueT = now; }
}, { passive: true });
addEventListener('keydown', e => {
  if (e.key === 'Escape' && document.body.classList.contains('sommaire')) { ouvrirSommaire(false); return; }
  if (mode === 'examen') { if (e.key === 'Escape') reposer(); else if (e.key === 'ArrowRight') voisine(1); else if (e.key === 'ArrowLeft') voisine(-1); return; }
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') allerA(courant + 1); else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') allerA(courant - 1);
});
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); composer?.setSize(innerWidth, innerHeight);
  if (mode === 'etabli' && plateaux.length) { const v = vuePlateau(courant); camera.position.copy(v.pos); cam.tgt.copy(v.tgt); cam.off = cam.offTo = decalEtabli(); cam.offY = cam.offYTo = 0; } reveil(500);
});

// ---------------------------------------------------------------- boucle : on ne dessine que si quelque chose bouge
let eveilJusqua = 0; const reveil = ms => { eveilJusqua = Math.max(eveilJusqua, performance.now() + ms); };
controls.addEventListener('change', () => reveil(300));
function frame(now) {
  requestAnimationFrame(frame);
  let bouge = false;
  if (lampes.placer(cam.tgt)) { renderer.shadowMap.needsUpdate = true; bouge = true; }
  if (cam.to) {
    const k = ease(clamp((now - cam.t0) / cam.dur));
    camera.position.lerpVectors(cam.from.pos, cam.to.pos, k); cam.tgt.lerpVectors(cam.from.tgt, cam.to.tgt, k); cam.off = lerp(cam.offFrom, cam.offTo, k); cam.offY = lerp(cam.offYFrom, cam.offYTo, k);
    camera.lookAt(cam.tgt);
    if (k >= 1) { cam.to = null; if (mode === 'examen') { controls.target.copy(cam.tgt); controls.enabled = true; controls.autoRotate = true; controls.update(); } }
    bouge = true;
  } else if (mode === 'etabli' && plateaux.length) {
    const v = vuePlateau(courant), tx = souris.x * .12, ty = -souris.y * .06;          // la tête bouge un peu avec la souris
    parallaxe.x = lerp(parallaxe.x, tx, .06); parallaxe.y = lerp(parallaxe.y, ty, .06);
    camera.position.set(v.pos.x + parallaxe.x, v.pos.y + parallaxe.y, v.pos.z); cam.tgt.copy(v.tgt); camera.lookAt(cam.tgt);
    if (Math.abs(parallaxe.x - tx) > 1e-4 || Math.abs(parallaxe.y - ty) > 1e-4) bouge = true;
  } else if (mode === 'examen') { controls.update(); if (controls.autoRotate) bouge = true; }
  // la pièce survolée se soulève d'un centimètre
  for (const it of pieces) { const want = it === survol ? 1 : 0; if (Math.abs(it.lift - want) > .002) { it.lift = lerp(it.lift, want, .18); it.g.position.y = it.y0 + .018 * ease(it.lift); it.g.rotation.z = .025 * ease(it.lift) * Math.sin(it.num); bouge = true; renderer.shadowMap.needsUpdate = true; } }
  if (cam.off || cam.offTo || cam.offY || cam.offYTo) camera.setViewOffset(innerWidth, innerHeight, cam.off, cam.offY, innerWidth, innerHeight); else camera.clearViewOffset();
  if (bouge) reveil(120);
  if (now < eveilJusqua) rendre();
}

// ---------------------------------------------------------------- démarrage
(async () => {
  let lots;
  try { lots = await charger(); } catch (e) { ui.msg.textContent = String(e); return; }
  ui.msg.textContent = C.pose; await new Promise(r => setTimeout(r, 30));
  if (!lots.length) { const v = document.getElementById('vide'); v.innerHTML = C.vide; v.style.display = 'grid'; ui.noir.classList.add('leve'); ui.compte.textContent = C.compte(0, 0); return; }
  performance.mark('c:charge'); construire(lots); performance.mark('c:construit');
  ui.compte.textContent = C.compte(plateaux.reduce((a, p) => a + p.items.length, 0), plateaux.length);
  sommaire(); ui.barre.hidden = false;
  // ?livre=<id> : on entre directement sur le plateau de ce livre (les copies du banc d'essai retombent sur l'original)
  const q = new URLSearchParams(location.search).get('livre'), d0 = Math.max(0, plateaux.findIndex(p => p.lot.b.id === q), q ? plateaux.findIndex(p => p.lot.b.id === q.replace(/~\d+$/, '')) : -1);
  courant = d0;
  const v = vuePlateau(d0); camera.position.copy(v.pos).add(new THREE.Vector3(0, .4, .8)); cam.tgt.copy(v.tgt); camera.lookAt(cam.tgt);
  renderer.shadowMap.needsUpdate = true;
  try { await renderer.compileAsync(scene, camera); } catch { renderer.compile(scene, camera); }
  performance.mark('c:compile');
  lampes.placer(v.tgt); demander(d0); ui.msg.textContent = C.charge(1, 0);
  await etabli.attendre(d0); performance.mark('c:premier-plateau');
  rendre(); performance.mark('c:image');
  allerA(d0); cam.dur = 2200;
  ui.noir.classList.add('leve');
  requestAnimationFrame(frame);
  window.__mesure = () => mesure(renderer, scene);
  window.__coulisses = { pieces, plateaux, examiner, reposer, allerA, renderer, composer, camera, scene };
})();
