// La chute du mur de Berlin — porte de Brandebourg, nuit du 9 au 10 novembre 1989.
//
// SOURCES
//  - Bundesregierung, « The Day the Berlin Wall fell in November 1989 » (légendes photo) : les premiers « pics-verts du mur »
//    (Mauerspechte) taillent des souvenirs dès la nuit ; au matin du 10, des milliers de personnes sur le mur à la porte.
//  - deutschland.de, « Dancing on the Wall » : conférence de Schabowski peu avant 19 h, ouverture des postes sans ordre,
//    Willy Brandt à la porte de Brandebourg le matin du 10, puis sa phrase devant l'hôtel de ville de Schöneberg.
//  - NPR (2014) et Stiftung Berliner Mauer : Harald Jäger ouvre Bornholmer Straße vers 23 h 30 ; plus de 20 000 passages
//    cette nuit-là selon son estimation.
//  - Bundesregierung, « Brandenburger Tor endlich wieder offen » : Kohl et Modrow ouvrent la porte le 22 décembre 1989,
//    plus de 100 000 personnes.
//  - berlin.de (Mauerinformation) : devant la porte, le mur était renforcé en mur antichar d'environ trois mètres d'épaisseur
//    → ici un mur bas, à dessus plat et large, sur lequel on peut danser ; ailleurs, le mur standard (dalles en L de 3,6 m
//    coiffées d'un tuyau rond).
// ICONOGRAPHIE (regardée sur Wikimedia Commons)
//  - « West and East Germans at the Brandenburg Gate in 1989 » : foule debout serrée sur le dessus plat du mur, face ouest
//    couverte de graffitis et de banderoles (« LOVE & PEACE / EAST & WEST »), grand mât de projecteurs à deux lampes à
//    gauche, la porte derrière, vue de dos : le quadrige regarde vers l'est.  → banderole, mât, quadrige tourné vers l'est.
//  - « Berlin Wall at the Brandenburg Gate (165458703) » : côté ouest, l'avenue (Straße des 17. Juni), réverbères à crosse,
//    les deux pavillons de garde de part et d'autre de la porte, un taxi Mercedes crème, arbres du Tiergarten.
//    → pavillons, taxi, réverbères. Le coloriage des graffitis est libre (il change d'une photo à l'autre).
//  Liberté : le Reichstag (sans coupole en 1989) et la tour de télévision sont rapprochés ; les lapins de la bande
//  de la mort, les Trabant et le passant en pardessus (clin d'œil à Willy Brandt) sont des micro-événements.
//
// SYNOPSIS DE BOUCLE (36 s de scène, 57,6 s à l'écran avec TL.slow = 1,6)
//  0.0 –  1.0  livre toilé gris ardoise fermé sous le projecteur : titre et porte de Brandebourg frappés à l'or
//  1.0 –  3.8  la couverture bascule ; la page de titre (plan gravé du centre de Berlin coupé par le Mur) tourne
//  3.9 –  5.9  la double page se dresse : ciel crépusculaire étoilé imprimé, parc et pavés collés sur la page
//  5.6 – 14.5  construction : seconde couche du sol, la Spree et l'avenue se déroulent, la bande de sable se pose et se
//              ratisse, la lune monte, le mur tombe dalle par dalle comme des dominos le long de son arc, puis le mur
//              standard se dresse ; la porte : marches, douze colonnes qui se lèvent, entablement, attique, quadrige,
//              drapeau ; pavillons, Unter den Linden, la tour de télévision qui sort du sol, le Reichstag sans coupole,
//              les mâts de projecteurs, panneaux, plate-forme d'observation, arbres, gardes et foule qui se lèvent
// 14.5 – 27.0  la nuit tombe ; bougies sur le mur ; des lapins traversent la bande de la mort et s'enfuient quand la foule
//              de l'Ouest s'avance et que celle de l'Est passe sous la porte ; premier grimpeur (17,4), on hisse le suivant,
//              on monte aussi depuis l'Est ; mousseux, feux d'artifice en étoiles de papier, flashs de la télévision ;
//              un pic-vert du mur au marteau (éclats de béton) ; l'aube : des Trabant arrivent en klaxonnant, un passant
//              en pardessus salue, des corneilles survolent le Tiergarten. Tout est posé à 26,9.
// 27.0 – 30.0  la page du sol se relève contre le ciel et presse le décor
// 30.0 – 32.4  épilogue : Bornholmer Straße, la porte ouverte le 22 décembre, la phrase de Willy Brandt
// 32.4 – 35.0  la couverture revient en ramassant les pages → livre fermé
//
// MICRO-ÉVÉNEMENTS : lapins de la bande de la mort, chien qui court, bouchon de mousseux, éclats du marteau, flashs,
// fumée bleue des Trabant à moteur deux-temps, coups de klaxon, corneilles à l'aube, panneau trilingue du secteur britannique.
//
// DÉCOUPAGE EN PLANS : voir run({ shots }) en bas du fichier.
import {
  THREE, V3, TL, timeline, LOOK, seed, R, pick, clamp, lerp, prog, smooth, easeInOut, easeOut, spring, step12, cyc, osc, life, track, mod,
  scene, world, G, TEX, paperMat, shade, jitter, flatPiece, cardPiece, shapeOf, shapeXZ, rect, circle, symBlob, blob, uvScale,
  group, onUpdate, dropIn, blockers, popupBook, groundPiece, groundAt, foldHouse, grassTuft, scatter, popTree, hillLayers,
  ribbon, skyTheatre, paperSmoke, bake, patches, footprints, rod, tornPiece, litter, ripples, paperFlag, origamiBird, puppet, actor, posePuppet,
  glowMat, rule, run,
} from 'diorama';   // le moteur, dans la version fixée par la fiche (champ « moteur »)
import meta from './diorama.json' with { type: 'json' };   // la fiche du diorama : titre et couleurs du livre (lue aussi par l'étagère)
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

timeline({ D: 36 });
seed(19891109);

// ================================================================ le livre
function engraveMap(c, x, y, w, h, ink) {          // le centre de Berlin : Spree, Tiergarten, le Mur, la porte
  c.save(); c.strokeStyle = c.fillStyle = ink; c.lineWidth = 1.4;
  // Tiergarten : petits arbres en taille-douce
  for (let k = 0; k < 140; k++) {
    const px = x + w * (.06 + ((k * 37) % 100) / 100 * .4), py = y + h * (.42 + ((k * 61) % 100) / 100 * .46);
    c.beginPath(); c.arc(px, py, 5, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.moveTo(px, py + 5); c.lineTo(px, py + 9); c.stroke();
  }
  // îlots urbains à l'est : hachures
  for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) {
    const bx = x + w * (.6 + i * .095), by = y + h * (.12 + j * .16);
    if (j === 2) continue;                                                   // Unter den Linden
    c.strokeRect(bx, by, w * .075, h * .12);
    for (let s = 4; s < w * .075; s += 6) { c.beginPath(); c.moveTo(bx + s, by); c.lineTo(bx + s - 4, by + h * .12); c.stroke(); }
  }
  // la Spree
  c.lineWidth = 9; c.strokeStyle = ink; c.beginPath(); c.moveTo(x + w * .02, y + h * .2);
  c.bezierCurveTo(x + w * .3, y + h * .05, x + w * .45, y + h * .3, x + w * .62, y + h * .04); c.stroke();
  c.lineWidth = 5; c.strokeStyle = '#efe6d3'; c.stroke(); c.strokeStyle = ink;
  // le Mur : trait épais crénelé, qui contourne la porte en arc
  c.lineWidth = 7; c.setLineDash([16, 6]); c.beginPath(); c.moveTo(x + w * .53, y);
  c.lineTo(x + w * .53, y + h * .4); c.quadraticCurveTo(x + w * .47, y + h * .5, x + w * .53, y + h * .6); c.lineTo(x + w * .53, y + h); c.stroke(); c.setLineDash([]);
  // la porte (rectangle plein) et l'avenue
  c.fillRect(x + w * .54, y + h * .46, w * .025, h * .08);
  c.lineWidth = 2; c.beginPath(); c.moveTo(x, y + h * .48); c.lineTo(x + w * .52, y + h * .48); c.moveTo(x, y + h * .52); c.lineTo(x + w * .52, y + h * .52); c.stroke();
  // le Reichstag
  c.strokeRect(x + w * .44, y + h * .3, w * .06, h * .07); c.fillRect(x + w * .44, y + h * .3, w * .012, h * .012); c.fillRect(x + w * .488, y + h * .3, w * .012, h * .012);
  c.font = 'italic 30px Georgia, serif'; c.textAlign = 'center';
  const lab = (s, lx, ly) => { const m = c.measureText(s).width; c.fillStyle = '#efe6d3'; c.fillRect(lx - m / 2 - 6, ly - 26, m + 12, 36); c.fillStyle = ink; c.fillText(s, lx, ly); };
  lab('Berlin-Ouest', x + w * .25, y + h * .36); lab('Berlin-Est', x + w * .78, y + h * .9);
  c.font = 'italic 22px Georgia, serif'; lab('Brandenburger Tor', x + w * .7, y + h * .5); lab('Tiergarten', x + w * .22, y + h * .95); lab('Reichstag', x + w * .37, y + h * .27);
  c.lineWidth = 2; c.strokeRect(x, y, w, h);
  c.restore();
}
function gateElevation(c, cx, base, s, ink, fill) {   // la porte de face (pour l'emblème et la gravure de l'épilogue)
  c.save(); c.fillStyle = ink; c.strokeStyle = ink;
  const W = s, H = s * .42;
  c.fillRect(cx - W / 2, base - s * .02, W, s * .02);
  for (let k = 0; k < 6; k++) { const px = cx - W * .42 + k * W * .168 + (k > 2 ? W * .012 : 0) - (k < 3 ? W * .012 : 0); c.fillRect(px - s * .018, base - H, s * .036, H); }
  c.fillRect(cx - W * .48, base - H - s * .1, W * .96, s * .1);
  c.fillRect(cx - W * .3, base - H - s * .2, W * .6, s * .1);
  if (fill) { c.fillStyle = fill; for (let k = 0; k < 9; k++) c.fillRect(cx - W * .44 + k * W * .1, base - H - s * .08, W * .03, s * .05); c.fillStyle = ink; }
  // quadrige : quatre chevaux cabrés et la Victoire
  for (let k = 0; k < 4; k++) { const hx = cx - s * .12 + k * s * .08; c.beginPath(); c.moveTo(hx - s * .03, base - H - s * .2); c.lineTo(hx - s * .02, base - H - s * .28); c.lineTo(hx + s * .02, base - H - s * .3); c.lineTo(hx + s * .03, base - H - s * .2); c.fill(); }
  c.fillRect(cx - s * .008, base - H - s * .38, s * .016, s * .12); c.beginPath(); c.arc(cx, base - H - s * .4, s * .02, 0, Math.PI * 2); c.fill();
  c.restore();
}
function engraveEpilogue(c, x, y, w, h, ink) {      // la porte au petit matin, la foule debout sur le mur, une gerbe d'artifice
  c.save(); c.strokeStyle = c.fillStyle = ink; c.lineWidth = 2;
  for (let yy = y + 6; yy < y + h * .62; yy += 10) { c.beginPath(); c.moveTo(x, yy); c.lineTo(x + w, yy); c.stroke(); }     // ciel en trame
  c.fillStyle = '#efe6d3'; c.beginPath(); c.arc(x + w * .78, y + h * .22, h * .1, 0, Math.PI * 2); c.fill(); c.fillStyle = ink;
  for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; c.beginPath(); c.moveTo(x + w * .78 + Math.cos(a) * h * .12, y + h * .22 + Math.sin(a) * h * .12); c.lineTo(x + w * .78 + Math.cos(a) * h * .2, y + h * .22 + Math.sin(a) * h * .2); c.stroke(); }
  c.fillStyle = '#efe6d3'; c.fillRect(x + w * .1, y + h * .2, w * .62, h * .44); c.fillStyle = ink;
  gateElevation(c, x + w * .41, y + h * .64, w * .58, ink, '#efe6d3');
  c.fillRect(x, y + h * .7, w, h * .1);                                                                              // le mur
  for (let k = 0; k < 46; k++) { const px = x + w * (.02 + k * .0213), hh = h * (.08 + .02 * Math.sin(k * 2.3)); c.fillRect(px, y + h * .7 - hh, w * .012, hh); c.beginPath(); c.arc(px + w * .006, y + h * .7 - hh - 5, 5, 0, Math.PI * 2); c.fill(); }
  c.lineWidth = 1.5; for (let k = 0; k < 120; k++) { const px = x + ((k * 41) % 100) / 100 * w, py = y + h * (.84 + ((k * 23) % 100) / 100 * .14); c.beginPath(); c.arc(px, py, 4, 0, Math.PI * 2); c.stroke(); }
  c.lineWidth = 2; c.strokeRect(x, y, w, h);
  c.restore();
}
function emblemGate(c, cx, cy, r, col) {
  c.save(); c.strokeStyle = c.fillStyle = col; c.lineWidth = r * .03;
  c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.stroke(); c.lineWidth = r * .012; c.beginPath(); c.arc(cx, cy, r * .93, 0, Math.PI * 2); c.stroke();
  gateElevation(c, cx, cy + r * .32, r * 1.2, col);
  c.fillRect(cx - r * .7, cy + r * .36, r * 1.4, r * .06);
  c.font = `italic ${Math.round(r * .2)}px Georgia, serif`; c.textAlign = 'center'; c.fillText('1989', cx, cy + r * .68);
  c.restore();
}
popupBook({
  title: meta.titre, subtitle: meta.sousTitre,
  cloth: meta.livre.toile, gold: meta.livre.or, ground: '#a7ae9a', emblem: emblemGate, frontispiece: engraveMap,
  epilogue: {
    title: 'Épilogue',
    text: `Cette nuit-là, au poste de Bornholmer Straße, le lieutenant-colonel Harald Jäger fait lever la barrière vers 23 h 30, sans en avoir reçu l'ordre. Selon son estimation, plus de vingt mille Berlinois de l'Est passent à l'Ouest avant le matin.

À la porte de Brandebourg, le mur reste debout six semaines encore. Le 22 décembre 1989, Helmut Kohl et Hans Modrow y ouvrent un passage pour piétons devant plus de cent mille personnes.

Le matin du 10 novembre, Willy Brandt, ancien maire de Berlin-Ouest, vient à la porte. Devant l'hôtel de ville de Schöneberg, il dira : « Ce qui va ensemble va maintenant grandir ensemble. » L'Allemagne est réunifiée le 3 octobre 1990.`,
    caption: 'Le Mémorial du mur de Berlin, Bernauer Straße, conserve une portion du mur et de sa bande de la mort.',
    illustration: engraveEpilogue,
  },
});

// ================================================================ outils de la scène
const HALF = Math.PI / 2;
// matériau imprimé (panneaux, banderoles) : un canvas multiplié par les fibres du papier ; s'applique à une carte rect(0, 0, w, h)
function printedMat(w, h, draw, px = 512) {
  const cv = document.createElement('canvas'); cv.width = px; cv.height = Math.round(px * h / w);
  const c = cv.getContext('2d'); draw(c, cv.width, cv.height);
  c.globalCompositeOperation = 'multiply'; c.drawImage(TEX.albedoCanvas, 0, 0, cv.width, cv.height);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.repeat.set(1 / w, 1 / h); tx.anisotropy = 8;
  return new THREE.MeshPhysicalMaterial({ map: tx, normalMap: TEX.normal, normalScale: new THREE.Vector2(.5, .5), roughness: .88, sheen: .3, sheenColor: new THREE.Color(0xfff6e8), side: THREE.DoubleSide });
}
// boîte de carton à cinq faces (les côtés entre les grandes faces, le dessus posé au-dessus : aucune face coplanaire)
function paperBox(parent, w, h, d, col, { x = 0, y = 0, z = 0, th = .006, top = true, sideCol = null, topCol = null } = {}) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  for (const s of [1, -1]) {
    const f = cardPiece(rect(-w / 2, 0, w / 2, h), col, th); f.position.z = s * (d / 2 - th / 2); g.add(f);
    const sd = cardPiece(rect(-d / 2 + th, 0, d / 2 - th, h - .0004), sideCol || shade(col, .92), th); sd.rotation.y = HALF; sd.position.x = s * (w / 2 - th / 2); g.add(sd);
  }
  if (top) { const tp = flatPiece(rect(-w / 2, -d / 2, w / 2, d / 2), topCol || shade(col, 1.04), th); tp.position.y = h + .0006; g.add(tp); }
  return g;
}
// apparition d'un groupe entier (cartes qui se dressent depuis la page)
function rise(g, t0, dur = .6) { onUpdate(t => { const p = life(t, t0, t0 + dur); g.visible = p > 0; g.scale.y = Math.max(.01, spring(p, 5, 11)); }); }
function hex(c) { return '#' + c.getHexString(); }
const mixHex = (a, b, k) => hex(new THREE.Color(a).lerp(new THREE.Color(b), k));

// ================================================================ le sol : parc du Tiergarten, collé sur la page
groundPiece({ pts: symBlob(4.75, 3.25), color: '#4d5c3f', second: { pts: blob(-.1, .2, 4.05, 2.7, 140, .6, 3.1), color: '#64744d' } });

// ---------------------------------------------------------------- tracé du Mur
const WH = .2, WD = .24, XA = 2.7, ZW = .42;                    // hauteur, épaisseur (≈ 3 m), demi-longueur de l'arc
const zc = x => -.12 - .3 * (Math.min(Math.abs(x), XA) / XA) ** 2;   // axe du mur antichar, bombé vers l'ouest devant la porte
const dzc = x => -.6 * x / XA / XA;
const GZ = -1.62;                                               // axe de la porte

// ---------------------------------------------------------------- l'avenue (Straße des 17. Juni) et la Spree
const road = ribbon([[0, .3], [.04, 1.2], [.14, 2.2], [.3, 3.25]], { width: u => .2 + .02 * u, color: '#56585c', t0: 6.6, t1: 8.0, thick: .01 });
const spree = ribbon([[-4.7, -.75], [-4.25, -1.7], [-3.55, -2.45], [-2.75, -3.2]], { width: () => .12, color: '#3d6a8c', t0: 6.4, t1: 7.6, waves: 10, flow: 1 });
// marquage de l'avenue : tirets blancs le long de l'axe
{
  uvScale(5);
  for (let k = 0; k < 13; k++) {
    const u = .08 + k * .07, q = road.curve.getPointAt(u), tg = road.curve.getTangentAt(u);
    const m = flatPiece(rect(-.004, -.04, .004, .04), '#e9e4d6', .0015, null, { cut: false });
    m.position.set(q.x, road.top + .0004, q.z); m.rotation.y = Math.atan2(tg.x, tg.z); world.add(m);
    const tk = 7.0 + u * 1.3; onUpdate(t => { m.visible = life(t, tk, tk + .1) > 0; });
  }
  uvScale(1);
}
const onRoad = (x, z) => road.dist(x, z) < 0;
const nearWall = (x, z, pad = 0) => Math.abs(x) < XA + .3 + pad && Math.abs(z - zc(x)) < WD / 2 + .08 + pad || (Math.abs(x) >= XA && Math.abs(x) < 4.7 && Math.abs(z + ZW) < .12 + pad);

// ---------------------------------------------------------------- la bande de sable ratissée (côté Est) et les pavés de Pariser Platz
const SAND_Z1 = -1.08;
{
  const pts = [];
  for (let k = 0; k <= 40; k++) { const x = -2.6 + k * 5.2 / 40; pts.push([x, zc(x) - WD / 2 - .012]); }
  for (let k = 40; k >= 0; k--) { const x = -2.6 + k * 5.2 / 40; pts.push([x, SAND_Z1 + .02 * Math.sin(k * 1.3)]); }
  const sand = tornPiece(pts, '#b89c6a', .006, { fringe: '#e6d9bb' }); sand.position.y = G; world.add(sand);
  hillLayers.push({ pts, top: G + .006 });
  dropIn(sand, 7.2, .8, .8, .2);
  for (let i = 0; i < 6; i++) ripples(-2.1 + i * .84, -.7, .66, 4, 8.3 + i * .08, { color: '#d2bb8c', gap: .07, rot: 0, w: .005 });
}
patches(18, [-3.0, 3.0, -2.2, SAND_Z1 - .02], ['#9a978f', '#8b8982', '#a8a49b', '#7f7d77'], 7.5, { size: [.12, .3], accept: (x, z) => z < SAND_Z1 - .06 && !(Math.abs(x) < 1.35 && Math.abs(z - GZ) < .32) });
// le parc : feuilles mortes de novembre, gazon pelé, chemins de gravier
patches(30, [-4.4, 4.4, -.4, 3.0], ['#6d7b4c', '#5a6a42', '#8a7b45', '#a08445', '#77834f', '#b59a5a'], 7.4, {
  size: [.15, .4], accept: (x, z) => (x / 4.3) ** 2 + (z / 2.9) ** 2 < 1 && z > zc(x) + .2 && !nearWall(x, z, .05) && road.dist(x, z) > .12,
});
patches(10, [-4.2, 4.2, -2.8, -.7], ['#6d7b4c', '#5a6a42', '#77834f'], 7.6, { size: [.15, .35], accept: (x, z) => Math.abs(x) > 2.9 && z < -.6 && (x / 4.3) ** 2 + (z / 2.9) ** 2 < 1 && spree.dist(x, z) > .08 });

// ================================================================ ciel : crépuscule étoilé, lune gibbeuse, deux nuages bas
skyTheatre({
  t0: 8.0, skyGlow: .32, sky: ['#14213f', '#22355f', '#3a507f', '#7b7a9c', '#d39d77'], ranges: [], stars: 140,
  sun: { color: '#efe8d2', rays: null, pos: [3.1, 2.55] }, clouds: 3, cloudCol: ['#8d93b0', '#a9adc6'],
});

// ================================================================ Berlin-Est à l'horizon : cartes qui se lèvent, tour de télévision qui sort du sol
const winGeos = [];                               // toutes les fenêtres allumées → un seul objet
function windows(x0, y0, z, cols, rows, dx, dy, ww = .012, wh = .014, skip = .25) {
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    if (R() < skip) continue;
    const g = new THREE.PlaneGeometry(ww, wh); g.translate(x0 + i * dx, y0 + j * dy, z); winGeos.push(g);
  }
}
function skylineCard(pts, col, z, t0, deco) {
  const hold = group(); hold.position.set(0, .001, z);
  const card = cardPiece(shapeOf(pts), col, .016); hold.add(card);
  const myWins = winGeos.length; if (deco) deco(hold);
  const extra = winGeos.splice(myWins);
  if (extra.length) { const m = new THREE.Mesh(mergeGeometries(extra), glowMat(0xffd58a)); m.position.z = .0085; m.userData.noShadow = true; hold.add(m); }
  bake(hold);
  onUpdate(t => { const p = life(t, t0, t0 + .9); hold.visible = p > 0; hold.rotation.x = -HALF * (1 - spring(p, 5, 9)); });
  return hold;
}
// lointain : barres d'immeubles (Plattenbauten), dôme de la cathédrale, tour de l'hôtel de ville rouge
{
  const far = [[-5.9, 0]]; let x = -5.9;
  const prof = [[-5.9, .35], [-5.2, .35], [-5.2, .5], [-4.3, .5], [-4.3, .3], [-3.6, .3], [-3.6, .62], [-2.9, .62], [-2.9, .38], [-2.2, .38],
    [-2.2, .45], [-2.0, .45], [-1.95, .6], [-1.85, .68], [-1.75, .6], [-1.7, .45], [-1.5, .45], [-1.5, .4],        // cathédrale
    [-.8, .4], [-.8, .55], [-.6, .55], [-.6, .5], [.2, .5], [.2, .42], [.9, .42], [.9, .7], [.95, .7], [.97, .86], [1.0, .9], [1.03, .86], [1.05, .7], [1.1, .7], [1.1, .44],   // Rotes Rathaus
    [1.8, .44], [1.8, .66], [2.6, .66], [2.6, .36], [3.4, .36], [3.4, .58], [4.2, .58], [4.2, .4], [5.0, .4], [5.0, .52], [5.9, .52], [5.9, 0]];
  for (const p of prof) far.push(p); x = 0;
  skylineCard(far, '#3c4566', -4.05, 8.7, () => {
    windows(-5.8, .06, -4.05, 30, 5, .2, .07, .03, .02, .55);
    windows(-3.55, .08, -4.05, 6, 7, .11, .07, .025, .02, .4);
    windows(1.85, .08, -4.05, 7, 7, .11, .075, .025, .02, .4);
  });
  // proche : les façades d'Unter den Linden (Staatsoper, Humboldt, ambassade soviétique)
  const near = [[-5.4, 0], [-5.4, .3], [-4.6, .3], [-4.6, .42], [-3.7, .42], [-3.7, .34], [-2.4, .34], [-2.4, .4], [-1.5, .4], [-1.5, .3], [-.9, .3],
    [-.9, .22], [.9, .22], [.9, .3], [1.5, .3], [1.5, .44], [1.9, .52], [2.3, .44], [2.3, .38], [3.6, .38], [3.6, .3], [5.4, .3], [5.4, 0]];
  skylineCard(near, '#6c6a72', -3.7, 9.0, () => {
    windows(-5.3, .06, -3.7, 20, 4, .21, .075, .02, .03, .35);
    windows(.95, .06, -3.7, 21, 4, .21, .075, .02, .03, .35);
  });
}
// la tour de télévision (Fernsehturm) : le fût sort de la page en télescope, la boule et l'antenne s'y posent
{
  const tv = group(); tv.position.set(-1.25, 0, -3.95);
  uvScale(3);
  const shaft = group(tv);
  shaft.add(cardPiece(shapeOf([[-.05, 0], [.05, 0], [.022, 1.48], [-.022, 1.48]]), '#c9c6c0', .03));
  const sh2 = cardPiece(shapeOf([[-.05, 0], [.05, 0], [.022, 1.48], [-.022, 1.48]]), '#b9b6b0', .03); sh2.rotation.y = HALF; shaft.add(sh2);
  bake(shaft);
  const head = group(tv); head.position.y = 1.6;
  const ball = new THREE.Mesh(new THREE.SphereGeometry(.13, 18, 12), paperMat('#a9adb5', { flatShading: true })); head.add(ball);   // la boule à facettes (fuseaux d'acier)
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(.136, .136, .035, 24, 1, true), glowMat(0xffc76a)); ring.position.y = .005; ring.userData.noShadow = true; head.add(ring);
  const ant = group(head);
  rod(ant, [0, .12, 0], [0, .35, 0], .012, '#c4c1bb'); rod(ant, [0, .35, 0], [0, .62, 0], .008, '#b23a33'); rod(ant, [0, .48, 0], [0, .52, 0], .0095, '#eeeae2');
  uvScale(1);
  onUpdate(t => {
    const p = life(t, 9.2, 10.4), q = life(t, 10.3, 10.9), r = life(t, 10.8, 11.2);
    tv.visible = p > 0; shaft.scale.y = Math.max(.01, easeOut(p));
    head.visible = q > 0; head.position.y = 1.6 + 1.2 * (1 - easeOut(q));
    ant.visible = r > 0; ant.scale.y = Math.max(.01, spring(r));
  });
}

// ================================================================ le Mur
// mur antichar devant la porte : 28 tronçons qui tombent comme des dominos le long de l'arc ; face ouest couverte de
// graffitis découpés dans des papiers de couleur, face est blanchie, dessus plat et large
const GRAF = ['#e8434b', '#f2c12e', '#2aa7c9', '#7a4fc1', '#3fae5a', '#f07b2e', '#ff7fb0', '#1d1d1f', '#f4f1e8'];
const NS = 28, segs = [];
for (let i = 0; i < NS; i++) {
  const x = -XA + (i + .5) * 2 * XA / NS, z = zc(x), d = dzc(x), n = Math.hypot(1, d), w = 2 * XA / NS * n * .985;
  const sg = group(); sg.position.set(x, G, z); sg.rotation.y = -Math.atan(d);
  uvScale(2.5);
  const west = cardPiece(rect(-w / 2, 0, w / 2, WH), '#cfcabf', .008); west.position.z = WD / 2 - .004; sg.add(west);
  const east = cardPiece(rect(-w / 2, 0, w / 2, WH), '#e7e3da', .008); east.position.z = -WD / 2 + .004; sg.add(east);
  const top = flatPiece(rect(-w / 2, -WD / 2, w / 2, WD / 2), '#bdb8ad', .01); top.position.y = WH + .0006; sg.add(top);
  if (i === 0 || i === NS - 1) { const e = cardPiece(rect(-WD / 2 + .008, 0, WD / 2 - .008, WH - .0004), '#c4bfb4', .008); e.rotation.y = HALF; e.position.x = (i ? 1 : -1) * (w / 2 - .004); sg.add(e); }
  // graffitis : chaque pièce collée sur sa propre couche
  uvScale(5);
  const nG = 4 + Math.floor(R(0, 4));
  for (let k = 0; k < nG; k++) {
    const col = pick(GRAF), gx = R(-w / 2 + .02, w / 2 - .02), gy = R(.03, WH - .04), s = R(.018, .045);
    let shp;
    const kind = R();
    if (kind < .35) shp = shapeOf(blob(gx, gy, s, s * R(.5, .9), 18, 1.4, R(0, 9)).map(([a, b]) => [a, b]));
    else if (kind < .6) { const pts = []; for (let j = 0; j < 7; j++) pts.push([gx - s + j * s / 3, gy + (j % 2 ? s * .5 : -s * .3)]); for (let j = 6; j >= 0; j--) pts.push([gx - s + j * s / 3, gy + (j % 2 ? s * .5 : -s * .3) - s * .18]); shp = shapeOf(pts); }
    else if (kind < .8) shp = rect(gx - s, gy - s * .14, gx + s, gy + s * .14);
    else { const pts = []; for (let j = 0; j < 10; j++) { const a = j / 10 * Math.PI * 2 + HALF, r = j % 2 ? s * .42 : s; pts.push([gx + Math.cos(a) * r, gy + Math.sin(a) * r]); } shp = shapeOf(pts); }
    const m = cardPiece(shp, col, .0014); m.position.z = WD / 2 + .0007 + .0003 + k * .0019; sg.add(m);
  }
  uvScale(1);
  bake(sg);
  blockers.push({ x, z, r: .2 });
  segs.push(sg);
  dropIn(sg, 8.2 + i * .055, .45, .5, .03);
}
// banderoles de la photo : « LOVE & PEACE / EAST & WEST » et « WIR WOLLEN RAUS »… ici seule la première, documentée
function banner(xc, text, sub, col, ink, t0) {
  const z = zc(xc), w = .34, h = .085, ang = -Math.atan(dzc(xc));
  const hold = group(); hold.position.set(xc, G + WH - h - .012, z); hold.rotation.y = ang;
  const mat = printedMat(w, h, (c, W, H) => {
    c.fillStyle = col; c.fillRect(0, 0, W, H); c.fillStyle = ink; c.textAlign = 'center';
    c.font = `bold ${Math.round(H * .38)}px "Arial Black", Arial, sans-serif`; c.fillText(text, W / 2, H * .45);
    c.font = `bold ${Math.round(H * .3)}px "Arial Black", Arial, sans-serif`; c.fillText(sub, W / 2, H * .85);
  });
  const b = cardPiece(rect(0, 0, w, h), col, .0012, mat, { cut: false }); b.position.set(-w / 2, 0, WD / 2 + .0007 + .0003 + 8 * .0019 + .001); hold.add(b);
  onUpdate(t => { const p = life(t, t0, t0 + .5); hold.visible = p > 0; b.scale.y = Math.max(.01, easeOut(p)); b.position.y = h * (1 - easeOut(p)); });
}
banner(-.55, 'LOVE & PEACE', 'EAST & WEST', '#f3eee2', '#c8322e', 11.6);
banner(1.25, 'BERLIN', '9 · 11 · 89', '#f2c12e', '#1d1d1f', 15.0);
// mur standard (« Grenzmauer 75 ») au nord et au sud : dalles en L de 1,2 m coiffées d'un tuyau rond
for (const s of [-1, 1]) {
  for (let k = 0; k < 17; k++) {
    const x = s * (XA + .1 + k * .108);
    if (Math.abs(x) > 4.55) break;
    const sl = group(); sl.position.set(x, G, -ZW);
    uvScale(3);
    const slab = cardPiece(rect(-.052, 0, .052, .29), k % 3 ? '#d3cfc6' : '#c9c5bb', .012); sl.add(slab);
    const foot = flatPiece(rect(-.052, -.005, .052, .07), '#b9b5ab', .012); foot.position.set(0, 0, -.006); sl.add(foot);
    rod(sl, [-.054, .3, 0], [.054, .3, 0], .016, '#dad6cd');
    if (R() < .7) { const gc = cardPiece(shapeOf(blob(R(-.03, .03), R(.05, .2), R(.015, .035), R(.01, .03), 16, 1.3, R(0, 9))), pick(GRAF), .0014); gc.position.z = .0067; sl.add(gc); }
    uvScale(1);
    bake(sl); rise(sl, 9.2 + k * .05 + (s > 0 ? .1 : 0), .5);
  }
}
blockers.push({ x: -3.6, z: -ZW, r: .15 }, { x: 3.6, z: -ZW, r: .15 });

// ================================================================ la porte de Brandebourg
const COLH = .6, STEP = .032, colX = [-1.0, -.62, -.24, .24, .62, 1.0], ROWZ = [.18, -.18];
const STONE = '#d8cbad', STONE2 = '#cbbd9e', STONE3 = '#bfb090';
const gate = group(); gate.position.set(0, G, GZ);
blockers.push({ x: 0, z: GZ, r: 1.35 });
{ // marches
  const st = group(gate);
  const s1 = flatPiece(rect(-1.2, -.3, 1.2, .3), STONE3, .016); st.add(s1);
  const s2 = flatPiece(rect(-1.13, -.26, 1.13, .26), STONE2, .016); s2.position.y = .0166; st.add(s2);
  bake(st); dropIn(st, 9.5, .5, .4, .02);
}
const cols = [];
colX.forEach((x, i) => ROWZ.forEach((z, j) => {
  const c = group(gate); c.position.set(x, STEP + .0006, z);
  uvScale(3);
  const sh = new THREE.Mesh(new THREE.CylinderGeometry(.038, .045, COLH - .04, 16), paperMat(STONE)); sh.position.y = .015 + (COLH - .04) / 2; c.add(sh);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(.052, .055, .014, 16), paperMat(STONE2)); base.position.y = .007; c.add(base);
  const echinus = new THREE.Mesh(new THREE.CylinderGeometry(.056, .04, .016, 16), paperMat(STONE2)); echinus.position.y = COLH - .025 + .008; c.add(echinus);
  const abacus = paperBox(c, .12, .012, .12, STONE3, { y: COLH - .0085, th: .004 });
  for (let k = 0; k < 8; k++) {                                       // cannelures : bandes d'ombre collées sur le fût
    const a = k / 8 * Math.PI * 2, f = cardPiece(rect(-.003, .02, .003, COLH - .03), shade(STONE, .86), .001, null, { cut: false });
    f.position.set(Math.cos(a) * .0418, 0, Math.sin(a) * .0418); f.rotation.y = -a + HALF; c.add(f);
  }
  uvScale(1);
  bake(c); cols.push(c);
  const t0 = 9.75 + (i * 2 + j) * .045;
  onUpdate(t => { const p = life(t, t0, t0 + .5); c.visible = p > 0; c.scale.y = Math.max(.01, spring(p, 5, 11)); });
}));
// cloisons entre les passages (de la colonne avant à la colonne arrière)
{
  const walls = group(gate);
  for (const x of colX) { const wc = cardPiece(rect(-.15, 0, .15, COLH - .03), shade(STONE, .9), .03); wc.rotation.y = HALF; wc.position.set(x, STEP + .0006, 0); walls.add(wc); }
  bake(walls); rise(walls, 10.35, .5);
}
// entablement : architrave, frise à triglyphes et métopes en relief, corniche ; puis l'attique et son bas-relief
const ent = group(gate); ent.position.y = STEP + COLH;
{
  paperBox(ent, 2.26, .07, .5, STONE, { th: .008 });
  const fr = paperBox(ent, 2.26, .075, .5, STONE2, { y: .071, th: .008, top: false });
  uvScale(5);
  for (let k = 0; k < 29; k++) for (const s of [1, -1]) {
    const tg = cardPiece(rect(-.014, .006, .014, .07), shade(STONE3, .82), .002, null, { cut: false }); tg.position.set(-1.12 + k * .08, .071, s * (.25 + .001)); ent.add(tg);
    for (const dx of [-.005, .005]) { const gr = cardPiece(rect(-.0014, .01, .0014, .066), shade(STONE3, .62), .001, null, { cut: false }); gr.position.set(-1.12 + k * .08 + dx, .071, s * (.25 + .0025)); ent.add(gr); }
  }
  uvScale(1);
  const cor = flatPiece(rect(-1.17, -.285, 1.17, .285), STONE3, .014); cor.position.y = .147; ent.add(cor);
  bake(ent); dropIn(ent, 10.55, .6, .7, .04);
}
const attic = group(gate); attic.position.y = STEP + COLH + .162;
{
  paperBox(attic, 1.9, .13, .34, STONE, { th: .008 });
  // bas-relief de l'attique (cortège de la Paix) : silhouettes découpées collées
  uvScale(5);
  for (const s of [1, -1]) for (let k = 0; k < 16; k++) {
    const fx = -.82 + k * .11, f = cardPiece(shapeOf([[-.02, .02], [.02, .02], [.016, .07], [.006, .085], [.012, .098], [0, .108], [-.012, .098], [-.006, .085], [-.016, .07]]), shade(STONE, .88), .002);
    f.position.set(fx, 0, s * (.17 + .001)); attic.add(f);
  }
  uvScale(1);
  const cap = flatPiece(rect(-.98, -.19, .98, .19), STONE3, .012); cap.position.y = .132; attic.add(cap);
  paperBox(attic, .5, .05, .22, STONE2, { y: .145, th: .006 });
  bake(attic); dropIn(attic, 10.85, .6, .7, .04);
}
// le quadrige, en cuivre patiné vert — il regarde vers l'est (de dos depuis l'Ouest, comme sur les photos)
const quad = group(gate); quad.position.y = STEP + COLH + .162 + .196;
{
  const PAT = '#5f927d', PAT2 = '#4c7a67';
  uvScale(4);
  const horse = (z0, xo) => {
    const pts = [[-.075, .05], [-.06, .085], [-.02, .09], [.02, .088], [.05, .11], [.06, .14], [.075, .15], [.09, .14], [.082, .125], [.07, .118], [.065, .095],
      [.06, .07], [.075, .045], [.08, .03], [.07, .03], [.055, .055], [.04, .06], [.03, .045], [.03, .0], [.02, .0], [.015, .045], [-.03, .05], [-.04, .0], [-.05, .0], [-.055, .05], [-.068, .04], [-.085, .02], [-.09, .035]];
    const m = cardPiece(shapeOf(pts), xo ? PAT : PAT2, .012); m.rotation.y = HALF; m.position.set(xo, 0, z0); return m;   // profil le long de z, tête vers -z (l'est)
  };
  [-.105, -.035, .035, .105].forEach(x => { const h = horse(-.02, x); h.scale.x = -1; quad.add(h); });
  const chariot = cardPiece(shapeOf([[-.1, .03], [.1, .03], [.12, .1], [-.12, .1]]), PAT2, .012); chariot.position.set(0, 0, .07); quad.add(chariot);
  rod(quad, [-.06, .04, .1], [-.06, .04, .04], .025, PAT2); rod(quad, [.06, .04, .1], [.06, .04, .04], .025, PAT2);   // roues vues de dos
  const vic = cardPiece(shapeOf([[-.025, .1], [.025, .1], [.02, .2], [.03, .22], [.012, .25], [.014, .27], [0, .285], [-.014, .27], [-.012, .25], [-.03, .22], [-.02, .2]]), PAT, .01); vic.position.set(0, 0, .085); quad.add(vic);
  for (const s of [1, -1]) { const wing = cardPiece(shapeOf([[0, .2], [.06 * s, .23], [.08 * s, .29], [.05 * s, .27], [.02 * s, .24]]), PAT2, .006); wing.position.set(0, 0, .095); quad.add(wing); }
  rod(quad, [.03, .22, .085], [.05, .37, .07], .004, PAT2);                           // le bâton de la Victoire
  const wreath = new THREE.Mesh(new THREE.TorusGeometry(.018, .005, 6, 14), paperMat(PAT)); wreath.position.set(.051, .385, .07); quad.add(wreath);
  uvScale(1);
  bake(quad); dropIn(quad, 11.2, .7, .8, .05);
}
// le drapeau de la RDA hissé sur la porte (noir-rouge-or ; le compas et le marteau ne se lisent pas à cette échelle)
{
  const fl = paperFlag(0, 0, 11.6, { colors: ['#1c1b1d', '#c8322e', '#e8b931'], vertical: false, w: .2, h: .12, pole: .45, cycles: 40, dir: Math.PI * .5 });
  fl.position.set(.35, G + STEP + COLH + .162 + .196, GZ + .1);
}
// pavillons de garde (Torhäuser) de part et d'autre
for (const s of [-1, 1]) {
  foldHouse({ x: s * 1.66, z: GZ, w: .38, d: .34, h: .27, rh: .07, wall: '#d4c6a6', roof: '#7f786d', rot: 0, t0: 10.0 + (s > 0 ? .2 : 0), round: false, shingles: false, chimney: false, door: '#4c4a46' });
}
// Unter den Linden : immeubles qui se plient derrière la porte
[[-2.1, -2.85, .5], [-2.9, -3.0, .42], [2.1, -2.85, .5], [2.95, -2.95, .44], [-1.25, -3.1, .36], [1.3, -3.1, .38]].forEach(([x, z, w], i) => {
  foldHouse({ x, z, w, d: .3, h: .3 + (i % 3) * .06, rh: .05, wall: pick(['#a89c88', '#9e9484', '#b4a993', '#8f8a80']), roof: '#5d5652', rot: R(-.05, .05), t0: 10.3 + i * .12, round: false, shingles: false, chimney: i % 2 === 0 });
});

// ================================================================ le Reichstag (côté Ouest, sans coupole en 1989)
{
  const rg = group(); rg.position.set(-3.85, G, .75);
  const body = group(rg);
  paperBox(body, .9, .24, .5, '#b7ab93', { th: .008 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) paperBox(body, .17, .34, .17, '#ab9f87', { x: sx * .38, z: sz * .2, th: .006 });
  // portique ouest : six colonnes, fronton et l'inscription DEM DEUTSCHEN VOLKE
  const por = group(rg); por.position.z = .25;
  uvScale(4);
  for (let k = 0; k < 6; k++) rod(por, [-.15 + k * .06, .0, .05], [-.15 + k * .06, .2, .05], .012, '#cfc4ac');
  paperBox(por, .36, .04, .1, '#b7ab93', { y: .2, z: .03, th: .005 });
  const ped = cardPiece(shapeOf([[-.19, 0], [.19, 0], [0, .075]]), '#c3b79f', .012); ped.position.set(0, .245, .075); por.add(ped);
  const insc = printedMat(.24, .022, (c, W, H) => { c.fillStyle = '#b7ab93'; c.fillRect(0, 0, W, H); c.fillStyle = '#3a342b'; c.textAlign = 'center'; c.font = `${Math.round(H * .72)}px Georgia, serif`; c.fillText('DEM DEUTSCHEN VOLKE', W / 2, H * .78); }, 512);
  const ins = cardPiece(rect(0, 0, .24, .022), '#b7ab93', .0012, insc, { cut: false }); ins.position.set(-.12, .21, .081 + .0006); por.add(ins);
  uvScale(1);
  bake(body); bake(por, { skip: [ins] });
  dropIn(body, 10.6, .6, .8, .05); dropIn(por, 11.0, .5, .5, .03);
  blockers.push({ x: -3.85, z: .75, r: .6 });
  paperFlag(-3.3, .55, 11.4, { colors: ['#1c1b1d', '#c8322e', '#e8b931'], vertical: false, w: .14, h: .085, pole: .55, cycles: 36, dir: Math.PI });
}

// ================================================================ mâts de projecteurs, réverbères, panneaux, plate-forme
const nightLamps = [];
function mast(x, z, h, t0, aim = 1) {
  const g = group(); g.position.set(x, groundAt(x, z), z);
  uvScale(4);
  rod(g, [0, 0, 0], [0, h, 0], .009, '#6b6e72', { metal: true });
  rod(g, [-.07, h, 0], [.07, h, 0], .006, '#6b6e72', { metal: true });
  for (let k = 0; k < 6; k++) rod(g, [-.004, k * h / 6, 0], [.004, (k + .5) * h / 6, 0], .002, '#55585c', { metal: true });
  const lamps = [];
  for (const s of [-1, 1]) {
    const lb = paperBox(g, .05, .035, .04, '#3c3f44', { x: s * .065, y: h - .01, th: .004 });
    const face = cardPiece(rect(-.02, -.014, .02, .014), '#fff', .002, glowMat(0xfff1d0), { cut: false }); face.position.set(s * .065, h + .007, aim * .021); face.userData.noShadow = true; g.add(face);
  }
  uvScale(1);
  rise(g, t0, .6);
  nightLamps.push(V3(x, h + .02, z + aim * .3));
  return g;
}
mast(-2.15, .2, .95, 11.4, 1);          // côté Ouest : celui de la photo, à deux lampes
mast(2.2, -.82, .85, 11.5, -1);          // côté Est : éclairage de la bande
mast(-2.2, -.82, .85, 11.55, -1);
// réverbères à crosse le long de l'avenue
for (const [x, z] of [[-.42, 1.0], [.5, 1.3], [-.36, 2.1], [.62, 2.4], [-.26, 3.0]]) {
  const g = group(); g.position.set(x, G, z);
  uvScale(4);
  rod(g, [0, 0, 0], [0, .42, 0], .005, '#3d4a45', { metal: true });
  const s = x < 0 ? 1 : -1;
  rod(g, [0, .42, 0], [s * .03, .455, 0], .004, '#3d4a45', { metal: true }); rod(g, [s * .03, .455, 0], [s * .08, .45, 0], .004, '#3d4a45', { metal: true });
  const lamp = cardPiece(rect(-.02, -.006, .02, .006), '#fff', .006, glowMat(0xffc777), { cut: false }); lamp.rotation.x = HALF; lamp.position.set(s * .08, .443, 0); lamp.userData.noShadow = true; g.add(lamp);
  uvScale(1);
  rise(g, 11.8 + z * .1, .5);
  blockers.push({ x, z, r: .08 });
}
// panneau « ACHTUNG ! Sie verlassen jetzt West-Berlin » et panneau trilingue du secteur britannique
function sign(x, z, w, h, postH, draw, t0, rot = 0) {
  const g = group(); g.position.set(x, groundAt(x, z), z); g.rotation.y = rot;
  uvScale(4);
  for (const s of [-1, 1]) rod(g, [s * w * .38, 0, -.004], [s * w * .38, postH + h, -.004], .004, '#5a5d60', { metal: true });
  const board = cardPiece(rect(-w / 2 - .005, postH - .005, w / 2 + .005, postH + h + .005), '#e9e5da', .006); g.add(board);
  const face = cardPiece(rect(0, 0, w, h), '#fff', .0012, printedMat(w, h, draw, 640), { cut: false }); face.position.set(-w / 2, postH, .0036); g.add(face);
  uvScale(1);
  rise(g, t0, .5);
  blockers.push({ x, z, r: w * .6 });
}
sign(1.32, .32, .26, .13, .1, (c, W, H) => {
  c.fillStyle = '#f4f1ea'; c.fillRect(0, 0, W, H); c.strokeStyle = '#c8322e'; c.lineWidth = H * .06; c.strokeRect(H * .05, H * .05, W - H * .1, H - H * .1);
  c.fillStyle = '#c8322e'; c.textAlign = 'center'; c.font = `bold ${Math.round(H * .3)}px Arial, sans-serif`; c.fillText('ACHTUNG !', W / 2, H * .38);
  c.fillStyle = '#1d1d1f'; c.font = `bold ${Math.round(H * .16)}px Arial, sans-serif`; c.fillText('Sie verlassen jetzt', W / 2, H * .62); c.fillText('WEST-BERLIN', W / 2, H * .84);
}, 11.7, -.15);
sign(-2.62, .55, .3, .15, .09, (c, W, H) => {
  c.fillStyle = '#f4f1ea'; c.fillRect(0, 0, W, H); c.fillStyle = '#1d1d1f'; c.textAlign = 'center';
  const L = ['YOU ARE LEAVING', 'THE BRITISH SECTOR', 'ВЫ ВЫЕЗЖАЕТЕ ИЗ', 'БРИТАНСКОГО СЕКТОРА', 'VOUS SORTEZ', 'DU SECTEUR BRITANNIQUE'];
  L.forEach((s, i) => { c.font = `bold ${Math.round(H * (i < 2 ? .14 : .1))}px Arial, sans-serif`; c.fillText(s, W / 2, H * (.16 + i * .155)); });
}, 11.75, .12);
// plate-forme d'observation en bois (côté Ouest), d'où l'on regardait par-dessus le mur
const DECK = { x: -1.72, z: .78, y: G + .22 };
{
  const g = group(); g.position.set(DECK.x, G, DECK.z); g.rotation.y = .15;
  uvScale(5);
  for (const [px, pz] of [[-.13, -.09], [.13, -.09], [-.13, .09], [.13, .09]]) rod(g, [px, 0, pz], [px, .32, pz], .006, '#8b6a45');
  const deck = flatPiece(rect(-.15, -.11, .15, .11), '#a07a4e', .008); deck.position.y = .212; g.add(deck);
  for (let k = 1; k < 6; k++) { const l = flatPiece(rect(-.15, -.11 + k * .0367 - .0006, .15, -.11 + k * .0367 + .0006), '#7b5c3a', .0006, null, { cut: false }); l.position.y = .2206; g.add(l); }
  for (const pz of [-.09, .09]) rod(g, [-.13, .3, pz], [.13, .3, pz], .004, '#8b6a45');
  rod(g, [-.13, .3, -.09], [-.13, .3, .09], .004, '#8b6a45'); rod(g, [.13, .3, -.09], [.13, .3, .09], .004, '#8b6a45');
  for (let k = 0; k < 7; k++) { const st = flatPiece(rect(-.04, -.012, .04, .012), '#9a7550', .006); st.position.set(.2 + (6 - k) * .022, .03 * k + .006, .15 - k * .0); st.position.x = .15 + (7 - k) * .028; g.add(st); }   // escalier
  rod(g, [.37, 0, .05], [.16, .21, .05], .005, '#8b6a45'); rod(g, [.37, 0, -.05], [.16, .21, -.05], .005, '#8b6a45');
  uvScale(1);
  bake(g); rise(g, 11.9, .6);
  blockers.push({ x: DECK.x + .1, z: DECK.z, r: .32 });
}

// ================================================================ véhicules : taxi Mercedes crème (photo), Trabant
function car({ L = .3, W = .14, body = '#e8dcb4', cabin = null, kind = 'merc' }) {
  const g = new THREE.Group(), st = new THREE.Group(); g.add(st);
  const H = kind === 'trabi' ? .055 : .05, wy = .024;
  paperBox(st, L, H, W, body, { y: wy, th: .005 });
  const cl = kind === 'trabi' ? L * .52 : L * .5, ch = kind === 'trabi' ? .05 : .045;
  paperBox(st, cl, ch, W * .9, cabin || body, { y: wy + H + .0006, x: kind === 'trabi' ? -L * .04 : -L * .05, th: .004 });
  uvScale(5);
  for (const s of [1, -1]) {                                               // vitres sur les flancs, pare-brise, roues, pare-chocs
    for (const [x0, x1] of [[-cl / 2 + .008, -.004], [.004, cl / 2 - .008]]) {
      const wv = cardPiece(rect(x0, .006, x1, ch - .006), '#2c3440', .0012, null, { cut: false }); wv.position.set(kind === 'trabi' ? -L * .04 : -L * .05, wy + H + .0006, s * (W * .45 + .0011)); st.add(wv);
    }
    for (const x of [-L * .32, L * .32]) {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(.024, .024, .02, 16), paperMat('#232326')); wh.rotation.x = HALF; wh.position.set(x, .024, s * (W / 2 - .006)); st.add(wh);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(.011, .011, .0015, 12), paperMat('#b9bcbf')); hub.rotation.x = HALF; hub.position.set(x, .024, s * (W / 2 + .0048)); st.add(hub);
    }
  }
  const ws = cardPiece(rect(-W * .42, .004, W * .42, ch - .008), '#2c3440', .0012, null, { cut: false }); ws.rotation.y = HALF; ws.position.set((kind === 'trabi' ? -L * .04 : -L * .05) + cl / 2 + .0011, wy + H, 0); st.add(ws);
  for (const s of [1, -1]) rod(st, [s * (L / 2 + .003), wy + .008, -W / 2 + .01], [s * (L / 2 + .003), wy + .008, W / 2 - .01], .004, kind === 'trabi' ? '#8a8d90' : '#c9ccd0');
  const grille = cardPiece(rect(-W * .3, 0, W * .3, H * .45), kind === 'trabi' ? '#6a6d70' : '#b9bcbf', .002); grille.rotation.y = HALF; grille.position.set(L / 2 + .001, wy + .016, 0); st.add(grille);
  uvScale(1);
  bake(st);
  for (const s of [1, -1]) { const hl = cardPiece(circle(.009), '#fff', .002, glowMat(0xfff0c8)); hl.rotation.y = HALF; hl.position.set(L / 2 + .0016, wy + H * .62, s * W * .33); hl.userData.noShadow = true; g.add(hl); }
  return g;
}
{ // le taxi crème garé au bord de l'avenue, son lumignon « TAXI » sur le toit
  const taxi = car({ L: .31, W: .14, body: '#e6d9b0' }); taxi.position.set(.72, G, 1.62); taxi.rotation.y = HALF * 1.04; world.add(taxi);
  const sign = cardPiece(rect(-.018, 0, .018, .014), '#f2c12e', .01, glowMat(0xffd25a)); sign.position.set(-.015, .024 + .05 + .045 + .002, 0); taxi.add(sign);
  dropIn(taxi, 12.3, .5, .6, .05);
  blockers.push({ x: .72, z: 1.62, r: .22 });
}
const trabis = [
  { col: '#c9d4dc', cab: '#e9e6dc', lane: .085, z0: 3.45, z1: 1.5, t: [24.5, 25.9] },
  { col: '#e3dccb', cab: '#e3dccb', lane: -.085, z0: 3.6, z1: 2.15, t: [24.8, 26.2] },
];
const roadU = z => clamp((z - .3) / 2.95);
for (const tb of trabis) {
  const c = car({ L: .29, W: .13, body: tb.col, cabin: tb.cab, kind: 'trabi' }); world.add(c);
  tb.g = c;
  tb.pos = t => {
    const z = lerp(tb.z0, tb.z1, easeOut(prog(t, tb.t[0], tb.t[1]))), q = road.curve.getPointAt(roadU(z)), tg = road.curve.getTangentAt(roadU(z));
    return { x: q.x - tg.z * tb.lane, z, ang: Math.atan2(tg.z, tg.x) };
  };
  onUpdate(t => {
    const p = life(t, tb.t[0] - .05, tb.t[0]), s = tb.pos(t);
    c.visible = p > 0 && s.z < 3.35 + .2;
    const shake = t > tb.t[0] && t < tb.t[1] + 1 ? .0012 * osc(step12(t), 40) : 0;
    c.position.set(s.x, road.top + .0004 + shake, s.z);
    c.rotation.y = -s.ang + Math.PI;               // l'avant (+x local) vers le mur
  });
  // fumée bleutée du moteur deux-temps
  paperSmoke(t => { const s = tb.pos(t); return V3(s.x, road.top + .02, s.z + .16); }, { t0: tb.t[0], count: 6, rise: .12, size: .02, color: '#aeb8cc', cycles: 30, drift: [.02, .2], on: t => (t < tb.t[1] + .4 ? 1 : 0) });
  // coups de klaxon : trois traits de papier qui jaillissent devant le capot
  const toots = group();
  for (let k = 0; k < 3; k++) { uvScale(5); const m = cardPiece(shapeOf([[-.002, 0], [.002, 0], [.003, .03], [-.003, .03]]), '#f2c12e', .002); uvScale(1); m.rotation.z = (k - 1) * .6; toots.add(m); }
  onUpdate(t => {
    const s = tb.pos(t), win = t > tb.t[1] + .1 && t < tb.t[1] + .75, u = cyc(step12(t), 60);
    toots.visible = win && u < .5;
    toots.position.set(s.x, road.top + .09, s.z - .19); toots.scale.setScalar(.6 + u);
  });
}

// ================================================================ arbres : Tiergarten en novembre, tilleuls d'Unter den Linden
const AUTUMN = [['#b8862f', '#a0612a'], ['#c9a043', '#9f7a30'], ['#8a6a35', '#6f5530'], ['#a2702e', '#c48c3a'], ['#6f7a3c', '#8a8a42']];
scatter(80, [-4.5, 4.5, -.2, 3.1], (x, z) => popTree(x, z, R() < .18 ? 'pine' : 'round', 12.0 + (Math.abs(x) / 4.5) * 1.2 + R(0, .3), { h: R(.3, .5), colors: R() < .18 ? undefined : pick(AUTUMN) }), {
  minDist: .42, accept: (x, z) => (x / 4.5) ** 2 + (z / 3.05) ** 2 < 1 && !(Math.abs(x) < 2.05 && z < 1.85) && !(x > 1.6 && x < 3.4 && z < 1.45) && road.dist(x, z) > .2 && z > zc(x) + .35, pad: .05,
});
for (const s of [-1, 1]) for (let k = 0; k < 3; k++) popTree(s * .56, -2.25 - k * .32, 'round', 11.2 + k * .1, { h: .3, colors: ['#9c8a3c', '#b39a42'] });
scatter(40, [-4.4, 4.4, -2.9, -.6], (x, z) => popTree(x, z, 'round', 11.6 + R(0, .5), { h: R(.26, .4), colors: pick(AUTUMN) }), {
  minDist: .4, accept: (x, z) => Math.abs(x) > 3.05 && (x / 4.5) ** 2 + (z / 3.05) ** 2 < 1 && spree.dist(x, z) > .15 && !nearWall(x, z, .1), pad: .05,
});
scatter(160, [-4.5, 4.5, -2.9, 3.1], (x, z) => grassTuft(x, z, 12.2 + R(0, .9), { color: pick(['#6d7a3e', '#7f8443', '#8c7d3e', '#5f6c38']), h: R(.03, .06), w: R(.04, .07) }), {
  minDist: .2, accept: (x, z) => (x / 4.5) ** 2 + (z / 3.05) ** 2 < 1 && road.dist(x, z) > .05 && !nearWall(x, z, .04) && !(z < SAND_Z1 + .05 && z > -2.1 && Math.abs(x) < 3) && spree.dist(x, z) > .05 && !(Math.abs(x) < 1.9 && z > 0 && z < 1.3), pad: .02,
});
// feuilles mortes et éclats sur l'avenue
litter(45, [-2.0, 2.0, .05, 2.0], 12.4, { colors: ['#b8862f', '#a0612a', '#c9a043', '#8a6a35', '#d8b65a'], size: [.008, .018], accept: (x, z) => !nearWall(x, z) && road.dist(x, z) > .02 });

// ================================================================ bougies sur le mur
const candles = [];
for (let k = 0; k < 12; k++) {
  const x = -2.2 + k * .4 + R(-.08, .08), z = zc(x) + WD / 2 - .022;
  const g = group(); g.position.set(x, G + WH + .0116, z);
  uvScale(6);
  const wax = new THREE.Mesh(new THREE.CylinderGeometry(.0045, .0045, .022, 10), paperMat('#f3eee0')); wax.position.y = .011; g.add(wax);
  const fl = cardPiece(shapeOf([[-.0035, 0], [.0035, 0], [.0012, .009], [0, .013], [-.0012, .009]]), '#ffc14d', .002, glowMat(0xffb43c)); fl.position.y = .023; fl.userData.noShadow = true; g.add(fl);
  uvScale(1);
  const t0 = 14.9 + k * .07;
  onUpdate(t => { const p = life(t, t0, t0 + .3); g.visible = p > 0; g.scale.y = Math.max(.01, spring(p)); fl.scale.set(1, 1 + .25 * osc(step12(t), 30, k), 1); });
  candles.push(g);
}

// ================================================================ les gens
// hauteur des pieds : sol, avenue, ou dessus du mur (avec la montée le long de la face pendant l'escalade)
const TOPY = G + WH + .0116;
function wallLift(x, z) {
  if (Math.abs(x) > XA - .03) return 0;
  const d = Math.abs(z - zc(x));
  return smooth(clamp((WD / 2 + .05 - d) / .06));
}
function feetY(x, z) {
  const k = wallLift(x, z), g = onRoad(x, z) ? road.top : groundAt(x, z);
  return lerp(g, TOPY, k);
}
const climbing = (q) => { const k = wallLift(q[0], q[1]); return k > .03 && k < .97; };
// palette des anoraks et des jeans de 1989
const COATS = ['#c8322e', '#2b5d9b', '#2f8a83', '#6b3f86', '#c99a2e', '#3b3a40', '#8a4b2a', '#d9622b', '#4a6b3a', '#a63f6b', '#e6dcc4', '#57616e'];
const JEANS = ['#4b6a93', '#5b79a3', '#3a4f70', '#2e2d33', '#6f84a6'];
const HAIRS = ['#2b1d14', '#5a3a22', '#c9a46a', '#7a4a2a', '#1a1410', '#a08868', '#d8c49a'];
function civ(i, extra = {}) {
  const c = COATS[i % COATS.length];
  return puppet({ body: c, body2: shade(c, .85), legs: JEANS[i % JEANS.length], hair: HAIRS[(i * 3) % HAIRS.length], shirt: pick(['#efe9dc', '#d9d4c8', '#e8c9a0']),
    shoes: pick(['#2a211c', '#e8e4da', '#3a3530']), hat: i % 5 === 2 ? 'bonnet' : i % 7 === 3 ? 'cap' : undefined, hatColor: pick(['#c8322e', '#2b5d9b', '#d9b64a', '#3b3a40']),
    mustache: i % 6 === 1 ? '#3a2a20' : undefined, ...extra });
}
const holdBottle = p => { uvScale(6); const b = new THREE.Group(); const glass = new THREE.Mesh(new THREE.CylinderGeometry(.0055, .0055, .026, 10), paperMat('#2f5a34')); glass.position.y = -.013; b.add(glass); const neck = new THREE.Mesh(new THREE.CylinderGeometry(.0022, .0045, .012, 8), paperMat('#2f5a34')); neck.position.y = .006; b.add(neck); const foil = new THREE.Mesh(new THREE.CylinderGeometry(.0026, .0026, .006, 8), paperMat('#d6b25e')); foil.position.y = .013; b.add(foil); uvScale(1); b.position.set(0, -.048, 0); b.rotation.z = Math.PI; p.arms[1].add(b); return b; };
const holdHammer = p => { uvScale(6); const h = new THREE.Group(); rod(h, [0, 0, 0], [0, -.04, 0], .0022, '#8b6a45'); const head = new THREE.Mesh(new THREE.BoxGeometry(.02, .008, .008), paperMat('#55585c')); head.position.set(.004, -.04, 0); h.add(head); uvScale(1); h.position.set(0, -.044, 0); p.arms[1].add(h); return h; };

// ---- les gardes-frontières (gris pierre, casquette à bandeau vert) : alignés face à l'Ouest, puis ils s'écartent
const GUARD = { body: '#7d7f6f', body2: '#6f7163', legs: '#6c6e60', hat: 'kepi', hatColor: '#6f7163', hatBand: '#3f6b3f', shoes: '#1d1b19', belt: '#2a2723', buttons: '#c9b98a' };
[-1.5, -.55, .45, 1.45].forEach((x, i) => {
  const z = -.66 - (i % 2) * .05;
  actor(puppet({ ...GUARD, hair: '#3a2a20' }), [[0, [x, z]], [17.6 + i * .2, [x, z]], [18.6 + i * .2, [x + (x < 0 ? -.35 : .35), z - .2]]], 12.4 + i * .08, {
    face: t => (t < 17.6 ? [x, 5] : [x + (i % 2 ? 4 : -4), -.4]), pose: (t, m) => (t < 17.6 ? 'idle' : m),
  });
});
// ---- les lapins de la bande de la mort : ils broutent, puis s'enfuient quand arrive la foule
[[-1.3, -.86, .4], [-.95, -.6, 1.1], [-.4, -.98, 2]].forEach(([x, z, ph], i) => {
  const flee = i === 2 ? 2.45 : -2.45;
  actor(puppet({ body: '#5b524a', legs: '#433c36', scale: .72 }, 'dog'), [
    [0, [x, z]], [14.8, [x, z]], [15.6, [x + .35, z + .05]], [15.9, [x + .35, z + .05]], [16.3, [x + .2, z - .05]], [17.3, [flee, -.95 + i * .06]],
  ], 12.3 + i * .1, { ph, face: () => [x + 2, z], pose: (t, m) => (m === 'idle' ? 'idle' : 'lope') });
});
// ---- la foule de l'Ouest : elle s'avance jusqu'au pied du mur
const westCrowd = [];
for (let i = 0; i < 11; i++) {
  const x0 = -1.65 + i * .33 + R(-.06, .06), z0 = 1.05 + R(-.12, .18), x1 = x0 * .9 + R(-.05, .05), z1 = zc(x1) + WD / 2 + .1 + R(0, .32);
  if (onRoad(x0, z0) && Math.abs(x0) < .05) continue;
  const p = civ(i);
  const t1 = 15.6 + R(0, .9);
  actor(p, [[0, [x0, z0]], [t1, [x0, z0]], [t1 + 1.4, [x1, z1]]], 13.0 + i * .07, {
    yAt: feetY, face: () => [x1 * .6 + (i % 2 ? .6 : -.6), zc(x1)],
    pose: (t, m) => (m !== 'idle' ? m : (t > 19.5 + (i % 4) * .25 && t < 24.2 + (i % 3) * .3 ? (i % 3 === 1 ? 'wave' : 'cheer') : 'idle')),
  });
  westCrowd.push(p);
}
// ---- deux personnes sur la plate-forme d'observation
for (let i = 0; i < 2; i++) {
  const x = DECK.x - .05 + i * .1, z = DECK.z + (i ? .04 : -.04);
  actor(civ(i + 20), [[0, [x, z]]], 13.6 + i * .1, { yAt: () => DECK.y + .0086, face: () => [x + (i ? 1 : -1), zc(x) - 1], pose: t => (t > 18.6 && t < 24 ? 'cheer' : 'idle') });
}
// ---- les grimpeurs : depuis l'Ouest d'abord, hissés les uns par les autres, puis depuis l'Est
function climber(p, x, side, tFoot, tUp, start, t0, after = 'cheer', dir = 1) {
  const zf = zc(x) + side * (WD / 2 + .1), zt = zc(x) + side * (WD / 2 + .05), zu = zc(x) + side * (WD / 2 - .012), ztop = zc(x) + side * .02;
  return actor(p, [[0, start], [tFoot - 1.1, start], [tFoot, [x, zf]], [tUp, [x, zt]], [tUp + 1.0, [x, zu]], [tUp + 1.3, [x, ztop]], [tUp + 2.6, [x + dir * .04, ztop]]], t0, {
    yAt: feetY, face: () => [x + dir * 4, zc(x)],
    pose: (t, m) => {
      const q = [p.g.position.x, p.g.position.z];
      if (climbing(q)) return 'climb';
      if (p.g.position.y > TOPY - .002 && t > tUp + 1.3) return typeof after === 'function' ? after(t) : after;
      return m;
    },
  });
}
const C1 = civ(1, { body: '#c8322e' }), C2 = civ(4), C3 = civ(7), C4 = civ(9), E1 = civ(5, { body: '#9a8f76', legs: '#55606e' }), E2 = civ(11, { body: '#5e6b7a' }), E3 = civ(2, { body: '#8a7e5f' });
holdBottle(C1);
climber(C1, .08, 1, 17.2, 17.4, [.15, .9], 13.2, t => (t > 18.6 && t < 19.4 ? 'reach' : t < 20.6 ? 'cheer' : 'wave'), 1);
climber(C2, .3, 1, 18.6, 18.85, [.5, 1.0], 13.3, 'cheer', 1);
climber(C3, -.5, 1, 19.6, 19.9, [-.6, 1.05], 13.35, t => (t % 2 < 1 ? 'cheer' : 'hop'), -1);
climber(C4, .95, 1, 20.4, 20.7, [1.1, .95], 13.4, 'wave', 1);
climber(E2, -1.15, 1, 21.0, 21.3, [-1.25, 1.0], 13.45, 'cheer', -1);
// l'Est : la foule passe sous les colonnes, entre dans la bande de sable, et deux montent depuis l'Est
const eastPaths = [[0, -2.75, -.25, -.78], [.43, -2.7, .6, -.85], [-.43, -2.8, -.7, -.82], [.0, -2.9, .2, -.93], [-.82, -2.75, -1.1, -.9]];
eastPaths.forEach(([xp, z0, x1, z1], i) => {
  const t1 = 16.4 + i * .35;
  actor(civ(i + 13, { body: pick(['#8a7e5f', '#5e6b7a', '#6d5a4a', '#7b6a5c', '#4f5a52']), legs: pick(['#3e4652', '#4a4540', '#55606e']) }), [
    [0, [xp, z0]], [t1, [xp, z0]], [t1 + 1.5, [xp, GZ + .45]], [t1 + 2.6, [x1, z1]],
  ], 13.5 + i * .06, { face: () => [x1 + (i % 2 ? .5 : -.5), zc(x1)], pose: (t, m) => (m === 'idle' && t > 21.6 + i * .2 && t < 25 ? 'cheer' : m) });
  if (i < 3) footprints([[xp, GZ + .4], [(xp + x1) / 2, (GZ + z1) / 2 + .2], [x1, z1 + .04]], t1 + 1.6, { color: "#8f7a52", span: .9 });
});
holdBottle(E1);
climber(E1, .58, -1, 22.0, 22.3, [.43, -2.6], 13.55, 'cheer', -1);
climber(E3, -.25, -1, 22.4, 22.7, [-.43, -2.65], 13.6, t => (t > 23.9 && t < 24.8 ? 'reach' : 'cheer'), 1);
// ---- le pic-vert du mur : marteau et burin, côté Ouest
const MX = 1.82, MZ = zc(1.82) + WD / 2 + .085;
{
  const p = civ(3, { body: '#2b5d9b', hat: 'cap', hatColor: '#3b3a40' });
  holdHammer(p);
  actor(p, [[0, [2.3, 1.2]], [19.0, [2.3, 1.2]], [20.0, [MX, MZ]]], 13.7, {
    face: () => [MX - .02, zc(MX)], pose: (t, m) => (m === 'idle' && t > 20.1 && t < 25.6 ? 'wave' : m),
  });
  // éclats de béton qui sautent du mur
  const chips = [];
  for (let k = 0; k < 9; k++) { uvScale(6); const m = flatPiece(shapeOf(blob(0, 0, R(.004, .008), R(.003, .006), 8, 1.5, k)), pick(['#cfcabf', '#b9b5ab', '#e8434b', '#f2c12e']), .002); uvScale(1); world.add(m); chips.push({ m, ph: k / 9, dx: R(-.04, .04) }); }
  onUpdate(t => {
    const on = t > 20.2 && t < 25.6, ts = step12(t);
    for (const c of chips) {
      const u = mod(cyc(ts, 70) + c.ph, 1);
      c.m.visible = on && u < .9;
      c.m.position.set(MX - .015 + c.dx * u, G + .12 + .05 * u - .2 * u * u, zc(MX) + WD / 2 + .004 + .05 * u);
      c.m.rotation.set(u * 7, u * 5, 0);
    }
  });
  litter(14, [MX - .1, MX + .06, zc(MX) + WD / 2 + .01, zc(MX) + WD / 2 + .07], 20.4, { colors: ['#cfcabf', '#b9b5ab', '#e8434b', '#2aa7c9'], size: [.004, .009], span: 4.5 });
}
// ---- le cameraman de la télévision et sa torche
{
  const tri = group(); tri.position.set(1.62, G, .95);
  uvScale(5);
  for (const a of [0, 2.1, 4.2]) rod(tri, [Math.cos(a) * .035, 0, Math.sin(a) * .035], [0, .17, 0], .0025, '#2e2d30', { metal: true });
  const cam = paperBox(tri, .06, .035, .03, '#2e2f33', { y: .17, th: .004 });
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(.009, .011, .025, 12), paperMat('#1a1a1c')); lens.rotation.z = HALF; lens.position.set(-.04, .188, 0); tri.add(lens);
  const torch = cardPiece(rect(-.009, -.007, .009, .007), '#fff', .003, glowMat(0xfff4dc), { cut: false }); torch.rotation.y = HALF; torch.position.set(-.032, .214, 0); torch.userData.noShadow = true; tri.add(torch);
  uvScale(1);
  tri.rotation.y = .85; rise(tri, 13.1, .5);
  actor(civ(6, { body: '#3b3a40', hat: 'cap' }), [[0, [1.75, 1.05]]], 13.2, { face: () => [1.0, .1], pose: () => 'photo' });
  // flashs des photographes
  const flashes = [[1.2, .7, 18.05], [-.9, .75, 19.7], [.4, .6, 21.2], [-1.4, .55, 22.6], [.9, .5, 23.7]];
  for (const [x, z, tf] of flashes) {
    const f = new THREE.Mesh(new THREE.SphereGeometry(.018, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff6dc').multiplyScalar(5) }));
    f.position.set(x, G + .14, z); f.userData.noShadow = true; world.add(f);
    onUpdate(t => { const k = prog(t, tf, tf + .06) * (1 - prog(t, tf + .06, tf + .3)); f.visible = k > 0; f.scale.setScalar(.4 + 1.6 * k); });
  }
}
// ---- un chien court entre les jambes de la foule
actor(puppet({ body: '#2e2a26', legs: '#3a342e' }, 'dog'), [[0, [-.9, 1.5]], [15.9, [-.9, 1.5]], [16.9, [-.2, .75]], [17.6, [.6, .7]], [18.4, [1.0, .85]]], 13.8, { face: () => [.5, .1] });
// ---- au petit matin, un homme en pardessus gris s'avance vers la porte (Willy Brandt y vint le matin du 10)
actor(puppet({ body: '#3a3d44', body2: '#33363c', legs: '#2c2e33', hair: '#d6d2c8', shirt: '#efe9dc', tie: '#7a2a2a', shoes: '#1d1b19' }), [
  [0, [3.35, 1.95]], [24.6, [3.35, 1.95]], [26.1, [1.25, .78]],
], 13.9, { face: () => [.3, -.2], pose: (t, m) => (m === 'idle' && t > 26.15 ? 'wave' : m) });
// ---- foule plus lointaine, en silhouettes découpées qui se dressent (deux rangs côté Ouest, un rang sous la porte)
function crowdStrip(x0, x1, z, n, t0, cols, { onWall = false } = {}) {
  const g = group(); g.position.set(0, 0, 0);
  uvScale(5);
  for (let k = 0; k < n; k++) {
    const x = lerp(x0, x1, (k + .5) / n) + R(-.03, .03), zz = onWall ? zc(x) - .065 + R(-.015, .015) : z + R(-.05, .05), h = R(.12, .15);
    const y = onWall ? TOPY : onRoad(x, zz) ? road.top : groundAt(x, zz);
    const hold = new THREE.Group(); hold.position.set(x, y, zz); hold.rotation.y = R(-.4, .4); g.add(hold);
    const col = pick(cols);
    hold.add(cardPiece(shapeOf([[-.022, 0], [.022, 0], [.024, h * .55], [.018, h * .72], [-.018, h * .72], [-.024, h * .55]]), col, .004));
    const head = cardPiece(circle(.014, 0, h * .8), pick(['#e9c6a4', '#d9b08c', '#c99a74']), .0052); hold.add(head);
    const hair = cardPiece(shapeOf([[-.015, h * .8], [-.013, h * .84], [0, h * .86], [.013, h * .84], [.015, h * .8], [.012, h * .82], [-.012, h * .82]]), pick(HAIRS), .0064); hold.add(hair);
    if (R() < .4) { const arm = cardPiece(rect(-.004, 0, .004, .06), col, .0076); arm.position.set(.02, h * .68, 0); arm.rotation.z = -2.6; hold.add(arm); }
  }
  uvScale(1);
  bake(g); rise(g, t0, .6);
  return g;
}
crowdStrip(-1.75, -.25, 1.5, 9, 13.9, COATS);
crowdStrip(.25, 1.35, 1.45, 6, 14.0, COATS);
crowdStrip(-1.4, 1.1, 1.85, 12, 14.1, COATS);
crowdStrip(-.9, .9, -2.1, 7, 14.2, ['#8a7e5f', '#5e6b7a', '#6d5a4a', '#7b6a5c', '#4f5a52']);
// d'autres arrivent pendant la nuit, au pied du mur côté Ouest
crowdStrip(-2.0, -1.0, .62, 6, 17.0, COATS);
crowdStrip(1.0, 1.6, .7, 4, 17.3, COATS);
// au matin du 10 novembre, des milliers de personnes debout sur le mur (légendes photo de la Bundesregierung)
crowdStrip(-2.4, -1.3, 0, 8, 23.4, COATS, { onWall: true });
crowdStrip(1.2, 2.4, 0, 8, 23.7, COATS, { onWall: true });
crowdStrip(-1.0, .8, 0, 9, 24.0, COATS, { onWall: true });

// ================================================================ feux d'artifice en étoiles de papier métallisé
function firework(cx, cy, cz, tb, col, n = 16) {
  const g = group(), mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(col), emissive: new THREE.Color(col), emissiveIntensity: 2.2, roughness: .5, side: THREE.DoubleSide });
  const stars = [];
  uvScale(6);
  for (let k = 0; k < n; k++) {
    const pts = []; for (let j = 0; j < 10; j++) { const a = j / 10 * Math.PI * 2, r = j % 2 ? .012 : .03; pts.push([Math.cos(a) * r, Math.sin(a) * r]); }
    const m = cardPiece(shapeOf(pts), col, .002, mat); m.userData.noShadow = true; g.add(m);
    const th = Math.acos(1 - 2 * (k + .5) / n), ph = k * 2.399;
    stars.push({ m, d: V3(Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)), spin: R(-6, 6) });
  }
  const trail = cardPiece(rect(-.003, -.06, .003, .0), col, .002, mat); trail.userData.noShadow = true; g.add(trail);
  uvScale(1);
  onUpdate(t => {
    const ts = step12(t), up = prog(ts, tb - .55, tb), u = prog(ts, tb, tb + 1.35);
    trail.visible = up > 0 && up < 1; trail.position.set(cx, lerp(.5, cy, easeOut(up)), cz);
    for (const s of stars) {
      s.m.visible = u > 0 && u < 1;
      const r = .75 * easeOut(u);
      s.m.position.set(cx + s.d.x * r, cy + s.d.y * r - .35 * u * u, cz + s.d.z * r);
      s.m.rotation.set(0, 0, s.spin * u);
      s.m.scale.setScalar(Math.max(.01, Math.sqrt(1 - u)));
    }
  });
}
firework(-1.3, 2.0, -2.5, 17.9, '#ff5a4e');
firework(1.5, 2.3, -2.2, 19.8, '#ffd04a');
firework(.1, 2.6, -3.0, 20.5, '#6fd3ff');
firework(-2.7, 2.1, -1.2, 21.1, '#ff7fd0');
firework(2.6, 1.9, -.3, 21.7, '#9dff7a');
firework(-.6, 2.4, -2.6, 22.6, '#ffd04a');
// ---- le mousseux qui jaillit du goulot (C1 en haut du mur, E1 depuis l'Est)
{
  const w = new THREE.Vector3();
  const neck = p => () => { p.arms[1].children[p.arms[1].children.length - 1].getWorldPosition(w); return w.clone().add(V3(0, .02, 0)); };
  paperSmoke(neck(C1), { t0: 19.5, count: 7, rise: .1, size: .012, color: '#f6f1df', cycles: 70, drift: [.03, 0], on: t => (t > 19.5 && t < 20.4 ? 1 : 0) });
  paperSmoke(neck(E1), { t0: 24.2, count: 6, rise: .09, size: .011, color: '#f6f1df', cycles: 70, drift: [-.03, 0], on: t => (t > 24.2 && t < 25.0 ? 1 : 0) });
}
// ---- corneilles mantelées au petit matin, au-dessus du Tiergarten
for (let i = 0; i < 3; i++) {
  const b = origamiBird(i === 1 ? '#7d7f85' : '#2c2c31', .75); world.add(b.g);
  onUpdate(t => {
    const p = prog(t, 23.9 + i * .2, 26.6), a = p * Math.PI * 1.6 + i * 1.2;
    b.g.visible = p > 0 && p < 1;
    b.g.position.set(-2.6 + Math.cos(a) * (.8 + i * .2) + p * 1.5, 1.1 + i * .12 + p * .9, 1.6 + Math.sin(a) * .5);
    b.g.rotation.set(0, -a - HALF, -.25);
    b.flap(t, i * 1.3, 8 + i);
  });
}

// ================================================================ lumière : crépuscule bleu → nuit (projecteurs, bougies) → aube
Object.assign(LOOK, { key: '#ffcfa3', keyDir: [-6.5, 4.8, 5.5], hemi: '#8fa2d6', rim: '#9fb6ff', bg: '#0d0f16', keyI: 3.9, hemiI: .55, rimI: 1.3, glow: .7 });
const NIGHT = { key: '#93a8e6', keyI: 1.5, hemi: '#5d6ea6', hemiI: .4, rim: '#7f9cff', rimI: 1.6, glow: 2.2 };
const DAWN = { key: '#ffb98e', keyI: 3.4, hemi: '#a69ac4', hemiI: .5, rim: '#ffd1b0', rimI: 1.1, glow: .9 };
const night = t => smooth(prog(t, 14.4, 15.8)) * (1 - smooth(prog(t, 23.0, 25.2)));
const dawn = t => smooth(prog(t, 23.0, 25.2)) * (1 - smooth(prog(t, 25.6, 26.9)));
// deux lampes ponctuelles (sans ombre) sous les mâts de projecteurs, la nuit
const pls = nightLamps.slice(0, 3).map(p => { const l = new THREE.PointLight(0xfff0d6, 0, 3.2, 1.6); l.position.copy(p); scene.add(l); return l; });
const candleLight = new THREE.PointLight(0xffb45a, 0, 2.2, 1.6); candleLight.position.set(0, G + WH + .25, zc(0) + .35); scene.add(candleLight);
onUpdate(t => { const n = night(t); pls.forEach(l => l.intensity = 1.1 * n); candleLight.intensity = 1.0 * n; });

// ================================================================ caméra
run({
  title: meta.titre, subtitle: meta.sousTitre,
  look: t => {
    const n = night(t), d = dawn(t), o = {};
    for (const k of ['key', 'hemi', 'rim']) o[k] = mixHex(mixHex(LOOK[k], NIGHT[k], n), DAWN[k], d);
    for (const k of ['keyI', 'hemiI', 'rimI', 'glow']) o[k] = lerp(lerp(LOOK[k], NIGHT[k], n), DAWN[k], d);
    return o;
  },
  shots: [
    { t: [0, 1.0], from: [[0.6, 10.6, 9.4], [0, 0, -.2]], to: [[0.6, 10.5, 9.5], [0, 0, -.25]], ease: x => x },        // livre fermé : le titre doré
    { t: [1.0, 3.2], from: [[0.6, 10.5, 9.5], [0, 0, -.25]], to: [[0.9, 8.8, 12.2], [0, .9, -.9]] },                 // recul : la couverture se dresse
    { t: [3.2, 6.4], from: [[0.9, 8.8, 12.2], [0, .9, -.9]], to: [[0.4, 4.8, 12.0], [0, 2.3, -1.7]] },               // la page de titre, puis la double page
    { t: [6.4, 9.4], from: [[0.4, 4.8, 12.0], [0, 2.3, -1.7]], to: [[0.5, 3.4, 8.2], [0, .6, -1.0]] },               // lente avancée : l'avenue, le sable, le mur en dominos
    // coupe : la porte s'assemble (colonnes, entablement, quadrige)
    { t: [9.4, 12.0], from: [[1.9, 1.35, 2.5], [0, .62, -1.6]], to: [[1.55, 1.25, 2.2], [0, .62, -1.6]] },
    // coupe : la foule se lève côté Ouest, le Reichstag au fond
    { t: [12.0, 14.6], from: [[-2.6, .75, 2.6], [-1.0, .25, .2]], to: [[-2.35, .7, 2.4], [-.9, .25, .15]] },
    // coupe : au ras du sable, la nuit tombe, les lapins de la bande de la mort
    { t: [14.6, 17.0], from: [[-1.55, .62, .25], [-.75, .06, -.85]], to: [[-1.4, .58, .2], [-.6, .06, -.85]] },
    // coupe : le premier grimpeur côté Ouest
    { t: [17.0, 19.6], from: [[.95, .42, 1.15], [.08, .2, -.05]], to: [[.82, .4, 1.05], [.08, .22, -.05]] },
    // coupe : plan large de nuit, feux d'artifice au-dessus de la porte
    { t: [19.6, 22.0], from: [[.3, 1.05, 4.0], [0, .85, -1.2]], to: [[.3, 1.2, 4.3], [0, .95, -1.2]] },
    // coupe : travelling latéral le long du dessus du mur, on y danse
    { t: [22.0, 24.0], from: [[-1.5, .5, .95], [-1.0, .3, -.1]], to: [[-.5, .5, .9], [0, .3, -.1]], ease: x => x },
    // coupe : le pic-vert du mur au marteau
    { t: [24.0, 25.4], from: [[2.25, .3, .5], [1.8, .15, -.02]], to: [[2.2, .29, .46], [1.8, .15, -.02]] },
    // coupe : l'aube, les Trabant et l'homme en pardessus
    { t: [25.4, 27.4], from: [[2.4, .95, 3.4], [.5, .3, .7]], to: [[2.2, 1.0, 3.6], [.5, .3, .6]] },
    // coupe : de profil, la page se relève et presse le décor
    { t: [27.4, 29.8], from: [[10.2, 3.2, .6], [-.4, 1.3, -2.6]], to: [[10.6, 3.4, .1], [-.4, 1.5, -2.8]] },
    // coupe : l'épilogue, puis un recul continu pendant que la couverture revient
    { t: [29.8, 31.8], from: [[0.3, 4.4, 9.6], [0, 4.0, -4.4]], to: [[0.2, 4.6, 8.4], [0, 4.4, -4.6]] },
    { t: [31.8, 36], from: [[0.2, 4.6, 8.4], [0, 4.4, -4.6]], to: [[0.6, 10.6, 9.4], [0, 0, -.2]] },
  ],
});
