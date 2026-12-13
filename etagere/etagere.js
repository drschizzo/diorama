// La bibliothèque : point d'entrée de tous les dioramas.
// Une bibliothèque en noyer éclairée par des lampes de laiton ; des rayons par famille (événements, lieux, sciences, fictions ;
// les tirages d'essai, fiche.essai, n'y sont pas rangés). Chaque livre est construit à partir de sa fiche (catalogue.json) : dos toilé à nerfs, pièce de titre,
// lettres et filets dorés ; sa couverture est celle que le moteur a imprimée (./diorama vignettes).
// N'exécute jamais le code d'un diorama : seulement des fiches et des images.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { L, t, tr, traduit, textes, nomLangue, traduirePage } from './langues.js';
import { poignee, feuilletBas } from './feuillet.js';
import { banc, mesure, Lampes, Flux, liberer, LEGER, TACTILE, alleger } from './socle.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// les épreuves (fiche.essai : tirages d'essai techniques) ne sont pas rangées sur l'étagère
const FAMILLES = ['evenement', 'lieu', 'science', 'fiction'].map(id => ({ id, ...t.familles[id] }));
const rayonDe = b => b.famille;

// ---------------------------------------------------------------- outils
function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const col = (hex, k = 1) => '#' + new THREE.Color(hex).multiplyScalar(k).getHexString();
const mix = (a, b, k) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();
const SERIF = "'Iowan Old Style', 'Palatino Linotype', Palatino, 'Book Antiqua', Georgia, serif";
function canvas(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return { cv, c: cv.getContext('2d'), w, h }; }
function tex(cv, { srgb = true, repeat = null, aniso = 8 } = {}) {
  const t = new THREE.CanvasTexture(cv); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}
const loader = new THREE.TextureLoader();
const loadTex = (url, srgb = true) => new Promise(res => loader.load(url, t => { if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; res(t); }, undefined, () => res(null)));

// ---------------------------------------------------------------- matières procédurales
// toile de reliure : trame et chaîne fines, légère marbrure
function clothCanvas(color, w, h, seed = 7) {
  const P = canvas(w, h), { c } = P, rnd = mulberry32(seed);
  c.fillStyle = color; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 60; i++) { const x = rnd() * w, y = rnd() * h, r = 20 + rnd() * 90, g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${rnd() < .5 ? '255,255,255' : '0,0,0'},.05)`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
  for (let y = 0; y < h; y += 2) { c.fillStyle = `rgba(${rnd() < .5 ? '255,255,255' : '0,0,0'},${.03 + rnd() * .04})`; c.fillRect(0, y, w, 1); }
  for (let x = 0; x < w; x += 2) { c.fillStyle = `rgba(${rnd() < .5 ? '255,255,255' : '0,0,0'},${.02 + rnd() * .03})`; c.fillRect(x, 0, 1, h); }
  return P;
}
function clothMat(color, seed) {
  const P = clothCanvas(color, 256, 256, seed), map = tex(P.cv, { repeat: [3, 3] });
  return new THREE.MeshPhysicalMaterial({ map, roughness: .88, sheen: .55, sheenRoughness: .6, sheenColor: new THREE.Color(color).lerp(new THREE.Color(0xffffff), .45) });
}
// noyer : veines longues, maillures, pores
function woodCanvas(w, h, { base = '#4a2c1a', dark = '#24130a', light = '#6b4126', seed = 3, along = 'x' } = {}) {
  const P = canvas(w, h), { c } = P, rnd = mulberry32(seed);
  c.fillStyle = base; c.fillRect(0, 0, w, h);
  const L = along === 'x' ? w : h, T = along === 'x' ? h : w;
  const line = (o, amp, f, ph, wd, style) => { c.strokeStyle = style; c.lineWidth = wd; c.beginPath();
    for (let s = 0; s <= L; s += 6) { const v = o + amp * Math.sin(s * f + ph) + amp * .4 * Math.sin(s * f * 2.7 + ph * 1.3);
      along === 'x' ? (s ? c.lineTo(s, v) : c.moveTo(s, v)) : (s ? c.lineTo(v, s) : c.moveTo(v, s)); } c.stroke(); };
  for (let i = 0; i < T / 3; i++) line(rnd() * T, 2 + rnd() * 9, .004 + rnd() * .01, rnd() * 6, .6 + rnd() * 2.2, `rgba(${rnd() < .6 ? '20,8,2' : '140,90,50'},${.08 + rnd() * .18})`);
  for (let i = 0; i < 14; i++) { const x = rnd() * w, y = rnd() * h, r = 30 + rnd() * 120, g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rnd() < .5 ? dark + '40' : light + '40'); g.addColorStop(1, '#00000000'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
  for (let i = 0; i < w * h / 400; i++) { c.fillStyle = `rgba(10,4,0,${.1 + rnd() * .2})`; along === 'x' ? c.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 5, 1) : c.fillRect(rnd() * w, rnd() * h, 1, 2 + rnd() * 5); }
  return P;
}
function woodMat(seed, along = 'x', repeat = [1, 1], o = {}) {
  const P = woodCanvas(1024, 256, { seed, along: 'x', ...o });
  const map = tex(P.cv); map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.set(...repeat);
  if (along === 'y') map.rotation = Math.PI / 2;
  return new THREE.MeshPhysicalMaterial({ map, roughness: .42, clearcoat: .55, clearcoatRoughness: .35, bumpMap: map, bumpScale: .6 });
}
// fond des casiers : velours damassé vert sombre
function damaskMat() {
  const P = canvas(512, 512), { c, w, h } = P, rnd = mulberry32(12);
  c.fillStyle = '#18261e'; c.fillRect(0, 0, w, h);
  c.fillStyle = 'rgba(120,150,110,.10)'; c.strokeStyle = 'rgba(150,170,120,.13)'; c.lineWidth = 2;
  const motif = (cx, cy, s) => {
    c.save(); c.translate(cx, cy);
    for (const sx of [1, -1]) { c.save(); c.scale(sx, 1);
      c.beginPath(); c.moveTo(0, -s); c.bezierCurveTo(s * .6, -s * .8, s * .7, -s * .2, s * .25, 0); c.bezierCurveTo(s * .7, s * .2, s * .6, s * .8, 0, s); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(s * .25, -s * .45); c.bezierCurveTo(s * .9, -s * .7, s * 1.05, -s * .1, s * .7, s * .1); c.stroke();
      c.beginPath(); c.arc(s * .55, -s * .55, s * .07, 0, 7); c.fill(); c.restore(); }
    c.beginPath(); c.ellipse(0, 0, s * .1, s * .3, 0, 0, 7); c.fill(); c.restore();
  };
  for (const [x, y] of [[128, 128], [384, 384], [384, -128], [-128, 384], [384, 128 + 512], [128 + 512, 384]]) motif(x, y, 90);
  for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(${rnd() < .5 ? '255,255,255' : '0,0,0'},.035)`; c.fillRect(rnd() * w, rnd() * h, 1, 1); }
  const map = tex(P.cv, { repeat: [4, 4] });
  return new THREE.MeshPhysicalMaterial({ map, roughness: .95, sheen: 1, sheenRoughness: .45, sheenColor: new THREE.Color('#5d7a5e') });
}
const brass = new THREE.MeshPhysicalMaterial({ color: '#c9a050', metalness: 1, roughness: .32, clearcoat: .3 });
const brassDark = new THREE.MeshPhysicalMaterial({ color: '#8a6a32', metalness: 1, roughness: .45 });
const pageMat = (() => { const P = canvas(64, 512), { c } = P, rnd = mulberry32(5); c.fillStyle = '#ebe0c8'; c.fillRect(0, 0, 64, 512);
  for (let y = 0; y < 512; y += 1.5 + rnd() * 1.5) { c.fillStyle = `rgba(90,70,45,${.06 + rnd() * .14})`; c.fillRect(0, y, 64, .7); }
  return new THREE.MeshPhysicalMaterial({ map: tex(P.cv, { repeat: [1, 3] }), roughness: .95, sheen: .2 }); })();

// ---------------------------------------------------------------- le dos d'un livre (toile, nerfs, pièce de titre, or)
const ORN = {
  evenement: (c, s) => { c.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2 - Math.PI / 2, r = k % 2 ? s * .4 : s; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); },
  lieu: (c, s) => { c.beginPath(); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, r = k % 2 ? s * .32 : s; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.lineWidth = s * .12; c.beginPath(); c.arc(0, 0, s * .62, 0, 7); c.stroke(); },
  science: (c, s) => { c.lineWidth = s * .13; for (let k = 0; k < 3; k++) { c.save(); c.rotate(k * Math.PI / 3); c.beginPath(); c.ellipse(0, 0, s, s * .36, 0, 0, 7); c.stroke(); c.restore(); } c.beginPath(); c.arc(0, 0, s * .2, 0, 7); c.fill(); },
  fiction: (c, s) => { c.beginPath(); c.arc(0, 0, s, .35 * Math.PI, 1.65 * Math.PI); c.arc(s * .42, 0, s * .82, 1.62 * Math.PI, .38 * Math.PI, true); c.closePath(); c.fill(); },
};
function spineCanvases(b, SW, SH) {
  const gold = b.livre.or, label = mix(col(b.livre.toile, .55), '#5a1712', .5);
  const out = { couleur: clothCanvas(b.livre.toile, SW, SH, hash(b.id)), orm: canvas(SW, SH), relief: canvas(SW, SH) };
  out.orm.c.fillStyle = 'rgb(0,232,0)'; out.orm.c.fillRect(0, 0, SW, SH);
  out.relief.c.fillStyle = '#808080'; out.relief.c.fillRect(0, 0, SW, SH);
  // ombrage des bords arrondis, cuit dans la couleur
  const g = out.couleur.c.createLinearGradient(0, 0, SW, 0); g.addColorStop(0, 'rgba(0,0,0,.35)'); g.addColorStop(.18, 'rgba(0,0,0,0)'); g.addColorStop(.82, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.35)');
  out.couleur.c.fillStyle = g; out.couleur.c.fillRect(0, 0, SW, SH);
  const cx = SW / 2, Y = f => f * SH;
  const nerfs = [.045, .19, .69, .8, .955], lbl = [.205, .675];
  const draw = (c, mode) => {
    const G = mode === 'couleur' ? gold : mode === 'orm' ? 'rgb(0,110,255)' : '#383838';
    c.save(); c.fillStyle = c.strokeStyle = G;
    // pièce de titre (cuir plus sombre, encadrée d'or)
    const lx = SW * .13, lw = SW * .74;
    c.fillStyle = mode === 'couleur' ? label : mode === 'orm' ? 'rgb(0,175,0)' : '#9a9a9a'; c.fillRect(lx, Y(lbl[0]), lw, Y(lbl[1]) - Y(lbl[0]));
    if (mode === 'couleur') { const lg = c.createLinearGradient(lx, 0, lx + lw, 0); lg.addColorStop(0, 'rgba(0,0,0,.3)'); lg.addColorStop(.5, 'rgba(255,255,255,.04)'); lg.addColorStop(1, 'rgba(0,0,0,.3)'); c.fillStyle = lg; c.fillRect(lx, Y(lbl[0]), lw, Y(lbl[1]) - Y(lbl[0])); }
    c.fillStyle = c.strokeStyle = G; c.lineWidth = SW * .012;
    c.strokeRect(lx + SW * .035, Y(lbl[0]) + SW * .035, lw - SW * .07, Y(lbl[1]) - Y(lbl[0]) - SW * .07);
    // filets de part et d'autre de chaque nerf, et filets de tête et de queue
    for (const f of nerfs) { c.fillRect(SW * .06, Y(f) - SW * .07, SW * .88, SW * .012); c.fillRect(SW * .06, Y(f) + SW * .058, SW * .88, SW * .012); }
    // titre en capitales, lu de bas en haut, une ou deux lignes
    const T = b.titre.toUpperCase(), len = (Y(lbl[1]) - Y(lbl[0])) * .86, wid = lw * .74;
    c.textAlign = 'center'; c.textBaseline = 'middle';
    const fit = (lines, maxS) => { let s = maxS; c.font = `600 ${s}px ${SERIF}`; const m = Math.max(...lines.map(l => c.measureText(l).width + l.length * s * .08)); return Math.min(maxS, s * len / m); };
    const words = T.split(' '); let best = { lines: [T], s: fit([T], wid * .62) };
    for (let k = 1; k < words.length; k++) { const L2 = [words.slice(0, k).join(' '), words.slice(k).join(' ')], s2 = fit(L2, wid * .4); if (s2 > best.s * 1.12) best = { lines: L2, s: s2 }; }
    c.save(); c.translate(cx, (Y(lbl[0]) + Y(lbl[1])) / 2); c.rotate(-Math.PI / 2); c.font = `600 ${best.s}px ${SERIF}`;
    const lh = best.s * 1.18;
    best.lines.forEach((l, i) => { const y = (i - (best.lines.length - 1) / 2) * lh; const sp = best.s * .08, chars = [...l], ws = chars.map(ch => c.measureText(ch).width), tot = ws.reduce((a, x) => a + x, 0) + sp * (chars.length - 1);
      let x = -tot / 2; c.textAlign = 'left'; chars.forEach((ch, j) => { c.fillText(ch, x, y); x += ws[j] + sp; }); });
    c.restore();
    // tête : fleuron ; compartiments du bas : date, emblème de la famille
    c.save(); c.translate(cx, Y((nerfs[0] + nerfs[1]) / 2)); const s = SW * .11;
    c.beginPath(); c.moveTo(0, -s * 1.6); c.lineTo(s * .7, 0); c.lineTo(0, s * 1.6); c.lineTo(-s * .7, 0); c.closePath(); c.fill();
    for (const sx of [-1, 1]) { c.beginPath(); c.arc(sx * s * 1.7, 0, s * .35, 0, 7); c.fill(); c.beginPath(); c.arc(sx * s * 2.6, 0, s * .2, 0, 7); c.fill(); }
    c.restore();
    c.textAlign = 'center'; c.font = `500 ${SW * .2}px ${SERIF}`;
    const an = b.annee == null ? '✦' : b.annee < 0 ? `${-b.annee} av.` : String(b.annee);
    c.fillText(an, cx, Y((nerfs[2] + nerfs[3]) / 2));
    c.save(); c.translate(cx, Y((nerfs[3] + nerfs[4]) / 2)); (ORN[rayonDe(b)] || ORN.evenement)(c, SW * .13); c.restore();
    c.restore();
  };
  for (const [k, P] of Object.entries(out)) draw(P.c, k);
  // nerfs en relief
  for (const f of nerfs) { const r = out.relief.c, gg = r.createLinearGradient(0, Y(f) - SW * .05, 0, Y(f) + SW * .05);
    gg.addColorStop(0, '#808080'); gg.addColorStop(.5, '#ffffff'); gg.addColorStop(1, '#808080'); r.fillStyle = gg; r.fillRect(0, Y(f) - SW * .05, SW, SW * .1); }
  out.relief.c.filter = 'blur(1px)'; out.relief.c.drawImage(out.relief.cv, 0, 0); out.relief.c.filter = 'none';
  return out;
}
// couverture de secours (si ./diorama vignettes n'a pas été lancé) : toile, filets et titre dorés
function fallbackCover(b) {
  const W = 1024, H = Math.round(1024 * 9.12 / 12.64), P = clothCanvas(b.livre.toile, W, H, hash(b.id) + 1), { c } = P;
  c.strokeStyle = c.fillStyle = b.livre.or; c.lineWidth = 3; c.strokeRect(40, 40, W - 80, H - 80); c.lineWidth = 1.2; c.strokeRect(52, 52, W - 104, H - 104);
  c.textAlign = 'center'; c.font = `600 64px ${SERIF}`; c.fillText(b.titre.toUpperCase(), W / 2, H * .3, W - 160);
  c.font = `italic 30px ${SERIF}`; c.fillText(b.sousTitre, W / 2, H * .82, W - 160);
  return tex(P.cv);
}

// ---------------------------------------------------------------- un livre
const BOOK = { H: 1.26, D: .91, bd: .032 };
// les trois images de couverture d'un livre, chargées en parallèle de tous les autres
const coverMaps = b => Promise.all([b.images?.couverture ? loadTex(b.images.couverture) : null, b.images?.or ? loadTex(b.images.or, false) : null, b.images?.relief ? loadTex(b.images.relief, false) : null]);
// toile des plats : une par couleur, partagée (sur le rayon on n'en voit que la tranche)
const toiles = new Map();
const toile = color => { if (!toiles.has(color)) { const P = clothCanvas(color, 128, 128, hash(color)), map = tex(P.cv, { repeat: [3, 3] });
  toiles.set(color, new THREE.MeshPhysicalMaterial({ map, roughness: .88, sheen: .55, sheenRoughness: .6, sheenColor: new THREE.Color(color).lerp(new THREE.Color(0xffffff), .45) })); }
  return toiles.get(color).clone(); };          // clone : le matériau s'assombrit seul quand le livre est hors filtre ; la texture reste partagée
function makeBook(b, SW = 128) {
  const t = .27 + .06 * Math.max(0, (b.pages || 1) - 1), { H, D, bd } = BOOK, r = t / 2, bulge = .38;
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body); g.userData = { b, t, body };
  const cloth = toile(b.livre.toile);
  const meshes = [];
  const add = (m, parent = body) => { m.castShadow = m.receiveShadow = true; m.userData.book = g; parent.add(m); meshes.push(m); return m; };
  // plat arrière, bloc de pages
  add(new THREE.Mesh(new THREE.BoxGeometry(bd, H, D), cloth)).position.set(-t / 2 + bd / 2, 0, 0);
  add(new THREE.Mesh(new THREE.BoxGeometry(t - 2 * bd - .004, H - .035, D - .03), pageMat)).position.set(0, 0, -.015);
  // plat avant, articulé au dos (il s'ouvre quand on ouvre le livre)
  const hinge = new THREE.Group(); hinge.position.set(t / 2 - bd / 2, 0, D / 2); body.add(hinge); g.userData.hinge = hinge;
  add(new THREE.Mesh(new THREE.BoxGeometry(bd, H, D), cloth), hinge).position.set(0, 0, -D / 2);
  // couverture imprimée par le moteur, sur la face extérieure du plat avant
  // sur le rayon, le plat est caché par ses voisins : la couverture imprimée ne se charge que quand on approche le livre (voir habiller())
  const coverMat = new THREE.MeshPhysicalMaterial({ color: b.livre.toile, roughness: .85, metalness: 0, bumpScale: 1.5,
    sheen: .5, sheenRoughness: .6, sheenColor: new THREE.Color(b.livre.toile).lerp(new THREE.Color(0xffffff), .45) });
  g.userData.coverMat = coverMat;
  const pg = new THREE.PlaneGeometry(D, H), uv = pg.attributes.uv, pos = pg.attributes.position;
  for (let i = 0; i < pos.count; i++) { const px = pos.getX(i), py = pos.getY(i); uv.setXY(i, (py + H / 2) / H, (D / 2 - px) / D); }
  const cover = add(new THREE.Mesh(pg, coverMat), hinge); cover.rotation.y = Math.PI / 2; cover.position.set(bd / 2 + .0008, 0, -D / 2);
  // dos arrondi : demi-cylindre aplati, toile, nerfs et dorure
  // dos : en définition moyenne sur le rayon (un dos y occupe une centaine de pixels), en pleine définition quand on approche le livre
  const spineMat = new THREE.MeshPhysicalMaterial({ roughness: 1, metalness: 1, bumpScale: 2.2, sheen: .5, sheenRoughness: .55, sheenColor: new THREE.Color(b.livre.toile).lerp(new THREE.Color(0xffffff), .4) });
  dos(g.userData, spineMat, b, t, SW); g.userData.spineMat = spineMat;
  const spine = add(new THREE.Mesh(new THREE.CylinderGeometry(r, r, H + .004, 40, 1, true, -Math.PI / 2, Math.PI), spineMat));
  spine.scale.z = bulge; spine.position.z = D / 2;
  // coiffes : petits demi-disques qui ferment le dos en tête et en queue
  for (const sy of [1, -1]) { const cap = add(new THREE.Mesh(new THREE.CircleGeometry(r, 24, -Math.PI / 2, Math.PI), cloth)); cap.scale.set(1, bulge, 1);
    cap.rotation.x = -sy * Math.PI / 2; cap.position.set(0, sy * (H / 2 + .002), D / 2); }
  g.userData.meshes = meshes;
  g.userData.mats = [...new Set(meshes.map(m => m.material))].map(m => ({ m, c: m.color.clone() }));
  return g;
}

// textures du dos à la largeur SW (les anciennes sont libérées)
function dos(u, mat, b, t, SW) {
  const SH = Math.round(SW * BOOK.H / (t * 1.18)), sp = spineCanvases(b, SW, SH), old = [mat.map, mat.roughnessMap, mat.bumpMap];
  const orm = tex(sp.orm.cv, { srgb: false });
  Object.assign(mat, { map: tex(sp.couleur.cv, { aniso: 16 }), roughnessMap: orm, metalnessMap: orm, bumpMap: tex(sp.relief.cv, { srgb: false }) });
  for (const x of old) x?.dispose(); mat.needsUpdate = true; u.dosSW = SW;
}
// le livre qu'on approche : couverture imprimée et dos en pleine définition ; rendus au rayon quand il s'éloigne
const proches = new Flux({
  garder: 6, parallele: 2,
  charger: async id => {
    const bk = books.find(x => x.userData.b.id === id), u = bk.userData, b = u.b;
    const [cMap, cOr, cRel] = await coverMaps(b), m = u.coverMat;
    Object.assign(m, { map: cMap || fallbackCover(b), roughnessMap: cOr, metalnessMap: cOr, bumpMap: cRel, roughness: cOr ? 1 : .85, metalness: cOr ? 1 : 0 });
    m.color.set('#ffffff'); u.mats.find(x => x.m === m)?.c.set('#ffffff'); m.needsUpdate = true;
    dos(u, u.spineMat, b, u.t, 384); u.posee = null; redessiner();
    return bk;
  },
  liberer: bk => {
    const u = bk.userData, m = u.coverMat;
    for (const k of ['map', 'roughnessMap', 'bumpMap']) m[k]?.dispose();
    Object.assign(m, { map: null, roughnessMap: null, metalnessMap: null, bumpMap: null, roughness: .85, metalness: 0 }); m.color.set(u.b.livre.toile);
    u.mats.find(x => x.m === m)?.c.set(u.b.livre.toile); m.needsUpdate = true;
    dos(u, u.spineMat, u.b, u.t, voulu(u)); u.posee = null; redessiner();
  },
});
// netteté des dos selon la distance au rayon regardé : 128 px sur le rayon et ses deux voisins de chaque côté,
// 32 px plus loin (hors de l'image), 384 px pour le livre qu'on approche ; quelques dos refaits par image, les plus proches d'abord
let pres = new Set([0, 1, 2]); const aAjuster = [];
const voulu = u => proches.has(u.b.id) ? 384 : pres.has(u.rayon) ? 128 : 32;
function nets(best) {
  pres = new Set([best - 2, best - 1, best, best + 1, best + 2]);
  for (const bk of books) if (voulu(bk.userData) !== bk.userData.dosSW && !aAjuster.includes(bk)) aAjuster.push(bk);
  aAjuster.sort((a, b) => Math.abs(a.userData.rayon - best) - Math.abs(b.userData.rayon - best));
}

// ---------------------------------------------------------------- décors des rayons
function lathe(pts, mat, segs = 40) { const m = new THREE.Mesh(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), segs), mat); m.castShadow = m.receiveShadow = true; return m; }
function globe() {
  const g = new THREE.Group(), P = canvas(1024, 512), { c, w, h } = P, rnd = mulberry32(44);
  c.fillStyle = '#a99368'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) { const x = rnd() * w, y = h * (.15 + rnd() * .7), n = 18, rr = 30 + rnd() * 90; c.fillStyle = `rgba(${120 + rnd() * 40},${95 + rnd() * 30},60,.75)`;
    c.beginPath(); for (let k = 0; k <= n; k++) { const a = k / n * Math.PI * 2, q = rr * (.6 + rnd() * .6); c.lineTo(x + Math.cos(a) * q * 1.4, y + Math.sin(a) * q); } c.fill(); }
  c.strokeStyle = 'rgba(70,45,25,.45)'; c.lineWidth = 1.2;
  for (let k = 1; k < 12; k++) { c.beginPath(); c.moveTo(k * w / 12, 0); c.lineTo(k * w / 12, h); c.stroke(); }
  for (let k = 1; k < 6; k++) { c.beginPath(); c.moveTo(0, k * h / 6); c.lineTo(w, k * h / 6); c.stroke(); }
  const sph = new THREE.Mesh(new THREE.SphereGeometry(.24, 48, 32), new THREE.MeshPhysicalMaterial({ map: tex(P.cv), roughness: .75, clearcoat: .35, clearcoatRoughness: .4 }));
  sph.castShadow = true; sph.position.y = .5; sph.rotation.z = .41; g.add(sph); g.userData.spin = sph;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.265, .009, 8, 64, Math.PI * 1.25), brass); ring.position.y = .5; ring.rotation.set(0, Math.PI / 2, -.41 + Math.PI * .38); ring.castShadow = true; g.add(ring);
  g.add(lathe([[0, 0], [.16, 0], [.16, .02], [.1, .05], [.04, .07], [.03, .2], [.05, .24], [0, .25]], woodMat(9, 'x', [1, 1], { base: '#3b2213' })));
  return g;
}
function hourglass() {
  const g = new THREE.Group(), wood = woodMat(17, 'x', [1, 1], { base: '#3b2213' });
  for (const y of [0, .38]) { const d = new THREE.Mesh(new THREE.CylinderGeometry(.11, .11, .03, 32), wood); d.position.y = y + .015; d.castShadow = true; g.add(d); }
  for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2, rod = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, .35, 8), brass); rod.position.set(Math.cos(a) * .09, .205, Math.sin(a) * .09); rod.castShadow = true; g.add(rod); }
  const glass = lathe([[.012, .03], [.07, .06], [.075, .12], [.04, .18], [.01, .205], [.04, .23], [.075, .29], [.07, .35], [.012, .38]], new THREE.MeshPhysicalMaterial({ color: '#e8f0ee', roughness: .05, transparent: true, opacity: .22, clearcoat: 1, depthWrite: false }));
  glass.castShadow = false; g.add(glass);
  const sand = new THREE.MeshStandardMaterial({ color: '#d9b97a', roughness: .9 });
  g.add(lathe([[0, .03], [.066, .06], [.068, .09], [0, .13]], sand, 24));
  g.add(lathe([[0, .25], [.05, .27], [.06, .3], [0, .31]], sand, 24));
  return g;
}
function candle() {
  const g = new THREE.Group();
  g.add(lathe([[0, 0], [.11, 0], [.11, .015], [.05, .04], [.03, .09], [.045, .13], [.02, .18], [.04, .2], [.045, .215], [0, .215]], brass));
  const cdl = new THREE.Mesh(new THREE.CylinderGeometry(.022, .024, .2, 24), new THREE.MeshPhysicalMaterial({ color: '#efe6d0', roughness: .6, transmission: 0, sheen: .4 }));
  cdl.position.y = .315; cdl.castShadow = true; g.add(cdl);
  const flame = new THREE.Mesh(new THREE.SphereGeometry(.014, 16, 12), new THREE.MeshBasicMaterial({ color: '#ffd38a' })); flame.scale.set(1, 2.3, 1); flame.position.y = .44; g.add(flame);
  const light = new THREE.PointLight('#ffb35c', .35, 1.6, 2); light.position.y = .47; g.add(light);
  g.userData.flame = flame; g.userData.light = light;
  return g;
}
function pile() {
  const g = new THREE.Group(), cols = ['#5b2a22', '#2a3b33', '#6a5530'];
  let y = 0;
  cols.forEach((cc, i) => { const th = .07 + i * .012, m = new THREE.Mesh(new THREE.BoxGeometry(.78 - i * .07, th, .56 - i * .04), clothMat(cc, 90 + i)); m.position.set((i - 1) * .03, y + th / 2, 0); m.rotation.y = (i - 1) * .12; m.castShadow = m.receiveShadow = true; g.add(m);
    const pages = new THREE.Mesh(new THREE.BoxGeometry(.76 - i * .07, th * .8, .55 - i * .04), pageMat); pages.position.copy(m.position); pages.position.x += .012; pages.rotation.y = m.rotation.y; pages.castShadow = true; g.add(pages); y += th; });
  return g;
}
function bookend(side) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(.26, .02, .5), brassDark); base.position.set(side * .1, .01, 0); g.add(base);
  const up = new THREE.Mesh(new THREE.BoxGeometry(.03, .72, .48), brass); up.position.set(0, .37, 0); g.add(up);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(.05, 24, 16), brass); knob.position.set(0, .76, 0); g.add(knob);
  g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  return g;
}
const shadowAll = g => { g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); return g; };
const tris = (pts, mat) => { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3)); geo.computeVertexNormals(); return new THREE.Mesh(geo, mat); };
// encrier de verre sombre et plume d'oie (rayon des événements : les chroniques)
function inkwell() {
  const g = new THREE.Group();
  g.add(lathe([[0, 0], [.075, 0], [.082, .01], [.082, .055], [.06, .075], [.032, .085], [.032, .108], [0, .108]], new THREE.MeshPhysicalMaterial({ color: '#16202b', roughness: .08, clearcoat: 1, metalness: .1 })));
  const col = new THREE.Mesh(new THREE.TorusGeometry(.034, .006, 10, 32), brass); col.rotation.x = Math.PI / 2; col.position.y = .1; g.add(col);
  const s = new THREE.Shape(), F = [[0, .08], [-.012, .12], [-.026, .2], [-.031, .29], [-.024, .37], [-.01, .42], [0, .445], [.016, .4], [.025, .32], [.024, .23], [.017, .15], [.007, .1]];
  F.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y));
  const quill = new THREE.Group(), vane = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .002, bevelEnabled: false }), new THREE.MeshPhysicalMaterial({ color: '#efe7d6', roughness: .7, sheen: .6, side: THREE.DoubleSide }));
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(.0018, .0035, .445, 8), new THREE.MeshStandardMaterial({ color: '#d9ccb0', roughness: .5 })); shaft.position.set(0, .2225, .001);
  quill.add(vane, shaft); quill.position.set(.004, .06, 0); quill.rotation.set(.05, .5, -.42); g.add(quill);
  return shadowAll(g);
}
// cartes roulées, nouées d'un ruban (rayon des lieux)
function scrolls() {
  const g = new THREE.Group(), tons = ['#e6d6b0', '#dccaa0', '#eadfc4'];
  [[0, .036, -.045, .62], [.03, .036, .03, .7], [-.02, .1, -.005, .66]].forEach(([x, y, z, L], i) => {
    const roll = new THREE.Group();
    roll.add(new THREE.Mesh(new THREE.CylinderGeometry(.036, .036, L, 28), new THREE.MeshPhysicalMaterial({ color: tons[i], roughness: .92, sheen: .3 })));
    for (const sy of [-1, 1]) { const end = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .03, 12), woodMat(60 + i, 'x', [1, 1], { base: '#3b2213' })); end.position.y = sy * (L / 2 + .012); roll.add(end); }
    const rib = new THREE.Mesh(new THREE.TorusGeometry(.037, .004, 6, 28), new THREE.MeshStandardMaterial({ color: '#7d2a22', roughness: .6 })); rib.rotation.x = Math.PI / 2; rib.position.y = L * (.1 - .08 * i); roll.add(rib);
    roll.rotation.z = Math.PI / 2; roll.rotation.x = (i - 1) * .06; roll.position.set(x, y, z); g.add(roll);
  });
  return shadowAll(g);
}
// loupe de laiton posée à plat
function magnifier() {
  const g = new THREE.Group(), lens = new THREE.Group();
  lens.add(new THREE.Mesh(new THREE.TorusGeometry(.09, .009, 12, 48), brass));
  lens.add(new THREE.Mesh(new THREE.CircleGeometry(.088, 40), new THREE.MeshPhysicalMaterial({ color: '#e8f2f0', roughness: .02, transparent: true, opacity: .18, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false })));
  const fer = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .04, 16), brass); fer.rotation.z = Math.PI / 2; fer.position.x = .115; lens.add(fer);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(.013, .016, .17, 16), woodMat(61, 'x', [1, 1], { base: '#2a160b' })); handle.rotation.z = Math.PI / 2; handle.position.x = .22; lens.add(handle);
  lens.rotation.x = -Math.PI / 2; lens.position.y = .016; g.add(lens);
  return shadowAll(g);
}
// boule de cristal sur son pied, une volute de lumière dedans (rayon des fictions)
function crystalBall() {
  const g = new THREE.Group();
  g.add(lathe([[0, 0], [.1, 0], [.1, .016], [.06, .03], [.045, .06], [.07, .085], [0, .085]], brassDark));
  const ball = new THREE.Mesh(new THREE.SphereGeometry(.105, 40, 28), new THREE.MeshPhysicalMaterial({ color: '#d6e2ff', roughness: .03, clearcoat: 1, transparent: true, opacity: .26, depthWrite: false }));
  ball.position.y = .18; g.add(ball);
  const wisp = new THREE.Mesh(new THREE.TorusKnotGeometry(.035, .006, 80, 8, 2, 3), new THREE.MeshBasicMaterial({ color: '#b5c8ff', transparent: true, opacity: .75 }));
  wisp.position.y = .18; g.add(wisp); g.userData.spin = wisp;
  const l = new THREE.PointLight('#9fb6ff', .25, 1.2, 2); l.position.y = .18; g.add(l);
  g.traverse(o => { if (o.isMesh) { o.castShadow = o !== ball && o !== wisp; o.receiveShadow = true; } });
  return g;
}
// grue en papier plié
function crane(color = '#b8402f') {
  const m = new THREE.MeshStandardMaterial({ color, roughness: .85, side: THREE.DoubleSide, flatShading: true });
  const F = [.07, .045, 0], Bk = [-.07, .045, 0], Bo = [0, 0, 0], L = [0, .07, .03], Rr = [0, .07, -.03];
  const c = tris([F, L, Bo, Bk, Bo, L, F, Bo, Rr, Bk, Rr, Bo, F, Rr, L, Bk, L, Rr,
    [.05, .045, .006], [.07, .045, -.006], [.17, .2, 0], [.17, .2, 0], [.158, .19, .005], [.205, .178, 0],
    [-.05, .045, .006], [-.07, .045, -.006], [-.18, .17, 0],
    [.045, .068, .02], [-.045, .068, .02], [-.01, .17, .17], [.045, .068, -.02], [-.045, .068, -.02], [-.01, .15, -.17]], m);
  c.scale.setScalar(1.5); c.castShadow = c.receiveShadow = true;
  const g = new THREE.Group(); g.add(c); return g;
}
// microscope de laiton à tube incliné (rayon des sciences)
function microscope() {
  const g = new THREE.Group(), iron = new THREE.MeshPhysicalMaterial({ color: '#1d1f22', roughness: .35, clearcoat: .6, metalness: .3 });
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(.075, .085, .02, 3), iron); foot.position.y = .01; foot.rotation.y = Math.PI / 6; g.add(foot);
  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(.014, .016, .12, 16), brass); pillar.position.set(-.03, .08, 0); g.add(pillar);
  const stage = new THREE.Mesh(new THREE.BoxGeometry(.09, .008, .08), iron); stage.position.set(.005, .1, 0); g.add(stage);
  const slide = new THREE.Mesh(new THREE.BoxGeometry(.07, .002, .022), new THREE.MeshPhysicalMaterial({ color: '#dfeeea', roughness: .05, transparent: true, opacity: .5 })); slide.position.set(.005, .105, 0); g.add(slide);
  const mirror = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, .004, 24), new THREE.MeshPhysicalMaterial({ color: '#e8eef0', metalness: 1, roughness: .05 })); mirror.position.set(.005, .05, 0); mirror.rotation.z = .5; g.add(mirror);
  const arm = new THREE.Group(); arm.position.set(-.03, .14, 0); arm.rotation.z = -.32; g.add(arm);
  const tube = lathe([[0, -.02], [.02, -.02], [.014, 0], [.017, .01], [.017, .19], [.021, .2], [.021, .215], [.013, .225], [0, .225]], brass, 28); tube.position.x = .035; arm.add(tube);
  const knob = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, .055, 20), brassDark); knob.rotation.x = Math.PI / 2; knob.position.set(.0, .09, 0); arm.add(knob);
  const link = new THREE.Mesh(new THREE.BoxGeometry(.04, .03, .014), brass); link.position.set(.016, .09, 0); arm.add(link);
  return shadowAll(g);
}
// planétaire de laiton : soleil doré, planètes sur leurs bras, qui tourne lentement (rayon des sciences)
function orrery() {
  const g = new THREE.Group(), wood = woodMat(71, 'x', [1, 1], { base: '#3b2213' });
  g.add(lathe([[0, 0], [.13, 0], [.13, .02], [.1, .035], [0, .035]], wood));
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(.007, .009, .2, 12), brass); mast.position.y = .135; g.add(mast);
  const top = new THREE.Group(); top.position.y = .24; g.add(top);
  top.add(new THREE.Mesh(new THREE.SphereGeometry(.038, 28, 18), new THREE.MeshPhysicalMaterial({ color: '#f0c050', metalness: .9, roughness: .25, emissive: '#5a3a08', emissiveIntensity: .4 })));
  [[.08, .012, '#9a8f86', 0, -.01], [.13, .019, '#3d6fa8', 2.2, -.03], [.19, .016, '#b4553a', 4.1, -.05], [.26, .028, '#c8a77a', 5.4, -.07]].forEach(([r, s, c, a, dy]) => {
    const p = new THREE.Group(); p.rotation.y = a; top.add(p);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(.0035, .0035, r, 8), brass); bar.rotation.z = Math.PI / 2; bar.position.set(r / 2, dy, 0); p.add(bar);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(.003, .003, -dy + .001, 8), brass); rod.position.set(r, dy / 2, 0); if (dy) p.add(rod);
    const pl = new THREE.Mesh(new THREE.SphereGeometry(s, 20, 14), new THREE.MeshPhysicalMaterial({ color: c, roughness: .5, clearcoat: .4 })); pl.position.set(r, 0, 0); p.add(pl);
  });
  g.userData.spin = top;
  return shadowAll(g);
}
// le décor de chaque rayon : [largeur, fabrique, décalage en profondeur, rotation], posé de droite à gauche
const grand = (mk, k) => () => { const o = mk(); o.scale.setScalar(k); return o; };
const DECOR = {
  evenement: [[.95, pile, -.1], [.4, grand(hourglass, 1.25), 0], [.5, grand(inkwell, 1.4), .02, -.6]],
  lieu: [[.7, globe, 0], [.95, grand(scrolls, 1.3), -.08, .15], [.6, grand(magnifier, 1.5), .06, .5]],
  science: [[1.05, grand(orrery, 2), -.04], [.5, grand(microscope, 2.3), .04, -.5], [.6, grand(magnifier, 1.5), .1, .9]],
  fiction: [[.4, grand(candle, 1.15), 0], [.6, grand(crystalBall, 1.5), -.04], [.8, grand(crane, 1.9), .04, .7]],
};
function plate(text, sub) {      // plaque de laiton gravée sur le chant du rayon
  const P = canvas(1024, 160), { c, w, h } = P;
  const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#e6c578'); gr.addColorStop(.5, '#b98f43'); gr.addColorStop(1, '#8c6a30'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
  c.strokeStyle = 'rgba(60,40,15,.7)'; c.lineWidth = 3; c.strokeRect(10, 10, w - 20, h - 20);
  c.fillStyle = 'rgba(45,28,10,.92)'; c.textAlign = 'center'; c.font = `600 64px ${SERIF}`;
  const T = text.toUpperCase(), sp = 9; let tot = 0; for (const ch of T) tot += c.measureText(ch).width + sp; let x = w / 2 - tot / 2 + sp / 2; c.textAlign = 'left';
  for (const ch of T) { c.fillText(ch, x, sub ? 82 : 102); x += c.measureText(ch).width + sp; }
  if (sub) { c.textAlign = 'center'; c.font = `italic 34px ${SERIF}`; c.fillText(sub, w / 2, 132, w - 100); }
  for (const sx of [34, w - 34]) { c.fillStyle = 'rgba(60,40,15,.8)'; c.beginPath(); c.arc(sx, h / 2, 9, 0, 7); c.fill(); }
  const m = new THREE.Mesh(new THREE.BoxGeometry(.84, .13, .012), new THREE.MeshPhysicalMaterial({ map: tex(P.cv), metalness: .85, roughness: .35 }));
  m.castShadow = true; return m;
}
function emptyCard(text) {      // petit carton manuscrit posé contre le fond d'un rayon vide
  const P = canvas(512, 330), { c, w, h } = P; c.fillStyle = '#e9dfc6'; c.fillRect(0, 0, w, h);
  c.strokeStyle = 'rgba(120,90,50,.5)'; c.lineWidth = 2; c.strokeRect(16, 16, w - 32, h - 32);
  c.fillStyle = '#3a2a1a'; c.textAlign = 'center'; c.font = `italic 46px ${SERIF}`;
  const words = text.split(' '); let line = '', y = 130; for (const wd of words) { if (c.measureText(line + wd).width > w - 90) { c.fillText(line, w / 2, y); y += 58; line = ''; } line += wd + ' '; } c.fillText(line, w / 2, y);
  const m = new THREE.Mesh(new THREE.BoxGeometry(.62, .4, .006), [pageMat, pageMat, pageMat, pageMat, new THREE.MeshPhysicalMaterial({ map: tex(P.cv), roughness: .9 }), pageMat]);
  m.castShadow = m.receiveShadow = true; return m;
}

// ---------------------------------------------------------------- scène, lumière, rendu
const cvs = document.getElementById('scene');
// léger (téléphone) : pas de passes d'effets, donc l'anticrénelage natif ; 1,5 pixel par point au plus
const renderer = new THREE.WebGLRenderer({ canvas: cvs, antialias: LEGER, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(LEGER ? 1.5 : 2, devicePixelRatio)); renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.shadowMap.autoUpdate = false;   // lampes et meuble fixes : les ombres ne se recalculent que si un livre bouge
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.35;
const scene = new THREE.Scene();
{ const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .22; }   // reflets doux pour le laiton et l'or
scene.background = new THREE.Color('#070504'); scene.fog = new THREE.Fog('#070504', 14, 30);
const camera = new THREE.PerspectiveCamera(30, innerWidth / innerHeight, .05, 60);
const composer = LEGER ? null : new EffectComposer(renderer, new THREE.WebGLRenderTarget(innerWidth, innerHeight, { type: THREE.HalfFloatType, samples: 4 }));
let gtao = null;
if (composer) {
  composer.addPass(new RenderPass(scene, camera));
  gtao = new GTAOPass(scene, camera, innerWidth, innerHeight);
  { const setSize = gtao.setSize.bind(gtao); gtao.setSize = (w, h) => setSize(Math.ceil(w / 2), Math.ceil(h / 2)); }   // occlusion ambiante à demi-résolution : deux fois moins chère, invisible à l'œil gtao.updateGtaoMaterial({ radius: .3, distanceExponent: 1.4, thickness: 1, scale: 1.1, samples: 16 }); composer.addPass(gtao);
  const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), .22, .5, .92); composer.addPass(bloom);
  composer.addPass(new OutputPass());
}
const rendre = () => composer ? composer.render() : renderer.render(scene, camera);
const hemi = new THREE.HemisphereLight('#ffe2bd', '#2a1c12', .5); scene.add(hemi);
let shelfDim = 1;
// deux projecteurs à ombre pour tous les rayons : ils suivent la vue (on n'en voit jamais plus d'un et demi à la fois)
const lampes = new Lampes(scene, 2, () => { const sp = new THREE.SpotLight('#ffcf94', 0, 4.8, 1.15, .9, 1.3); sp.castShadow = true; sp.shadow.mapSize.setScalar(LEGER ? 512 : 1024); sp.shadow.bias = -.0004; sp.shadow.radius = 3; return sp; });
const focusVue = new THREE.Vector3();
const fill = new THREE.DirectionalLight('#ffd9a8', .55); fill.position.set(-4, 6, 9); scene.add(fill);
const lectern = new THREE.SpotLight('#fff0d8', 0, 9, .5, .7, 1.2); scene.add(lectern, lectern.target);    // éclaire le livre qu'on tient

// ---------------------------------------------------------------- la bibliothèque
const IW = 6.2, PITCH = 1.78, BASE = .42, SHD = 1.16, ZB = -.62;   // largeur intérieure, pas des rayons, socle, profondeur, fond
// ---- répartir chaque famille sur autant de rayons qu'il faut
// Un rayon garde de la place pour un serre-livre et un objet. Les événements se rangent par date et changent de rayon
// de préférence entre deux siècles ; les autres familles par titre (sans l'article), en rayons de largeur égale.
const PLACE = IW - 1.9, epaisseur = b => .27 + .06 * Math.max(0, (b.pages || 1) - 1) + .012;
const romain = n => [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']].reduce((s, [v, r]) => { while (n >= v) { s += r; n -= v; } return s; }, '');
const siecleDe = a => a == null ? null : a > 0 ? Math.ceil(a / 100) : -Math.ceil(-a / 100 + 1e-9) || -1;
function nomSiecles(a, b) {
  if (a == null) return '';
  const av = a < 0 && b < 0, f = s => t.romains ? romain(Math.abs(s)) : Math.abs(s), [x, y] = [a, b];
  if (a === b) return t.romains ? t.siecle(Math.abs(a), a < 0).replace(/^\d+/, f(a)) : t.siecle(Math.abs(a), a < 0);
  if (a < 0 && b > 0) return t.de(nomSiecles(a, a), nomSiecles(b, b)).replace(/ siècle| century/g, t.romains ? ' s.' : ' c.');
  return t.romains ? t.siecles(Math.abs(x), Math.abs(y), av).replace(/^\d+/, f(x)).replace(/– \d+/, '– ' + f(y)) : t.siecles(Math.abs(x), Math.abs(y), av);
}
const cleTitre = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/^(l'|l’|le |la |les |un |une |the |a |an )/i, '').toLowerCase();
function rayonner(familles) {
  const out = [];
  for (const F of familles) {
    let rayons = [];
    if (F.id === 'evenement') {
      const L = [...F.livres].sort((a, b) => (a.annee ?? 1e9) - (b.annee ?? 1e9) || a.titre.localeCompare(b.titre)), paquets = [];
      for (const b of L) { const s = siecleDe(b.annee), p = paquets.at(-1); if (p && p.s === s) p.livres.push(b); else paquets.push({ s, livres: [b] }); }
      let cur = [], w = 0;
      for (const p of paquets) {
        const pw = p.livres.reduce((a, b) => a + epaisseur(b), 0);
        if (cur.length && w + pw > PLACE) { rayons.push(cur); cur = []; w = 0; }
        for (const b of p.livres) { if (cur.length && w + epaisseur(b) > PLACE) { rayons.push(cur); cur = []; w = 0; } cur.push(b); w += epaisseur(b); }
      }
      if (cur.length || !rayons.length) rayons.push(cur);
    } else {
      const L = [...F.livres].sort((a, b) => cleTitre(a.titre).localeCompare(cleTitre(b.titre))), tot = L.reduce((a, b) => a + epaisseur(b), 0);
      const n = Math.max(1, Math.ceil(tot / PLACE)), cible = tot / n; let cur = [], w = 0;
      for (const b of L) { if (cur.length && w + epaisseur(b) / 2 > cible * (rayons.length + 1) && rayons.length < n - 1) { rayons.push(cur); cur = []; } cur.push(b); w += epaisseur(b); }
      rayons.push(cur);
    }
    rayons.forEach((livres, i) => {
      let etiquette = null;
      if (rayons.length > 1 && livres.length) {
        if (F.id === 'evenement') etiquette = nomSiecles(siecleDe(livres[0].annee), siecleDe(livres.at(-1).annee));
        else { const a = cleTitre(livres[0].titre)[0]?.toUpperCase(), z = cleTitre(livres.at(-1).titre)[0]?.toUpperCase(); etiquette = a === z ? a : `${a} – ${z}`; }
      }
      out.push({ ...F, livres, etiquette, dernier: i === rayons.length - 1, nRayons: rayons.length });
    });
  }
  return out;
}
const books = [], spins = [], flames = [], rayons = [];
async function build(cat, progres = () => {}) {
  // les couvertures ne se chargent plus ici : seulement quand on approche un livre (proches)
  progres(0);
  const groups = rayonner(FAMILLES.map(f => ({ ...f, livres: cat.livres.filter(b => rayonDe(b) === f.id) })));
  const S = groups.length, top = BASE + S * PITCH, wood = woodMat(1, 'x', [2, 1]), woodV = woodMat(2, 'y', [1, 3]), back = damaskMat();
  const box = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; scene.add(o); return o; };
  // montants, socle, corniche moulurée, fond damassé
  for (const sx of [-1, 1]) { box(.16, top + .5, SHD + .14, woodV, sx * (IW / 2 + .08), (top + .5) / 2, ZB + (SHD + .14) / 2 - .05);
    box(.06, top + .38, .05, woodV, sx * (IW / 2 + .2), (top + .38) / 2 + .02, ZB + SHD + .06); }
  box(IW + .5, BASE, SHD + .1, wood, 0, BASE / 2, ZB + SHD / 2);
  box(IW + .62, .06, SHD + .22, wood, 0, BASE + .03 - BASE, ZB + SHD / 2 + .01).position.y = .03;
  const prof = new THREE.Shape(); [[0, 0], [.16, 0], [.16, .05], [.21, .09], [.21, .14], [.26, .2], [.26, .26], [0, .26]].forEach(([x, y], i) => i ? prof.lineTo(x, y) : prof.moveTo(x, y));
  const corn = new THREE.Mesh(new THREE.ExtrudeGeometry(prof, { depth: IW + .64, bevelEnabled: false }), wood); corn.rotation.y = Math.PI / 2; corn.position.set(-(IW + .64) / 2, top + .02, ZB + SHD + .06);
  corn.castShadow = corn.receiveShadow = true; scene.add(corn); box(IW + .64, .26, SHD, wood, 0, top + .15, ZB + SHD / 2 - .05);
  const bp = new THREE.Mesh(new THREE.PlaneGeometry(IW, top - BASE), back); bp.position.set(0, (top + BASE) / 2, ZB); bp.receiveShadow = true; scene.add(bp);
  // mur et parquet
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), new THREE.MeshStandardMaterial({ color: '#1b1410', roughness: .95 })); wall.position.set(0, 8, ZB - .1); scene.add(wall);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), woodMat(30, 'x', [6, 8], { base: '#1e130b', light: '#3a2516' })); floor.rotation.x = -Math.PI / 2; floor.position.z = 4; floor.receiveShadow = true; scene.add(floor);
  // rayons
  for (let k = 0; k < S; k++) {
    const G = groups[k], y0 = BASE + (S - 1 - k) * PITCH, yTop = y0 + PITCH;
    box(IW, .07, SHD, wood, 0, y0 + .035, ZB + SHD / 2);                                  // tablette
    box(IW, .11, .05, wood, 0, y0 + .0, ZB + SHD + .02);                                   // chant mouluré
    const pl = plate(G.nom, G.etiquette || G.sous); pl.position.set(0, y0 - .0, ZB + SHD + .052); scene.add(pl);
    // lampe de laiton accrochée sous la tablette du dessus, qui éclaire le rayon
    const lampY = yTop - .1, bar = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, IW * .62, 24, 1, false, 0, Math.PI), brass);
    bar.rotation.z = Math.PI / 2; bar.rotation.x = -.4; bar.position.set(0, lampY, ZB + SHD - .02); bar.castShadow = true; scene.add(bar);
    const glow = new THREE.Mesh(new THREE.BoxGeometry(IW * .58, .008, .03), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffb35c').multiplyScalar(.9) })); glow.position.set(0, lampY - .035, ZB + SHD - .03); scene.add(glow);
    for (const sx of [-1, 1]) { const arm = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .2, 8), brass); arm.position.set(sx * IW * .26, lampY + .07, ZB + SHD - .1); arm.rotation.x = .9; scene.add(arm); }
    lampes.lieu(new THREE.Vector3(0, lampY - .05, ZB + SHD + .25), new THREE.Vector3(0, y0 + .2, ZB + .2), 16);
    // les livres, debout, dos vers nous, serrés entre deux serre-livres
    let x = -IW / 2 + .5; const zc = ZB + SHD - .2 - BOOK.D / 2 - .12;
    if (G.livres.length) { const be = bookend(-1); be.position.set(x - .06, y0 + .07, zc); scene.add(be); x += .02; }
    for (const b of G.livres) {
      const bk = makeBook(b, k <= 2 ? 128 : 32), t = bk.userData.t;
      bk.position.set(x + t / 2, y0 + .07 + BOOK.H / 2 + .002, zc); scene.add(bk);
      bk.userData.home = bk.position.clone(); bk.userData.rayon = k; books.push(bk); x += t + .012;
    }
    if (G.livres.length) { const be = bookend(1); be.position.set(x + .05, y0 + .07, zc); scene.add(be); x += .3; }
    else { const card = emptyCard(G.vide || t.rayonVide); card.position.set(-IW / 2 + 1.1, y0 + .07 + .2, ZB + .2); card.rotation.set(-.12, .1, 0); scene.add(card); x = -IW / 2 + 1.9; }
    // décor dans la place qui reste, à droite
    const deco = G.dernier ? DECOR[G.id] || DECOR.evenement : [];        // le décor seulement sur le dernier rayon d'une famille (ses lampes ne se multiplient pas)
    let r = IW / 2 - .3;
    for (const [i, [w, mk, dz = 0, ry = 0]] of deco.entries()) { if (r - w < x + .2) continue;
      const o = mk(); o.position.set(r - w / 2, y0 + .07, ZB + SHD / 2 + dz); o.rotation.y += ry + ((k * 1.7 + i) % 1 - .5) * .3; scene.add(o);
      if (o.userData.spin) spins.push(o.userData.spin); if (o.userData.flame) flames.push(o.userData); r -= w + .2; }
    rayons.push({ ...G, y: y0 + PITCH * .5 + .05 });
  }
  progres(books.length);
  return { S, top };
}

// ---------------------------------------------------------------- caméra, survol, choix
const ui = { bulle: document.getElementById('bulle'), fiche: document.getElementById('fiche'), noir: document.getElementById('noir'), cherche: document.getElementById('cherche'),
  msg: document.querySelector('#noir .msg'), titre: document.querySelector('#noir .titre'), filet: document.querySelector('#noir .filet'),
  familles: document.getElementById('familles'), langueLivres: document.getElementById('langue-livres'), rayons: document.getElementById('rayons'), compte: document.getElementById('compte') };
const view = { y: 0, ty: 0, mx: 0, my: 0, smx: 0, smy: 0, min: 0, max: 0 };
let hovered = null, chosen = null, opening = null, filtre = { famille: 'tous', q: '', langue: 'toutes' };
let CAMZ = 8.6, BAISSE = 0;   // BAISSE : en portrait, la vue vise un peu plus bas pour que le meuble remonte sous l'en-tête compact
function fitCamera() {     // tout le meuble en largeur (avec une marge pour la navigation), un rayon et demi en hauteur
  const tv = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), wide = innerWidth > 900, droit = camera.aspect < .8;   // droit : téléphone en portrait, le meuble au plus près
  const zW = ((IW + (droit ? .25 : .9)) / 2) / (tv * camera.aspect) / (wide ? .74 : 1), zH = (PITCH * 1.5 / 2) / tv;
  CAMZ = Math.max(zW, zH) + .4;
  BAISSE = droit ? .09 * 2 * CAMZ * tv : 0;
  // en portrait la caméra recule bien plus loin (le meuble doit tenir en largeur) : le brouillard recule d'autant
  const recul = droit ? Math.max(0, CAMZ - 12) : 0; scene.fog.near = 14 + recul; scene.fog.far = 30 + recul;
}
function camTarget() { return new THREE.Vector3(view.smx * .35, view.y - BAISSE, 0); }
function updateCamera() {
  const tg = camTarget(); camera.position.set(tg.x + view.smx * .5, tg.y + .25 + view.smy * .2, CAMZ); camera.lookAt(tg.x * .4, tg.y - .05, -.4);
}
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
function pick(e) {
  ndc.set(e.clientX / innerWidth * 2 - 1, -e.clientY / innerHeight * 2 + 1); ray.setFromCamera(ndc, camera);
  const hits = ray.intersectObjects(books.flatMap(b => b.userData.meshes), false);
  return hits.length ? hits[0].object.userData.book : null;
}
const matches = b => {
  const d = b.userData.b, q = filtre.q.trim().toLowerCase();
  const fam = filtre.famille === 'tous' || rayonDe(d) === filtre.famille;
  const txt = !q || [...textes(d), d.auteur, String(d.annee ?? ''), nomLangue(d.langue)].join(' ').toLowerCase().includes(q);
  const lg = filtre.langue === 'toutes' || d.langue === filtre.langue;
  return fam && txt && lg;
};
const fmtDuree = s => s == null ? '—' : s < 60 ? `${Math.round(s)} s` : `${Math.floor(s / 60)} min ${String(Math.round(s % 60)).padStart(2, '0')} s`;
const FAMNOM = Object.fromEntries(FAMILLES.map(f => [f.id, f.un]));
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
// l'atelier ouvert directement sur le plateau de ce livre (?lang et ?banc suivent)
const lienCoulisses = d => { const q = new URLSearchParams(location.search); q.set('livre', d.id); return 'coulisses.html?' + q; };
function showFiche(bk) {
  const d = bk.userData.b, f = ui.fiche;
  const lg = d.langue === L ? '' : `<span class="langue" lang="${esc(d.langue)}">${esc((traduit(d) ? t.texteTraduit : t.texteOriginal)(nomLangue(d.langue)))}</span>`;
  const tx = traduit(d) ? L : d.langue, tags = tr(d, 'tags');
  const reperes = [fmtDuree(d.duree), t.pages(d.pages), tr(d, 'lieu')].filter(Boolean);
  f.innerHTML = `<button class="poignee" type="button" aria-label="${esc(t.deplier)}"></button>
    <button class="fermer" type="button" aria-label="${esc(t.ranger)}" title="${esc(t.ranger)}"><svg viewBox="0 0 16 16"><path d="M3 3l10 10M13 3 3 13"/></svg></button>
    <div class="defile">
    <div class="surtitre">${esc(FAMNOM[rayonDe(d)] || '')}${tr(d, 'date') ? ' · ' + esc(tr(d, 'date')) : ''}</div>
    <div lang="${tx}"><h2>${esc(tr(d, 'titre'))}</h2><p class="sous">${esc(tr(d, 'sousTitre'))}</p></div>${lg}
    <ul class="reperes">${reperes.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    ${d.images?.affiche ? `<figure><img src="${esc(d.images.affiche)}" alt="${esc(t.alt(tr(d, 'titre')))}"></figure>` : ''}
    <p class="resume" lang="${tx}">${esc(tr(d, 'resume'))}</p>
    ${tags?.length ? `<div class="tags">${tags.map(x => `<span>${esc(x)}</span>`).join('')}</div>` : ''}
    <dl><dt>${t.langue}</dt><dd>${esc(nomLangue(d.langue))}</dd><dt>${t.auteur}</dt><dd>${esc(d.auteur)}</dd>
      <dt>${t.licence}</dt><dd>${esc(d.licence)}</dd><dt>${t.moteur}</dt><dd>${t.version(esc(d.moteur))}</dd></dl>
    ${d.sources?.length ? `<details><summary>${t.sources(d.sources.length)}</summary><ul>${d.sources.map(s => `<li>${esc(s)}</li>`).join('')}</ul></details>` : ''}
    ${d.coulisses ? `<a class="vers-coulisses" href="${lienCoulisses(d)}">${t.voirCoulisses}</a>` : ''}
    </div>
    <div class="actions"><button id="ouvrir" class="principal" type="button"><svg viewBox="0 0 20 20"><path d="M10 5.5C8 4 5.5 3.6 2.5 4v11c3-.4 5.5 0 7.5 1.5 2-1.5 4.5-1.9 7.5-1.5V4c-3-.4-5.5 0-7.5 1.5zM10 5.5v11"/></svg>${t.ouvrir}</button><span class="touches">${t.touches}</span></div>`;
  f.classList.remove('deplie'); f.classList.add('visible');
  f.querySelector('#ouvrir').onclick = () => openBook(bk); f.querySelector('.fermer').onclick = () => choose(null);
}
function choose(bk) {
  if (opening) return;
  if (chosen && chosen !== bk) chosen.userData.out = 0;
  chosen = bk; ui.bulle.classList.remove('visible');
  if (bk) { bk.userData.out = bk.userData.out || 0; showFiche(bk); } else ui.fiche.classList.remove('visible');
}
function openBook(bk) {
  if (opening) return; opening = { bk, t0: performance.now() };
  ui.msg.textContent = t.ouvreLivre(tr(bk.userData.b, 'titre')); ui.titre.textContent = ''; ui.filet.classList.add('indetermine');
  setTimeout(() => ui.noir.classList.remove('leve'), 900);
  setTimeout(() => { location.href = bk.userData.b.url; }, 1900);
}
// pose de présentation : le livre tenu devant la caméra, couverture face à nous, dos en haut
const qPresent = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -Math.PI / 2).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -Math.PI / 2));
function presentPos() {
  const d = 4.3 * Math.max(1, .75 / camera.aspect), vh = 2 * d * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), vw = vh * camera.aspect;
  const bas = feuilletBas(), cote = !bas && innerWidth > 560;   // la fiche à droite : le livre à gauche ; la fiche en bas : le livre au-dessus
  const fwd = new THREE.Vector3(); camera.getWorldDirection(fwd);
  const right = new THREE.Vector3().crossVectors(fwd, camera.up).normalize(), up = new THREE.Vector3().crossVectors(right, fwd);
  return camera.position.clone().addScaledVector(fwd, d).addScaledVector(right, cote ? -vw * (innerWidth > 900 ? .2 : .24) : 0).addScaledVector(up, bas ? vh * .27 : -.05);
}

// ---------------------------------------------------------------- interface
function buildUI(cat) {
  const n = cat.livres.length;
  ui.compte.textContent = t.compte(n, rayons.length);
  const presentes = [...new Set(cat.livres.map(b => b.langue))].sort();
  ui.langueLivres.innerHTML = `<option value="toutes">${t.toutesLangues}</option>` + presentes.map(l => `<option value="${l}">${esc(nomLangue(l))}</option>`).join('');
  ui.langueLivres.hidden = presentes.length < 2;
  ui.langueLivres.onchange = () => { filtre.langue = ui.langueLivres.value; const first = books.find(matches); if (first) view.ty = rayons[first.userData.rayon].y; };
  const chips = [['tous', t.tous]].concat(FAMILLES.filter(f => rayons.some(r => r.id === f.id)).map(f => [f.id, f.nom]));
  ui.familles.innerHTML = chips.map(([id, nom]) => `<button data-f="${id}" class="${id === 'tous' ? 'actif' : ''}">${nom}</button>`).join('');
  ui.familles.onclick = e => { const id = e.target.dataset?.f; if (!id) return; filtre.famille = id; [...ui.familles.children].forEach(b => b.classList.toggle('actif', b.dataset.f === id));
    const r = rayons.find(r => r.id === id); if (r) view.ty = r.y; };
  // navigation par famille (une famille peut occuper plusieurs rayons) : on va à son premier rayon
  const fams = [...new Set(rayons.map(r => r.id))].map(id => { const rs = rayons.filter(r => r.id === id); return { id, nom: rs[0].nom, n: rs.reduce((a, r) => a + r.livres.length, 0), k: rs.length, y: rs[0].y }; });
  ui.rayons.innerHTML = fams.map((f, i) => `<button data-i="${i}">${f.nom}<span>${t.livres(f.n)}${f.k > 1 ? ' · ' + t.nRayons(f.k) : ''}</span></button>`).join('');
  ui.rayons.onclick = e => { const b = e.target.closest('button'); if (b) view.ty = fams[+b.dataset.i].y; };
  navFams = fams;
  const entete = document.querySelector('header'), loupe = document.getElementById('loupe');
  loupe.setAttribute('aria-label', t.chercher);
  loupe.onclick = () => { const o = !entete.classList.contains('cherche') || !!filtre.q; entete.classList.toggle('cherche', o); loupe.setAttribute('aria-expanded', o);
    if (o) ui.cherche.focus(); };
  ui.cherche.addEventListener('blur', () => { if (!filtre.q) { entete.classList.remove('cherche'); loupe.setAttribute('aria-expanded', false); } });
  ui.cherche.oninput = () => { filtre.q = ui.cherche.value; const first = books.find(matches); if (first && filtre.q) view.ty = rayons[first.userData.rayon].y; };
}
poignee(ui.fiche, () => choose(null));
// au doigt : glisser verticalement fait défiler les rayons (un rayon pour ~ un tiers d'écran) ; un glissé n'est pas un choix
const glisse = { id: null, y0: 0, ty0: 0, bouge: false };
cvs.addEventListener('pointerdown', e => { if (e.pointerType !== 'touch' || chosen || opening) return; Object.assign(glisse, { id: e.pointerId, y0: e.clientY, ty0: view.ty, bouge: false }); });
addEventListener('pointerup', e => { if (e.pointerId === glisse.id) { glisse.id = null; setTimeout(() => { glisse.bouge = false; }, 0); } });
addEventListener('pointercancel', () => { glisse.id = null; glisse.bouge = false; });
addEventListener('pointermove', e => {
  if (e.pointerType === 'touch') {
    if (e.pointerId !== glisse.id) return;
    const dy = e.clientY - glisse.y0; if (Math.abs(dy) > 10) glisse.bouge = true;
    if (glisse.bouge) view.ty = clamp(glisse.ty0 + dy * PITCH / (innerHeight * .34), view.min, view.max);
    return;
  }
  view.mx = e.clientX / innerWidth - .5; view.my = e.clientY / innerHeight - .5;
  if (chosen || opening) return;
  const bk = e.target === cvs ? pick(e) : null; hovered = bk && matches(bk) ? bk : null; cvs.classList.toggle('main', !!hovered);
  if (hovered) { const d = hovered.userData.b; ui.bulle.innerHTML = `<b>${esc(tr(d, 'titre'))}</b><i>${esc(tr(d, 'sousTitre'))}</i><small>${esc(FAMNOM[rayonDe(d)] || '')}${d.annee != null ? ' · ' + d.annee : ''}${d.pages > 1 ? ' · ' + t.pages(d.pages) : ''}${d.langue !== L ? ' · ' + d.langue.toUpperCase() : ''}</small>`;
    ui.bulle.style.left = Math.min(innerWidth - 340, e.clientX + 18) + 'px'; ui.bulle.style.top = (e.clientY + 18) + 'px'; ui.bulle.classList.add('visible'); }
  else ui.bulle.classList.remove('visible');
});
cvs.addEventListener('click', e => { if (opening || glisse.bouge) return; const bk = pick(e); if (bk && matches(bk)) choose(bk === chosen ? chosen : bk); else if (chosen) choose(null); });
addEventListener('wheel', e => { if (chosen || e.target.closest('aside')) return; view.ty = clamp(view.ty - e.deltaY * .004, view.min, view.max); }, { passive: true });
addEventListener('keydown', e => {
  if (e.target === ui.cherche) { if (e.key === 'Escape') ui.cherche.blur(); return; }
  if (e.key === 'Escape') choose(null);
  if (e.key === 'Enter' && chosen) openBook(chosen);
  if (e.key === 'ArrowDown') view.ty = clamp(view.ty - PITCH, view.min, view.max);
  if (e.key === 'ArrowUp') view.ty = clamp(view.ty + PITCH, view.min, view.max);
});
document.addEventListener('pointerleave', () => { hovered = null; ui.bulle.classList.remove('visible'); });
addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); fitCamera(); renderer.setSize(innerWidth, innerHeight); composer?.setSize(innerWidth, innerHeight); redessiner(); });
addEventListener('pageshow', e => { if (e.persisted) { opening = null; choose(null); ui.noir.classList.add('leve'); ui.msg.textContent = t.chargement; ui.filet.classList.remove('indetermine'); } });   // retour arrière depuis un diorama

// ---------------------------------------------------------------- animation
const tmpQ = new THREE.Quaternion(), qId = new THREE.Quaternion(), qTilt = new THREE.Quaternion();
let last = performance.now();
// On ne redessine que si quelque chose bouge (caméra, livre, lumière) ; au repos, 12 images par seconde suffisent à la
// flamme et au globe (la cadence image par image des dioramas), et le GPU se repose le reste du temps.
let navFams = [];
let rendus = 0, lastRender = -1e9, bestShown = -1, choixShown = null; const IDLE = 1000 / 12, EPS = 1e-4;
const redessiner = () => { lastRender = -1e9; renderer.shadowMap.needsUpdate = true; };
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  const k = 1 - Math.exp(-dt * 6);
  let moving = Math.abs(view.ty - view.y) > EPS || Math.abs(view.mx - view.smx) > EPS || Math.abs(view.my - view.smy) > EPS, booksMoving = false;
  view.y += (view.ty - view.y) * k; view.smx += (view.mx - view.smx) * k * .6; view.smy += (view.my - view.smy) * k * .6;
  updateCamera();
  // rayon actif dans la navigation
  let best = 0; rayons.forEach((r, i) => { if (Math.abs(r.y - view.y) < Math.abs(rayons[best].y - view.y)) best = i; });
  { const voulus = [chosen, hovered].filter(Boolean).map(b => b.userData.b.id); if (voulus.join() !== proches.dernier) { proches.dernier = voulus.join(); if (voulus.length) proches.vouloir(voulus); } }
  if (best !== bestShown) { const fi = navFams.findIndex(f => f.id === rayons[best].id); [...ui.rayons.children].forEach((b, i) => b.classList.toggle('actif', i === fi)); bestShown = best; nets(best); }
  for (const bk of books) {
    const u = bk.userData, on = matches(bk), isC = bk === chosen;
    u.hov = (u.hov || 0) + (((bk === hovered && !chosen) ? 1 : 0) - (u.hov || 0)) * k * 1.6;
    u.out = (u.out || 0) + ((isC ? 1 : 0) - (u.out || 0)) * k * .9;
    u.dim = (u.dim ?? 0) + ((on ? 0 : 1) - (u.dim ?? 0)) * k;
    // livre au repos (même pose qu'à l'image précédente) : rien à recalculer ; le livre tenu suit la caméra
    const L = u.posee, op0 = opening && opening.bk === bk;
    if (L && !op0 && !(isC && moving) && Math.abs(L[0] - u.hov) < EPS && Math.abs(L[1] - u.out) < EPS && Math.abs(L[2] - u.dim) < EPS) continue;
    u.posee = [u.hov, u.out, u.dim]; booksMoving = true;
    // sur le rayon : tiré vers nous au survol, la tête inclinée comme sous le doigt
    const home = u.home.clone(); home.z += u.hov * .16 - u.dim * .1; home.y += u.hov * .015;
    qTilt.setFromAxisAngle(new THREE.Vector3(1, 0, 0), u.hov * .07);
    const e = ease(clamp(u.out));
    if (e > .001) {
      const p = presentPos(), lift = Math.sin(e * Math.PI) * .5;
      bk.position.lerpVectors(home, p, e); bk.position.y += lift * (1 - e) + 0; bk.position.z += Math.sin(clamp(u.out * 1.6) * Math.PI) * .35 * (1 - e);
      tmpQ.copy(qTilt).slerp(qPresent, ease(clamp((u.out - .15) / .85))); bk.quaternion.copy(tmpQ);
    } else { bk.position.copy(home); bk.quaternion.copy(qTilt); }
    for (const { m, c } of u.mats) m.color.copy(c).multiplyScalar(1 - .62 * u.dim);
    // ouverture : le plat avant tourne autour du dos
    const op = opening && opening.bk === bk ? ease(clamp((now - opening.t0) / 1300)) : 0;
    u.hinge.rotation.y = -2.1 * op;
  }
  if (Math.abs((chosen ? 5 : 0) - lectern.intensity) > .002 || Math.abs((chosen ? .3 : 1) - shelfDim) > EPS) moving = true;
  lectern.intensity += ((chosen ? 5 : 0) - lectern.intensity) * k;
  shelfDim += ((chosen ? .3 : 1) - shelfDim) * k; lampes.facteur = shelfDim; if (lampes.placer(focusVue.set(0, view.y - PITCH * .5, 0))) { renderer.shadowMap.needsUpdate = true; moving = true; } hemi.intensity = .5 * (.5 + .5 * shelfDim);
  if (!!chosen !== choixShown) { document.body.classList.toggle('choix', !!chosen); choixShown = !!chosen; }
  if (chosen) { lectern.position.copy(camera.position).add(new THREE.Vector3(-1.2, 1.4, .3)); lectern.target.position.copy(chosen.position); }
  for (const s of spins) s.rotation.y += dt * .08;
  for (const f of flames) { const fl = .85 + .15 * Math.sin(now * .013) * Math.sin(now * .0071 + 1); f.flame.scale.set(1, 2.3 * fl, 1); f.light.intensity = .35 * fl; }
  for (let i = 0; i < 3 && aAjuster.length; i++) { const bk = aAjuster.shift(), u = bk.userData, w = voulu(u); if (w !== u.dosSW && w !== 384) { dos(u, u.spineMat, u.b, u.t, w); moving = true; } }
  if (booksMoving) renderer.shadowMap.needsUpdate = true;
  if (moving || booksMoving || now - lastRender >= IDLE - 2) { rendre(); lastRender = now; rendus++; }
  requestAnimationFrame(frame);
}

// ---------------------------------------------------------------- démarrage
// Tout se prépare sous l'écran de chargement (animé en CSS, donc fluide même quand le fil principal travaille) :
// catalogue et couvertures en parallèle, construction, compilation des shaders, une première image ; puis on lève le noir.
if (TACTILE) document.querySelector('footer[data-t="pied"]')?.setAttribute('data-t', 'piedTactile');
traduirePage();
const nextFrame = () => new Promise(r => requestAnimationFrame(() => r()));
(async () => {
  let cat;
  try { cat = await (window.__catalogue || fetch('catalogue.json', { cache: 'no-cache' }).then(r => r.json())); }
  catch { ui.msg.textContent = t.introuvable; ui.filet.style.visibility = 'hidden'; return; }
  cat = banc({ ...cat, livres: cat.livres.filter(b => !b.essai) }); performance.mark('etagere:catalogue');
  if (cat.erreurs?.length) console.warn('Fiches invalides (ignorées) :\n' + cat.erreurs.join('\n'));
  const n = cat.livres.length;
  const { S } = await build(cat, k => { ui.msg.textContent = t.chargeLivres(n, k); ui.filet.style.setProperty('--p', .1 + .6 * (n ? k / n : 1)); });
  performance.mark('etagere:construite');
  ui.msg.textContent = t.preparation; ui.filet.style.setProperty('--p', .8);
  view.max = rayons[0].y; view.min = rayons[S - 1].y; view.y = view.ty = view.max;
  alleger(scene); buildUI(cat); fitCamera(); updateCamera(); lampes.placer(focusVue.set(0, view.y - PITCH * .5, 0));
  await nextFrame();
  // shaders compilés en tâche de fond (KHR_parallel_shader_compile), puis une image complète (passes d'effets comprises)
  try { await renderer.compileAsync(scene, camera); } catch { renderer.compile(scene, camera); }
  performance.mark('etagere:compilee');
  renderer.shadowMap.needsUpdate = true; rendre();
  ui.filet.style.setProperty('--p', 1);
  await nextFrame();
  last = performance.now(); requestAnimationFrame(frame);
  await nextFrame();
  ui.noir.classList.add('leve'); performance.mark('etagere:prete');
  window.__mesure = () => mesure(renderer, scene);
  window.__etagere = { books, rayons, view, renderer, composer, gtao, rendus: () => rendus, choose: id => choose(books.find(b => b.userData.b.id === id) || null) };
})();
