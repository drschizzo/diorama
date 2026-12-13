// La montgolfière de Versailles — 19 septembre 1783, une heure de l'après-midi.
//
// SOURCES : récit contemporain « L'Art de voyager dans les airs, ou les ballons » (1784), repris par La France
// pittoresque ; Château de Versailles (« The first hot air balloon flight ») ; Encyclopædia Britannica (1911).
//  · lancement dans la grande cour / l'avant-cour, devant le roi, la reine et la famille royale, qui viennent
//    « jusque sous la machine même » ; foule immense aux fenêtres, dans les cours et les avenues
//  · « théâtre octogone » couvert de toile, ouverture centrale, réchaud de fer à claire-voie sur le pavé,
//    entonnoir de toile peinte qui descend du ballon jusqu'au pavé ; mâts et cordages pour le manœuvrer ;
//    « une garde nombreuse décrivait une double enceinte » autour du théâtre
//  · enveloppe d'environ 18,5 m × 13 m, toile de coton doublée de papier, « fond d'azur » au chiffre du roi
//    (deux L entrelacés) et ornements d'or ; brasier de 80 livres de paille et 5 livres de laine hachée
//  · un coup de boîte (petit mortier) à 13 h moins quatre minutes : on remplit ; onze minutes plus tard, un
//    second coup : la machine est prête ; au troisième, on coupe les cordes
//  · un mouton, un coq et un canard dans une cage d'osier ronde suspendue sous le ballon ; le mouton a écorché
//    l'aile droite du coq d'un coup de patte AVANT le départ
//  · vent du sud : montée en ligne inclinée, station de quelques secondes, course horizontale, puis descente
//    plus rapide (deux déchirures de sept pieds au sommet) ; huit minutes de vol, environ 3,5 km, ~500 m
//  · posé dans le bois de Vaucresson, au carrefour Maréchal, « avec une lenteur surprenante » devant deux
//    gardes-chasses ; la corde de la cage heurte une grande meule de bois et casse, la cage reste intacte ;
//    le ballon repose d'un côté sur un petit chêne ; Pilâtre de Rozier accourt pour examiner les animaux
// ICONOGRAPHIE : « Expérience aérostatique faite à Versailles le 19 sept. 1783 », estampe coloriée anonyme
//  (Smithsonian NASM A19680120000 et A20000711000 ; Met 361968). Elle montre deux grands mâts gréés au milieu
//  de la cour, une foule très dense et bariolée (ombrelles, tricornes), des terrasses à balustrade sur les côtés,
//  et une traînée de fumée sous le ballon qui monte. Les deux tirages sont coloriés différemment (bleu / vert) :
//  on suit les textes (« fond d'azur »).
//  Libertés de maquette (non documentées) : couleur des tentures du théâtre, couleurs des habits de cour,
//  distances compressées (le bois de Vaucresson est ramené au bord de la page), nombre de gardes.
//
// SYNOPSIS DE BOUCLE (36 s de scène, 57,6 s à l'écran avec TL.slow = 1,6)
//  0.0 –  1.0  livre toilé bleu roi, fermé, sous le projecteur : titre et ballon frappés à l'or
//  1.0 –  3.8  la couverture bascule (papier marbré) ; la page de titre tourne : plan gravé du château,
//              de ses cours, de la patte-d'oie et du trajet jusqu'au bois de Vaucresson
//  3.9 –  5.9  la double page se dresse : ciel de septembre imprimé, la cour collée sur la page du sol
//  5.6 – 14.5  construction, en cascade :
//              5.6 la seconde couche (le pavé de la cour) se pose · 6.0 le pavé se dessine en rayonnant depuis
//              le centre · 6.3 les parterres et le bois se posent · 6.8 lointains, soleil et nuages
//              7.0 – 9.6 le château se plie : corps central, puis les deux ailes, mur par mur ; les toits
//              d'ardoise tombent, les cheminées, la crête dorée, le balcon aux colonnes de marbre
//              8.0 – 10.0 les chênes du bois de Vaucresson s'ouvrent, l'herbe se dresse, les routes se déroulent
//              9.8 – 11.4 le théâtre octogone : poteaux, plancher, tentures qui se rabattent ; l'entonnoir, le
//              réchaud ; 10.6 les mâts se dressent ; 11.4 l'enveloppe tombe en tas sur le plancher
//              11.8 – 14.0 la double enceinte de gardes se lève, la foule (cartes à silhouettes) se dresse en
//              rangs, la famille royale, Montgolfier, les valets, la cage et ses passagers, la batterie
// 14.9 – 27.0  l'événement : 1er coup de boîte → feu (paille et laine), l'enveloppe se gonfle le long des mâts ;
//              le mouton saute dans la cage, la cage se ferme ; le mouton donne un coup de patte au coq ;
//              2e coup : prête ; 3e coup : cordes coupées, le ballon monte en ligne inclinée, la cage décolle,
//              station, course horizontale, descente vers le bois ; la cage heurte la meule, la corde casse,
//              le ballon se pose et s'affaisse contre le petit chêne ; Pilâtre de Rozier accourt
// 27.0 – 30.0  la page du sol se relève contre le ciel : chaque pièce se couche et s'aplatit au contact
// 30.0 – 32.4  épilogue (atterrissage, sort des animaux, vol humain du 21 novembre) et sa gravure
// 32.4 – 35.0  la couverture revient d'un seul geste → livre fermé, raccord avec t = 0
//
// MICRO-ÉVÉNEMENTS : le coup de patte du mouton au coq (documenté) · les pigeons en origami qui s'envolent des
// toits au premier coup · le chien qui détale devant la batterie · un enfant sur les épaules de son père ·
// un tricorne lancé en l'air à l'envol · fumée des cheminées du château · les valets qui portent la paille ·
// les deux gardes-chasses du bois · Pilâtre de Rozier qui court vers la cage.
//
// DÉCOUPAGE (temps de scène) : livre fermé · recul couverture · page de titre → double page · avancée sur le
// château qui se plie · le théâtre se monte · les gardes et la cour se lèvent · la batterie (1er coup) ·
// gros plan sur la cage (mouton, coq) · grue le long du ballon gonflé (2e coup) · contre-plongée de l'envol ·
// travelling dans le ciel · contrechamp dans le bois (atterrissage) · Pilâtre et la cage · profil du pressage ·
// épilogue · recul final.
import {
  THREE, V3, TL, timeline, LOOK, seed, R, pick, clamp, lerp, prog, smooth, easeInOut, easeOut, spring, step12, cyc, osc, life, track,
  world, G, paperMat, foilMat, shade, jitter, flatPiece, cardPiece, shapeOf, shapeXZ, rect, circle, blob, symBlob, zigzag, uvScale,
  group, onUpdate, dropIn, blockers, popupBook, groundPiece, contourHill, groundAt, hillLayers, foldHouse, popTree, grassTuft, scatter,
  ribbon, skyTheatre, paperSmoke, bake, rod, tornPiece, litter, makeHinge, origamiBird, puppet, actor, posePuppet, run, TEX,
  rule, crumpleGeo, liveRope, barnAnimal,
} from 'diorama';   // le moteur, dans la version fixée par la fiche (champ « moteur »)
import meta from './diorama.json' with { type: 'json' };   // la fiche du diorama : titre et couleurs du livre (lue aussi par l'étagère)

timeline({ D: 36 });
seed(17830919);

const AZUR = '#2f62a8', GOLD = '#d9b04a', INKB = '#2a211b';
const BRICK = '#b65a40', STONE = '#ece4d0', SLATE = '#4d5871', GLASS = '#2c3749', MARBLE = '#9c3a32';

// ================================================================ le livre : emblème, gravures
function drawBalloonOutline(c, cx, cy, s, fill) {     // silhouette de la montgolfière (pour les gravures)
  c.beginPath(); c.moveTo(cx - s * .14, cy + s * .62);
  c.bezierCurveTo(cx - s * .2, cy + s * .35, cx - s * .5, cy + s * .2, cx - s * .48, cy - s * .12);
  c.bezierCurveTo(cx - s * .46, cy - s * .5, cx - s * .2, cy - s * .64, cx, cy - s * .64);
  c.bezierCurveTo(cx + s * .2, cy - s * .64, cx + s * .46, cy - s * .5, cx + s * .48, cy - s * .12);
  c.bezierCurveTo(cx + s * .5, cy + s * .2, cx + s * .2, cy + s * .35, cx + s * .14, cy + s * .62);
  c.closePath(); if (fill) c.fill(); c.stroke();
}
function cipher(c, cx, cy, s) {                          // chiffre royal : deux L cursifs adossés et entrelacés
  c.save(); c.translate(cx, cy); c.lineCap = 'round'; c.lineWidth = Math.max(1.5, s * .09);
  for (const sg of [1, -1]) {
    c.save(); c.scale(sg, 1); c.beginPath();
    c.moveTo(s * .3, -s * .42); c.bezierCurveTo(s * .12, -s * .58, -s * .02, -s * .4, s * .1, -s * .3);   // boucle de tête
    c.bezierCurveTo(s * .22, -s * .2, s * .02, s * .12, -s * .06, s * .3);                                  // haste
    c.bezierCurveTo(-s * .12, s * .42, s * .02, s * .48, s * .12, s * .36);                                 // boucle de pied
    c.bezierCurveTo(s * .22, s * .26, s * .38, s * .36, s * .46, s * .42); c.stroke(); c.restore();
  }
  c.beginPath(); c.arc(0, -s * .62, s * .07, 0, Math.PI * 2); c.fill();
  c.restore();
}
function emblemBalloon(c, cx, cy, r, col) {
  c.save(); c.strokeStyle = c.fillStyle = col; c.lineWidth = r * .03;
  c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.stroke(); c.lineWidth = r * .012; c.beginPath(); c.arc(cx, cy, r * .92, 0, Math.PI * 2); c.stroke();
  c.lineWidth = r * .03; drawBalloonOutline(c, cx, cy - r * .1, r * 1.05, false);
  c.lineWidth = r * .012; for (const k of [-.3, -.12, .06]) { c.beginPath(); c.ellipse(cx, cy - r * .1 + k * r * 1.05, r * .48 * Math.cos(k * 1.4), r * .03, 0, 0, Math.PI * 2); c.stroke(); }
  cipher(c, cx, cy - r * .18, r * .34);
  c.lineWidth = r * .012; c.beginPath(); c.moveTo(cx, cy + r * .55); c.lineTo(cx, cy + r * .66); c.stroke();
  c.strokeRect(cx - r * .07, cy + r * .66, r * .14, r * .1);                                     // la cage
  c.font = `italic ${Math.round(r * .16)}px Georgia, serif`; c.textAlign = 'center'; c.fillText('1783', cx, cy + r * .9 - r * .02);
  c.restore();
}
function engravePlan(c, x, y, w, h, ink) {             // plan du château, des cours, de la patte-d'oie et du vol
  c.save(); c.strokeStyle = c.fillStyle = ink; c.lineWidth = 2;
  c.strokeRect(x, y, w, h);
  const cx = x + w * .36, top = y + h * .16;
  // château en U, cour de marbre en damier
  c.fillRect(cx - w * .2, top, w * .4, h * .05);
  c.fillRect(cx - w * .2, top, w * .05, h * .2); c.fillRect(cx + w * .15, top, w * .05, h * .2);
  c.fillRect(cx - w * .3, top + h * .08, w * .06, h * .2); c.fillRect(cx + w * .24, top + h * .08, w * .06, h * .2);
  for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) c.fillRect(cx - w * .09 + i * w * .03, top + h * .055 + j * h * .02, w * .03, h * .02);
  // avant-cour qui s'évase, trois avenues
  c.lineWidth = 1.5; c.beginPath(); c.moveTo(cx - w * .3, top + h * .3); c.lineTo(cx - w * .34, y + h * .62); c.moveTo(cx + w * .3, top + h * .3); c.lineTo(cx + w * .34, y + h * .62); c.stroke();
  for (const a of [-.5, 0, .5]) { c.beginPath(); c.moveTo(cx + a * w * .1, y + h * .64); c.lineTo(cx + a * w * .62, y + h * .98); c.moveTo(cx + a * w * .1 + w * .03, y + h * .64); c.lineTo(cx + a * w * .62 + w * .03, y + h * .98); c.stroke(); }
  // le théâtre octogone, d'où part le vol
  const ox = cx, oy = y + h * .47; c.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + Math.PI / 8; c[k ? 'lineTo' : 'moveTo'](ox + Math.cos(a) * w * .025, oy + Math.sin(a) * w * .025); } c.closePath(); c.fill();
  // bois de Vaucresson, hachuré
  const bx = x + w * .82, by = y + h * .22;
  for (let k = 0; k < 26; k++) { const a = k * 2.4, rr = w * .03 + (k % 5) * w * .012, px = bx + Math.cos(a) * rr * 1.4, py = by + Math.sin(a) * rr * 1.6; c.beginPath(); c.arc(px, py, w * .012, 0, Math.PI * 2); c.stroke(); }
  // trajectoire en pointillés
  c.setLineDash([10, 9]); c.lineWidth = 2.5; c.beginPath(); c.moveTo(ox, oy); c.bezierCurveTo(ox + w * .12, oy - h * .1, bx - w * .25, by - h * .02, bx - w * .02, by + h * .02); c.stroke(); c.setLineDash([]);
  drawBalloonOutline(c, bx - w * .02, by - h * .04, w * .045, true);
  c.font = 'italic 28px Georgia, serif'; c.textAlign = 'center';
  c.fillText('Château de Versailles', cx, y + h * .1); c.fillText('Bois de', bx, by + h * .2); c.fillText('Vaucresson', bx, by + h * .25);
  c.font = 'italic 22px Georgia, serif'; c.fillText('Avant-cour', cx, y + h * .58);
  c.restore();
}
function engraveLanding(c, x, y, w, h, ink) {          // la montgolfière posée contre le petit chêne, la cage près de la meule
  c.save(); c.strokeStyle = c.fillStyle = ink; c.lineWidth = 2;
  for (let yy = y + 6; yy < y + h * .55; yy += 10) { c.beginPath(); c.moveTo(x, yy); c.lineTo(x + w, yy); c.stroke(); }   // ciel en trame
  c.fillStyle = '#efe6d3'; c.fillRect(x, y + h * .55, w, h * .45); c.fillStyle = ink;
  const tree = (tx, ty, r) => { c.fillStyle = '#efe6d3'; c.beginPath(); for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2, rr = r * (1 + .12 * Math.sin(k * 2.7)); c.lineTo(tx + Math.cos(a) * rr, ty + Math.sin(a) * rr * .9); } c.closePath(); c.fill(); c.stroke(); c.fillStyle = ink;
    for (let k = 0; k < 18; k++) { const a = k * 2.1, rr = r * .7 * ((k * 37) % 10) / 10; c.beginPath(); c.arc(tx + Math.cos(a) * rr, ty + Math.sin(a) * rr, r * .12, .3, 2.6); c.stroke(); }
    c.fillRect(tx - r * .06, ty + r * .8, r * .12, r * .6); };
  [[.08, .42, .16], [.26, .36, .2], [.9, .4, .17], [.72, .33, .14]].forEach(([u, v, r]) => tree(x + w * u, y + h * v, w * r * .5));
  c.lineWidth = 3; c.beginPath(); c.moveTo(x, y + h * .74); for (let k = 0; k <= 40; k++) c.lineTo(x + w * k / 40, y + h * (.74 + .015 * Math.sin(k * .8))); c.stroke();
  tree(x + w * .74, y + h * .62, w * .07);
  c.save(); c.translate(x + w * .55, y + h * .52); c.rotate(.3); c.fillStyle = '#efe6d3'; c.lineWidth = 3; drawBalloonOutline(c, 0, 0, h * .42, true);
  c.lineWidth = 1.4; for (let k = -3; k <= 3; k++) { c.beginPath(); c.moveTo(k * h * .055, -h * .26); c.quadraticCurveTo(k * h * .07, 0, k * h * .02, h * .25); c.stroke(); }
  c.fillStyle = ink; cipher(c, 0, -h * .08, h * .09); c.restore();
  for (let k = 0; k < 5; k++) for (let j = 0; j < 5 - k; j++) { c.beginPath(); c.arc(x + w * .22 + j * w * .03 + k * w * .015, y + h * .85 - k * h * .035, w * .014, 0, Math.PI * 2); c.stroke(); }   // la meule
  c.strokeRect(x + w * .36, y + h * .83, w * .06, h * .06); c.beginPath(); c.arc(x + w * .39, y + h * .83, w * .03, Math.PI, 0); c.stroke();    // la cage
  c.fillStyle = 'rgba(42,33,27,.3)'; c.beginPath(); c.ellipse(x + w * .57, y + h * .9, w * .18, h * .02, 0, 0, Math.PI * 2); c.fill();
  c.lineWidth = 2; c.strokeRect(x, y, w, h);
  c.restore();
}
popupBook({
  title: meta.titre, subtitle: meta.sousTitre,
  cloth: meta.livre.toile, gold: meta.livre.or, ground: '#cfc39a', emblem: emblemBalloon, frontispiece: engravePlan,
  epilogue: {
    title: 'Épilogue',
    text: `Huit minutes après le troisième coup de boîte, le Réveillon se pose dans le bois de Vaucresson, au carrefour Maréchal, à environ trois kilomètres et demi du château. Deux déchirures au sommet de l’enveloppe ont écourté le vol, monté à quelque cinq cents mètres.

Le mouton, le canard et le coq sont retrouvés vivants. Le coq a l’aile droite écorchée : les témoins disent que le mouton lui a donné un coup de patte avant le départ. Le roi leur offre une place à la Ménagerie de Versailles.

Neuf semaines plus tard, le 21 novembre 1783, Pilâtre de Rozier et le marquis d’Arlandes s’élèvent du château de la Muette : ce sont les premiers hommes à voler librement.`,
    caption: 'D’après le récit publié en 1784 dans « L’Art de voyager dans les airs, ou les ballons ».',
    illustration: engraveLanding,
  },
});

// ================================================================ le sol
groundPiece({ pts: symBlob(5.35, 3.6), color: '#93a35c', second: { pts: blob(-.35, -.55, 3.25, 3.05, 140, .55, 2.1), color: '#a59b86' } });
blockers.push({ x: 0, z: .2, r: .55 });                    // le théâtre
const inCourt = (x, z) => ((x + .35) / 3.0) ** 2 + ((z + .55) / 2.85) ** 2 < 1;
// pelouse déchirée enregistrée comme couche du sol (ce qui vient ensuite se pose dessus)
function lawn(pts, color, t0) {
  let y = G; for (const [x, z] of pts) y = Math.max(y, groundAt(x, z));
  const m = tornPiece(pts, color, .004); m.position.y = y + .0004; world.add(m);
  m.updateMatrixWorld(true); hillLayers.push({ pts, top: new THREE.Box3().setFromObject(m).max.y });
  dropIn(m, t0, .55, .5, .06); return m;
}
// bois de Vaucresson (une couche de carton, alimente groundAt)
contourHill(4.2, -.2, 2.0, 1, ['#56773d'], 6.3, { step: .02, stretch: .5 });
blockers.pop();                                              // on plante dans le bois
// parterre de gauche
lawn(blob(-3.95, -.3, 1.05, 1.55, 90, .6, 4), '#7c9a49', 6.45);
lawn(blob(-3.15, 2.25, .7, .55, 60, .6, 7), '#86a24e', 6.55);
lawn(blob(2.6, 2.55, .75, .45, 60, .6, 9), '#86a24e', 6.6);

// ---- la cour de marbre : soubassement et damier noir et blanc devant le corps central
{
  const g = group(), y0 = G + .0004;
  const plat = flatPiece(rect(-1.32, 1.86, 1.32, 2.46), '#d9d2c2', .012); plat.position.y = y0; g.add(plat);
  uvScale(4);
  for (let i = 0; i < 26; i++) for (let j = 0; j < 6; j++) {
    const x = -1.3 + i * .1, z = -2.44 + j * .1, m = flatPiece(rect(.004, .004, .096, .096), (i + j) % 2 ? '#2d2b2c' : '#f0ebe0', .0018, null, { cut: false });
    m.position.set(x, y0 + .0124, z + .1); g.add(m);
  }
  uvScale(1);
  bake(g); dropIn(g, 6.2, .5, .5, .04);
  hillLayers.push({ pts: [[-1.32, -2.46], [1.32, -2.46], [1.32, -1.86], [-1.32, -1.86]], top: y0 + .0142 });
}

// ---- le pavé de la cour : 1 900 pavés qui se posent en rayonnant depuis le théâtre
{
  const g = group(), cols = ['#c3baa6', '#aea592', '#cfc7b4', '#b7ad99', '#bdb39e'];
  const base = new THREE.ExtrudeGeometry(shapeOf([[-.018, -.012], [.018, -.012], [.0195, -.0105], [.0195, .0105], [.018, .012], [-.018, .012], [-.0195, .0105], [-.0195, -.0105]]), { depth: .0024, bevelEnabled: false });
  base.rotateX(-Math.PI / 2);
  const pts = [];
  for (let r = 0; r < 160; r++) for (let k = 0; k < 160; k++) {
    const z = -1.82 + r * .029, x = -3.4 + k * .0425 + (r % 2) * .021;
    if (!inCourt(x, z) || Math.hypot(x, z - .2) < .5 || groundAt(x, z) > G + .001) continue;
    pts.push([x, z, Math.hypot(x, z - .2)]);
  }
  pts.sort((a, b) => a[2] - b[2]);
  const mats = cols.map(c => paperMat(c));
  for (const [x, z] of pts) { const m = new THREE.Mesh(base, [mats[Math.floor(R(0, cols.length))]]); m.position.set(x + R(-.0015, .0015), G + .0003, z + R(-.001, .001)); m.rotation.y = R(-.05, .05); g.add(m); }
  for (const m of mats) m.userData.paper = true;
  const per = base.attributes.position.count, baked = bake(g), n = pts.length;
  const ell = []; for (let k = 0; k < 90; k++) { const a = k / 90 * Math.PI * 2; ell.push([-.35 + Math.cos(a) * 3.0, -.55 + Math.sin(a) * 2.85]); }
  hillLayers.push({ pts: ell, top: G + .0029 });
  onUpdate(t => { const k = Math.round(n * easeInOut(prog(t, 6.0, 8.2))); g.visible = k > 0; if (baked) baked.geometry.setDrawRange(0, k * per); });
}

// ================================================================ le ciel de septembre
const SKY = skyTheatre({
  t0: 6.8, skyGlow: .38, sky: ['#2c64a6', '#4a87c2', '#7fb0d6', '#bcd7e6', '#ebeee2'], ranges: ['#9db69a', '#86a287', '#6f8d75'], rangeH: [.32, .95],
  sun: { color: '#f6c75a', rays: '#eba045', pos: [-3.4, 2.5] }, clouds: 6, cloudCol: ['#f2f0e8', '#ffffff'],
});
// nuages de beau temps plus bas (dans le champ), et sans ombre portée sur la toile du ciel
world.children.filter(o => o.userData.onPanel && o !== SKY.sun).forEach((g, i) => {
  g.position.y = 1.75 + (i % 3) * .42 + R(-.1, .1);
  g.traverse(m => { if (m.isMesh) m.userData.noShadow = true; });
});

// ================================================================ le château : corps central et ailes (brique, pierre, ardoise, or)
const archShape = (cx, hw, y0, yc) => { const s = new THREE.Shape(); s.moveTo(cx - hw, y0); s.lineTo(cx + hw, y0); s.lineTo(cx + hw, yc); s.absarc(cx, yc, hw, 0, Math.PI, false); s.lineTo(cx - hw, y0); return s; };
// façade appliquée sur la face extérieure d'un mur à charnière (sous la pièce, y < 0) ; chaque rang de décor a sa couche
function facade(fold, W, H, bays, style = 'palace') {
  const lay = k => -(.0015 + k * .0011);
  const add = (shp, col, k) => { const p = flatPiece(shp, col, .0008, null, { cut: false }); p.position.y = lay(k); fold.add(p); };
  const bw = W / bays;
  for (let i = 0; i <= bays; i++) { const xb = -W / 2 + i * bw; add(rect(Math.max(-W / 2, xb - .011), .02, Math.min(W / 2, xb + .011), H * .9), STONE, 0); }   // chaînes d'angle
  add(rect(-W / 2, 0, W / 2, .02), shade(STONE, .9), 1);                                                                       // soubassement
  add(rect(-W / 2, H * .44, W / 2, H * .465), STONE, 1);                                                                     // bandeau
  add(rect(-W / 2, H * .9, W / 2, H), STONE, 1);                                                                             // corniche
  add(rect(-W / 2, H * .965, W / 2, H * .975), shade(STONE, .8), 2);
  const GILT = '#d9b04a';
  for (let x = -W / 2 + .008; x < W / 2 - .006; x += .022) add(rect(x, H * .9 - .012, x + .007, H * .9), shade(STONE, .8), 3);   // modillons
  for (let i = 0; i <= bays; i++) {                                                               // chapiteaux et trophées dorés
    const xb = -W / 2 + i * bw; if (Math.abs(xb) > W / 2 - .01) continue;
    add(rect(xb - .013, H * .868, xb + .013, H * .878), GILT, 1);
    if (style !== 'chapel') add(shapeOf([[xb - .012, H * .915], [xb + .012, H * .915], [xb + .016, H * .935], [xb + .006, H * .94], [xb, H * .955], [xb - .006, H * .94], [xb - .016, H * .935]]), GILT, 3);
  }
  if (style === 'chapel') {
    for (let i = 0; i < bays; i++) {
      const cx = -W / 2 + (i + .5) * bw, hw = Math.min(.04, bw * .3);
      add(archShape(cx, hw + .008, H * .12, H * .72), STONE, 0); add(archShape(cx, hw, H * .13, H * .72), GLASS, 2);
      add(rect(cx - .0018, H * .13, cx + .0018, H * .72 + hw), STONE, 3);
      for (const f of [.3, .48, .64]) add(rect(cx - hw, H * f, cx + hw, H * f + .003), STONE, 4);
      add(rect(cx - .007, H * .72 + hw - .004, cx + .007, H * .72 + hw + .014), GILT, 4);
    }
    return;
  }
  for (let i = 1; i < bays; i++) {                                                               // bustes sur consoles, entre les baies
    const xb = -W / 2 + i * bw, y0 = H * .5;
    add(shapeOf([[xb - .014, H * .468], [xb + .014, H * .468], [xb + .009, y0], [xb - .009, y0]]), shade(STONE, .86), 2);
    const head = []; for (let k = 0; k <= 12; k++) { const a = -Math.PI / 3 + k / 12 * (Math.PI * 5 / 3); head.push([xb + Math.cos(a) * .0095, y0 + .03 + Math.sin(a) * .0105]); }
    const b = flatPiece(shapeOf([[xb - .014, y0], [xb + .014, y0], [xb + .012, y0 + .012], [xb + .0045, y0 + .017], ...head, [xb - .0045, y0 + .017], [xb - .012, y0 + .012]]), '#f4f0e6', .006, null, { cut: false });
    b.position.y = lay(3) - .003; fold.add(b);
  }
  for (let i = 0; i < bays; i++) {
    const cx = -W / 2 + (i + .5) * bw, hw = Math.min(.03, bw * .26);
    add(rect(cx - hw - .004, H * .505, cx + hw + .004, H * .511), GILT, 3);                      // balcon de fer doré
    add(rect(cx - hw - .004, H * .556, cx + hw + .004, H * .562), GILT, 3);
    for (let k = 0; k <= 6; k++) { const sx = cx - hw + k * hw / 3; add(rect(sx - .001, H * .511, sx + .001, H * .556), k % 2 ? '#2a2a30' : GILT, 3); }
    add(archShape(cx, hw + .007, .028, H * .33), STONE, 0);                                     // rez-de-chaussée en arcade
    add(archShape(cx, hw, .034, H * .33), GLASS, 1);
    add(rect(cx - .0018, .034, cx + .0018, H * .33 + hw), STONE, 2);
    add(rect(cx - hw, H * .2, cx + hw, H * .2 + .003), STONE, 2);
    add(shapeOf([[cx - .008, H * .33 + hw - .004], [cx + .008, H * .33 + hw - .004], [cx + .006, H * .33 + hw + .014], [cx - .006, H * .33 + hw + .014]]), GILT, 3);    // mascaron doré
    add(rect(cx - hw - .006, H * .5, cx + hw + .006, H * .82), STONE, 0);                        // étage noble
    add(rect(cx - hw + .001, H * .51, cx + hw - .001, H * .81), GLASS, 1);
    add(rect(cx - .0018, H * .51, cx + .0018, H * .81), STONE, 2);
    for (const f of [.6, .7]) add(rect(cx - hw + .001, H * f, cx + hw - .001, H * f + .003), STONE, 2);
    add(rect(cx - hw - .01, H * .835, cx + hw + .01, H * .855), STONE, 1);                       // larmier
    add(shapeOf([[cx - .016, H * .86], [cx + .016, H * .86], [cx, H * .885]]), '#d6c79f', 2);
    for (let k = 0; k < 4; k++) add(rect(cx + hw + .008, .03 + k * H * .085, cx + hw + .012, .03 + k * H * .085 + .003), shade(STONE, .85), 2);   // refends
  }
}
function palaceBlock({ x, z, w, d, h, rot = 0, t0, bays, sideBays = 2, roofH = .25, balcony = false, clock = false, wall = BRICK, style = 'palace', gable = false }) {
  const g = group(); g.position.set(x, G, z); g.rotation.y = rot;
  const c = Math.cos(rot), s = Math.sin(rot);
  for (let u = -w / 2; u <= w / 2 + 1e-6; u += d * .8) blockers.push({ x: x + u * c, z: z - u * s, r: d * .75 });
  g.add(flatPiece(rect(-w / 2, -d / 2, w / 2, d / 2), '#9c917e', .004));
  const walls = [], th = .012, m = .0008;
  for (const sg of [1, -1]) {
    const f = makeHinge(g, 0, 0, sg * d / 2, 0, sg);
    f.add(flatPiece(rect(-w / 2 + m, 0, w / 2 - m, h), wall, th)); facade(f, w - 2 * m, h, bays, style); walls.push(f);
  }
  for (const sg of [1, -1]) {
    const f = makeHinge(g, sg * w / 2, 0, 0, sg, 0);
    f.add(flatPiece(rect(-d / 2 + th + m, 0, d / 2 - th - m, h), wall, th)); facade(f, d - 2 * th - 2 * m, h, sideBays, style === 'chapel' ? 'plain' : style); walls.push(f);
  }
  walls.forEach(f => bake(f));
  // toit à la Mansart : brisis et terrasson d'ardoise, balustrade, lucarnes, cheminées, crête dorée
  const roof = new THREE.Group(); roof.position.y = h; g.add(roof);
  const prof = shapeOf(gable ? [[d / 2 - .02, 0], [.012, roofH], [-.012, roofH], [-d / 2 + .02, 0]] : [[d / 2 - .02, 0], [d / 2 - .075, .15], [.05, roofH], [-.05, roofH], [-d / 2 + .075, .15], [-d / 2 + .02, 0]]);
  const rm = cardPiece(prof, SLATE, w - .01); rm.rotation.y = -Math.PI / 2; roof.add(rm);
  uvScale(5);
  for (const sg of [1, -1]) {                                                                   // filets de plomb sur les arêtes
    if (gable) break;
    const lead = cardPiece(rect(-w / 2 + .004, 0, w / 2 - .004, .007), '#7d8698', .004); lead.position.set(0, .147, sg * (d / 2 - .074)); roof.add(lead);
  }
  const bal = new THREE.Group(); bal.position.z = d / 2 - .006; roof.add(bal);
  bal.add(cardPiece(rect(-w / 2, .034, w / 2, .042), STONE, .008));
  bal.add(cardPiece(rect(-w / 2, 0, w / 2, .007), STONE, .01));
  const bw = w / bays;
  for (let i = 0; i <= bays; i++) {
    const xb = -w / 2 + i * bw;
    const ped = cardPiece(rect(xb - .009, 0, xb + .009, .046), STONE, .014); bal.add(ped);
    if (i % 2 === 0) { bal.add(cardPiece(shapeOf([[-.006, 0], [.006, 0], [.005, .022], [.009, .03], [.006, .032], [.004, .036], [.0045, .041], [.002, .045], [-.002, .045], [-.0045, .041], [-.004, .036], [-.008, .027], [-.005, .022]].map(([a, b2]) => [xb + a, .046 + b2])), '#f1ece2', .012)); continue; }   // statue
    const vase = cardPiece(shapeOf([[xb - .006, .046], [xb + .006, .046], [xb + .004, .052], [xb + .009, .062], [xb + .005, .072], [xb + .002, .074], [xb + .002, .079], [xb - .002, .079], [xb - .002, .074], [xb - .005, .072], [xb - .009, .062], [xb - .004, .052]]), '#d8c08a', .01);
    bal.add(vase);
    if (i < bays) for (let k = 1; k < 6; k++) { const bx = xb + k * bw / 6; bal.add(cardPiece(shapeOf([[bx - .0025, .007], [bx + .0025, .007], [bx + .0018, .012], [bx + .0035, .02], [bx + .0018, .03], [bx + .0026, .034], [bx - .0026, .034], [bx - .0018, .03], [bx - .0035, .02], [bx - .0018, .012]]), STONE, .005)); }
  }
  for (let i = 0; i < bays; i++) {
    const cx = -w / 2 + (i + .5) * bw;
    if (clock && Math.abs(cx) < .15) continue;
    if (gable) break;
    const dm = new THREE.Group(); dm.position.set(cx, .052, d / 2 - .036); roof.add(dm);
    if (i % 2 === 0) {
      dm.add(cardPiece(shapeOf([[-.022, 0], [.022, 0], [.022, .055], [.026, .055], [0, .078], [-.026, .055], [-.022, .055]]), STONE, .03));
      const gl = cardPiece(archShape(0, .013, .006, .04), GLASS, .0008, null, { cut: false }); gl.position.z = .0154; dm.add(gl);
      const gl2 = cardPiece(rect(-.0015, .006, .0015, .052), STONE, .0008, null, { cut: false }); gl2.position.z = .0164; dm.add(gl2);
      const fin = cardPiece(shapeOf([[-.004, .076], [.004, .076], [.006, .084], [0, .096], [-.006, .084]]), '#d9b04a', .006); dm.add(fin);
    } else {
      dm.add(cardPiece(circle(.021, 0, .035), STONE, .03));
      const gl = cardPiece(circle(.012, 0, .035), GLASS, .0008, null, { cut: false }); gl.position.z = .0154; dm.add(gl);
      const gar = []; for (let k = 0; k <= 10; k++) { const a = Math.PI * (1 - k / 10); gar.push([Math.cos(a) * .026, .035 + Math.sin(a) * .026]); } for (let k = 10; k >= 0; k--) { const a = Math.PI * (1 - k / 10); gar.push([Math.cos(a) * .021, .035 + Math.sin(a) * .021 + (k % 2 ? .002 : 0)]); }
      const gg = cardPiece(shapeOf(gar), '#d9b04a', .0012, null, { cut: false }); gg.position.z = .0156; dm.add(gg);
    }
    const fl = cardPiece(shapeOf([[-.008, 0], [.008, 0], [.004, .008], [.006, .016], [0, .024], [-.006, .016], [-.004, .008]]), '#d9b04a', .004); fl.position.set(cx, .15, d / 2 - .07); roof.add(fl);   // plomb doré
  }
  if (clock) {                                                                                  // fronton de l'horloge
    const fr = new THREE.Group(); fr.position.set(0, .03, d / 2 - .03); roof.add(fr);
    fr.add(cardPiece(shapeOf([[-.15, 0], [.15, 0], [.15, .13], [.11, .13], [0, .2], [-.11, .13], [-.15, .13]]), STONE, .03));
    const face = cardPiece(circle(.045, 0, .085), '#e8d28a', .0012, null, { cut: false }); face.position.z = .0156; fr.add(face);
    const dial = cardPiece(circle(.033, 0, .085), '#f4eee0', .0012, null, { cut: false }); dial.position.z = .0168; fr.add(dial);
    for (let k = 0; k < 12; k++) { const mk = cardPiece(rect(-.0012, .026, .0012, .031), INKB, .0008, null, { cut: false }); const hold = new THREE.Group(); hold.position.set(0, .085, .0184); hold.rotation.z = k / 12 * Math.PI * 2; hold.add(mk); fr.add(hold); }
    const hand = cardPiece(rect(-.0015, 0, .0015, .024), INKB, .0008, null, { cut: false }); hand.position.set(0, .085, .019); hand.rotation.z = -.05; fr.add(hand);   // une heure moins quatre
    const hand2 = cardPiece(rect(-.002, 0, .002, .017), INKB, .0008, null, { cut: false }); hand2.position.set(0, .085, .0198); hand2.rotation.z = -.5; fr.add(hand2);
    for (const sx of [-1, 1]) { const st = cardPiece(shapeOf([[-.012, .13], [.012, .13], [.01, .17], [.004, .19], [-.006, .185], [-.011, .16]]), '#d8c08a', .02); st.position.x = sx * .125; fr.add(st); }   // Mars et Hercule
  }
  const nCh = gable ? 0 : Math.max(2, Math.round(w / .5));
  for (const sx of [-1, 1]) { const ep = cardPiece(shapeOf([[-.005, 0], [.005, 0], [.003, .012], [.009, .022], [.004, .034], [.002, .05], [-.002, .05], [-.004, .034], [-.009, .022], [-.003, .012]]), '#d9b04a', .008); ep.position.set(sx * (w / 2 - .06), roofH, 0); roof.add(ep); }   // épis de faîtage dorés
  for (let k = 0; k < nCh; k++) {
    const cx = -w / 2 + (k + .5) * w / nCh + R(-.05, .05);
    if (gable) break;
    const ch = new THREE.Mesh(new THREE.BoxGeometry(.05, .11, .03), paperMat(BRICK)); ch.position.set(cx, roofH + .03, R(-.06, .06)); roof.add(ch);
    for (const yb of [roofH + .005, roofH + .06]) { const band = new THREE.Mesh(new THREE.BoxGeometry(.054, .007, .034), paperMat(STONE)); band.position.set(cx, yb, ch.position.z); roof.add(band); }
    const cap = new THREE.Mesh(new THREE.BoxGeometry(.058, .008, .038), paperMat(STONE)); cap.position.set(cx, roofH + .089, ch.position.z); roof.add(cap);
    roof.userData['ch' + k] = [cx, roofH + .095, ch.position.z];
  }
  uvScale(1);
  bake(roof);
  // crête de plomb doré au faîte
  const crestPts = [[-w / 2 + .03, 0]]; const nC = Math.round(w / .035);
  for (let k = 0; k <= nC; k++) { const xx = -w / 2 + .03 + k * (w - .06) / nC; crestPts.push([xx, .006], [xx + .006, .02 + (k % 3 === 0 ? .016 : 0)], [xx + .012, .006]); }
  crestPts.push([w / 2 - .03, 0]);
  const crest = cardPiece(shapeOf(crestPts), GOLD, .004, foilMat(GOLD, { metal: .75, rough: .32 }), { cut: false }); crest.position.y = h + roofH; g.add(crest);
  // balcon de la chambre du roi : colonnes de marbre rouge, chapiteaux dorés, garde-corps doré
  let balc = null;
  if (balcony) {
    balc = new THREE.Group(); balc.position.z = d / 2; g.add(balc);
    uvScale(4);
    const slab = flatPiece(rect(-.16, -.075, .16, 0), STONE, .012); slab.position.y = h * .46; balc.add(slab);
    for (const cx of [-.13, -.08, .08, .13]) { rod(balc, [cx, 0, .055], [cx, h * .45, .055], .0085, MARBLE); const cap = new THREE.Mesh(new THREE.BoxGeometry(.022, .01, .022), paperMat('#d9b04a')); cap.position.set(cx, h * .455, .055); balc.add(cap); const bs = new THREE.Mesh(new THREE.BoxGeometry(.02, .012, .02), paperMat(STONE)); bs.position.set(cx, .006, .055); balc.add(bs); }
    rod(balc, [-.16, h * .46 + .05, .072], [.16, h * .46 + .05, .072], .0028, '#d9b04a');
    for (let k = 0; k <= 16; k++) rod(balc, [-.155 + k * .019, h * .46 + .012, .072], [-.155 + k * .019, h * .46 + .05, .072], .0013, '#d9b04a');
    uvScale(1);
    bake(balc);
  }
  dropIn(g, t0 - .7, .6, .8, .08);
  onUpdate(t => {
    walls.forEach((f, i) => f.rotation.x = Math.PI / 2 * spring(life(t, t0 + i * .14, t0 + .85 + i * .14), 6, 9));
    const rp = life(t, t0 + 1.2, t0 + 1.8); roof.visible = rp > 0; roof.position.y = h + .7 * (1 - easeOut(rp));
    const cp = life(t, t0 + 1.85, t0 + 2.3); crest.visible = cp > 0; crest.scale.y = Math.max(.01, spring(cp));
    if (balc) { const bp = life(t, t0 + 1.5, t0 + 2.0); balc.visible = bp > 0; balc.scale.y = Math.max(.01, spring(bp)); }
  });
  // sommet de cheminée k en coordonnées monde
  const chimney = k => { const v = V3(...roof.userData['ch' + k]); v.y += h; v.applyAxisAngle(V3(0, 1, 0), rot); return v.add(V3(x, G, z)); };
  return { g, chimney, nCh };
}
const corps = palaceBlock({ x: 0, z: -2.76, w: 2.7, d: .5, h: .6, t0: 7.0, bays: 13, balcony: true, clock: true, roofH: .27 });
const aileG = palaceBlock({ x: -1.56, z: -1.72, w: 1.48, d: .42, h: .54, rot: Math.PI / 2, t0: 7.7, bays: 7, roofH: .23 });
const aileD = palaceBlock({ x: 1.56, z: -1.72, w: 1.48, d: .42, h: .54, rot: -Math.PI / 2, t0: 8.1, bays: 7, roofH: .23 });
// la grille royale : fer et or, entre les ailes, portail au soleil couronné
{
  const zg = -1.02, half = 1.33, hold = group(); hold.position.set(0, G + .003, zg);
  const card = new THREE.Group(); hold.add(card);
  const IRON = '#25252b', GILT = '#d9b04a';
  uvScale(5);
  card.add(cardPiece(rect(-half, 0, half, .018), STONE, .03));                                  // mur bahut
  for (const px of [-half + .02, -.17, .17, half - .02]) {
    card.add(cardPiece(rect(px - .022, .018, px + .022, .17), STONE, .044));
    card.add(cardPiece(rect(px - .027, .17, px + .027, .182), STONE, .05));
    card.add(cardPiece(shapeOf([[-.014, 0], [.014, 0], [.01, .02], [.016, .034], [.006, .05], [.008, .062], [-.004, .07], [-.012, .052], [-.008, .03]].map(([a, b]) => [px + a, .182 + b])), '#efe9dc', .03));   // groupe sculpté
  }
  for (let x = -half + .05; x < half - .04; x += .017) {
    const gate = Math.abs(x) < .15; if (Math.abs(Math.abs(x) - .17) < .03) continue;
    const top = gate ? .2 - .03 * (Math.abs(x) / .15) ** 2 : .13;
    card.add(cardPiece(rect(x - .0013, .018, x + .0013, top), IRON, .003));
    const tip = cardPiece(shapeOf([[x - .004, top], [x + .004, top], [x, top + .014]]), GILT, .004); card.add(tip);
  }
  for (const y of [.035, .11]) { for (const [a, b] of [[-half + .045, -.2], [.2, half - .045]]) { const r2 = cardPiece(rect(a, y, b, y + .005), IRON, .0045); card.add(r2); } }
  for (const y of [.035, .12]) card.add(cardPiece(rect(-.15, y, .15, y + .006), GILT, .0045));
  const sun = []; for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2, r = k % 2 ? .02 : .036; sun.push([Math.cos(a) * r, .24 + Math.sin(a) * r]); }
  card.add(cardPiece(shapeOf(sun), GILT, .006));
  card.add(cardPiece(shapeOf([[-.03, .27], [.03, .27], [.034, .29], [.018, .284], [.01, .3], [0, .29], [-.01, .3], [-.018, .284], [-.034, .29]]), GILT, .006));   // couronne
  uvScale(1); bake(card);
  onUpdate(t => { const p = life(t, 9.3, 10.1); hold.visible = p > 0; card.rotation.x = -Math.PI / 2 * (1 - spring(p, 4.5, 10)); });
}
// ailes des ministres, plus loin (patrons pliés ordinaires)
foldHouse({ x: -2.85, z: -2.55, w: .9, d: .34, h: .3, rh: .16, wall: '#c06b4c', roof: SLATE, rot: -.08, t0: 8.6, round: false, door: '#4a3a32' });
foldHouse({ x: 3.05, z: -2.5, w: .8, d: .34, h: .3, rh: .16, wall: '#c06b4c', roof: SLATE, rot: .08, t0: 8.8, round: false, door: '#4a3a32' });
// la chapelle royale, pierre blanche et haut comble d'ardoise à crête dorée, qui domine les toits (comme sur l'estampe)
palaceBlock({ x: 2.55, z: -3.55, w: .95, d: .32, h: .62, rot: 0, t0: 9.0, bays: 5, sideBays: 1, roofH: .4, wall: '#e8dfca', style: 'chapel', gable: true });
paperSmoke(t => corps.chimney(0), { t0: 10.0, count: 6, rise: .5, size: .026, color: '#e7e3da', cycles: 7, drift: [.25, .05] });
paperSmoke(t => aileD.chimney(1), { t0: 10.4, count: 5, rise: .45, size: .022, color: '#e7e3da', cycles: 6, drift: [.25, .05] });

// ================================================================ le bois de Vaucresson et le carrefour Maréchal
const WOOD_TOP = groundAt(4.2, -.2);
const CR = [4.02, .55];                                     // carrefour Maréchal
const roadA = ribbon([[3.7, -1.5], [3.8, -.55], [CR[0], CR[1]], [4.35, 1.2], [4.42, 1.5]], { width: () => .07, color: '#cbb487', t0: 8.4, t1: 9.6, y: WOOD_TOP + .0004 + .0024, thick: .006 });
const roadB = ribbon([[3.52, 1.0], [3.7, .85], [CR[0], CR[1]], [4.6, .05], [4.98, -.4]], { width: () => .06, color: '#d2bc90', t0: 8.8, t1: 9.9, y: WOOD_TOP + .0016 + .0024, thick: .006 });
const onRoad = (x, z, m = .08) => roadA.dist(x, z) < m || roadB.dist(x, z) < m;

// ================================================================ le théâtre octogone
const SX = 0, SZ = .2, DECK = .2, R8 = .46, HOLE = .15, AP = R8 * Math.cos(Math.PI / 8);
const stage = group(); stage.position.set(SX, G, SZ);
const TENT = '#a3343a', TENT2 = '#7f2730';
{
  uvScale(4);
  const posts = group(stage);
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + Math.PI / 8; rod(posts, [Math.cos(a) * R8 * .97, 0, Math.sin(a) * R8 * .97], [Math.cos(a) * R8 * .97, DECK - .012, Math.sin(a) * R8 * .97], .009, '#8b6a47'); }
  bake(posts);
  onUpdate(t => { const p = life(t, 9.8, 10.3); posts.visible = p > 0; posts.scale.y = Math.max(.01, spring(p, 5, 12)); });
  // plancher : octogone percé, lames et joints
  const deck = group(stage); deck.position.y = DECK - .012;
  const oct = []; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + Math.PI / 8; oct.push([Math.cos(a) * R8, Math.sin(a) * R8]); }
  const sh = shapeXZ(oct), hole = []; for (let k = 0; k < 40; k++) { const a = k / 40 * Math.PI * 2; hole.push(new THREE.Vector2(Math.cos(a) * HOLE, -Math.sin(a) * HOLE)); }
  sh.holes.push(new THREE.Path(hole));
  deck.add(flatPiece(sh, '#b48e5f', .012));
  const hwAt = z => Math.min(AP, AP * Math.SQRT2 - Math.abs(z)) - .012;
  for (let z = -AP + .03; z < AP - .02; z += .042) {
    const hw = hwAt(z), segs = Math.abs(z) < HOLE + .01 ? [[-hw, -Math.sqrt(Math.max(0, (HOLE + .01) ** 2 - z * z))], [Math.sqrt(Math.max(0, (HOLE + .01) ** 2 - z * z)), hw]] : [[-hw, hw]];
    for (const [a, b] of segs) if (b - a > .02) { const l = flatPiece(rect(a, -.0012, b, .0012), '#8a6a45', .0008, null, { cut: false }); l.position.set(0, .0124, z); deck.add(l); }
  }
  bake(deck); dropIn(deck, 10.3, .55, .7, .05);
  // tentures cramoisies qui se rabattent sur sept côtés (le devant reste ouvert sur le feu)
  const side = 2 * R8 * Math.sin(Math.PI / 8) - .01;
  for (let k = 0; k < 8; k++) {
    const th = k * Math.PI / 4, nx = Math.cos(th), nz = Math.sin(th);
    const pg = new THREE.Group(); pg.position.set(nx * (AP + .004), DECK - .012, nz * (AP + .004)); pg.rotation.y = Math.atan2(nx, nz); stage.add(pg);
    const panel = new THREE.Group(); pg.add(panel);
    const front = k === 2;
    const hgt = front ? .05 : DECK - .014;
    panel.add(cardPiece(rect(-side / 2, -hgt, side / 2, 0), TENT, .004));
    for (let j = 0; j < 6 && !front; j++) { const px = -side / 2 + (j + .5) * side / 6; const pl = cardPiece(rect(px - .007, -hgt + .006, px + .007, -.03), shade(TENT, .82), .0008, null, { cut: false }); pl.position.z = .0026; panel.add(pl); }   // plis
    const val = []; const n = 7; val.push([-side / 2, 0]); for (let j = 0; j <= n * 4; j++) { const u = j / (n * 4), xx = -side / 2 + u * side; val.push([xx, -.022 - .012 * Math.abs(Math.sin(u * n * Math.PI))]); } val.push([side / 2, 0]);
    const vm = cardPiece(shapeOf(val), TENT2, .0012, null, { cut: false }); vm.position.z = .0028; panel.add(vm);
    const fr = []; for (let j = 0; j <= n * 4; j++) { const u = j / (n * 4), xx = -side / 2 + u * side; fr.push([xx, -.024 - .012 * Math.abs(Math.sin(u * n * Math.PI)) + (j % 2 ? -.004 : 0)]); }
    const frShape = shapeOf([...fr, ...fr.slice().reverse().map(([a, b]) => [a, b + .005])]);
    const fm = cardPiece(frShape, GOLD, .001, null, { cut: false }); fm.position.z = .0042; panel.add(fm);
    const gal = cardPiece(rect(-side / 2, -.006, side / 2, 0), GOLD, .001, null, { cut: false }); gal.position.z = .0042; panel.add(gal);
    bake(panel);
    const t0 = 10.7 + k * .08;
    onUpdate(t => { const p = life(t, t0, t0 + .6); pg.visible = p > 0; panel.rotation.x = -Math.PI / 2 * (1 - spring(p, 4.5, 10)); });
  }
  // entonnoir de toile peinte, du plancher jusqu'au pavé, ouvert devant pour le feu
  const fun = new THREE.Mesh(new THREE.CylinderGeometry(HOLE * .92, HOLE * .82, DECK - .012, 20, 1, true, .7, Math.PI * 2 - 1.4), paperMat('#d8c9a2'));
  fun.position.y = (DECK - .012) / 2; stage.add(fun);
  const funR = new THREE.Mesh(new THREE.TorusGeometry(HOLE * .82, .004, 6, 30, Math.PI * 2 - 1.4), paperMat('#9c7d55')); funR.rotation.set(Math.PI / 2, 0, Math.PI / 2 + .7); funR.position.y = .004; stage.add(funR);
  onUpdate(t => { const p = life(t, 10.5, 11.0); fun.visible = funR.visible = p > 0; fun.scale.y = Math.max(.01, spring(p)); });
  // réchaud de fer à claire-voie, posé sur le pavé
  const rch = group(stage);
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; rod(rch, [Math.cos(a) * .045, .012, Math.sin(a) * .045], [Math.cos(a) * .05, .085, Math.sin(a) * .05], .0028, '#3b3735'); }
  for (const y of [.02, .05, .083]) { const tr = new THREE.Mesh(new THREE.TorusGeometry(.046 + y * .05, .0035, 6, 28), paperMat('#4a4542')); tr.rotation.x = Math.PI / 2; tr.position.y = y; rch.add(tr); }
  for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2; rod(rch, [Math.cos(a) * .045, .012, Math.sin(a) * .045], [Math.cos(a) * .06, 0, Math.sin(a) * .06], .004, '#3b3735'); }
  for (let k = 0; k < 4; k++) { const s = new THREE.Mesh(crumpleGeo(k), paperMat('#d9b45a', { flatShading: true })); s.scale.setScalar(.026); s.position.set(R(-.015, .015), .05 + k * .008, R(-.015, .015)); rch.add(s); }   // paille
  uvScale(1);
  bake(rch); dropIn(rch, 10.9, .45, .5, .03);
}
// flammes de papier (cartes crantées orange et jaune) et lueur
const FIRE = { on: 15.15, off: 21.6 };
const flames = group(); flames.position.set(SX, G + .07, SZ);
{
  const fm = c => paperMat(c, { emissive: new THREE.Color(c), emissiveIntensity: .9 });
  [['#e8742a', .11, 0], ['#f2a83a', .085, 1.1], ['#f7d35a', .06, 2.2], ['#e8742a', .095, .5]].forEach(([c, hh, a], i) => {
    const pts = [[-.035, 0], ...zigzag(-.035, .035, hh * .55, hh * .4, 6).map(([x, y]) => [x, y + (Math.abs(x) < .012 ? hh * .35 : 0)]), [.035, 0]];
    const f = cardPiece(shapeOf(pts), c, .002, fm(c), { cut: false }); f.rotation.y = a; f.userData.noShadow = true; flames.add(f);
  });
}
const glow = new THREE.PointLight(0xff9a40, 0, 1.4, 2); glow.position.set(SX, G + .14, SZ + .05); world.add(glow);
const fireK = t => prog(t, FIRE.on, FIRE.on + .5) * (1 - prog(t, FIRE.off, FIRE.off + 1.2));
onUpdate(t => {
  const k = fireK(t), ts = step12(t); flames.visible = k > .01;
  flames.children.forEach((f, i) => { f.scale.set(1, Math.max(.05, k * (.75 + .3 * osc(ts, 9 + i * 2, i))), 1); f.rotation.y = i * 1.1 + .15 * osc(ts, 5, i); });
  glow.intensity = k * (1.6 + .5 * osc(ts, 11));
});
paperSmoke(t => V3(SX, G + .09, SZ + .2), { t0: 14.0, count: 5, rise: .12, size: .018, color: '#d9d3c6', cycles: 14, drift: [0, .32], on: fireK });

// ---- les deux mâts et leurs haubans
const MH = 1.62, MAST = [[SX - .64, SZ - .02], [SX + .64, SZ - .02]];
MAST.forEach(([mx, mz], i) => {
  const mg = group(); mg.position.set(mx, G, mz);
  uvScale(4);
  rod(mg, [0, 0, 0], [0, MH, 0], .011, '#8a6a48');
  rod(mg, [-.06 * Math.sign(mx), MH - .04, 0], [.07 * Math.sign(-mx) * -1, MH - .04, 0], .005, '#8a6a48');
  const pul = new THREE.Mesh(new THREE.CylinderGeometry(.014, .014, .01, 16), paperMat('#6b5038')); pul.rotation.x = Math.PI / 2; pul.position.set(-Math.sign(mx) * .02, MH - .015, 0); mg.add(pul);
  for (const [dx, dz] of [[Math.sign(mx) * .45, -.3], [Math.sign(mx) * .45, .3], [0, -.5]]) rod(mg, [0, MH - .05, 0], [dx, .004, dz], .0012, '#cdb98f');
  const base = new THREE.Mesh(new THREE.BoxGeometry(.05, .02, .05), paperMat('#6b5038')); base.position.y = .01; mg.add(base);
  uvScale(1);
  bake(mg);
  const t0 = 10.6 + i * .2;
  onUpdate(t => { const p = life(t, t0, t0 + .7); mg.visible = p > 0; mg.scale.y = Math.max(.01, spring(p, 4.5, 10)); });
});
blockers.push({ x: MAST[0][0], z: MAST[0][1], r: .2 }, { x: MAST[1][0], z: MAST[1][1], r: .2 });

// ================================================================ la montgolfière « Réveillon »
const H = 1.1;
const profile = new THREE.SplineCurve([[.13, 0], [.135, .05], [.17, .13], [.235, .25], [.305, .37], [.37, .5], [.41, .62], [.425, .72], [.413, .82], [.378, .91], [.318, .99], [.23, 1.05], [.12, 1.088], [.001, 1.1]].map(([r, y]) => new THREE.Vector2(r, y))).getSpacedPoints(44);
function envelopeTexture() {
  const S = 1024, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d');
  const NG = 16, gw = S / NG, Y = v => (1 - v) * S;
  c.fillStyle = AZUR; c.fillRect(0, 0, S, S);
  for (let i = 0; i < NG; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,20,.05)'; c.fillRect(i * gw, 0, gw, S); }
  c.fillStyle = c.strokeStyle = GOLD;
  c.fillRect(0, 0, S, Y(.965));                                                                 // calotte dorée
  c.fillRect(0, Y(.925), S, 10); c.fillRect(0, Y(.905), S, 4);
  for (let i = 0; i < NG * 2; i++) { const x = (i + .5) * gw / 2; c.beginPath(); c.arc(x, Y(.94), 7, 0, Math.PI * 2); c.fill(); }   // perles
  for (let i = 0; i < NG; i++) {                                                                // médaillons au chiffre du roi
    const x = (i + .5) * gw, y = Y(.68);
    c.lineWidth = 4; c.beginPath(); c.ellipse(x, y, gw * .36, gw * .62, 0, 0, Math.PI * 2); c.stroke();
    c.lineWidth = 2; c.beginPath(); c.ellipse(x, y, gw * .3, gw * .54, 0, 0, Math.PI * 2); c.stroke();
    c.save(); c.translate(x, y); c.scale(1, 1.7); cipher(c, 0, 0, gw * .34); c.restore();
    for (const s of [-1, 1]) for (let k = 0; k < 5; k++) { c.beginPath(); c.ellipse(x + s * gw * .4, y + gw * (.45 - k * .2), 4, 9, s * .5, 0, Math.PI * 2); c.fill(); }   // palmes
    c.beginPath(); c.moveTo(x - 12, y - gw * .62); c.lineTo(x - 8, y - gw * .78); c.lineTo(x, y - gw * .68); c.lineTo(x + 8, y - gw * .78); c.lineTo(x + 12, y - gw * .62); c.closePath(); c.fill();   // couronne
  }
  c.fillRect(0, Y(.53), S, 12); c.fillRect(0, Y(.505), S, 4);                                     // ceinture d'or
  c.lineWidth = 5; for (let i = 0; i < NG; i++) { c.beginPath(); c.moveTo(i * gw, Y(.5)); c.quadraticCurveTo((i + .5) * gw, Y(.42), (i + 1) * gw, Y(.5)); c.stroke(); }   // guirlandes
  for (let i = 0; i < NG; i++) { const x = i * gw; c.beginPath(); c.moveTo(x, Y(.5)); c.lineTo(x, Y(.4)); c.stroke(); c.beginPath(); c.arc(x, Y(.39), 7, 0, Math.PI * 2); c.fill(); }   // glands
  for (let i = 0; i < NG; i++) {                                                                // rinceaux verticaux du cône
    const x = (i + .5) * gw; c.lineWidth = 3;
    c.beginPath(); for (let k = 0; k <= 30; k++) { const v = .14 + k / 30 * .22; c.lineTo(x + Math.sin(k * .9) * 10, Y(v)); } c.stroke();
    for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(x + (k % 2 ? 12 : -12), Y(.17 + k * .05), 6, 0, Math.PI * 2); c.fill(); }
  }
  c.fillRect(0, Y(.115), S, S - Y(.115));                                                       // pavillon d'or
  c.fillStyle = AZUR; for (let i = 0; i < NG * 2; i++) { const x = (i + .5) * gw / 2; c.beginPath(); c.moveTo(x - 14, Y(.115) - 1); c.lineTo(x + 14, Y(.115) - 1); c.lineTo(x, Y(.085)); c.closePath(); c.fill(); }   // lambrequins
  c.fillStyle = '#8a6420'; for (let i = 0; i < NG * 3; i++) c.fillRect(i * gw / 3, Y(.03), 3, S - Y(.03));                // franges
  c.strokeStyle = 'rgba(15,25,50,.55)'; c.lineWidth = 3; for (let i = 0; i <= NG; i++) { c.beginPath(); c.moveTo(i * gw, 0); c.lineTo(i * gw, S); c.stroke(); }   // coutures des fuseaux
  c.globalCompositeOperation = 'multiply'; for (let y = 0; y < S; y += 256) for (let x = 0; x < S; x += 256) c.drawImage(TEX.albedoCanvas, x, y, 256, 256);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; return tx;
}
const nrm = TEX.normal.clone(); nrm.repeat.set(10, 7); nrm.wrapS = nrm.wrapT = THREE.RepeatWrapping; nrm.needsUpdate = true;
const envMat = new THREE.MeshPhysicalMaterial({ map: envelopeTexture(), normalMap: nrm, normalScale: new THREE.Vector2(.7, .7), roughness: .86, sheen: .35, sheenColor: new THREE.Color(0xfff2d8), flatShading: true, side: THREE.DoubleSide });
const envGeo = new THREE.LatheGeometry(profile, 16);
const envPos = envGeo.attributes.position, env0 = [];
for (let i = 0; i < envPos.count; i++) { const x = envPos.getX(i), y = envPos.getY(i), z = envPos.getZ(i); env0.push([Math.hypot(x, z), Math.atan2(x, z), y]); }
const bal = group(); bal.rotation.order = 'ZYX';
const envelope = new THREE.Mesh(envGeo, envMat); envelope.castShadow = true; bal.add(envelope);
const collar = new THREE.Mesh(new THREE.TorusGeometry(.132, .007, 6, 32), paperMat('#b88a38')); collar.rotation.x = Math.PI / 2; collar.position.y = .004; bal.add(collar);
const crown = new THREE.Mesh(new THREE.CylinderGeometry(.045, .05, .012, 20), paperMat('#c99a3c')); bal.add(crown);
let lastShape = '';
function shapeEnvelope(e, wob) {                       // e : 0 = tas de toile sur le plancher, 1 = gonflé ; wob : plis de l'affaissement
  const key = e.toFixed(4) + wob.toFixed(3); if (key === lastShape) return; lastShape = key;
  const hs = lerp(.2, 1, e), wr = (1 - e) * 1.1 + wob;
  for (let i = 0; i < envPos.count; i++) {
    const [r0, ph, y0] = env0[i], yn = y0 / H, edge = smooth(clamp(yn * 5));
    const rr = r0 * lerp(.92, 1, e) * (1 + edge * wr * (.14 * Math.sin(ph * 6 + yn * 11) + .06 * Math.sin(ph * 13 + yn * 27)));
    const y = y0 * hs * (1 + edge * wr * (.16 * Math.sin(ph * 5 + yn * 9) + .08 * Math.sin(ph * 11 + yn * 17)));
    envPos.setXYZ(i, Math.sin(ph) * rr, y, Math.cos(ph) * rr);
  }
  envPos.needsUpdate = true; envGeo.computeVertexNormals(); envGeo.computeBoundingSphere();
  crown.position.y = H * hs + .004;
}
// chronologie de l'action
const T = { shot1: 14.9, fill0: 15.15, fill1: 19.6, hop: 16.6, kick: 17.9, shot2: 19.9, shot3: 20.9, lift: 21.1, land: 26.0, sag: 26.75 };
const LAND = [4.32, .3], LANDY = groundAt(4.32, .3) + .004, ST = G + DECK;
const path = track([
  [T.lift, [SX, ST, SZ]], [23.1, [1.3, 2.75, -.25]], [23.55, [1.42, 2.78, -.25]], [24.3, [2.45, 2.72, -.1]], [T.land, [LAND[0], LANDY, LAND[1]]],
], smooth);
const balloonAt = t => path(t);
const inflateAt = t => t < T.land ? easeInOut(prog(t, T.fill0, T.fill1)) * .97 + .03 * prog(t, T.fill1, T.lift) : lerp(1, .52, easeInOut(prog(t, T.land, T.sag)));
const tiltAt = t => -.36 * easeInOut(prog(t, T.land + .15, T.sag));
onUpdate(t => {
  const p = life(t, 11.4, 11.9);
  bal.visible = p > 0;
  const q = balloonAt(t), fly = prog(t, T.lift, T.lift + .6) * (1 - prog(t, T.land - .3, T.land));
  bal.position.set(q[0], q[1] + .6 * (1 - easeOut(p)), q[2]);
  bal.rotation.set(.03 * fly * osc(t, 1.7), .9 * smooth(prog(t, T.lift, T.land)), tiltAt(t) + .035 * fly * osc(t, 1.3, 1));
  const e = inflateAt(t), wob = .25 * prog(t, T.land, T.sag);
  shapeEnvelope(e, wob);
});
// traînée de fumée qui s'échappe de l'orifice pendant la montée (d'après l'estampe)
paperSmoke(t => { const q = balloonAt(t); return V3(q[0], q[1] - .02, q[2]); }, { t0: 14.0, count: 8, rise: -.35, size: .045, color: '#cfc8bb', cycles: 26, drift: [-.45, .05], on: t => prog(t, T.lift, T.lift + .3) * (1 - prog(t, 23.2, 24.2)) });
// cordes des mâts jusqu'à la calotte ; coupées au troisième coup
const crownWorld = t => { const q = balloonAt(t), e = inflateAt(t); return [q[0], q[1] + H * lerp(.2, 1, e) + .01, q[2]]; };
MAST.forEach(([mx, mz], i) => {
  const rope = liveRope(world, { r: .0018, color: '#cdb98f' });
  onUpdate(t => {
    const p = life(t, 11.6, 11.9); rope.mesh.visible = p > 0;
    const top = [mx - Math.sign(mx) * .02, G + MH - .015, mz];
    if (t < T.shot3 + .15) rope.set(top, crownWorld(t));
    else { const k = easeOut(prog(t, T.shot3 + .15, T.shot3 + .7)); rope.set(top, [lerp(top[0] - Math.sign(mx) * .25, top[0] - Math.sign(mx) * .04, k), lerp(top[1] - .2, top[1] - .55, k), mz + .02]); }
  });
});

// ---- la cage d'osier ronde, ses passagers et sa corde
const CRAD = .062, CWALL = .07, CH = .118, ROPE = .52;
const CAGE0 = [SX - .42, SZ + .3];
const cage = group(); cage.userData.noAudit = false;
const lid = new THREE.Group();
{
  uvScale(5);
  const w = new THREE.Group(); cage.add(w);
  const floor = new THREE.Mesh(new THREE.CylinderGeometry(CRAD, CRAD, .006, 28), paperMat('#a77b45')); floor.position.y = .003; w.add(floor);
  for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI * 2; rod(w, [Math.cos(a) * CRAD, .003, Math.sin(a) * CRAD], [Math.cos(a) * CRAD, CWALL, Math.sin(a) * CRAD], .0024, '#9c7442'); }
  for (let k = 0; k < 6; k++) { const tr = new THREE.Mesh(new THREE.TorusGeometry(CRAD + .0008, k === 5 || k === 0 ? .0042 : .0028, 5, 36), paperMat(k % 2 ? '#c49c60' : '#b0844b')); tr.rotation.x = Math.PI / 2; tr.position.y = .008 + k * (CWALL - .012) / 5; w.add(tr); }
  bake(w);
  cage.add(lid); lid.position.y = CWALL;
  for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI; const pts = []; for (let j = 0; j <= 12; j++) { const u = j / 12 * Math.PI; pts.push(V3(Math.cos(a) * Math.cos(u) * CRAD, Math.sin(u) * .045, Math.sin(a) * Math.cos(u) * CRAD)); } lid.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, .0024, 5), paperMat('#9c7442'))); }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.009, .0022, 5, 16), paperMat('#8a6438')); ring.position.y = .05; lid.add(ring);
  uvScale(1);
  bake(lid);
}
const sheep = barnAnimal('sheep'), rooster = barnAnimal('rooster'), duck = barnAnimal('duck');
cage.add(sheep.g, rooster.g, duck.g);
rooster.g.position.set(-.008, .006, .03); rooster.g.scale.setScalar(.82);
duck.g.position.set(.026, .006, -.03); duck.g.rotation.y = Math.PI - .4;
// position de la cage : posée près du théâtre, puis suspendue sous le ballon (traîne derrière quand il file)
const DOWN = V3(0, -1, 0);
function cageHang(t) {
  const q = balloonAt(t), C = V3(q[0], q[1], q[2]);
  const rest = V3(CAGE0[0], G + CH, CAGE0[1]), d = C.distanceTo(rest);
  if (d <= ROPE || t < T.lift) return { top: rest, hang: 0 };
  const q1 = balloonAt(t + .08), q0 = balloonAt(t - .08), vel = V3(q1[0] - q0[0], q1[1] - q0[1], q1[2] - q0[2]).multiplyScalar(1 / .16);
  const k = smooth(clamp((d - ROPE) / .35));
  const u = rest.clone().sub(C).normalize().lerp(DOWN, k);
  u.add(V3(-vel.x * .12, 0, -vel.z * .12)).add(V3(.05 * osc(t, 2.4) * k, 0, .03 * osc(t, 1.9, 1) * k)).normalize();
  const top = C.clone().addScaledVector(u, ROPE); top.y = Math.max(top.y, G + CH);
  return { top, hang: k };
}
// la meule de bois : là où la cage heurte en descendant (calculé sur la trajectoire)
const PILE_TOP = WOOD_TOP + .1;
let T_BREAK = T.land, PILE = [LAND[0] - .25, LAND[1] + .2];
for (let t = 24.4; t < T.land; t += .004) { const c = cageHang(t).top; if (c.y - CH <= PILE_TOP + .004) { T_BREAK = t; PILE = [c.x, c.z]; break; } }
const CAGE_END = [PILE[0] + .1, PILE[1] + .09];
function cageAt(t) {
  if (t < T_BREAK) return { ...cageHang(t), fallen: 0 };
  const top0 = cageHang(T_BREAK).top, u = prog(t, T_BREAK, T_BREAK + .35), e = u * u;
  const y = lerp(top0.y, WOOD_TOP + CH, e) + .05 * Math.sin(Math.PI * u) * (1 - u);
  return { top: V3(lerp(top0.x, CAGE_END[0], easeOut(u)), y, lerp(top0.z, CAGE_END[1], easeOut(u))), hang: 0, fallen: u };
}
const cageRope = liveRope(world, { r: .0014, color: '#d4c29b' });
onUpdate(t => {
  const p = life(t, 12.8, 13.3); cage.visible = p > 0; cageRope.mesh.visible = p > 0;
  const s = cageAt(t), top = s.top;
  cage.position.set(top.x, top.y - CH + .5 * (1 - easeOut(p)), top.z);
  cage.rotation.set(s.hang * .08 * osc(t, 2.4, .5), .4 + .5 * smooth(prog(t, T.lift, T.land)), s.fallen * .22 + s.hang * .06 * osc(t, 2.4));
  // couvercle : posé quand le mouton est dedans
  const lp = life(t, T.hop + .9, T.hop + 1.3); lid.visible = lp > 0 && p > 0; lid.position.y = CWALL + .12 * (1 - easeOut(lp));
  const q = balloonAt(t);
  if (t < T_BREAK) cageRope.set([q[0], q[1] + .002, q[2]], [top.x, top.y + .004, top.z]);
  else { const k = easeOut(prog(t, T_BREAK, T_BREAK + .5)); cageRope.set([q[0], q[1], q[2]], [q[0] + lerp(-.18, -.04, k), q[1] - lerp(.25, .12, k), q[2] + .03]); }
  // le mouton saute dans la cage, puis donne un coup de patte au coq
  const h = prog(t, T.hop, T.hop + .8), ts = step12(t);
  sheep.g.position.set(lerp(.14, -.012, smooth(h)), .006 + .1 * 4 * h * (1 - h), lerp(.03, 0, smooth(h)));
  sheep.g.rotation.y = lerp(Math.PI, 0, smooth(prog(t, T.hop - .4, T.hop)));
  sheep.g.rotation.z = h > 0 && h < 1 ? .25 * Math.sin(h * Math.PI * 2) : 0;
  const kk = prog(t, T.kick, T.kick + .5), kick = Math.sin(Math.PI * kk);
  sheep.legs[0].rotation.z = sheep.legs[1].rotation.z = -1.1 * kick;
  sheep.head.rotation.z = .15 * osc(ts, 3) * (1 - kick);
  const rj = prog(t, T.kick + .1, T.kick + .7);
  rooster.g.position.y = .006 + .03 * Math.sin(Math.PI * rj);
  rooster.wing.rotation.z = rj > 0 && rj < 1 ? 1.1 * Math.abs(osc(ts, 30)) : 0;
  rooster.head.rotation.z = .2 * osc(ts, 4, 1);
  duck.head.rotation.z = .12 * osc(ts, 2.6, 2);
  duck.wing.rotation.z = t > T.lift && t < T.lift + 1.2 ? .8 * Math.abs(osc(ts, 26)) : 0;
});
// la meule (rondins empilés, tranches claires) au bord du carrefour
{
  const g = group(); g.position.set(PILE[0], WOOD_TOP, PILE[1]); g.rotation.y = .5;
  uvScale(4);
  const logMat = [paperMat('#6f5136'), paperMat('#e0c08e'), paperMat('#e0c08e')];
  for (let row = 0; row < 4; row++) for (let k = 0; k < 5 - row; k++) {
    const lg = new THREE.Mesh(new THREE.CylinderGeometry(.016, .016, .2, 10), logMat); lg.rotation.x = Math.PI / 2;
    lg.position.set(-.064 + k * .032 + row * .016, .017 + row * .027, R(-.01, .01)); g.add(lg);
  }
  for (const s of [-1, 1]) rod(g, [s * .1, 0, 0], [s * .1, .11, 0], .004, '#5a4230');
  uvScale(1);
  for (const m of logMat) m.userData.paper = true;
  bake(g); dropIn(g, 9.6, .5, .5, .03);
  blockers.push({ x: PILE[0], z: PILE[1], r: .2 });
}
blockers.push({ x: LAND[0], z: LAND[1], r: .5 }, { x: CAGE0[0], z: CAGE0[1], r: .12 });

// ================================================================ le bois : chênes, petit chêne de l'atterrissage, herbe
const OAK = [LAND[0] + .52, LAND[1] - .08];
popTree(OAK[0], OAK[1], 'round', 8.5, { h: .34, colors: ['#5f8a44', '#6f9a4c'] });
blockers.push({ x: OAK[0], z: OAK[1], r: .18 });
scatter(26, [3.25, 5.4, -2.3, 1.9], (x, z, i) => popTree(x, z, R() < .15 ? 'pine' : 'round', 8.0 + i * .07, { h: R(.34, .55), colors: ['#45703a', '#557f40', '#3d6436', '#62884a'] }), {
  minDist: .32, accept: (x, z) => groundAt(x, z) > G + .005 && !onRoad(x, z, .2), pad: .12,
});
scatter(120, [-5.4, 5.5, -3.4, 3.6], (x, z, i) => grassTuft(x, z, 8.6 + (x + 5.5) / 11 * 2.2 + R(0, .3), { color: pick(['#6e8b3f', '#7d9a48', '#5f7e38', '#8aa652']), h: R(.035, .07), w: R(.05, .08) }), {
  minDist: .16, accept: (x, z) => !inCourt(x, z) && !onRoad(x, z) && Math.hypot(x / 5.3, z / 3.55) < .97, pad: .04,
});
// parterre : ifs taillés en cône et bordures fleuries
scatter(9, [-4.9, -3.0, -1.8, 1.2], (x, z, i) => popTree(x, z, 'cypress', 8.2 + i * .1, { h: R(.26, .36), colors: ['#3f6b45', '#4b7a4e'] }), { minDist: .45, accept: (x, z) => groundAt(x, z) > G + .002 });
litter(70, [-5.0, -2.9, -1.9, 1.3], 9.0, { colors: ['#c8443a', '#f2e6d8', '#e7b93f', '#d77d9a', '#f4f0e6'], size: [.008, .014], accept: (x, z) => groundAt(x, z) > G + .002 });
litter(40, [3.2, 5.4, -2.3, 1.9], 9.4, { colors: ['#8a6b3f', '#a3803f', '#6b5a35', '#b58b4a'], size: [.01, .02], accept: (x, z) => groundAt(x, z) > G + .005 && !onRoad(x, z, .06) });
litter(40, [-.7, .8, .5, 1.1], 11.5, { colors: ['#d9b45a', '#e6c56e', '#c9a24a'], size: [.007, .012], accept: (x, z) => inCourt(x, z) && Math.hypot(x, z - .2) > .5 });   // brins de paille

// ================================================================ les gens
const SKIN = ['#ecc8a6', '#e3b994', '#f0d2b4', '#d9a985'];
const HAIRP = '#e4ddd0';                                               // cheveux poudrés
// double enceinte : gardes suisses (habit rouge) puis gardes françaises (habit bleu), fusil à l'épaule
function guard(x, z, t0, swiss) {
  const p = puppet({ body: swiss ? '#b2342d' : '#2d4a86', body2: swiss ? '#b2342d' : '#2d4a86', legs: swiss ? '#2d4a86' : '#ece6d8', shoes: '#1d1917', hat: 'tricorne', hatColor: '#1d1b1e', hatBand: swiss ? '#e9e2d0' : '#dfe3ea', buttons: swiss ? '#e9e2d0' : '#e1e5ec', hair: HAIRP, queue: '#2a2422', skin: pick(SKIN), shirt: '#f4efe4' });
  uvScale(5);
  rod(p.body, [.012, .03, .009], [.007, .165, .009], .0022, '#6b4a2e');
  rod(p.body, [.007, .165, .009], [.006, .19, .009], .0009, '#c9ced6');
  uvScale(1);
  actor(p, [[0, [x, z]]], t0, { face: () => [x + (x - SX) * 3, z + (z - SZ) * 3], pose: () => 'idle' });
  return p;
}
const opening = a => Math.abs(a - Math.PI / 2) < .32;
for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2 + .35; if (opening(a)) continue; guard(SX + Math.cos(a) * .84, SZ + Math.sin(a) * .84, 11.8 + k * .07, true); }
for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2 + .1; if (opening(a) || (Math.sin(a) < -.5 && Math.abs(Math.cos(a)) < .3)) continue; guard(SX + Math.cos(a) * 1.13, SZ + Math.sin(a) * 1.13, 12.2 + k * .06, false); }

// la famille royale « jusque sous la machine même »
const looking = t => { const q = balloonAt(t); return [q[0], q[2]]; };
const cheer = (a, b) => (t, m) => (t > a && t < b ? 'cheer' : m);
actor(puppet({ body: '#6d3f63', legs: '#ece6d8', hat: 'tricorne', hatColor: '#1d1b1e', hatBand: '#d6b05a', buttons: '#d6b05a', hair: HAIRP, queue: '#2a2422', sash: '#3e72c4', lace: '#fbf8f0', skin: '#f0d2b4' }),
  [[0, [.5, .7]], [T.lift + 1.0, [.5, .7]], [T.lift + 2.2, [.62, .86]]], 13.0, { face: looking, pose: (t, m) => (t > T.lift + .3 && t < T.lift + 1.0 ? 'point' : m) });   // Louis XVI, grand cordon bleu du Saint-Esprit
actor(puppet({ body: '#d6a3b3', body2: '#d6a3b3', dress: true, pouf: '#ece6da', plume: '#f8f5ee', poufRibbon: '#7da0c8', lace: '#fbf8f0', skin: '#f2d6be', hair: '#d8cfc0' }),
  [[0, [.62, .58]], [T.lift + 1.1, [.62, .58]], [T.lift + 2.3, [.74, .72]]], 13.1, { face: looking });   // Marie-Antoinette
actor(puppet({ body: '#9fbcd4', body2: '#9fbcd4', dress: true, pouf: '#e9e3d6', poufRibbon: '#d77d9a', lace: '#fbf8f0', skin: '#f0d2b4', hair: '#d8cfc0' }), [[0, [.71, .45]]], 13.2, { face: looking });
actor(puppet({ body: '#3f6150', legs: '#e6dfcf', hat: 'tricorne', hatColor: '#1d1b1e', hatBand: '#d6b05a', hair: HAIRP, queue: '#2a2422', lace: '#fbf8f0' }), [[0, [.38, .8]]], 13.25, { face: looking, pose: cheer(T.lift + .2, T.lift + 2.5) });
// Étienne Montgolfier, habit noir, près de la cage
actor(puppet({ body: '#2b292c', legs: '#2b292c', hat: 'tricorne', hatColor: '#1d1b1e', hair: HAIRP, queue: '#2a2422', shirt: '#f4efe4', lace: '#f4efe4', skin: '#e3b994' }),
  [[0, [-.3, .78]], [T.hop - .2, [-.3, .78]], [T.hop + .4, [-.3, .66]], [T.kick + 1.0, [-.3, .66]], [T.shot3 - .3, [-.24, .74]]], 13.3,
  { face: t => (t < T.shot3 ? [CAGE0[0], CAGE0[1]] : looking(t)), pose: (t, m) => (t > T.shot2 - .2 && t < T.shot2 + .6 ? 'wave' : t > T.shot3 - .1 && t < T.shot3 + .5 ? 'point' : m) });
// les valets du feu : l'un enfourne, l'autre porte la paille depuis les bottes
const BALES = [[.27, .82], [.36, .74]];
{
  const g = group(); uvScale(4);
  for (const [x, z] of [...BALES, [.31, .9]]) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(.07, .04, .045), paperMat('#d6b25a')); b.position.set(x, G + .02 + (z > .85 ? .0 : 0), z); b.rotation.y = R(-.4, .4); g.add(b);
    for (const dx of [-.018, .018]) { const s = new THREE.Mesh(new THREE.BoxGeometry(.003, .0412, .0462), paperMat('#8a6a3a')); s.position.copy(b.position); s.rotation.y = b.rotation.y; s.translateX(dx); g.add(s); }
  }
  const bk = new THREE.Mesh(new THREE.CylinderGeometry(.03, .024, .03, 16, 1, true), paperMat('#a77b45')); bk.position.set(-.16, G + .015, .86); g.add(bk);
  for (let k = 0; k < 5; k++) { const w = new THREE.Mesh(crumpleGeo(k % 4), paperMat('#ece8e0', { flatShading: true })); w.scale.setScalar(.013); w.position.set(-.16 + R(-.014, .014), G + .03, .86 + R(-.014, .014)); g.add(w); }   // laine hachée
  uvScale(1); bake(g);
  onUpdate(t => { g.visible = life(t, 12.6, 12.9) > 0; });
}
const valet = o => puppet({ body: '#efe8da', body2: '#efe8da', legs: '#6b5a44', hat: 'bonnet', hatColor: '#b9443a', hair: '#4a3022', skin: pick(SKIN), shirt: '#efe8da', ...o });
const v1 = valet({ belt: '#6b4a2e' }); actor(v1, [[0, [-.04, .74]]], 12.7, { face: () => [SX, SZ], pose: (t, m) => (fireK(t) > .1 && mod1(t, 1.1) < .55 ? 'reach' : 'idle') });
const forkRod = o => { uvScale(5); rod(o.arms[1], [0, -.044, 0], [.004, -.16, .002], .0016, '#8a6a48'); for (const dz of [-.004, .004]) rod(o.arms[1], [.004, -.16, dz], [.006, -.18, dz], .0008, '#4a4542'); uvScale(1); };
forkRod(v1);
const v2 = valet({ body: '#d9c8a6', body2: '#d9c8a6', legs: '#4a3a2c', hat: 'cap', hatColor: '#6b5a44' });
const carryK = [[0, [.24, .76]]]; for (let k = 0; k < 4; k++) { const t0 = 15.3 + k * 1.3; carryK.push([t0, [.24, .76]], [t0 + .55, [.08, .74]], [t0 + .8, [.08, .74]], [t0 + 1.25, [.24, .76]]); }
actor(v2, carryK, 12.75, { face: () => [SX, SZ], pose: (t, m) => (m === 'walk' ? 'carry' : m) });
const strawBundle = new THREE.Mesh(crumpleGeo(2), paperMat('#e0bd62', { flatShading: true })); strawBundle.scale.set(.018, .012, .014); strawBundle.position.set(.012, -.05, .006); v2.arms[1].add(strawBundle);
function mod1(t, p) { return ((t % p) + p) % p; }
onUpdate(t => { strawBundle.visible = t > 15.2 && t < 20.6 && mod1(t - 15.3, 1.3) < .62; });

// ---- la foule : rangs de silhouettes découpées qui se dressent, et quelques pantins devant
const COATS = ['#7a3b2e', '#2f4a6b', '#5b6b3a', '#8a6a3a', '#6b3b5b', '#a8462e', '#3b5a5a', '#4a4040', '#8c7a5a'];
const DRESS = ['#d9b8a0', '#b8c8d8', '#e2d2b0', '#c79a9a', '#a8bca0', '#efe6d6'];
function crowdSegment(x0, z0, x1, z1, n, t0, hgt = 1) {
  const hold = group(); hold.position.set((x0 + x1) / 2, G, (z0 + z1) / 2); hold.rotation.y = -Math.atan2(z1 - z0, x1 - x0);
  const L = Math.hypot(x1 - x0, z1 - z0), card = new THREE.Group(); hold.add(card);
  uvScale(5);
  for (let i = 0; i < n; i++) {
    const x = -L / 2 + (i + .5) * L / n + R(-.01, .01), s = R(.9, 1.08) * hgt, woman = R() < .4, col = woman ? pick(DRESS) : pick(COATS);
    const body = woman ? [[-.028, 0], [.028, 0], [.014, .07], [.012, .1], [-.012, .1], [-.014, .07]] : [[-.014, 0], [-.004, 0], [-.002, .045], [.002, .045], [.004, 0], [.014, 0], [.017, .1], [-.017, .1]];
    const m = cardPiece(shapeOf(body.map(([a, b]) => [x + a * s, b * s])), col, .004); m.position.z = (i % 3) * .0055; card.add(m);
    const hd = cardPiece(circle(.016 * s, x, .118 * s), pick(SKIN), .004); hd.position.z = (i % 3) * .0055; card.add(hd);
    const hat = woman ? (R() < .5 ? [[-.02, .124], [.02, .124], [.014, .152], [0, .16], [-.014, .152]] : [[-.022, .126], [.022, .126], [.018, .136], [-.018, .136]])
      : [[-.026, .128], [.026, .128], [.016, .144], [0, .138], [-.016, .144]];
    const hm = cardPiece(shapeOf(hat.map(([a, b]) => [x + a * s, b * s])), woman ? pick(['#f2ede2', '#e6d6c0', '#e9e3d6']) : '#1f1c1d', .0042); hm.position.z = (i % 3) * .0055 + .0008; card.add(hm);
    if (woman && R() < .3) {                                                                   // ombrelle (d'après l'estampe)
      const px = x + .02 * s, top = .2 * s, cw = .035 * s, pts = [];
      for (let k = 0; k <= 12; k++) { const a = Math.PI - k / 12 * Math.PI; pts.push([px + Math.cos(a) * cw, top + Math.sin(a) * cw * .55 + (k % 2 ? -.004 : 0)]); }
      const um = cardPiece(shapeOf(pts), pick(['#e7c0c8', '#f2ede2', '#b9d0c4', '#e9d79a', '#c9a0b9']), .003); um.position.z = (i % 3) * .0055 + .0035; card.add(um);
      const st = cardPiece(rect(px - .0012, .09 * s, px + .0012, top), '#5a4230', .002); st.position.z = (i % 3) * .0055 + .0035; card.add(st);
    }
  }
  uvScale(1); bake(card);
  onUpdate(t => { const p = life(t, t0, t0 + .7); hold.visible = p > 0; card.rotation.x = -Math.PI / 2 * (1 - spring(p, 4.5, 10)); });
}
// arcs devant l'enceinte (la cour), rangs de plus en plus hauts vers l'arrière
const arc = (r, a0, a1, segs, t0, hgt) => { for (let k = 0; k < segs; k++) { const u0 = a0 + (a1 - a0) * k / segs, u1 = a0 + (a1 - a0) * (k + 1) / segs; crowdSegment(SX + Math.cos(u0) * r, SZ + Math.sin(u0) * r, SX + Math.cos(u1) * r, SZ + Math.sin(u1) * r, Math.round(r * (u1 - u0) / .055), t0 + k * .06, hgt); } };
arc(1.5, .18, 2.96, 9, 12.0, 1);
arc(1.72, .14, 3.0, 10, 12.3, 1.05);
arc(1.95, .1, 3.04, 11, 12.6, 1.12);
// les côtés de l'avant-cour
for (let k = 0; k < 4; k++) { crowdSegment(-2.05 - k * .2, -.9 + k * .05, -2.05 - k * .2, .2 + k * .05, 18, 12.4 + k * .1, 1 + k * .05); }
for (let k = 0; k < 3; k++) { crowdSegment(2.05 + k * .2, -.95, 2.05 + k * .2, .35, 21, 12.5 + k * .1, 1 + k * .05); }
// terrasses à balustrade devant les foules des côtés (d'après l'estampe)
function balustrade(x, z0, z1, t0) {
  const hold = group(); hold.position.set(x, groundAt(x, (z0 + z1) / 2), (z0 + z1) / 2); hold.rotation.y = Math.PI / 2;
  const L = z1 - z0, card = new THREE.Group(); hold.add(card);
  uvScale(5);
  card.add(cardPiece(rect(-L / 2, 0, L / 2, .012), STONE, .016));
  card.add(cardPiece(rect(-L / 2, .052, L / 2, .062), STONE, .018));
  const n = Math.round(L / .012);
  for (let k = 0; k < n; k++) { const bx = -L / 2 + (k + .5) * L / n; if (k % 9 === 4) { card.add(cardPiece(rect(bx - .009, .012, bx + .009, .052), STONE, .02)); continue; }
    card.add(cardPiece(shapeOf([[bx - .003, .012], [bx + .003, .012], [bx + .002, .018], [bx + .0045, .03], [bx + .002, .044], [bx + .003, .052], [bx - .003, .052], [bx - .002, .044], [bx - .0045, .03], [bx - .002, .018]]), shade(STONE, .95), .006)); }
  for (let k = 0; k <= Math.floor(n / 9); k++) { const bx = -L / 2 + (k * 9 + 4.5) * L / n; if (bx > L / 2) break; card.add(cardPiece(shapeOf([[bx - .007, .062], [bx + .007, .062], [bx + .005, .068], [bx + .01, .078], [bx + .004, .088], [bx - .004, .088], [bx - .01, .078], [bx - .005, .068]]), '#d8c08a', .012)); }
  uvScale(1); bake(card);
  onUpdate(t => { const p = life(t, t0, t0 + .7); hold.visible = p > 0; card.rotation.x = -Math.PI / 2 * (1 - spring(p, 4.5, 10)); });
}
balustrade(-1.92, -.95, .35, 11.9);
balustrade(1.92, -.95, .35, 12.0);
// pantins du premier rang : un père et son enfant sur les épaules, un abbé, une marchande, un garçon
const looker = t => looking(t);
const father = puppet({ body: '#5b6b3a', legs: '#4a3a2c', hat: 'tricorne', hatColor: '#2a2422', hair: '#4a3022', skin: '#e3b994' });
actor(father, [[0, [-.55, 1.36]]], 12.9, { face: looker, pose: cheer(T.lift + .2, T.lift + 2.6) });
const child = puppet({ body: '#b8443a', legs: '#ece6d8', hat: 'bonnet', hatColor: '#f2ede2', hair: '#c9a26a', scale: .62 });
child.g.position.set(-.004, .138, 0); father.g.add(child.g);
onUpdate(t => { posePuppet(child, t, t > T.shot1 && t < T.shot1 + .6 ? 'cheer' : t > T.lift && t < T.lift + 3 ? 'cheer' : 'sit', 1); child.legs.forEach(l => l.rotation.z = 1.3); child.g.position.y = .118 + father.body.position.y; });
actor(puppet({ body: '#1e1c1e', legs: '#1e1c1e', hat: 'tricorne', hatColor: '#141214', hair: HAIRP, shirt: '#f4efe4', skin: '#f0d2b4' }), [[0, [-.2, 1.42]]], 12.95, { face: looker, pose: cheer(T.lift + .5, T.lift + 2.2) });
actor(puppet({ body: '#c7a46a', body2: '#c7a46a', dress: true, hat: 'bonnet', hatColor: '#f4efe6', hair: '#6b4a32', skin: '#e3b994' }), [[0, [.18, 1.43]]], 13.0, { face: looker, pose: cheer(T.lift + .3, T.lift + 2.8) });
const boy = puppet({ body: '#2f4a6b', legs: '#8a6a48', hat: 'cap', hatColor: '#4a4040', hair: '#6b4a32', scale: .75 });
actor(boy, [[0, [.95, 1.25]], [T.lift + .3, [.95, 1.25]], [T.lift + 1.6, [1.3, 1.1]]], 13.05, { face: looker, pose: cheer(T.lift + 1.7, T.land) });
// le tricorne lancé en l'air
{
  uvScale(6);
  const hat = cardPiece(shapeOf([[-.03, 0], [.03, 0], [.02, .016], [0, .01], [-.02, .016]]), '#1f1c1d', .005); uvScale(1);
  const hg = group(); hg.add(hat);
  const A = [-.86, G + .17, 1.48], B = [-.98, G + .004, 1.62];
  onUpdate(t => {
    const u = prog(t, T.lift + .4, T.lift + 1.9), p = life(t, 13.0, 13.4);
    hg.visible = u > 0 && p > 0;
    hg.position.set(lerp(A[0], B[0], u), lerp(A[1], B[1], u) + .55 * 4 * u * (1 - u), lerp(A[2], B[2], u));
    hg.rotation.set(-Math.PI / 2 - u * Math.PI * 4, u * 3, 0);
  });
}
actor(puppet({ body: '#6b3b2e', legs: '#ece6d8', hat: 'tricorne', hatColor: '#2a2422', hair: '#4a3022' }), [[0, [-.86, 1.48]]], 12.92, { face: looker, pose: cheer(T.lift + .3, T.lift + 2.4) });

// Pilâtre de Rozier, jeune physicien, dans la foule de droite ; il court vers le bois
const PIL_END = [CAGE_END[0] - .1, CAGE_END[1] + .12];
actor(puppet({ body: '#4a6a8a', legs: '#e6dfcf', hat: 'tricorne', hatColor: '#1d1b1e', hair: HAIRP, queue: '#2a2422', lace: '#fbf8f0', skin: '#ecc8a6' }),
  [[0, [1.7, 1.3]], [T.lift + 1.6, [1.7, 1.3]], [T.lift + 2.6, [2.55, 1.55]], [24.6, [3.4, 1.2]], [T.land + .4, [PIL_END[0], PIL_END[1]]]], 13.1,
  { face: t => (t < T.land ? looking(t) : CAGE_END), pose: (t, m) => (t > T.land + .5 ? 'reach' : t > T.lift + .2 && t < T.lift + 1.5 ? 'point' : m) });
// les deux gardes-chasses du bois, à dix pas
[[[LAND[0] + .1, LAND[1] + .62]], [[LAND[0] - .45, LAND[1] - .35]]].forEach(([pos], i) => {
  actor(puppet({ body: '#3d5a36', legs: '#d9cfb5', hat: 'tricorne', hatColor: '#2a2422', hatBand: '#d6b05a', hair: '#5a4030', buttons: '#d6b05a' }),
    [[0, pos]], 13.4 + i * .15, { face: looking, pose: (t, m) => (t > 24.4 + i * .3 && t < T.land + .2 ? 'point' : t > T.land + .3 ? 'wave' : m) });
});
blockers.push({ x: LAND[0] + .1, z: LAND[1] + .62, r: .08 }, { x: LAND[0] - .45, z: LAND[1] - .35, r: .08 });

// ---- la batterie de boîtes (petits mortiers) et le canonnier
const BAT = [-2.55, 1.45], SHOTS = [T.shot1, T.shot2, T.shot3];
{
  const g = group(); g.position.set(BAT[0], G, BAT[1]);
  uvScale(5);
  for (let k = 0; k < 3; k++) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(.013, .016, .04, 14), paperMat('#4a4542')); m.position.set(k * .045 - .045, .02, 0); g.add(m);
    const mouth = new THREE.Mesh(new THREE.CylinderGeometry(.009, .009, .0012, 14), paperMat('#141212')); mouth.position.set(k * .045 - .045, .0406, 0); g.add(mouth);
    for (const [y, r] of [[.006, .0158], [.022, .0146], [.037, .0135]]) {                       // frettes de fer
      const hoop = new THREE.Mesh(new THREE.TorusGeometry(r, .0016, 5, 18), paperMat('#2b2827')); hoop.rotation.x = Math.PI / 2; hoop.position.set(k * .045 - .045, y, 0); g.add(hoop);
    }
    const ear = new THREE.Mesh(new THREE.TorusGeometry(.005, .0012, 5, 10), paperMat('#2b2827')); ear.position.set(k * .045 - .045 + .015, .03, 0); ear.rotation.y = Math.PI / 2; g.add(ear);
  }
  // baril de poudre cerclé, refouloir et seau
  const keg = new THREE.Mesh(new THREE.CylinderGeometry(.016, .016, .038, 14), paperMat('#8b6440')); keg.position.set(.1, .019, .035); g.add(keg);
  for (const y of [.006, .019, .032]) { const hp = new THREE.Mesh(new THREE.TorusGeometry(.0163, .0012, 5, 16), paperMat('#3a3230')); hp.rotation.x = Math.PI / 2; hp.position.set(.1, y, .035); g.add(hp); }
  const lidK = new THREE.Mesh(new THREE.CylinderGeometry(.0145, .0145, .0012, 14), paperMat('#a88258')); lidK.position.set(.1, .0386, .035); g.add(lidK);
  const bucket = new THREE.Mesh(new THREE.CylinderGeometry(.012, .01, .018, 12, 1, true), paperMat('#6d5236')); bucket.position.set(.095, .009, -.035); g.add(bucket);
  rod(g, [-.09, .002, .04], [.07, .004, .05], .0018, '#7a5a3c');
  for (let k = 0; k < 7; k++) { const pl = flatPiece(rect(-.08, -.03 + k * .00857, .08, -.03 + (k + 1) * .00857 - .0008), shade('#8a6a48', .9 + (k % 3) * .06), .0012, null, { cut: false }); pl.position.y = .0063; g.add(pl); }
  const plank = flatPiece(rect(-.08, -.03, .08, .03), '#8a6a48', .006); g.add(plank); plank.position.y = -.0005;
  uvScale(1); bake(g); dropIn(g, 12.0, .5, .5, .03);
  blockers.push({ x: BAT[0], z: BAT[1], r: .2 });
}
const gunner = puppet({ body: '#2d4a86', legs: '#ece6d8', hat: 'tricorne', hatColor: '#1d1b1e', hatBand: '#e1e5ec', hair: HAIRP, queue: '#2a2422' });
uvScale(5); rod(gunner.arms[1], [0, -.044, 0], [.01, -.13, 0], .0016, '#6b4a2e'); uvScale(1);
const nearShot = t => SHOTS.some(s => t > s - .5 && t < s + .1);
actor(gunner, [[0, [BAT[0] - .14, BAT[1] + .06]]], 12.2, { face: () => BAT, pose: (t, m) => (nearShot(t) ? 'reach' : m) });
const shotK = t => Math.max(...SHOTS.map(s => prog(t, s, s + .08) * (1 - prog(t, s + .1, s + 1.1))));
const flash = new THREE.Mesh(new THREE.SphereGeometry(.03, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff0c8').multiplyScalar(5) }));
flash.position.set(BAT[0], G + .06, BAT[1]); flash.userData.noShadow = true; world.add(flash);
onUpdate(t => { const f = Math.max(...SHOTS.map(s => prog(t, s - .02, s + .03) * (1 - prog(t, s + .05, s + .25)))); flash.visible = f > 0; flash.scale.setScalar(.5 + 2 * f); });
paperSmoke(t => V3(BAT[0], G + .05, BAT[1]), { t0: 12.0, count: 7, rise: .35, size: .05, color: '#eceae4', cycles: 24, drift: [.12, -.05], on: shotK });
// le chien détale au premier coup
actor(puppet({ body: '#c9a46a', legs: '#6b4a32' }, 'dog'), [[0, [-2.3, 1.7]], [T.shot1 + .05, [-2.3, 1.7]], [T.shot1 + 1.0, [-1.6, 2.35]], [T.shot1 + 2.2, [-1.2, 2.5]]], 12.3, { face: () => BAT });

// ---- pigeons en origami : posés sur la crête, ils s'envolent au premier coup
for (let i = 0; i < 4; i++) {
  const b = origamiBird(i % 2 ? '#c9ccd3' : '#b3b7c0', .75); world.add(b.g);
  const perch = [-.9 + i * .55, G + .6 + .27 + .02, -2.76], n = i % 2 ? 2 : -2, r = .7 + i * .15, y0 = 1.25 + i * .1;
  onUpdate(t => {
    const p = life(t, 10.5 + i * .2, 11.2 + i * .2); b.g.visible = p > 0;
    const u = smooth(prog(t, T.shot1 + .05 + i * .1, T.shot1 + 1.6 + i * .1));
    const a = cyc(t, n) * Math.PI * 2 + i * 1.6, circ = [Math.cos(a) * r, y0 + .05 * osc(t, 1.3, i), -2.2 + Math.sin(a) * r * .5];
    b.g.position.set(lerp(perch[0], circ[0], u), lerp(perch[1], circ[1], u) + 1.5 * (1 - easeOut(p)), lerp(perch[2], circ[2], u));
    b.g.rotation.set(0, u > .5 ? -a - Math.sign(n) * Math.PI / 2 : .3, u > .5 ? -Math.sign(n) * .25 : 0);
    if (u > 0) b.flap(t, i * 1.3, 9); else b.flap(0, 0, 0);
  });
}

// ================================================================ lumière : début d'après-midi de septembre
Object.assign(LOOK, { key: '#fff1da', keyDir: [-4.5, 9.0, 5.5], hemi: '#d6e2f0', rim: '#c4d6ff', bg: '#15120f', keyI: 4.7, hemiI: .5, rimI: .9, glow: .2 });

// ================================================================ caméra
const CAM_OPEN = [[0.6, 10.6, 9.4], [0, 0, -.2]];
run({
  title: meta.titre, subtitle: meta.sousTitre,
  shots: [
    { t: [0, 1.0], from: CAM_OPEN, to: [[0.6, 10.5, 9.5], [0, 0, -.25]], ease: x => x },
    { t: [1.0, 3.2], from: [[0.6, 10.5, 9.5], [0, 0, -.25]], to: [[0.9, 8.8, 12.2], [0, .9, -.9]] },
    { t: [3.2, 6.4], from: [[0.9, 8.8, 12.2], [0, .9, -.9]], to: [[0.4, 4.8, 12.0], [0, 2.3, -1.7]] },
    // le château se plie
    { t: [6.4, 9.6], from: [[0.3, 3.2, 6.6], [0, .5, -2.1]], to: [[0.1, 2.5, 5.2], [0, .5, -2.2]] },
    // le théâtre se monte, les mâts se dressent, l'enveloppe tombe
    { t: [9.6, 12.2], from: [[1.6, 1.25, 2.6], [0, .35, .1]], to: [[1.35, 1.1, 2.3], [0, .35, .1]] },
    // la cour se remplit : gardes, foule, famille royale (travelling latéral)
    { t: [12.2, 14.6], from: [[-1.2, .9, 3.1], [.1, .3, .5]], to: [[-.4, .85, 3.2], [.3, .3, .5]] },
    // la batterie, premier coup ; l'enveloppe commence à se lever au fond
    { t: [14.6, 16.4], from: [[-2.95, .32, 2.2], [-1.6, .45, .7]], to: [[-2.9, .3, 2.1], [-1.5, .48, .6]] },
    // gros plan sur la cage : le mouton saute, le coup de patte
    { t: [16.4, 18.6], from: [[-.7, .29, .8], [-.42, .06, .5]], to: [[-.64, .26, .75], [-.42, .06, .5]] },
    // grue le long du ballon gonflé, deuxième coup
    { t: [18.6, 20.6], from: [[.7, .45, 2.6], [0, .55, .2]], to: [[.75, 1.1, 2.75], [0, 1.0, .2]] },
    // contre-plongée depuis la foule : troisième coup, envol
    { t: [20.6, 23.3], from: [[.9, .32, 2.0], [.1, 1.1, .1]], to: [[.95, .4, 2.1], [.9, 2.2, -.2]] },
    // le ballon file dans le ciel (travelling latéral)
    { t: [23.3, 24.9], from: [[.9, 2.35, 3.1], [1.3, 2.55, -.3]], to: [[1.9, 2.1, 3.0], [2.5, 2.2, -.2]], ease: x => x },
    // contrechamp dans le bois : descente, la cage heurte la meule, le ballon se pose
    { t: [24.9, 26.3], from: [[5.05, .62, 2.05], [4.0, .45, .3]], to: [[4.95, .56, 1.95], [4.0, .32, .3]] },
    // Pilâtre de Rozier arrive à la cage
    { t: [26.3, 27.6], from: [[3.5, .84, 1.42], [4.05, .08, .42]], to: [[3.45, .78, 1.34], [4.05, .08, .42]] },
    // de profil, la page se relève et presse le décor
    { t: [27.6, 29.8], from: [[10.2, 3.2, .6], [-.4, 1.3, -2.6]], to: [[10.6, 3.4, .1], [-.4, 1.5, -2.8]] },
    // l'épilogue, puis un recul continu pendant que la couverture revient
    { t: [29.8, 31.8], from: [[0.3, 4.4, 9.6], [0, 4.0, -4.4]], to: [[0.2, 4.6, 8.4], [0, 4.4, -4.6]] },
    { t: [31.8, 36], from: [[0.2, 4.6, 8.4], [0, 4.4, -4.6]], to: CAM_OPEN },
  ],
});
