// Premier pas sur la Lune — mer de la Tranquillité, 21 juillet 1969, 2 h 56 min 15 s (temps universel).
//
// SYNOPSIS DE BOUCLE (36 s)
//  0.0 –  1.0  un livre toilé bleu nuit, fermé, sous un projecteur : titre, date et médaillon de l'aigle frappés à l'or
//  1.0 –  3.8  la couverture bascule ; la page de titre (carte gravée de la face visible, la base de la Tranquillité
//              marquée d'une étoile) tourne
//  3.9 –  5.9  la double page se dresse : ciel noir étoilé imprimé, la Terre en fuseaux de papier sort sur sa languette,
//              des étoiles de papier doré, le sol gris collé sur la page
//  5.6 – 14.5  construction : seconde couche de régolithe, cratères en anneaux de carton (Little West au fond à droite),
//              collines basses, collage de poussières, cailloux froissés ; l'horizon se dresse, le Soleil monte bas à l'est ;
//              Eagle : le patron octogonal de l'étage de descente se plie en papier doré, le pont tombe, les quatre jambes
//              repliées se déploient en soulevant l'étage, la tuyère glisse dessous, l'étage de remontée tombe, ses
//              antennes et ses blocs de propulseurs se posent, l'échelle se monte barreau par barreau, la plaque se pose
// 14.5 – 27.0  l'événement : l'écoutille s'ouvre, Armstrong se dresse sur le porche, ouvre le MESA (la caméra de
//              télévision bascule et filme), descend les neuf barreaux, saute sur le patin, pose le pied gauche (16,6) :
//              l'empreinte. Il ramasse l'échantillon de secours ; Aldrin descend à son tour. Armstrong emporte la caméra
//              jusqu'à son trépied, le câble se déroule ; Aldrin dresse la voile à vent solaire ; ensemble ils plantent le
//              drapeau (la barre ne s'allonge pas jusqu'au bout : il reste froissé) ; Aldrin salue, Armstrong le
//              photographie ; Aldrin s'éloigne en bonds de kangourou et déploie le sismomètre (ailes solaires) ; Armstrong
//              court jusqu'au cratère Little West, photographie, revient déplier le réflecteur laser ; tous deux se
//              tournent vers la caméra (l'appel du président Nixon)
// 27.0 – 30.0  la page du sol se relève contre le ciel : chaque pièce se couche et s'aplatit quand la page la touche
// 30.0 – 32.4  épilogue : le décollage d'Eagle, le feutre d'Aldrin, la plaque, le réflecteur toujours utilisé
// 32.4 – 35.0  la couverture revient d'un seul geste → livre fermé, raccord avec t = 0
//
// MICRO-ÉVÉNEMENTS : Columbia (Michael Collins) traverse le ciel sur sa fente d'orbite ; la Terre tourne d'un tour par
// boucle ; les étoiles dorées scintillent ; la poussière part en paraboles sous les bottes (pas d'air) ; le drapeau oscille
// longtemps après qu'on l'a planté (rien pour l'amortir) ; les sondes de contact tordues sous les patins ; le reflet dans
// la visière dorée d'Aldrin ; les bonds de kangourou ; le câble de la caméra qui serpente sur le sol ; l'empreinte du
// premier pas, semelle striée.
import {
  THREE, V3, TL, timeline, LOOK, seed, R, pick, clamp, lerp, prog, smooth, easeInOut, easeOut, spring, step12, cyc, osc, life, track, mod,
  scene, world, G, TEX, paperSmoke, paperMat, foilMat, shade, jitter, flatPiece, cardPiece, shapeOf, shapeXZ, rect, circle, symBlob, blob, uvScale,
  group, onUpdate, dropIn, blockers, popupBook, groundPiece, contourHill, groundAt, crater, scatter, BOOK,
  skyTheatre, hangOnSky, paperGlobe, bake, patches, footprints, rod, curvedCard, tornPiece, litter, crumpleGeo, makeHinge, puppet, posePuppet, run,
} from 'diorama';   // le moteur, dans la version fixée par la fiche (champ « moteur »)
import meta from './diorama.json' with { type: 'json' };   // la fiche du diorama : titre et couleurs du livre (lue aussi par l'étagère)

timeline({ D: 36, slow: 1.6 });   // 36 s de scène jouées en 57,6 s
seed(19690721);
const TAU = Math.PI * 2, HP = Math.PI / 2;

// ---------------------------------------------------------------- le livre : gravures et emblème
function engraveMoon(c, x, y, w, h, ink) {          // la face visible de la Lune, mers hachurées, base de la Tranquillité
  c.save(); c.strokeStyle = c.fillStyle = ink;
  const cx = x + w / 2, cy = y + h * .5, r = Math.min(w, h) * .43;
  c.lineWidth = 3; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.stroke();
  c.lineWidth = 1; for (let k = 0; k < 90; k++) { const a = k / 90 * TAU; c.beginPath(); c.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); c.lineTo(cx + Math.cos(a) * (r + 10), cy + Math.sin(a) * (r + 10)); c.stroke(); }
  const mare = (mx, my, rx, ry, rot = 0) => {
    c.save(); c.beginPath(); c.ellipse(cx + mx * r, cy + my * r, rx * r, ry * r, rot, 0, TAU); c.clip();
    c.lineWidth = 1.6; for (let yy = cy + (my - ry - rx) * r; yy < cy + (my + ry + rx) * r; yy += 6) { c.beginPath(); c.moveTo(cx + (mx - rx - ry) * r, yy); c.lineTo(cx + (mx + rx + ry) * r, yy + 4); c.stroke(); }
    c.restore(); c.lineWidth = 2; c.beginPath(); c.ellipse(cx + mx * r, cy + my * r, rx * r, ry * r, rot, 0, TAU); c.stroke();
  };
  mare(-.25, -.38, .25, .2); mare(.17, -.32, .13, .12); mare(.3, -.06, .17, .12, .3); mare(.6, -.24, .09, .07); mare(.5, .14, .1, .14);
  mare(.3, .27, .08, .07); mare(-.12, .36, .15, .1); mare(-.56, -.02, .2, .38, .2); mare(-.05, -.66, .4, .06);
  c.lineWidth = 1.2; for (let k = 0; k < 16; k++) { const a = k / 16 * TAU; c.beginPath(); c.moveTo(cx - .08 * r, cy + .66 * r); c.lineTo(cx - .08 * r + Math.cos(a) * r * .35, cy + .66 * r + Math.sin(a) * r * .3); c.stroke(); }   // rayons de Tycho
  c.beginPath(); c.arc(cx - .08 * r, cy + .66 * r, 7, 0, TAU); c.fill();
  for (let k = 0; k < 40; k++) { const a = (k * 2.39) % TAU, d = Math.sqrt((k * 37 % 100) / 100) * .92, rr = 3 + (k * 13 % 7); c.beginPath(); c.arc(cx + Math.cos(a) * d * r, cy + Math.sin(a) * d * r, rr, 0, TAU); c.stroke(); }
  const sx = cx + .4 * r, sy = cy - .01 * r; c.beginPath();                // la base de la Tranquillité : étoile
  for (let k = 0; k < 10; k++) { const a = k / 10 * TAU - HP, rr = k % 2 ? 8 : 20; c[k ? 'lineTo' : 'moveTo'](sx + Math.cos(a) * rr, sy + Math.sin(a) * rr); } c.closePath(); c.fill();
  c.font = 'italic 26px Georgia, serif'; c.textAlign = 'left';
  const lab = (t, lx, ly, px, py) => { c.lineWidth = 1; c.beginPath(); c.moveTo(lx, ly); c.lineTo(px, py); c.stroke(); c.fillText(t, lx + (lx > px ? 6 : -6 - c.measureText(t).width), ly + 8); };
  lab('Base de la Tranquillité', x + w * .98 - 260, cy + r * .55, sx, sy + 12);
  lab('Mer de la Sérénité', x + w * .98 - 220, cy - r * .9, cx + .2 * r, cy - .35 * r);
  lab('Mer des Crises', x + w * .98 - 170, cy - r * .48, cx + .6 * r, cy - .24 * r);
  lab('Mer des Pluies', x + w * .02 + 160, cy - r * .95, cx - .25 * r, cy - .4 * r);
  lab('Océan des Tempêtes', x + w * .02 + 230, cy + r * .2, cx - .55 * r, cy);
  lab('Tycho', x + w * .02 + 90, cy + r * .9, cx - .1 * r, cy + .64 * r);
  c.font = 'italic 32px Georgia, serif'; c.textAlign = 'center'; c.fillText('La face visible de la Lune', cx, y + h - 6);
  c.restore();
}
function engraveLiftoff(c, x, y, w, h, ink) {        // l'étage de remontée quitte l'étage de descente ; le drapeau couché
  c.save(); c.strokeStyle = c.fillStyle = ink; c.lineWidth = 2;
  c.fillRect(x, y, w, h * .66);                                                   // ciel noir à l'encre
  c.fillStyle = '#efe6d3'; for (let k = 0; k < 120; k++) { const px = x + ((k * 53) % 100) / 100 * w, py = y + ((k * 29) % 100) / 100 * h * .6; c.beginPath(); c.arc(px, py, (k % 7 === 0) ? 2.6 : 1.2, 0, TAU); c.fill(); }
  c.beginPath(); c.arc(x + w * .16, y + h * .16, h * .07, 0, TAU); c.fill();       // la Terre
  c.fillStyle = ink; c.beginPath(); c.arc(x + w * .16 - h * .03, y + h * .16, h * .066, 0, TAU); c.fill();
  c.fillStyle = '#efe6d3'; c.beginPath(); c.moveTo(x, y + h * .66);
  for (let k = 0; k <= 40; k++) c.lineTo(x + w * k / 40, y + h * (.63 + .02 * Math.sin(k * .9) + .012 * Math.sin(k * 2.3))); c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.closePath(); c.fill();
  c.fillStyle = ink; c.lineWidth = 1.4;
  for (let k = 0; k < 140; k++) { const px = x + ((k * 41) % 100) / 100 * w, py = y + h * (.7 + ((k * 67) % 100) / 100 * .28); c.beginPath(); c.moveTo(px, py); c.lineTo(px + 14, py + 1); c.stroke(); }
  const bx = x + w * .55, by = y + h * .8, s = w * .26;
  c.lineWidth = 3; c.beginPath(); c.moveTo(bx - s * .35, by - s * .2); c.lineTo(bx + s * .35, by - s * .2); c.lineTo(bx + s * .28, by - s * .02); c.lineTo(bx - s * .28, by - s * .02); c.closePath(); c.stroke();
  for (let k = 0; k < 9; k++) { c.beginPath(); c.moveTo(bx - s * .33 + k * s * .08, by - s * .19); c.lineTo(bx - s * .3 + k * s * .075, by - s * .03); c.stroke(); }
  for (const sg of [-1, 1]) { c.beginPath(); c.moveTo(bx + sg * s * .3, by - s * .14); c.lineTo(bx + sg * s * .62, by + s * .1); c.stroke(); c.beginPath(); c.ellipse(bx + sg * s * .62, by + s * .11, s * .07, s * .018, 0, 0, TAU); c.fill(); }
  const ax = bx, ay = by - s * .62;                                               // l'étage de remontée en vol
  c.fillStyle = '#efe6d3'; c.beginPath(); c.moveTo(ax - s * .26, ay + s * .1); c.lineTo(ax - s * .28, ay - s * .08); c.lineTo(ax - s * .12, ay - s * .2); c.lineTo(ax + s * .2, ay - s * .18); c.lineTo(ax + s * .28, ay - s * .02); c.lineTo(ax + s * .24, ay + s * .1); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = ink; c.beginPath(); c.moveTo(ax + s * .02, ay - s * .12); c.lineTo(ax + s * .12, ay - s * .12); c.lineTo(ax + s * .06, ay - s * .03); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(ax - s * .05, ay - s * .12); c.lineTo(ax - s * .15, ay - s * .12); c.lineTo(ax - s * .09, ay - s * .03); c.closePath(); c.fill();
  c.lineWidth = 1.2; for (let k = 0; k < 14; k++) { c.beginPath(); c.moveTo(ax - s * .05 + k * s * .008, ay + s * .12); c.lineTo(ax - s * .2 + k * s * .03, by - s * .22); c.stroke(); }   // le jet du moteur
  c.lineWidth = 2.4; c.beginPath(); c.moveTo(bx - s * 1.05, by + s * .05); c.lineTo(bx - s * .7, by - s * .02); c.stroke();   // le drapeau couché par le souffle
  c.strokeRect(bx - s * .72, by - s * .1, s * .2, s * .08);
  c.lineWidth = 2; c.strokeRect(x, y, w, h);
  c.restore();
}
function emblemEagle(c, cx, cy, r, col) {            // médaillon : l'aigle se pose, rameau d'olivier, la Terre au loin
  c.save(); c.strokeStyle = c.fillStyle = col; c.lineWidth = r * .03;
  c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.stroke(); c.lineWidth = r * .012; c.beginPath(); c.arc(cx, cy, r * .92, 0, TAU); c.stroke();
  c.lineWidth = r * .02; c.beginPath(); c.arc(cx + r * .42, cy - r * .42, r * .16, 0, TAU); c.stroke();
  c.beginPath(); c.arc(cx + r * .42, cy - r * .42, r * .16, -HP, HP); c.fill();
  c.beginPath(); c.moveTo(cx - r * .9, cy + r * .45); c.quadraticCurveTo(cx, cy + r * .3, cx + r * .9, cy + r * .45); c.stroke();
  for (let k = 0; k < 5; k++) { c.beginPath(); c.ellipse(cx - r * .5 + k * r * .25, cy + r * (.52 + .05 * (k % 2)), r * .06, r * .02, 0, 0, TAU); c.stroke(); }
  const E = [[-.62, -.12], [-.3, -.3], [-.12, -.22], [-.04, -.4], [.08, -.42], [.06, -.3], [.18, -.26], [.48, -.32], [.66, -.2], [.4, -.14], [.16, -.06], [.12, .12], [.02, .22], [-.06, .12], [-.12, -.04], [-.36, -.06]];
  c.beginPath(); E.forEach(([px, py], i) => c[i ? 'lineTo' : 'moveTo'](cx + px * r, cy + py * r)); c.closePath(); c.fill();
  c.lineWidth = r * .02; c.beginPath(); c.moveTo(cx - r * .02, cy + r * .2); c.quadraticCurveTo(cx + r * .1, cy + r * .3, cx + r * .26, cy + r * .28); c.stroke();
  for (let k = 0; k < 4; k++) { c.beginPath(); c.ellipse(cx + r * (.04 + k * .06), cy + r * (.27 + (k % 2 ? .03 : -.03)), r * .035, r * .014, k % 2 ? .5 : -.5, 0, TAU); c.fill(); }
  c.font = `${Math.round(r * .15)}px Georgia, serif`; c.textAlign = 'center'; c.fillText('APOLLO · XI', cx, cy - r * .62); c.font = `italic ${Math.round(r * .17)}px Georgia, serif`; c.fillText('1969', cx, cy + r * .8);
  c.restore();
}
popupBook({
  title: meta.titre, subtitle: meta.sousTitre,
  cloth: meta.livre.toile, gold: meta.livre.or, ground: '#7d7972', emblem: emblemEagle, frontispiece: engraveMoon,
  epilogue: {
    title: 'Épilogue',
    text: `Neil Armstrong pose le pied sur la Lune le 21 juillet 1969 à 2 h 56, temps universel ; Buzz Aldrin le rejoint dix-neuf minutes plus tard. Leur sortie dure deux heures et demie : ils rapportent 21,5 kilogrammes de roches et de poussière.

Dans la cabine, un disjoncteur s'est cassé : Aldrin l'enclenche avec la pointe d'un feutre. Après 21 heures et 36 minutes sur la Lune, l'étage de remontée décolle ; le souffle du moteur couche le drapeau.

Sur l'étage de descente resté sur place, une plaque porte ces mots : « Nous sommes venus en paix pour toute l'humanité. » Le réflecteur laser déposé ce jour-là renvoie toujours les tirs des observatoires terrestres.`,
    caption: 'Eagle quitte la mer de la Tranquillité, le 21 juillet 1969 à 17 h 54 TU.',
    illustration: engraveLiftoff,
  },
});

// ---------------------------------------------------------------- le régolithe collé sur la page
groundPiece({ pts: symBlob(4.6, 3.2), color: '#57544f', second: { pts: blob(-.1, .2, 4.0, 2.75, 120, .7, 3.1), color: '#6f6b64' } });

// ---------------------------------------------------------------- lieux de l'action (monde)
const LMP = [-1.0, -.9], LMROT = -1.12, LMS = 1.15;            // Eagle : avant (échelle) tourné vers le spectateur
const FLAG = [.18, .16], TRIPOD = [-2.25, .56], SWC = [-.24, -.6], PSEP = [.58, -1.36], LRRR = [.12, -1.64], LITTLEWEST = [2.75, -.62];
for (const [x, z, r] of [[...LMP, .62], [...FLAG, .16], [...TRIPOD, .16], [...SWC, .1], [...PSEP, .14], [...LRRR, .12]]) blockers.push({ x, z, r });
// couloirs de marche (pas de cailloux ni de cratères dessus)
const LANES = [[[-.73, -.37], [-1.1, -.5], [-2.12, .48], [-.1, .28], [.3, .08], [.58, -1.28], [1.75, -.35], [.92, -1.74], [.22, -1.56], [1.0, .1]]];

// ---------------------------------------------------------------- cratères en anneaux de carton, collines basses
crater(...LITTLEWEST, .72, 6.3, { layers: 4, step: .02, ejecta: 46 });
crater(-3.25, 1.25, .42, 6.5, { layers: 3, ejecta: 22 });
crater(-3.15, -1.55, .5, 6.6, { layers: 3, ejecta: 24 });
crater(1.45, 1.85, .3, 6.7, { layers: 2, ejecta: 14 });
crater(3.3, 1.55, .36, 6.8, { layers: 3, ejecta: 16 });
crater(-1.75, 2.15, .22, 6.9, { layers: 2, ejecta: 10 });
crater(.95, -2.3, .3, 7.0, { layers: 2, ejecta: 12 });
crater(-.25, 2.45, .15, 7.05, { layers: 2 });
crater(3.85, -1.75, .26, 7.1, { layers: 2, ejecta: 10 });
crater(2.1, .75, .13, 7.15, { layers: 2 });
crater(-2.55, -.55, .16, 7.2, { layers: 2 });
crater(-.95, 1.45, .12, 7.25, { layers: 1 });
const nearLane = (x, z, d) => LANES[0].some(([a, b]) => Math.hypot(x - a, z - b) < d);
scatter(16, [-4.0, 4.0, -2.3, 2.6], (x, z, i) => crater(x, z, R(.045, .09), 7.3 + i * .04, { layers: 1, step: .014, rim: .5 }), {
  minDist: .5, pad: .1, accept: (x, z) => (x / 4) ** 2 + (z / 2.7) ** 2 < 1 && !nearLane(x, z, .3),
});
contourHill(-3.75, -3.0, .55, 4, ['#7e7a73', '#8b877f', '#98938a', '#a39e94'], 6.6, { step: .04 });
contourHill(3.6, -2.95, .5, 3, ['#7e7a73', '#8b877f', '#98938a'], 6.8, { step: .04 });
contourHill(.1, -2.65, .32, 2, ['#837f77', '#928d84'], 7.0, { step: .035 });

// collage de poussières : pièces déchirées gris chaud, gris froid, gris brun
patches(52, [-4.3, 4.3, -2.4, 2.9], ['#7f7b73', '#625f59', '#8c877d', '#7a7268', '#5a5854', '#948f84', '#6f7376', '#83796b'], 7.5, { accept: (x, z) => (x / 4.15) ** 2 + (z / 2.85) ** 2 < 1 });
litter(150, [-4.2, 4.2, -2.4, 2.8], 8.2, { colors: ['#b9b4aa', '#6a6761', '#a09b91', '#57544f', '#c9c4b9'], size: [.006, .016], accept: (x, z) => (x / 4.1) ** 2 + (z / 2.8) ** 2 < 1 && !nearLane(x, z, .12) });
// cailloux : boulettes de papier froissé gris, plus nombreuses près des cratères
scatter(70, [-4.1, 4.1, -2.4, 2.7], (x, z, i) => {
  const near = Math.hypot(x - LITTLEWEST[0], z - LITTLEWEST[1]) < 1.6, s = R(.012, .03) * (near ? 1.5 : 1);
  const m = new THREE.Mesh(crumpleGeo(i % 6), paperMat(pick(['#8b877f', '#7a766f', '#a19c92', '#69665f']), { flatShading: true }));
  m.scale.set(s * R(1, 1.5), s * R(.55, .8), s * R(.9, 1.3)); m.rotation.y = R(0, 6); m.position.set(x, groundAt(x, z) + s * .35, z); world.add(m);
  dropIn(m, 8.6 + i * .012, .4, .4, .02);
}, { minDist: .14, accept: (x, z) => (x / 4) ** 2 + (z / 2.7) ** 2 < 1 && !nearLane(x, z, .25) && !(x > -2.6 && x < 1.0 && z > -1.9 && z < 1.4), density: (x, z) => Math.hypot(x - LITTLEWEST[0], z - LITTLEWEST[1]) < 1.6 ? 1 : .45 });

// ---------------------------------------------------------------- le ciel noir, l'horizon, le Soleil bas à l'est
const sky = skyTheatre({
  t0: 8.0, skyGlow: .55, sky: ['#040508', '#07080d', '#0b0d14', '#12151d'], washes: false, stars: 420,
  ranges: ['#8f8b83', '#7b7770', '#6a6761'], rangeH: [.16, .42],
  sun: { color: '#fbf1cf', rays: '#efd27a', pos: [4.75, 1.5] }, clouds: 0,
});
// la Terre : globe en seize fuseaux de papier imprimé, qui tourne d'un tour par boucle
const LAND = {
  na: [[-168, 66], [-156, 71], [-140, 70], [-120, 70], [-95, 72], [-80, 73], [-62, 66], [-55, 52], [-66, 45], [-76, 38], [-81, 31], [-80, 25], [-90, 29], [-97, 26], [-97, 20], [-87, 21], [-83, 10], [-78, 8], [-92, 15], [-105, 20], [-112, 30], [-117, 33], [-124, 40], [-124, 48], [-133, 57], [-150, 60], [-165, 62]],
  gl: [[-50, 60], [-42, 60], [-22, 70], [-20, 80], [-40, 83], [-60, 80], [-58, 75], [-52, 68]],
  sa: [[-78, 8], [-60, 10], [-50, 0], [-35, -6], [-40, -22], [-48, -28], [-58, -38], [-65, -42], [-68, -52], [-74, -52], [-72, -40], [-71, -20], [-76, -14], [-81, -5], [-80, 1]],
  eu: [[-10, 36], [-9, 43], [-2, 44], [-5, 48], [0, 50], [8, 54], [10, 58], [5, 62], [15, 69], [28, 71], [40, 67], [60, 69], [80, 73], [105, 78], [140, 73], [180, 68], [180, 64], [160, 60], [142, 54], [140, 46], [130, 42], [122, 40], [121, 31], [110, 20], [106, 10], [100, 14], [98, 8], [94, 16], [90, 22], [80, 15], [77, 8], [72, 20], [66, 25], [57, 26], [50, 30], [56, 24], [59, 22], [52, 16], [44, 12], [35, 28], [32, 31], [35, 36], [28, 37], [22, 40], [20, 37], [15, 40], [12, 44], [10, 44], [3, 43]],
  af: [[-17, 15], [-10, 6], [0, 5], [9, 4], [10, -2], [13, -12], [12, -18], [18, -34], [26, -34], [33, -26], [40, -15], [40, -3], [51, 11], [43, 12], [37, 20], [32, 31], [20, 31], [10, 37], [-6, 36], [-10, 30], [-16, 22]],
  au: [[114, -22], [122, -18], [130, -12], [137, -12], [142, -11], [146, -19], [153, -28], [150, -37], [141, -38], [131, -31], [116, -35], [114, -28]],
  uk: [[-5, 50], [1, 51], [-1, 55], [-3, 58.5], [-6, 57], [-5, 54], [-3, 53]],
  jp: [[130, 31], [135, 34], [140, 36], [142, 40], [141, 45], [139, 42], [136, 36]],
  mg: [[44, -25], [47, -25], [50, -15], [49, -12], [44, -17]],
  id: [[95, 5], [105, -6], [115, -8], [120, -9], [118, -3], [109, 1], [100, 3]],
};
function drawEarth(c, w, h) {
  const X = lon => (lon + 180) / 360 * w, Y = lat => (90 - lat) / 180 * h, rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);
  const sea = c.createLinearGradient(0, 0, 0, h); sea.addColorStop(0, '#2a5d97'); sea.addColorStop(.5, '#3a7fc0'); sea.addColorStop(1, '#2a5d97'); c.fillStyle = sea; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(${20 + rnd() * 40},${70 + rnd() * 50},${130 + rnd() * 60},.25)`; c.beginPath(); c.arc(rnd() * w, rnd() * h, 6 + rnd() * 30, 0, TAU); c.fill(); }
  const poly = pts => { c.beginPath(); pts.forEach(([lo, la], i) => c[i ? 'lineTo' : 'moveTo'](X(lo), Y(la))); c.closePath(); };
  for (const k of Object.keys(LAND)) {
    c.save(); poly(LAND[k]); c.fillStyle = '#6f8b4c'; c.fill(); c.clip();
    for (let i = 0; i < 1400; i++) { const x = rnd() * w, y = rnd() * h, lat = 90 - y / h * 180, lon = x / w * 360 - 180;
      const desert = (lat > 14 && lat < 33 && lon > -15 && lon < 60) || (lat < -18 && lat > -32 && lon > 118 && lon < 145) || (lat > 36 && lat < 48 && lon > 55 && lon < 110) || (lat > 28 && lat < 35 && lon > -115 && lon < -103);
      c.fillStyle = desert ? `rgba(${196 + rnd() * 30},${158 + rnd() * 30},${100 + rnd() * 20},.5)` : `rgba(${70 + rnd() * 50},${100 + rnd() * 45},${55 + rnd() * 25},.35)`; c.beginPath(); c.arc(x, y, 3 + rnd() * 9, 0, TAU); c.fill(); }
    c.restore(); poly(LAND[k]); c.strokeStyle = 'rgba(40,40,30,.35)'; c.lineWidth = 1.5; c.stroke();
  }
  c.fillStyle = '#f4f3ee'; c.fillRect(0, Y(-66), w, h); c.fillRect(0, 0, w, Y(80));
  // nuages : gouache blanche posée en touches qui se recouvrent (bandes tropicales, dépressions en virgule)
  const dab = (x, y, rx, ry, al) => { c.fillStyle = `rgba(255,255,255,${al})`; c.beginPath(); c.ellipse(mod(x, w), y, rx, ry, 0, 0, TAU); c.fill(); };
  for (let i = 0; i < 260; i++) dab(rnd() * w, Y(rnd() * 20 - 6), 10 + rnd() * 26, 4 + rnd() * 7, .16 + rnd() * .14);
  for (let i = 0; i < 34; i++) {
    const x0 = rnd() * w, la = (rnd() < .5 ? 1 : -1) * (30 + rnd() * 28), y0 = Y(la), R0 = 14 + rnd() * 22, turns = .9 + rnd() * .7, dir = la > 0 ? 1 : -1;
    for (let k = 0; k < 26; k++) { const u = k / 25, a = dir * u * turns * TAU, r = R0 * (1 - .75 * u); dab(x0 + Math.cos(a) * r * 1.8 - u * 50, y0 + Math.sin(a) * r * .7, 9 * (1 - .5 * u) + 3, 5 * (1 - .5 * u) + 2, .22); }
    for (let k = 0; k < 10; k++) dab(x0 - 50 - k * 12, y0 + R0 * .6 + k * 2 * dir, 12, 4, .18);
  }
}
{
  const g = group(); g.position.set(-2.7, 3.25, BOOK.Zg + .6); hangOnSky(g, BOOK.Zg + .6, { ph: .1, w: .1, h: .1 });
  const tilt = group(g); tilt.rotation.z = .41;
  const earth = paperGlobe(.46, drawEarth); tilt.add(earth); earth.userData.noShadow = true;
  const ring = cardPiece(circle(.485), '#d6b05a', .01, foilMat('#c9a24c', { metal: .7, rough: .35 })); ring.position.z = -.06; ring.userData.noShadow = true; g.add(ring);   // rondelle dorée qui la tient
  onUpdate(t => { earth.rotation.y = cyc(t, 1) * TAU; });
}
// étoiles en papier doré et argenté, sur leurs languettes : elles pivotent un peu et accrochent la lumière
uvScale(4);
for (let i = 0; i < 11; i++) {
  const x = lerp(-5.4, 5.4, i / 10) + R(-.3, .3), y = R(1.7, 4.5); if (Math.hypot(x + 2.7, y - 3.25) < .85 || Math.hypot(x - 4.75, y - 1.5) < 1) continue;
  const z = BOOK.Zg + R(.25, .8), g = group(); g.position.set(x, y, z); hangOnSky(g, z, { ph: .15 + i * .04, w: .02, h: .02, color: '#1b1c22' });
  const s = R(.08, .14), pts = []; for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + HP, rr = k % 2 ? s * .3 : s; pts.push([Math.cos(a) * rr, Math.sin(a) * rr]); }
  const col = i % 3 ? '#d9b45a' : '#d8dbe0', st = cardPiece(shapeOf(pts), col, .004, foilMat(col, { metal: .8, rough: .25 })); st.userData.noShadow = true; g.add(st);
  const ph = R(0, 6); onUpdate(t => { st.rotation.y = .5 * osc(step12(t), 1.6, ph); });
}
uvScale(1);
// Columbia (Michael Collins) passe dans le ciel sur sa fente d'orbite, pointillés imprimés en argent
BOOK.skyMat.color.setScalar(.3); sky.sun.traverse(o => { o.userData.noShadow = true; });                 // la page du ciel : noir d'encre, seules les étoiles imprimées brillent
const ORB = u => [lerp(-5.6, 5.6, u), 4.15 + .55 * Math.sin(u * Math.PI) - .25 * u];
{
  const dots = group(); dots.position.z = BOOK.Zg + .02; dots.userData.onPanel = true;
  for (let k = 0; k <= 70; k++) { const [x, y] = ORB(k / 70), [x2, y2] = ORB(k / 70 + .006); const d = cardPiece(rect(-.02, -.004, .02, .004), '#9aa0a8', .003); d.position.set(x, y, 0); d.rotation.z = Math.atan2(y2 - y, x2 - x); dots.add(d); }
  bake(dots);
  onUpdate(t => { dots.visible = t > TL.spread[1] - .1; });
  const csmZ = BOOK.Zg + .3, g = group(); hangOnSky(g, csmZ, { ph: .3, w: .015, h: .015, color: '#1b1c22' });
  const ship = group(g); ship.scale.setScalar(1.2);
  const sm = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .085, 16), foilMat('#cfd3d8', { metal: .75, rough: .3 })); sm.rotation.z = HP; ship.add(sm);
  const cm = new THREE.Mesh(new THREE.ConeGeometry(.03, .04, 16), foilMat('#e1e3e6', { metal: .8, rough: .22 })); cm.rotation.z = -HP; cm.position.x = .0625; ship.add(cm);
  const bell = new THREE.Mesh(new THREE.CylinderGeometry(.008, .02, .028, 14, 1, true), paperMat('#3b3b3e')); bell.rotation.z = HP; bell.position.x = -.056; ship.add(bell);
  for (let k = 0; k < 4; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(.012, .012, .012), paperMat('#e8e6e0')); const a = k * HP + .4; b.position.set(.01, Math.cos(a) * .032, Math.sin(a) * .032); ship.add(b); }
  rod(ship, [-.03, -.03, 0], [-.05, -.06, 0], .0015, '#bfc3c8');
  const dish = cardPiece(circle(.012), '#dfe1e4', .004); dish.position.set(-.05, -.062, 0); dish.rotation.x = HP; ship.add(dish);
  onUpdate(t => {
    const u = prog(t, 14.2, 26.6), [x, y] = ORB(u), [x2, y2] = ORB(u + .01);
    g.position.x = x; g.position.y = y; ship.rotation.z = Math.atan2(y2 - y, x2 - x); ship.rotation.x = cyc(t, 2) * TAU;
    g.visible = g.visible && u > 0 && u < 1;
  });
}

// ================================================================ EAGLE, le module lunaire (avant = +x local, échelle LMS)
const GOLD = '#c99734', GOLD2 = '#d9ad4a', AMBER = '#b9802a', BLACK = '#202124', ALU = '#a9abad', ALU2 = '#c3c4c4';
const lm = group(); lm.position.set(LMP[0], G, LMP[1]); lm.rotation.y = LMROT; lm.scale.setScalar(LMS);
const A = .175, C = .075, H = .14, BASE = .008, YB = .13;
const OCT = [[A, -(A - C)], [A, A - C], [A - C, A], [-(A - C), A], [-A, A - C], [-A, -(A - C)], [-(A - C), -A], [A - C, -A]];
const ds = group(lm);                                              // étage de descente : monte quand les jambes se déploient
const net = group(ds);
net.add(flatPiece(shapeXZ(OCT), '#3a3a3d', BASE));
const faceFolds = [];
function foilFace(fold, w, h, base, cols, n, black) {
  const f0 = flatPiece(rect(-w / 2, 0, w / 2, h), base, .006, black ? null : foilMat(base, { metal: .55, rough: .42 })); fold.add(f0);
  for (let k = 0; k < n; k++) {                                     // feuille d'or froissée : pièces collées en patchwork
    const cx = R(-w / 2 + .02, w / 2 - .02), cy = R(.015, h - .02), sx = R(.018, .05), sy = R(.015, .045), q = [[cx - sx, cy - sy + R(-.005, .005)], [cx + sx, cy - sy + R(-.005, .005)], [cx + sx + R(-.006, .006), cy + sy], [cx - sx + R(-.006, .006), cy + sy]].map(([x, y]) => [clamp(x, -w / 2 + .003, w / 2 - .003), clamp(y, .003, h - .003)]);
    const col = pick(cols), p = flatPiece(shapeOf(q), col, .0005, col === BLACK ? null : foilMat(col, { metal: .6, rough: .35 }), { cut: false }); p.position.y = -.0013 - k * .0009; fold.add(p);
  }
  for (let k = 1; k < 4; k++) { const s = flatPiece(rect(-w / 2 + .004, k * h / 4 - .0012, w / 2 - .004, k * h / 4 + .0012), black ? '#38383c' : AMBER, .0005, black ? null : foilMat(AMBER, { metal: .5, rough: .5 }), { cut: false }); s.position.y = -.0013 - (n + k) * .0009; fold.add(s); }   // coutures
}
OCT.forEach((p, i) => {
  const q = OCT[(i + 1) % 8], mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2, len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const nl = Math.hypot(mx, mz), fold = makeHinge(net, mx, BASE, mz, mx / nl, mz / nl), main = i % 2 === 0, black = !main && (i === 3 || i === 7);
  uvScale(3);
  foilFace(fold, len - .002, H, black ? BLACK : main ? GOLD : AMBER, black ? [GOLD, '#2c2c30', GOLD2] : [GOLD2, AMBER, '#e0bd62', BLACK], main ? 9 : 5, black);
  uvScale(1);
  bake(fold, { metal: .5 });
  faceFolds.push(fold);
});
dropIn(net, 9.5, .5, .5, .03);
onUpdate(t => faceFolds.forEach((f, i) => { f.rotation.x = HP * spring(life(t, 10.0 + i * .09, 10.7 + i * .09), 6, 9); }));
// le pont supérieur et son rebord
const deck = group(ds); deck.position.y = BASE + H;
deck.add(flatPiece(shapeXZ(OCT.map(([x, z]) => [x * .97, z * .97])), '#46474b', .006));
{ const s = flatPiece(shapeXZ(OCT.map(([x, z]) => [x * .55, z * .55])), '#2d2e31', .003); s.position.y = .006; deck.add(s); }
bake(deck); dropIn(deck, 10.95, .45, .4, .02);
// tuyère de descente : sort de dessous quand l'étage monte
const bell = new THREE.Mesh(new THREE.LatheGeometry([[.05, -.085], [.046, -.06], [.036, -.03], [.026, -.01], [.022, 0]].map(([r, y]) => new THREE.Vector2(r, y)), 20), paperMat('#3e3d3b', { flatShading: true }));
ds.add(bell);
{ const inner = new THREE.Mesh(new THREE.CircleGeometry(.046, 20), paperMat('#1b1b1c')); inner.rotation.x = HP; inner.position.y = -.083; bell.add(inner); }
// les quatre jambes : repliées contre l'étage, elles se déploient et le soulèvent ; patins, sondes tordues, échelle, plaque
const PIV = [A + .004, BASE + H - .012], PAD = [.39, .014];
const SX = PAD[0] - PIV[0], LEGS = [], ladderBits = [], secs = [];
const legDeploy = t => 2.3 * (1 - easeInOut(life(t, 11.1, 11.95)));          // angle de repli (0 = déployée)
const strutY = (phi, yb) => PIV[1] + Math.hypot(SX, yb + PIV[1] - PAD[1]) * Math.sin(Math.atan2(-(yb + PIV[1] - PAD[1]), SX) + phi);
const S = [SX, -(YB + PIV[1] - PAD[1])], SL = Math.hypot(...S), SD = [S[0] / SL, S[1] / SL], SN = [-SD[1], SD[0]];   // jambe déployée (repère de la jambe)
for (let k = 0; k < 4; k++) {
  const lg = group(ds); lg.rotation.y = -k * HP; const dir = [Math.cos(k * HP), Math.sin(k * HP)];
  lg.position.set(dir[0] * PIV[0], PIV[1], dir[1] * PIV[0]);
  const arm = group(lg);
  rod(arm, [0, 0, 0], [S[0], S[1], 0], .0062, GOLD2);
  for (const f of [.2, .5, .75]) rod(arm, [S[0] * f, S[1] * f, 0], [S[0] * (f + .04), S[1] * (f + .04), 0], .0072, BLACK);          // bandes noires
  rod(arm, [S[0] * .45, S[1] * .45, -.006], [S[0], S[1], -.006], .0034, '#b8b9bb');                                                         // amortisseur
  const pad = group(arm); pad.position.set(S[0], S[1], 0);
  const padM = new THREE.Mesh(new THREE.LatheGeometry([[0, -.014], [.03, -.0135], [.037, -.01], [.0395, -.004], [.036, 0], [.012, 0]].map(([r, y]) => new THREE.Vector2(r, y)), 22), foilMat('#cdb57a', { metal: .55, rough: .4 }));
  pad.add(padM);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(.008, 12, 8), paperMat('#8c8d90')); pad.add(ball);
  const sec = group(lg);                                             // jambes de force secondaires et triangle de verrouillage
  const knee = [S[0] * .55, S[1] * .55, 0];
  for (const zz of [-.1, .1]) rod(sec, [-.004, -(PIV[1] - BASE), zz], knee, .0035, GOLD);
  rod(sec, [-.004, -(PIV[1] - BASE) + .05, 0], knee, .0028, '#b8b9bb');
  bake(sec); secs.push(sec);
  if (k > 0) {                                                       // sonde de contact : tige de 1,7 m pliée sous le patin
    const probe = group(pad); probe.rotation.y = R(-.6, .6);
    rod(probe, [.02, -.012, 0], [.07, -.0125, .01], .0016, '#c9cbce', { metal: true }); rod(probe, [.07, -.0125, .01], [.11, -.006, .03], .0016, '#c9cbce', { metal: true });
    secs.push(probe);
  }
  if (k === 0) {                                                     // l'échelle : deux montants, neuf barreaux ; la plaque derrière
    const off = .015, P = s => [S[0] * s + SN[0] * off, S[1] * s + SN[1] * off];
    const rails = group(arm);
    for (const zz of [-.024, .024]) rod(rails, [...P(.04), zz], [...P(.84), zz], .0026, '#c9c3b2');
    for (const s of [.08, .8]) for (const zz of [-.024, .024]) rod(rails, [...P(s), zz], [S[0] * s, S[1] * s, zz * .3], .0018, '#c9c3b2');
    bake(rails); ladderBits.push(rails);
    for (let i = 0; i < 9; i++) { const s = .1 + i * .085, rg = group(arm); rod(rg, [...P(s), -.024], [...P(s), .024], .0021, '#ddd6c4'); ladderBits.push(rg); }
    // plaque commémorative en acier sur la jambe avant : « Here men from the planet Earth first set foot upon the Moon »
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 340; const c = cv.getContext('2d');
    c.fillStyle = '#c9cacb'; c.fillRect(0, 0, 512, 340); c.strokeStyle = c.fillStyle = '#3b3c3e'; c.lineWidth = 6; c.strokeRect(10, 10, 492, 320);
    for (const ex of [150, 362]) { c.lineWidth = 3; c.beginPath(); c.arc(ex, 95, 62, 0, TAU); c.stroke(); for (let k = 0; k < 10; k++) { c.beginPath(); c.arc(ex + Math.cos(k) * 30, 95 + Math.sin(k * 1.7) * 30, 6 + k % 9, 0, TAU); c.stroke(); } }
    c.font = 'bold 21px Helvetica, Arial'; c.textAlign = 'center';
    ['HERE MEN FROM THE PLANET EARTH', 'FIRST SET FOOT UPON THE MOON', 'JULY 1969, A.D.', 'WE CAME IN PEACE FOR ALL MANKIND'].forEach((l, i) => c.fillText(l, 256, 200 + i * 30));
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
    const outer = group(arm); outer.position.set(S[0] * .44 + SN[0] * .006, S[1] * .44 + SN[1] * .006, 0); outer.rotation.z = Math.atan2(SN[1], SN[0]);
    const inner = group(outer); inner.rotation.y = HP;
    const plq = new THREE.Mesh(new THREE.BoxGeometry(.034, .023, .0016), [paperMat('#b9babc'), paperMat('#b9babc'), paperMat('#b9babc'), paperMat('#b9babc'), new THREE.MeshStandardMaterial({ map: tx, metalness: .7, roughness: .3, envMapIntensity: .6 }), paperMat('#9a9b9d')]);
    plq.rotation.z = -HP + Math.atan2(SD[1], SD[0]) + Math.PI; inner.add(plq); ladderBits.push(outer);
  }
  LEGS.push({ lg, arm, pad });
}
let dsY = 0;
onUpdate(t => {
  const phi = legDeploy(t), legOn = life(t, 10.95, 11.15);
  dsY = Math.max(0, Math.min(YB, PAD[1] - (PIV[1] + SL * Math.sin(Math.atan2(S[1], S[0]) + phi))));
  ds.position.y = dsY;
  LEGS.forEach(({ lg, arm, pad }, k) => { lg.visible = legOn > 0; lg.scale.setScalar(Math.max(.01, spring(legOn))); arm.rotation.z = phi; pad.rotation.z = -phi; });
  secs.forEach((s, i) => { const p = life(t, 11.95 + i * .04, 12.25 + i * .04); s.visible = p > 0; s.scale.setScalar(Math.max(.01, easeOut(p))); });
  bell.visible = dsY > .01; bell.scale.y = clamp(dsY / YB); bell.position.y = 0;
  ladderBits.forEach((b, i) => { const p = life(t, 12.7 + i * .07, 12.95 + i * .07); b.visible = p > 0; b.scale.setScalar(Math.max(.01, spring(p))); });
});
// porche et rambardes
const porch = group(ds); porch.position.y = BASE + H + .006;
uvScale(3);
porch.add(flatPiece(rect(.105, -.035, A + .062, .035), '#b6b2a6', .004));
for (let k = 0; k < 5; k++) { const s = flatPiece(rect(.11 + k * .025, -.033, .112 + k * .025, .033), '#8d897f', .0012, null, { cut: false }); s.position.y = .004; porch.add(s); }
for (const zz of [-.036, .036]) { rod(porch, [A + .058, .004, zz], [A + .058, .055, zz], .0018, '#c9c3b2'); rod(porch, [.12, .055, zz], [A + .058, .055, zz], .0018, '#c9c3b2'); }
uvScale(1);
bake(porch); dropIn(porch, 12.55, .4, .3, .02);
// MESA : plateau d'équipement rabattable à gauche de l'échelle, la caméra de télévision à l'intérieur
const mesaFold = (() => { const p = OCT[1], q = OCT[2], mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2, nl = Math.hypot(mx, mz); return makeHinge(ds, mx * 1.03, BASE + .006, mz * 1.03, mx / nl, mz / nl); })();
uvScale(3);
mesaFold.add(flatPiece(rect(-.042, .008, .042, .125), '#d3d4d6', .005, foilMat('#d3d4d6', { metal: .6, rough: .35 })));
for (let k = 0; k < 4; k++) { const s = flatPiece(rect(-.04, .015 + k * .028, .04, .03 + k * .028), k % 2 ? GOLD : '#b9bcc0', .0005, foilMat(k % 2 ? GOLD : '#b9bcc0', { metal: .6, rough: .4 })); s.position.y = -.0012 - k * .0009; mesaFold.add(s); }
const tvOnMesa = group(mesaFold); tvOnMesa.position.set(0, .006, -.06);
uvScale(1);
function tvCamera(parent) {                                         // la caméra de télévision Westinghouse, en boîte de carton
  const g = group(parent);
  const box = new THREE.Mesh(new THREE.BoxGeometry(.03, .022, .02), paperMat('#cfd0cf')); box.position.y = .011; g.add(box);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(.006, .007, .014, 14), paperMat('#2a2a2c')); lens.rotation.z = HP; lens.position.set(.021, .012, 0); g.add(lens);
  const glass = new THREE.Mesh(new THREE.CircleGeometry(.0055, 14), foilMat('#1a1f2a', { metal: .3, rough: .1 })); glass.rotation.y = HP; glass.position.set(.0285, .012, 0); g.add(glass);
  rod(g, [-.012, .023, 0], [.01, .023, 0], .0016, '#8b8c8e');
  const plate = cardPiece(rect(-.013, .001, .008, .019), '#2b2b2e', .001); plate.position.z = .0105; g.add(plate);
  return g;
}
tvCamera(tvOnMesa);
onUpdate(t => { mesaFold.visible = t > 10.85; mesaFold.rotation.x = HP - 1.95 * easeOut(life(t, 15.05, 15.5)) + .08 * Math.sin(prog(t, 15.5, 16.4) * Math.PI * 3) * (1 - prog(t, 15.5, 16.4)); });

// étage de remontée (sur le pont)
const asc = group(ds); asc.position.y = BASE + H + .006;
const ascBody = group(asc);
const PROF = [[.118, 0], [.124, .095], [.09, .155], [.03, .182], [-.06, .182], [-.112, .15], [-.122, .06], [-.1, 0]];
ascBody.add(cardPiece(shapeOf(PROF), ALU, .23));
const dark = group(ascBody);
for (const sz of [-1, 1]) {                                          // joues noires, couvertures thermiques dorées et argent
  const ch = cardPiece(shapeOf([[-.1, .002], [.117, .002], [.121, .062], [.06, .07], [-.121, .066], [-.12, .03]]), BLACK, .003); ch.position.z = sz * .1165; dark.add(ch);
  const gp = cardPiece(shapeOf([[-.108, .075], [-.03, .078], [-.03, .16], [-.098, .146]]), GOLD, .002, foilMat(GOLD, { metal: .6, rough: .38 })); gp.position.z = sz * .117; ascBody.add(gp);
  for (let k = 0; k < 6; k++) { const sq = cardPiece(rect(-.012, -.009, .012, .009), pick(['#cfd1d4', '#9fa2a6', '#d8d9db']), .0016); sq.position.set(.0 + (k % 3) * .028, .095 + Math.floor(k / 3) * .022, sz * .1175); ascBody.add(sq); }
}
const front = group(ascBody); front.position.set(.108, .127, 0); front.rotation.z = Math.atan2(.034, .06);
const frontIn = group(front); frontIn.rotation.y = HP;
frontIn.add(cardPiece(shapeOf([[-.1, -.032], [.1, -.032], [.1, .02], [.06, .034], [-.06, .034], [-.1, .02]]), ALU2, .004));
for (const sg of [1, -1]) {                                          // les deux hublots triangulaires
  const fr = cardPiece(shapeOf([[sg * .01, -.025], [sg * .06, -.025], [sg * .01, .028]]), '#56585c', .003); fr.position.z = .003; frontIn.add(fr);
  const w = cardPiece(shapeOf([[sg * .014, -.021], [sg * .052, -.021], [sg * .014, .019]]), '#15171b', .003, foilMat('#15171b', { metal: .4, rough: .12 })); w.position.z = .0045; frontIn.add(w);
}
const hole = cardPiece(rect(-.031, .005, .031, .066), '#0f0f11', .002); hole.position.x = .1222; hole.rotation.y = HP; ascBody.add(hole);
const hatchH = group(ascBody); hatchH.position.set(.1245, .005, .031); hatchH.rotation.y = HP;
const hatch = cardPiece(rect(0, 0, .062, .061), '#b7b8b9', .004); hatchH.add(hatch);
{ const hdl = cardPiece(rect(.045, .028, .052, .034), '#3a3a3c', .004); hdl.position.z = .003; hatchH.add(hdl); const tgt = cardPiece(circle(.007, .031, .045), '#2a2a2c', .002); tgt.position.z = .003; hatchH.add(tgt); }
const topWin = flatPiece(rect(-.012, -.015, .012, .015), '#15171b', .002, foilMat('#15171b', { metal: .4, rough: .12 })); topWin.position.set(.035, .1755, -.05); topWin.rotation.z = -.42; ascBody.add(topWin);
bake(ascBody, { skip: [hatchH, dark] }); bake(dark);
dropIn(ascBody, 11.95, .55, .5, .03);
onUpdate(t => { hatchH.rotation.y = HP - 1.7 * easeInOut(life(t, 14.55, 14.95)); });
// tunnel d'amarrage, radar de rendez-vous, antenne bande S, antennes VHF, blocs de propulseurs, baie arrière
const tunnel = group(asc); tunnel.position.set(-.015, .182, 0);
{ const cyl = new THREE.Mesh(new THREE.CylinderGeometry(.036, .038, .03, 20), paperMat('#b3b4b5', { flatShading: true })); cyl.position.y = .015; tunnel.add(cyl);
  const lid = new THREE.Mesh(new THREE.CircleGeometry(.03, 20), paperMat('#2a2a2c')); lid.rotation.x = -HP; lid.position.y = .0305; tunnel.add(lid);
  const ringT = new THREE.Mesh(new THREE.TorusGeometry(.036, .003, 6, 24), paperMat('#d0d0d0')); ringT.rotation.x = HP; ringT.position.y = .03; tunnel.add(ringT); }
dropIn(tunnel, 12.3, .4, .35, .02);
const dishGeo = r => new THREE.LatheGeometry([[0, 0], [r * .5, r * .08], [r * .85, r * .22], [r, r * .34]].map(([a, b]) => new THREE.Vector2(a, b)), 20);
const antennas = [];
{
  const radar = group(asc); radar.position.set(.06, .168, -.072); rod(radar, [0, 0, 0], [.018, .04, 0], .0028, '#bdbfc2');
  const d = new THREE.Mesh(dishGeo(.024), paperMat('#e6e6e3')); d.position.set(.02, .044, 0); d.rotation.z = -1.0; radar.add(d); antennas.push(radar);
  const sband = group(asc); sband.position.set(-.03, .182, .09); rod(sband, [0, 0, 0], [.012, .06, .025], .0024, '#bdbfc2');
  const d2 = new THREE.Mesh(dishGeo(.03), paperMat('#e6e6e3')); d2.position.set(.012, .064, .026); d2.rotation.set(.3, 0, .55); sband.add(d2);
  const feed = new THREE.Mesh(new THREE.CylinderGeometry(.002, .002, .02, 6), paperMat('#8a8a8a')); feed.position.set(.017, .074, .028); feed.rotation.z = .55; sband.add(feed); antennas.push(sband);
  for (const sz of [-1, 1]) { const v = group(asc); v.position.set(-.085, .172, sz * .06); rod(v, [0, 0, 0], [-.03, .085, sz * .035], .0012, '#c9cbce', { metal: true }); antennas.push(v); }
  for (const [x, z] of [[.07, .135], [.07, -.135], [-.09, .135], [-.09, -.135]]) {
    const q = group(asc); q.position.set(x, .12, z);
    rod(q, [0, 0, -Math.sign(z) * .02], [0, 0, 0], .004, '#7d7f83');
    const b = new THREE.Mesh(new THREE.BoxGeometry(.026, .026, .026), paperMat('#4a4b4f')); q.add(b);
    for (const [dx, dy, rz] of [[0, .02, 0], [0, -.02, Math.PI], [.02, 0, -HP], [-.02, 0, HP]]) { const n = new THREE.Mesh(new THREE.CylinderGeometry(.003, .0065, .013, 10, 1, true), paperMat('#2f2f31')); n.position.set(dx, dy, 0); n.rotation.z = rz; q.add(n); }
    const defl = cardPiece(rect(-.022, -.002, .022, .002), GOLD, .02, foilMat(GOLD, { metal: .6, rough: .38 })); defl.position.y = -.033; defl.rotation.x = HP; q.add(defl);
    antennas.push(q);
  }
}
onUpdate(t => antennas.forEach((a, i) => { const p = life(t, 12.35 + i * .07, 12.7 + i * .07); a.visible = p > 0; a.scale.setScalar(Math.max(.01, spring(p, 5, 11))); }));
const aft = group(asc); aft.position.set(-.135, 0, 0);
{ const box = new THREE.Mesh(new THREE.BoxGeometry(.035, .1, .17), paperMat(BLACK)); box.position.y = .07; aft.add(box);
  for (const zz of [-.05, .05]) { const tk = new THREE.Mesh(new THREE.CylinderGeometry(.021, .021, .07, 16), paperMat('#e5e3dc')); tk.position.set(-.03, .06, zz); aft.add(tk);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(.021, 16, 8, 0, TAU, 0, HP), paperMat('#e5e3dc')); cap.position.set(-.03, .095, zz); aft.add(cap); }
  rod(aft, [-.05, .02, -.08], [-.05, .12, -.08], .002, '#9a9c9f'); rod(aft, [-.05, .02, .08], [-.05, .12, .08], .002, '#9a9c9f'); rod(aft, [-.05, .12, -.08], [-.05, .12, .08], .002, '#9a9c9f'); }
dropIn(aft, 12.15, .45, .4, .02);
blockers.push({ x: LMP[0], z: LMP[1], r: .62 });

// positions utiles en coordonnées monde (Eagle posé)
function lmWorld(local, parent = ds) {
  const sv = ds.position.y; ds.position.y = YB; LEGS.forEach(L => { L.arm.rotation.z = 0; L.pad.rotation.z = 0; L.lg.scale.setScalar(1); });
  lm.updateMatrixWorld(true); const v = parent.localToWorld(V3(...local)); ds.position.y = sv; return v;
}
const FW = [Math.cos(LMROT), -Math.sin(LMROT)];                       // avant d'Eagle dans le monde
const LAD = s => lmWorld([S[0] * s + SN[0] * .045, S[1] * s + SN[1] * .045, 0], LEGS[0].arm);   // pieds du grimpeur, devant l'échelle
const PORCH = lmWorld([A + .03, BASE + H + .01, 0]), PADW = lmWorld([0, 0, 0], LEGS[0].pad);
mesaFold.rotation.x = HP - 1.95; const MESAW = lmWorld([0, .006, -.07], mesaFold);
const toLM = [LMP[0], LMP[1]], LAT = [Math.sin(LMROT), Math.cos(LMROT)];          // côté gauche d'Eagle (vu de face)
const sideOf = q => [q[0] + LAT[0], q[2] + LAT[1]];   // sur l'échelle : le pantin se présente de profil au spectateur

// ================================================================ les expériences et le drapeau
// le drapeau : mât planté, barre horizontale qui ne s'allonge pas jusqu'au bout, toile imprimée qui se déroule
const flag = group(); flag.position.set(FLAG[0], groundAt(...FLAG), FLAG[1]); flag.rotation.y = .25;
const pole = group(flag);
rod(pole, [0, -.02, 0], [0, .205, 0], .0028, '#d9d8d4');
const bar = group(pole); bar.position.y = .2; rod(bar, [0, 0, 0], [.118, 0, 0], .0018, '#d9d8d4');
const cvF = document.createElement('canvas'); cvF.width = 380; cvF.height = 200; { const c = cvF.getContext('2d');
  for (let k = 0; k < 13; k++) { c.fillStyle = k % 2 ? '#f3efe6' : '#b8332e'; c.fillRect(0, k * 200 / 13, 380, 200 / 13 + 1); }
  c.fillStyle = '#24407a'; c.fillRect(0, 0, 152, 108); c.fillStyle = '#f3efe6';
  for (let r = 0; r < 9; r++) for (let k = 0; k < (r % 2 ? 5 : 6); k++) { c.beginPath(); c.arc(13 + k * 25 + (r % 2) * 12.5, 8 + r * 11.5, 2.6, 0, TAU); c.fill(); }
  c.globalCompositeOperation = 'multiply'; c.drawImage(TEX.albedoCanvas, 0, 0, 380, 200); c.drawImage(TEX.albedoCanvas, 0, 0, 190, 100); }
const ftx = new THREE.CanvasTexture(cvF); ftx.colorSpace = THREE.SRGBColorSpace;
const FW_ = .118, FH = .074, fgeo = new THREE.PlaneGeometry(FW_, FH, 30, 10); fgeo.translate(FW_ / 2, -FH / 2, 0);
{ const p = fgeo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), u = x / FW_;
    p.setZ(i, .004 * Math.sin(u * 19 + y * 40) * u + .006 * Math.max(0, u - .7) * Math.sin(y * 90) + .003 * Math.sin(u * 7)); p.setY(i, y - .006 * Math.max(0, u - .82) ** 1.5 * 10 * (1 + y / FH)); } fgeo.computeVertexNormals(); }
const cloth = new THREE.Mesh(fgeo, new THREE.MeshPhysicalMaterial({ map: ftx, normalMap: TEX.normal, normalScale: new THREE.Vector2(.5, .5), roughness: .88, sheen: .4, side: THREE.DoubleSide }));
cloth.position.y = .2; pole.add(cloth);
world.add(flag);
const T_PLANT = 21.35;
onUpdate(t => {
  const p = life(t, 21.25, 21.6), ts = step12(t);
  flag.visible = p > 0;
  pole.position.y = .12 * (1 - easeOut(p));
  const dt = t - 21.6, sway = dt > 0 ? Math.exp(-dt * .45) * Math.sin(dt * 6.5) : 0;            // rien pour amortir le balancement
  pole.rotation.z = .05 * (1 - p) + .05 * (dt > 0 ? Math.exp(-dt * 2) * Math.sin(dt * 9) : 0);
  bar.scale.x = Math.max(.01, easeOut(life(t, 21.7, 22.0)) * .92);
  cloth.scale.y = Math.max(.01, easeOut(life(t, 21.95, 22.45))); cloth.scale.x = bar.scale.x / .92;
  cloth.visible = t > 21.95;
  cloth.rotation.y = .22 * Math.exp(-Math.max(0, step12(t) - 22.45) * .35) * Math.sin(Math.max(0, step12(t) - 22.45) * 5.2) * (t > 22.45 ? 1 : 0);
});
// voile du vent solaire (expérience suisse) : mât télescopique et feuille d'aluminium qui se déroule
const swc = group(); swc.position.set(SWC[0], groundAt(...SWC), SWC[1]); swc.rotation.y = .4; world.add(swc);
rod(swc, [0, -.01, 0], [0, .15, 0], .002, '#d4d4d1'); rod(swc, [-.002, .145, 0], [.034, .145, 0], .0016, '#d4d4d1');
const foil = cardPiece(rect(0, -.105, .032, 0), '#d8dade', .0012, foilMat('#d8dade', { metal: .85, rough: .18 })); foil.position.y = .143; swc.add(foil);
onUpdate(t => { const p = life(t, 19.2, 19.45); swc.visible = p > 0; swc.scale.y = Math.max(.01, spring(p)); foil.scale.y = Math.max(.01, easeOut(life(t, 19.45, 19.95))); foil.rotation.y = .12 * osc(step12(t), .6); });
// sismomètre passif : coffre doré, deux ailes de cellules solaires qui se déplient, antenne
const psep = group(); psep.position.set(PSEP[0], groundAt(...PSEP), PSEP[1]); psep.rotation.y = -.3; world.add(psep);
{ const body = new THREE.Mesh(new THREE.CylinderGeometry(.03, .034, .045, 8), foilMat(GOLD, { metal: .55, rough: .4 })); body.position.y = .0225; psep.add(body);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(.031, .031, .004, 8), paperMat('#d9d9d6')); top.position.y = .047; psep.add(top);
  rod(psep, [0, .047, 0], [.004, .09, .01], .0012, '#c9cbce', { metal: true }); }
const wings = [];
for (const sg of [-1, 1]) {
  const h = group(psep); h.position.set(0, .03, sg * .033); const w = group(h);
  uvScale(3);
  w.add(cardPiece(rect(-.032, 0, .032, .062), '#1c2a4a', .003)); for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) { const cl = cardPiece(rect(-.03 + i * .0155, .003 + j * .0098, -.017 + i * .0155, .0115 + j * .0098), '#2d4a7e', .001, null, { cut: false }); cl.position.z = .002; w.add(cl); }
  uvScale(1); bake(w); wings.push({ w, h, sg });
}
onUpdate(t => { const p = life(t, 24.75, 25.05); psep.visible = p > 0; psep.position.y = groundAt(...PSEP) + .15 * (1 - easeOut(p));
  wings.forEach(({ w, sg }, i) => { const q = spring(life(t, 25.1 + i * .15, 25.7 + i * .15), 4, 9); w.rotation.x = sg * HP * .97 * q; }); });
// le réflecteur laser : 100 coins de cube dans un cadre incliné vers la Terre
const lrrr = group(); lrrr.position.set(LRRR[0], groundAt(...LRRR), LRRR[1]); lrrr.rotation.y = .5; world.add(lrrr);
lrrr.add((() => { const b = flatPiece(rect(-.03, -.03, .03, .03), '#cfd1d4', .006, foilMat('#cfd1d4', { metal: .6, rough: .35 })); return b; })());
const arr = group(lrrr); arr.position.set(-.028, .007, 0);
{ const panel = group(arr); uvScale(4);
  panel.add(flatPiece(rect(0, -.028, .056, .028), '#b8bbbf', .004, foilMat('#b8bbbf', { metal: .7, rough: .3 })));
  for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) { const c = flatPiece(circle(.0021, .005 + i * .0051, -.023 + j * .0051), '#1c1f26', .0008, null, { cut: false }); c.position.y = .004; panel.add(c); }
  uvScale(1); bake(panel); }
onUpdate(t => { const p = life(t, 26.1, 26.3); lrrr.visible = p > 0; lrrr.scale.y = Math.max(.01, p); arr.rotation.z = .5 * spring(life(t, 26.25, 26.65), 4, 9); });
// le trépied de la caméra et le câble qui serpente depuis le MESA
const tri = group(); tri.position.set(TRIPOD[0], groundAt(...TRIPOD), TRIPOD[1]); world.add(tri);
for (let k = 0; k < 3; k++) { const a = k / 3 * TAU + .3; rod(tri, [Math.cos(a) * .035, 0, Math.sin(a) * .035], [0, .09, 0], .0016, '#c9cbce', { metal: true }); }
const tvTri = tvCamera(tri); tvTri.position.y = .088; tri.rotation.y = -Math.atan2(FLAG[1] - .5 - TRIPOD[1], FLAG[0] - TRIPOD[0]);
onUpdate(t => { const p = life(t, 20.15, 20.4); tri.visible = p > 0; tri.scale.y = Math.max(.01, spring(p)); tvTri.visible = t > 20.55; });
const CABLE = [[MESAW.x, MESAW.z], [-1.25, -.35], [-1.45, -.05], [-1.62, .12], [-1.9, .3], [-2.1, .47], [TRIPOD[0] + .02, TRIPOD[1] - .02]];
let cableMesh;
{
  const pts = CABLE.map(([x, z], i) => V3(x, (i === 0 ? MESAW.y - .03 : groundAt(x, z) + .003), z));
  pts.splice(1, 0, V3(lerp(pts[0].x, pts[1].x, .5), groundAt(pts[0].x, pts[0].z) + .01, lerp(pts[0].z, pts[1].z, .5)));
  const curve = new THREE.CatmullRomCurve3(pts), segs = 120;
  const geo = new THREE.TubeGeometry(curve, segs, .0017, 5, false);
  cableMesh = new THREE.Mesh(geo, paperMat('#2b2a28')); world.add(cableMesh);
  onUpdate(t => { const k = Math.round(segs * prog(t, 19.25, 20.5)); cableMesh.visible = k > 0 && t > 19.2; geo.setDrawRange(0, k * 5 * 6); });
}

// ================================================================ les astronautes (pantins à attaches parisiennes)
// trajectoires : [t, [x, z]] au sol, [t, [x, z, y]] sur le porche ou l'échelle ; gestes en stop-motion, déplacements continus
function drive(p, keys, t0, { pose, face, ph = 0 } = {}) {
  world.add(p.g);
  const pos = track(keys.map(([t, v]) => [t, [v[0], v[1], v.length > 2 ? 1 : 0, v.length > 2 ? v[2] : groundAt(v[0], v[1])]]), x => x);
  const at = t => { const q = pos(t); return [q[0], q[2] > .999 ? q[3] : q[2] < .001 ? groundAt(q[0], q[1]) : lerp(groundAt(q[0], q[1]), q[3], q[2]), q[1]]; };
  onUpdate(t => {
    const a = life(t, t0, t0 + .45); p.g.visible = a > 0;
    const q0 = at(t), q1 = at(t + .1), vx = q1[0] - q0[0], vz = q1[2] - q0[2], v = Math.hypot(vx, vz) / .1;
    p.g.position.set(...q0);
    p.g.scale.y = Math.max(.01, spring(a, 5, 12)) * p.s;
    let m = v > .7 ? 'lope' : v > .02 ? 'walk' : 'idle';
    if (pose) m = pose(t, m) || m;
    const f = face && face(t, v, q0);
    if (f) p.g.rotation.y = -Math.atan2(f[1] - q0[2], f[0] - q0[0]);
    else if (v > .02) p.g.rotation.y = -Math.atan2(vz, vx);
    posePuppet(p, t, m, ph);
  });
  return at;
}
const between = (t, a, b) => t >= a && t < b;
const L3 = s => { const v = LAD(s); return [v.x, v.z, v.y]; };
const P3 = (v, dy = 0) => [v.x, v.z, v.y + dy];
const FIRST = [PADW.x + FW[0] * .1, PADW.z + FW[1] * .1];          // le premier pas : juste devant le patin
// Neil Armstrong : visière relevée (on voit son visage), le Hasselblad sur la poitrine
const neil = puppet({ visor: 'up', camera: true, skin: '#e7c4a2', hair: '#8a6a48' }, 'astronaut');
const neilAt = drive(neil, [
  [14.75, P3(PORCH)], [15.15, P3(PORCH)], [15.35, L3(.06)], [16.15, L3(.84)], [16.32, P3(PADW, .0)], [16.55, P3(PADW, .0)], [16.62, FIRST],
  [17.0, FIRST], [17.35, [-.56, -.24]], [17.95, [-.56, -.24]], [18.55, [-.6, -.22]], [18.95, [MESAW.x + .07, MESAW.z + .12]], [19.25, [MESAW.x + .07, MESAW.z + .12]],
  [19.4, [-1.25, -.3]], [20.4, [TRIPOD[0] + .13, TRIPOD[1] - .05]], [20.75, [TRIPOD[0] + .13, TRIPOD[1] - .05]],
  [21.8, [FLAG[0] - .16, FLAG[1] + .06]], [22.3, [FLAG[0] - .16, FLAG[1] + .06]], [22.55, [FLAG[0] - .2, FLAG[1] + .34]], [23.4, [FLAG[0] - .2, FLAG[1] + .34]],
  [24.6, [1.82, -.3]], [25.55, [1.82, -.3]], [25.85, [.92, -1.74]], [26.15, [LRRR[0] - .1, LRRR[1] + .06]], [26.95, [LRRR[0] - .1, LRRR[1] + .06]],
], 14.75, {
  ph: .5,
  pose: (t, m) => t < 15.35 ? (between(t, 14.95, 15.2) ? 'reach' : 'idle') : t < 16.55 ? (t < 16.15 ? 'climb' : 'idle') : between(t, 17.4, 17.9) || between(t, 19.0, 19.25) || between(t, 20.4, 20.7) || between(t, 26.15, 26.5) ? 'reach'
    : between(t, 19.25, 20.4) ? (m === 'idle' ? 'carry' : m) : between(t, 21.8, 22.3) ? 'push' : between(t, 22.6, 23.4) || between(t, 24.7, 25.5) ? 'photo' : m,
  face: (t, v, q) => t < 17.0 ? sideOf(q) : between(t, 17.95, 18.55) ? [q[0] - 1, q[2] + .15]
    : between(t, 21.8, 22.3) ? FLAG : between(t, 22.55, 23.4) ? [FLAG[0] + .12, FLAG[1] - .02] : between(t, 24.6, 25.55) ? LITTLEWEST : t > 26.4 ? TRIPOD : null,
});
// la caméra passe du MESA à la main d'Armstrong, puis au trépied
const tvHand = tvCamera(neil.arms[1]); tvHand.position.set(.01, -.06, 0); tvHand.scale.setScalar(.9);
onUpdate(t => { tvHand.visible = between(t, 19.15, 20.55); tvOnMesa.visible = t < 19.15; });
// Buzz Aldrin : visière dorée baissée, reflet
const buzz = puppet({ visor: 'down', skin: '#e9c6a4' }, 'astronaut');
const BZ0 = [FIRST[0] + .08, FIRST[1] - .06];
const buzzAt = drive(buzz, [
  [17.05, P3(PORCH)], [17.3, P3(PORCH)], [17.45, L3(.06)], [18.2, L3(.84)], [18.36, P3(PADW)], [18.5, P3(PADW)], [18.6, BZ0],
  [18.75, BZ0], [19.1, [SWC[0] - .09, SWC[1] + .05]], [19.95, [SWC[0] - .09, SWC[1] + .05]], [20.55, [SWC[0] - .09, SWC[1] + .05]],
  [21.25, [FLAG[0] + .1, FLAG[1] - .05]], [22.45, [FLAG[0] + .1, FLAG[1] - .05]], [22.55, [FLAG[0] + .16, FLAG[1] - .01]], [23.45, [FLAG[0] + .16, FLAG[1] - .01]],
  [24.7, [PSEP[0] - .12, PSEP[1] + .07]], [25.8, [PSEP[0] - .12, PSEP[1] + .07]], [26.3, [PSEP[0] - .2, PSEP[1] + .2]], [26.95, [PSEP[0] - .2, PSEP[1] + .2]],
], 17.05, {
  ph: 2.1,
  pose: (t, m) => t < 17.45 ? 'idle' : t < 18.5 ? (t < 18.2 ? 'climb' : 'idle') : between(t, 19.1, 19.95) || between(t, 24.7, 25.6) ? 'reach' : between(t, 21.25, 22.4) ? 'push'
    : between(t, 22.6, 23.35) ? 'salute' : between(t, 23.45, 24.7) ? 'hop' : m,
  face: (t, v, q) => t < 18.52 ? sideOf(q) : between(t, 18.52, 18.75) ? [FLAG[0], FLAG[1]] : between(t, 19.1, 19.95) ? SWC : between(t, 21.25, 22.45) ? FLAG
    : between(t, 22.55, 23.45) ? FLAG : between(t, 23.45, 24.7) ? PSEP : between(t, 24.7, 25.8) ? PSEP : t > 26.3 ? TRIPOD : null,
});
// le premier pas : empreinte de semelle striée (la semelle de silicone bleue des surbottes)
{
  const bp = group(); bp.position.set(FIRST[0] - .012, groundAt(...FIRST) + .0004, FIRST[1] + .018); bp.rotation.y = -Math.atan2(FW[1], FW[0]) + .3;
  uvScale(5);
  bp.add(flatPiece(shapeOf(blob(0, 0, .016, .0075, 28, .4, 2)), '#4e4b46', .0012, null, { cut: false }));
  for (let k = 0; k < 8; k++) { const r = flatPiece(rect(-.0125 + k * .0034, -.0058, -.0108 + k * .0034, .0058), '#a39e93', .0009, null, { cut: false }); r.position.y = .0012; bp.add(r); }
  uvScale(1); bake(bp);
  onUpdate(t => { bp.visible = t > 16.62; });
}
// traces de pas : elles apparaissent derrière les bottes
const FP = { color: '#55524c', stride: .028, w: .009, l: .019 };
footprints([FIRST, [-.56, -.24]], 17.0, { ...FP, span: .35 });
footprints([[-.6, -.22], [MESAW.x + .07, MESAW.z + .12]], 18.55, { ...FP, span: .4 });
footprints([[-1.25, -.3], [-1.7, .12], [TRIPOD[0] + .13, TRIPOD[1] - .05]], 19.4, { ...FP, span: 1.0, stride: .045 });
footprints([[TRIPOD[0] + .13, TRIPOD[1] - .05], [-1.0, .3], [FLAG[0] - .16, FLAG[1] + .06]], 20.75, { ...FP, span: 1.05, stride: .05 });
footprints([[FLAG[0] - .16, FLAG[1] + .06], [FLAG[0] - .2, FLAG[1] + .34]], 22.3, { ...FP, span: .25 });
footprints([[FLAG[0] - .2, FLAG[1] + .34], [1.0, .1], [1.82, -.3]], 23.4, { ...FP, span: 1.25, stride: .055 });
footprints([[1.82, -.3], [.92, -1.74], [LRRR[0] - .1, LRRR[1] + .06]], 25.55, { ...FP, span: .6, stride: .055 });
footprints([BZ0, [SWC[0] - .09, SWC[1] + .05]], 18.75, { ...FP, span: .35 });
footprints([[SWC[0] - .09, SWC[1] + .05], [FLAG[0] + .1, FLAG[1] - .05]], 20.55, { ...FP, span: .7 });
footprints([[FLAG[0] + .16, FLAG[1] - .01], [PSEP[0] - .12, PSEP[1] + .07]], 23.45, { ...FP, span: 1.25, stride: .09, w: .016, l: .02 });   // bonds : pieds joints
footprints([[PSEP[0] - .12, PSEP[1] + .07], [PSEP[0] - .2, PSEP[1] + .2]], 25.8, { ...FP, span: .5 });
// poussière lancée en paraboles par les bottes (pas d'air : elle retombe d'un coup)
function dustKick(at, t0, n = 9) {
  const chips = [], T = .6, N = Math.round(TL.D / T);
  uvScale(5);
  for (let i = 0; i < n; i++) { const m = cardPiece(shapeOf(blob(0, 0, .0035, .0026, 10, 1.4)), pick(['#9f9a90', '#7b7770', '#b4afa4']), .0015); world.add(m); chips.push({ m, ph: i / n, dx: R(-1, 1), dz: R(-1, 1), h: R(.02, .045), sp: R(.6, 1.3) }); }
  uvScale(1);
  onUpdate(t => {
    for (const c of chips) {
      const u = mod(cyc(t, N) + c.ph, 1), tl = t - u * T, a = at(tl), b = at(tl + .06), mv = Math.hypot(b[0] - a[0], b[2] - a[2]) > .004 && tl > t0;
      c.m.visible = mv && u > .02 && u < .98 && Math.abs(a[1] - groundAt(a[0], a[2])) < .004;
      if (!c.m.visible) continue;
      c.m.position.set(a[0] + c.dx * .05 * u * c.sp - (b[0] - a[0]) * u * 2, a[1] + 4 * c.h * u * (1 - u) + .002, a[2] + c.dz * .05 * u * c.sp - (b[2] - a[2]) * u * 2);
      c.m.rotation.set(u * 9 * c.dx, u * 5, u * 7 * c.dz);
    }
  });
}
dustKick(neilAt, 16.6);
// le premier pas soulève un petit nuage de poussière qui retombe aussitôt
paperSmoke(() => V3(FIRST[0], groundAt(...FIRST), FIRST[1]), { t0: 16.55, count: 5, rise: .03, size: .01, color: '#a8a398', cycles: 60, drift: [.03, .02], on: t => prog(t, 16.58, 16.65) * (1 - prog(t, 16.95, 17.15)) });
 dustKick(buzzAt, 18.6);
// le jour lunaire : le Soleil bas à l'est (+x), ombres longues vers l'ouest, ciel noir
Object.assign(LOOK, { key: '#fff4e2', keyDir: [9.5, 4.2, 2.6], hemi: '#a9b4c6', rim: '#9cb6ff', bg: '#0b0b0e', keyI: 5.2, hemiI: .42, rimI: .9, glow: 0 });

// ---------------------------------------------------------------- caméra
run({
  title: meta.titre, subtitle: meta.sousTitre,
  // découpage en plans lents (temps de la scène ; le film est joué 1,6 fois plus lentement, voir timeline)
  shots: [
    // le livre : un seul mouvement continu, du livre fermé à la double page ouverte
    { t: [0, 1.0], from: [[0.6, 10.6, 9.4], [0, 0, -.2]], to: [[0.6, 10.5, 9.5], [0, 0, -.25]], ease: x => x },
    { t: [1.0, 3.2], from: [[0.6, 10.5, 9.5], [0, 0, -.25]], to: [[0.9, 8.8, 12.2], [0, .9, -.9]] },               // recul : la couverture se dresse
    { t: [3.2, 6.4], from: [[0.9, 8.8, 12.2], [0, .9, -.9]], to: [[0.4, 4.6, 11.6], [0, 2.2, -1.8]] },             // la page de titre, puis la double page se dresse
    { t: [6.4, 9.6], from: [[0.4, 4.6, 11.6], [0, 2.2, -1.8]], to: [[0.3, 3.1, 7.6], [-.2, .8, -1.6]] },           // lente avancée : cratères, Terre, Soleil
    // coupe : Eagle se construit, lente avancée en arc
    { t: [9.6, 14.4], from: [[1.0, 1.25, 2.2], [-1.0, .22, -.9]], to: [[-.1, .8, 1.05], [-1.0, .32, -.85]] },
    // coupe : l'écoutille, la descente de l'échelle (panoramique vertical)
    { t: [14.4, 16.3], from: [[-.36, .5, .42], [-.86, .36, -.6]], to: [[-.42, .3, .32], [-.8, .2, -.5]] },
    // coupe : le premier pas, au ras du sol, presque fixe
    { t: [16.3, 17.7], from: [[-.5, .085, .1], [-.73, .05, -.38]], to: [[-.47, .08, .12], [-.71, .05, -.37]] },
    // coupe : plan d'ensemble, Aldrin descend à son tour
    { t: [17.7, 19.2], from: [[.25, .55, 1.12], [-.85, .2, -.5]], to: [[.12, .5, 1.02], [-.9, .2, -.5]] },
    // coupe : travelling latéral qui accompagne Armstrong et la caméra vers le trépied
    { t: [19.2, 20.9], from: [[-.75, .45, 1.25], [-1.4, .1, -.05]], to: [[-1.2, .43, 1.45], [-1.95, .1, .35]] },
    // coupe : le drapeau, plan fixe qui avance à peine
    { t: [20.9, 22.6], from: [[.42, .3, 1.25], [.04, .14, .15]], to: [[.45, .26, 1.05], [.12, .14, .14]] },
    // coupe : gros plan, le salut d'Aldrin
    { t: [22.6, 23.85], from: [[.43, .15, .52], [.28, .12, .13]], to: [[.41, .15, .47], [.28, .12, .13]] },
    // coupe : plan large et lent — Aldrin part en bonds vers le sismomètre, Armstrong rejoint Little West
    { t: [23.85, 25.5], from: [[1.55, .55, 1.0], [1.1, .08, -.75]], to: [[1.7, .52, .9], [1.3, .08, -.75]] },
    // coupe : grue qui recule et monte — le tableau final, l'appel du président
    { t: [25.5, 27.2], from: [[.3, .85, 1.55], [-.3, .1, -.8]], to: [[.3, 1.45, 2.55], [-.4, .15, -.8]] },
    // coupe : de profil, la page se relève et presse le décor
    { t: [27.2, 29.8], from: [[9.6, 3.0, 1.2], [-.4, 1.2, -2.4]], to: [[10.4, 3.4, .2], [-.4, 1.5, -2.8]] },
    // coupe : l'épilogue, lente avancée, puis recul continu pendant que la couverture revient
    { t: [29.8, 31.8], from: [[0.3, 4.4, 9.6], [0, 4.0, -4.4]], to: [[0.2, 4.6, 8.4], [0, 4.4, -4.6]] },
    { t: [31.8, 36], from: [[0.2, 4.6, 8.4], [0, 4.4, -4.6]], to: [[0.6, 10.6, 9.4], [0, 0, -.2]] },
  ],
});
