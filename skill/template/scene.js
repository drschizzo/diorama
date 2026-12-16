// EXEMPLE — Premier vol motorisé, Kill Devil Hills (Caroline du Nord), 17 décembre 1903, 10 h 35.
//
// SYNOPSIS DE BOUCLE (44 s de scène, 70,4 s à l’écran avec TL.slow = 1,6)
//  0.0 –  0.8  un livre toilé, fermé, sous un projecteur : titre et date frappés à l'or
//  0.8 –  3.1  la couverture bascule en arrière ; la page de titre (carte gravée des Outer Banks) tourne
//  3.1 –  4.4  on lit l'introduction : la scène qu'on va voir, en deux phrases
//  3.9 –  5.9  la double page se dresse à 90° : le ciel imprimé se lève, la plage est collée sur la page du sol
//  5.6 – 14.5  construction : dunes en courbes de niveau, la mer se déroule, les lointains se dressent, soleil et
//              nuages sortent de la page sur leurs languettes, le camp se plie, les oyats se lèvent, le rail se déroule,
//              le Flyer s'assemble, les pantins se lèvent
// 14.5 – 27.0  l'événement : moteur lancé, Wilbur tient l'aile, roulage sur le rail, envol ondulant (12 s réelles,
//              ~37 m), Daniels presse la poire du photographe, le chien court après l'avion, atterrissage dans le sable,
//              les sauveteurs applaudissent et accourent
// 27.0 – 30.0  la page du sol se relève contre le ciel : chaque pièce se couche et s'aplatit quand la page la touche
// 29.6 – 37.0  épilogue : on lit le texte (le Flyer retourné par une rafale le soir même), page debout, de face
// 37.0 – 40.0  coupe sur sa gravure, à plat en dessous : le Flyer en vol et sa légende
// 40.4 – 43.0  la couverture revient d'un seul geste en ramassant les pages → livre fermé, raccord avec t = 0
//
// MICRO-ÉVÉNEMENTS : fumée du poêle, manche à air qui claque, mouettes en origami qui tournent au-dessus de la mer,
// copeaux d'écume qui glissent, le chien, l'éclair du magnésium… (Daniels n'avait jamais utilisé d'appareil photo.)
import {
  THREE, V3, TL, timeline, LOOK, seed, R, pick, clamp, lerp, prog, smooth, easeInOut, easeOut, spring, step12, cyc, osc, life, track,
  scene, world, G, paperMat, shade, jitter, flatPiece, cardPiece, shapeOf, rect, circle, symBlob, blob, uvScale,
  group, onUpdate, dropIn, blockers, popupBook, groundPiece, contourHill, groundAt, foldHouse, grassTuft, scatter,
  ribbon, skyTheatre, paperSmoke, bake, patches, footprints, rod, curvedCard, tornPiece, litter, ripples, paperFlag, origamiBird, paperBoat, puppet, actor, posePuppet, run, bookShots,
} from 'diorama';   // le moteur, dans la version fixée par la fiche (champ « moteur »)
import meta from './diorama.json' with { type: 'json' };   // la fiche du diorama : titre et couleurs du livre (lue aussi par l'étagère)

timeline({});              // chronologie par défaut du livre (voir TL dans engine.js) : 44 s, jouée TL.slow = 1,6 fois plus lentement → 70,4 s
seed(19031217);

// ---------------------------------------------------------------- le livre
// gravures à l'encre pour la page de titre et l'épilogue, et emblème doré de la couverture
function engraveMap(c, x, y, w, h, ink) {          // les Outer Banks : la mer à l'est, le cordon de sable, le détroit
  c.save(); c.strokeStyle = c.fillStyle = ink; c.lineWidth = 1.4;
  const isle = v => x + w * (.5 + .1 * Math.sin(v * 2.6) + .22 * (v - .5));
  for (let yy = y; yy < y + h; yy += 7) { const xi = isle((yy - y) / h) + 22; c.beginPath(); c.moveTo(xi, yy); c.lineTo(x + w, yy); c.stroke(); }   // océan hachuré
  for (let yy = y; yy < y + h; yy += 16) { const xi = isle((yy - y) / h) - 26; c.beginPath(); c.moveTo(x, yy); c.lineTo(xi, yy); c.stroke(); }    // détroit plus clair
  c.lineWidth = 3; for (const o of [-24, 20]) { c.beginPath(); for (let v = 0; v <= 1.001; v += .02) { const px = isle(v) + o, py = y + v * h; v ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); }
  const sv = .45, sx = isle(sv) - 2, sy = y + sv * h; c.beginPath();
  for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2 - Math.PI / 2, r = k % 2 ? 9 : 22; c[k ? 'lineTo' : 'moveTo'](sx + Math.cos(a) * r, sy + Math.sin(a) * r); } c.closePath(); c.fill();
  c.font = 'italic 30px Georgia, serif'; c.textAlign = 'right'; c.fillText('Kill Devil Hills', sx - 34, sy + 10);
  c.fillText('Kitty Hawk', isle(.2) - 34, y + .2 * h); c.textAlign = 'center'; c.font = 'italic 34px Georgia, serif';
  c.save(); c.translate(x + w * .88, y + h * .5); c.rotate(Math.PI / 2); c.fillStyle = '#efe6d3'; c.fillRect(-170, -26, 340, 40); c.fillStyle = ink; c.fillText('Océan Atlantique', 0, 0); c.restore();
  c.lineWidth = 2; c.strokeRect(x, y, w, h);
  c.restore();
}
function engraveFlyer(c, x, y, w, h, ink) {        // le Flyer de trois quarts au-dessus des dunes, en taille-douce
  c.save(); c.strokeStyle = c.fillStyle = ink; c.lineWidth = 2.2;
  for (let yy = y + 6; yy < y + h * .64; yy += 11) { c.beginPath(); c.moveTo(x, yy); c.lineTo(x + w, yy); c.stroke(); }          // ciel en trame
  const dune = k => y + h * (.6 + .06 * Math.sin(k * .5) + .05 * Math.sin(k * .17 + 1));
  c.fillStyle = '#efe6d3'; c.beginPath(); c.moveTo(x, dune(0)); for (let k = 0; k <= 60; k++) c.lineTo(x + w * k / 60, dune(k)); c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.closePath(); c.fill();
  c.fillStyle = ink; c.lineWidth = 3; c.beginPath(); c.moveTo(x, dune(0)); for (let k = 0; k <= 60; k++) c.lineTo(x + w * k / 60, dune(k)); c.stroke();
  c.lineWidth = 1.8; for (let k = 0; k < 160; k++) { const px = x + ((k * 37) % 100) / 100 * w * .96, py = y + h * (.72 + ((k * 53) % 100) / 100 * .26); c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo(px + 14, py - 5, px + 34, py - 2); c.stroke(); }
  const cx = x + w * .5, cy = y + h * .33, s = w * .8;
  c.fillStyle = '#efe6d3'; c.fillRect(cx - s * .5, cy - s * .12, s, s * .24); c.fillStyle = ink;
  const wingL = (dy, sk) => { c.beginPath(); c.moveTo(cx - s * .32, cy + dy + sk); c.quadraticCurveTo(cx, cy + dy - s * .02, cx + s * .26, cy + dy - sk); c.lineTo(cx + s * .27, cy + dy - sk + s * .02); c.quadraticCurveTo(cx, cy + dy + s * .005, cx - s * .32, cy + dy + sk + s * .022); c.closePath(); c.fill(); };
  wingL(-s * .06, s * .012); wingL(s * .04, s * .012);
  c.lineWidth = 2.4; for (let k = 0; k < 7; k++) { const px = cx - s * .28 + k * s * .085; c.beginPath(); c.moveTo(px, cy - s * .05 + s * .008 * (3 - k) / 3); c.lineTo(px, cy + s * .045 + s * .008 * (3 - k) / 3); c.stroke(); }
  c.lineWidth = 1.2; for (let k = 0; k < 6; k++) { const px = cx - s * .28 + k * s * .085; c.beginPath(); c.moveTo(px, cy - s * .05); c.lineTo(px + s * .085, cy + s * .045); c.moveTo(px + s * .085, cy - s * .05); c.lineTo(px, cy + s * .045); c.stroke(); }
  c.lineWidth = 2.6; c.beginPath(); c.moveTo(cx + s * .2, cy); c.lineTo(cx + s * .42, cy - s * .01); c.moveTo(cx + s * .2, cy + s * .04); c.lineTo(cx + s * .42, cy + s * .005); c.stroke();
  for (const dy of [-.025, .012]) { c.beginPath(); c.ellipse(cx + s * .43, cy + s * dy, s * .05, s * .009, -.05, 0, Math.PI * 2); c.fill(); }     // gouvernail de profondeur à l'avant
  c.beginPath(); c.moveTo(cx - s * .3, cy - s * .005); c.lineTo(cx - s * .44, cy - s * .005); c.stroke();
  c.fillRect(cx - s * .47, cy - s * .06, s * .03, s * .09);                                                                              // dérive arrière
  for (const px of [-.1, .02]) { c.beginPath(); c.ellipse(cx - s * .3 + px * s * .1, cy - s * .005, s * .006, s * .05, 0, 0, Math.PI * 2); c.stroke(); }   // hélices
  c.fillStyle = 'rgba(42,33,27,.35)'; c.beginPath(); c.ellipse(cx - s * .02, y + h * .74, s * .26, s * .015, 0, 0, Math.PI * 2); c.fill();   // ombre au sol
  c.lineWidth = 2; c.strokeRect(x, y, w, h);
  c.restore();
}
function emblemFlyer(c, cx, cy, r, col) {          // biplan vu de face dans un médaillon
  c.save(); c.strokeStyle = c.fillStyle = col; c.lineWidth = r * .03;
  c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.stroke(); c.lineWidth = r * .012; c.beginPath(); c.arc(cx, cy, r * .93, 0, Math.PI * 2); c.stroke();
  c.lineWidth = r * .05;
  for (const dy of [-.16, .14]) { c.beginPath(); c.moveTo(cx - r * .78, cy + dy * r + r * .02); c.quadraticCurveTo(cx, cy + dy * r - r * .04, cx + r * .78, cy + dy * r + r * .02); c.stroke(); }
  c.lineWidth = r * .02; for (let k = -3; k <= 3; k++) { c.beginPath(); c.moveTo(cx + k * r * .22, cy - r * .15); c.lineTo(cx + k * r * .22, cy + r * .15); c.stroke(); }
  for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(cx + sx * r * .22, cy - r * .01, r * .05, r * .2, 0, 0, Math.PI * 2); c.stroke(); }
  c.font = `italic ${Math.round(r * .2)}px Georgia, serif`; c.textAlign = 'center'; c.fillText('1903', cx, cy + r * .62);
  c.restore();
}
popupBook({
  title: meta.titre, subtitle: meta.sousTitre,
  // la page lue juste avant que la double page ne se dresse : ce qu'on va voir, en une ou deux phrases (140 signes au plus)
  intro: 'Sur les dunes de Kill Devil Hills, un matin glacé, les frères Wright lancent leur Flyer sur un rail de bois.',
  cloth: meta.livre.toile, gold: meta.livre.or, ground: '#d8c08d', emblem: emblemFlyer, frontispiece: engraveMap,
  epilogue: {
    title: 'Épilogue',
    text: `Ce 17 décembre 1903, les frères Wright volent quatre fois. Le premier vol, celui d'Orville, dure douze secondes et couvre trente-sept mètres ; le dernier, piloté par Wilbur, tient cinquante-neuf secondes sur deux cent soixante mètres.

Peu après, une rafale soulève le Flyer posé dans le sable et le retourne. Il ne volera plus jamais.

John T. Daniels, qui n'avait jamais tenu un appareil photographique, a pressé la poire au bon instant : son cliché du premier envol est devenu l'une des images les plus célèbres du siècle.`,
    caption: 'Le Flyer original est aujourd’hui exposé au musée national de l’Air et de l’Espace, à Washington.',
    illustration: engraveFlyer,
  },
});

// ---------------------------------------------------------------- le sable, collé sur la page
// groundAt rend le dessus exact : G sur la deuxième couche (sable clair), G − 0,008 dans la bande du bord, 0,002 hors du sol
groundPiece({ pts: symBlob(4.5, 3.15), color: '#a3a466', second: { pts: blob(-.2, .3, 3.75, 2.5, 120, .7, 5.3), color: '#e6c88e' } });

// ---------------------------------------------------------------- dunes en courbes de niveau
const SAND = ['#d4ad6c', '#ddb97a', '#e6c68b', '#cda066'];
contourHill(2.3, -1.35, 1.0, 9, SAND, 6.5, { step: .05 });                 // Kill Devil Hill, d'où ils lançaient les planeurs
contourHill(-1.0, -1.95, .45, 3, SAND, 6.9);
contourHill(4.0, .9, .5, 4, SAND, 7.1);
contourHill(-4.0, 1.3, .42, 3, SAND, 7.3);
contourHill(.6, 2.3, .38, 2, SAND, 7.5);

// collage de sables : pièces déchirées plus claires, plus sèches, plus humides
patches(46, [-4.2, 4.2, -2.0, 2.9], ['#ebcf98', '#dcbc82', '#e8d2a6', '#d2ad73', '#efdcb4'], 7.3, { accept: (x, z) => (x / 4.0) ** 2 + (z / 2.7) ** 2 < 1 });
// rides de sable laissées par le vent du nord, et laisse de mer : galets, coquillages, bois flotté
ripples(2.0, -1.0, .9, 7, 7.6, { color: '#c99c5c', rot: -.3 });
ripples(.4, 1.3, 1.4, 9, 7.8, { color: '#d6ae70', rot: .15, gap: .06 });
ripples(-1.2, 2.2, 1.1, 6, 8.0, { color: '#d6ae70', rot: -.1, gap: .055 });
ripples(3.2, 1.9, .9, 6, 8.1, { color: '#cfa466', rot: .4, gap: .05 });

// ---------------------------------------------------------------- l'Atlantique qui se déroule au fond
// l'eau n'est pas un solide : ses vagues glissent sur la plage (./diorama contacts : userData.liquide, elle porte)
const nSea = world.children.length;
const sea = ribbon([[-4.4, -2.35], [-2.2, -2.65], [0, -2.5], [2.1, -2.85], [4.4, -2.4]], {
  width: u => .36 + .05 * Math.sin(u * 17), color: '#4f86a8', t0: 7.0, t1: 9.0, waves: 46, flow: 2, waveSide: .85,
});
world.children.slice(nSea).forEach(o => o.userData.liquide = true);

litter(90, [-4.3, 4.3, -2.35, -1.75], 9.2, { colors: ['#cfc7b6', '#a89f8e', '#e9e1cf', '#8f8676', '#d9c2a0'], size: [.006, .016], accept: (x, z) => sea.dist(x, z) > .2 && sea.dist(x, z) < .5 });
litter(110, [-4.2, 4.2, -1.6, 2.8], 9.6, { colors: ['#c4a273', '#b8935f', '#9e8a70', '#e2d3b8', '#f1ebe0'], size: [.008, .02], accept: (x, z) => (x / 4.1) ** 2 + (z / 2.8) ** 2 < 1 && Math.hypot(x + 3.35, z + 1.05) > .4 && Math.hypot(x + 2.35, z + 1.5) > .32 });   // pas sous le camp

// ---------------------------------------------------------------- ciel de décembre : toile de fond, dunes lointaines, soleil bas
skyTheatre({
  t0: 8.0, skyGlow: .4, sky: ['#3f78ad', '#5f95c4', '#8fb6d4', '#c3d7e2', '#ece3cc'], ranges: ['#e3cfa6', '#d3bc92', '#c2aa80'], rangeH: [.3, .8],
  sun: { color: '#f5c35a', rays: '#eaa14a', pos: [-2.6, 2.3] }, clouds: 5, cloudCol: ['#eceae4', '#ffffff'],
});

// ---------------------------------------------------------------- le camp : hangar du Flyer et baraque d'habitation
const shed = foldHouse({ x: -3.35, z: -1.05, w: .62, d: .36, h: .2, rh: .09, wall: '#9c6f48', roof: '#433630', rot: .12, t0: 10.0, shingles: false, planks: true, round: false });
const hut = foldHouse({ x: -2.35, z: -1.5, w: .44, d: .32, h: .19, rh: .1, wall: '#ad8358', roof: '#3d322c', rot: -.18, t0: 10.5, shingles: false, planks: true });
paperSmoke(t => hut.chimneyTop(), { t0: 12.4, count: 7, rise: .55, size: .032, color: '#f1eee8', cycles: 9, drift: [-.32, .04] });
// manche à air : le vent du nord (≈ 40 km/h) souffle face à l'avion, de +x vers -x
paperFlag(-1.95, -.85, 11.2, { colors: ['#efe6d2', '#c44b36', '#efe6d2', '#c44b36'], vertical: true, w: .17, h: .05, pole: .42, cycles: 60, dir: Math.PI });
// réservoir d'eau et caisse de matériel
{
  const barrel = new THREE.Group(), crate = new THREE.Group();
  { // tonneau : douelles (facettes), deux cercles de fer, couvercle
    const prof = [[.039, -.045], [.045, -.025], [.047, 0], [.045, .025], [.039, .045]].map(([r, y]) => new THREE.Vector2(r, y));
    const b = new THREE.Mesh(new THREE.LatheGeometry(prof, 16), paperMat('#86603e', { flatShading: true })); b.castShadow = b.receiveShadow = true; barrel.add(b);
    for (const y of [-.03, .03]) { const h = new THREE.Mesh(new THREE.TorusGeometry(.0462, .0016, 6, 32), new THREE.MeshStandardMaterial({ color: 0x2c2826, metalness: .6, roughness: .45 })); h.rotation.x = Math.PI / 2; h.position.y = y; barrel.add(h); }
    const lid = new THREE.Mesh(new THREE.CircleGeometry(.039, 24), paperMat('#9a7350')); lid.rotation.x = -Math.PI / 2; lid.position.y = .0448; barrel.add(lid);
  }
  { // caisse : six faces + planches et traverses collées
    const box = new THREE.Mesh(new THREE.BoxGeometry(.09, .06, .07), paperMat('#b9976a')); box.castShadow = box.receiveShadow = true; crate.add(box);
    for (const sz of [1, -1]) { for (const y of [-.024, .024]) { const s2 = new THREE.Mesh(new THREE.BoxGeometry(.092, .008, .002), paperMat('#9c7b52')); s2.position.set(0, y, sz * .036); crate.add(s2); }
      const d = new THREE.Mesh(new THREE.BoxGeometry(.1, .007, .002), paperMat('#9c7b52')); d.rotation.z = .55; d.position.z = sz * .0378; crate.add(d); }
    for (let k = 1; k < 4; k++) { const l = new THREE.Mesh(new THREE.BoxGeometry(.0012, .0005, .07), paperMat('#8a6a46')); l.position.set(-.045 + k * .0225, .0302, 0); crate.add(l); }
  }
  barrel.position.set(-2.95, G + .045, -.75); crate.position.set(-2.8, G + .03, -.68); crate.rotation.y = .4;
  world.add(barrel, crate); dropIn(barrel, 11.0, .5, .6, .05); dropIn(crate, 11.15, .5, .6, .05);
  blockers.push({ x: -2.9, z: -.72, r: .15 });
}

// ---------------------------------------------------------------- la station de sauvetage de Kill Devil Hills (d'où venaient les témoins)
const station = foldHouse({ x: -4.0, z: -.25, w: .5, d: .4, h: .26, rh: .16, wall: '#efe8da', roof: '#a8432f', rot: .35, t0: 9.8, door: '#3d5a6e' });
paperFlag(-3.62, .1, 10.9, { colors: ['#b8372c', '#f2ede2', '#b8372c', '#f2ede2', '#b8372c'], vertical: false, w: .15, h: .09, pole: .5, cycles: 48, dir: Math.PI });
paperSmoke(t => station.chimneyTop(), { t0: 12.0, count: 6, rise: .5, size: .026, color: '#e2ded6', cycles: 8, drift: [-.3, .05] });
// clôture de piquets autour du camp
uvScale(5);
for (let i = 0; i < 16; i++) {
  const x = -3.95 + i * .13, z = -1.62 + Math.sin(i * .7) * .03;
  if (!isFreeFence(x, z)) continue;
  const post = cardPiece(shapeOf([[-.007, 0], [.007, 0], [.007, .075], [0, .085], [-.007, .075]]), jitter('#8f7556'), .005);
  post.position.set(x, G, z); post.rotation.y = R(-.2, .2); world.add(post);
  const t0 = 10.2 + i * .05; onUpdate(t => { const p = life(t, t0, t0 + .4); post.visible = p > 0; post.scale.y = Math.max(.01, spring(p)); });
}
uvScale(1);
function isFreeFence(x, z) { return Math.hypot(x + 3.35, z + 1.05) > .35 && Math.hypot(x + 2.35, z + 1.5) > .28; }
// un bateau de pêche plié qui tangue sur la mer
{
  const boat = paperBoat('#f4efe4', .9); world.add(boat);
  onUpdate(t => {
    const p = life(t, 10.6, 11.2), u = .32 + .3 * cyc(t, 1), q = sea.curve.getPointAt(u), ts = step12(t);
    boat.visible = p > 0; boat.scale.setScalar(Math.max(.01, spring(p)));
    boat.position.set(q.x, sea.top + .004 + .004 * osc(ts, 5), q.z + .08);
    boat.rotation.set(.07 * osc(ts, 3.1), .2, .05 * osc(ts, 2.3));
  });
}

// ---------------------------------------------------------------- le rail de lancement (le « Grand Junction Railroad », 18 m)
const RZ = .55, RX0 = -3.75, RX1 = -1.75;
// quatre longueurs de 2×4 posées bout à bout, coiffées d'un feuillard de fer, sur leurs cales
{
  const segL = (RX1 - RX0) / 4;
  for (let k = 0; k < 4; k++) {
    const sg = group(); sg.position.set(RX0 + (k + .5) * segL, G, RZ);
    const plank = flatPiece(rect(-segL / 2 + .002, -.011, segL / 2 - .002, .011), k % 2 ? '#7a5c3e' : '#6e5338', .016); plank.position.y = .006; sg.add(plank);
    for (let j = 1; j < 6; j++) { const l = flatPiece(rect(-segL / 2 + .01, -.0004 - .007 + j * .0028, segL / 2 - .01, .0004 - .007 + j * .0028), '#5c4630', .0006, null, { cut: false }); l.position.y = .0222; sg.add(l); }   // veinage
    rod(sg, [-segL / 2 + .004, .0235, 0], [segL / 2 - .004, .0235, 0], .0022, '#55575c', { metal: true });
    for (let j = 0; j < 3; j++) { const sl = flatPiece(rect(-.009, -.028, .009, .028), '#8a7253', .006); sl.position.set(-segL / 2 + .05 + j * (segL - .1) / 2, 0, 0); sg.add(sl); }
    bake(sg); dropIn(sg, 11.0 + k * .18, .5, .7, .04);
  }
}
footprints([[-2.4, -1.3], [-2.6, -.6], [-2.9, .1], [-3.2, .45]], 12.0);       // de la baraque au rail
footprints([[-1.6, .3], [-.6, .5], [.6, .7], [1.5, .62]], 12.3, { span: 1.4 });   // le long de la piste
blockers.push({ x: -2.75, z: RZ, r: .7 });

// ---------------------------------------------------------------- oyats
const oyats = [];
scatter(340, [-4.4, 4.4, -2.2, 3.0], (x, z) => { const g = grassTuft(x, z, 10.6 + (x + 4.5) / 9 * 2.2 + R(0, .3), { color: pick(['#7f8b45', '#8e9650', '#6f7d3f', '#97994f', '#a3a15c']), h: R(.04, .085), w: R(.05, .085) }); oyats.push([g, x, z]); return g; }, {
  minDist: .1, accept: (x, z) => (x / 4.3) ** 2 + (z / 3.0) ** 2 < 1 && sea.dist(x, z) > .12 && !(Math.abs(z - RZ) < .9 && x > -4 && x < 2.2), pad: .02,
});
// retirées après coup (le tirage ne change pas) : celles à cheval sur un bord (marche de dune, bord du sable clair) ; leurs
// brins entreraient dans la couche du dessus ou flotteraient au-dessus de celle du dessous
for (const [g, x, z] of oyats) {
  const y = groundAt(x, z);
  if ([[.045, 0], [-.045, 0], [0, .045], [0, -.045]].some(([a, b]) => groundAt(x + a, z + b) !== y)) g.removeFromParent();
}

// ---------------------------------------------------------------- le Wright Flyer en papier (avant = +x, envergure selon z)
// Maquette au 1/250 environ : mousseline cambrée tendue sur 39 nervures, montants en tourillons, haubans croisés,
// moteur à 4 cylindres à ailettes, transmission par chaînes (dont une croisée), hélices vrillées contrarotatives.
const flyer = group(), body = group(flyer);
const MUSLIN = '#f1e8d2', SPRUCE = '#b58c5c', ASH = '#a07a4e', STEEL = '#3b3a3c';
const SPAN = 1.05, CH = .17, GAP = .15, Y0 = .045;
const camber = u => .011 * Math.sin(Math.PI * Math.pow(u, .62));                 // u = 0 bord de fuite → 1 bord d'attaque
const wingTip = (u, v) => { const e = Math.abs(2 * v - 1); return [e > .965 ? Math.sqrt(Math.max(.05, 1 - ((e - .965) / .035) ** 2)) : 1, 1]; };
function wing(y, t0) {
  const wg = group(body); wg.position.y = y;
  wg.add(curvedCard(CH, SPAN, camber, MUSLIN, { thick: .0022, nx: 18, nz: 60, outline: wingTip }));
  for (let k = 0; k <= 38; k++) {                                                    // nervures en relief sous la toile (poches cousues)
    const z = -SPAN / 2 + .012 + k * (SPAN - .024) / 38;
    const r = curvedCard(CH * .99, .0026, u => camber(u) + .0032, k % 2 ? shade(MUSLIN, .93) : shade(MUSLIN, .9), { thick: .0016, nx: 14, nz: 1 });
    r.position.z = z; wg.add(r);
  }
  rod(wg, [CH / 2 - .002, camber(1) + .001, -SPAN / 2 + .004], [CH / 2 - .002, camber(1) + .001, SPAN / 2 - .004], .0028, SPRUCE);    // longeron avant
  rod(wg, [-CH / 2 + .004, .0015, -SPAN / 2 + .01], [-CH / 2 + .004, .0015, SPAN / 2 - .01], .0011, STEEL, { metal: true });     // fil de bord de fuite
  bake(wg); dropIn(wg, t0, .8, .9, .15);
  return wg;
}
wing(Y0, 11.7);
uvScale(4);
// montants : 9 paires de tourillons qui se dressent, puis les haubans croisés se tendent baie par baie
const struts = [], NB = 8, zs = k => -SPAN / 2 + .03 + k * (SPAN - .06) / NB, SX = [-CH * .36, CH * .38];
for (let k = 0; k <= NB; k++) for (const x of SX) {
  const sg = new THREE.Group(); sg.position.set(x, Y0 + camber(x / CH + .5), zs(k)); body.add(sg);
  rod(sg, [0, 0, 0], [0, GAP - camber(x / CH + .5) * .2, 0], .0024, SPRUCE);
  struts.push(sg);
}
onUpdate(t => struts.forEach((s, i) => { const p = spring(life(t, 12.1 + i * .02, 12.5 + i * .02), 5, 12); s.visible = p > 0; s.scale.y = Math.max(.01, p); }));
const bays = [];
for (let k = 0; k < NB; k++) {
  if (k === NB / 2 - 1 || k === NB / 2) continue;                                    // baies centrales libres (moteur, pilote)
  const bg = group(body);
  for (const x of SX) {
    rod(bg, [x, Y0 + .008, zs(k)], [x, Y0 + GAP, zs(k + 1)], .0006, STEEL, { metal: true, segs: 4 });
    rod(bg, [x, Y0 + .008, zs(k + 1)], [x, Y0 + GAP, zs(k)], .0006, STEEL, { metal: true, segs: 4 });
  }
  bake(bg); bays.push(bg);
}
onUpdate(t => bays.forEach((b, i) => { b.visible = life(t, 12.55 + i * .06, 12.6 + i * .06) > 0; }));
wing(Y0 + GAP, 12.5);
// patins : lattes de frêne cintrées, relevées à l'avant, avec leurs entretoises
function skid(z) {
  const pts = [[-.3, .002], [-.1, .002], [.15, .002], [.3, .006], [.38, .02], [.42, .038], [.41, .05]].map(([x, y]) => V3(x, y, z));
  const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, .0034, 6), paperMat(ASH)); m.castShadow = true; return m;
}
const skids = group(body);
for (const z of [-.1, .1]) { skids.add(skid(z)); for (const x of [-.12, .05, .2]) rod(skids, [x, .004, z], [x, Y0 + .004, z], .0018, ASH); }
bake(skids); dropIn(skids, 11.6, .5, .4, .02);
// gouvernail de profondeur biplan à l'avant (canard), sur ses longerons
const canard = group(body); canard.position.set(.38, .06, 0);
for (const y of [0, .045]) {
  const c = curvedCard(.08, .34, u => .004 * Math.sin(Math.PI * u), MUSLIN, { thick: .002, nx: 10, nz: 24, outline: (u, v) => [Math.abs(2 * v - 1) > .9 ? .75 : 1, 1] }); c.position.y = y; canard.add(c);
  for (let k = 0; k <= 10; k++) { const r = curvedCard(.08, .0022, u => .004 * Math.sin(Math.PI * u) + .0013, shade(MUSLIN, .9), { thick: .0013, nx: 8, nz: 1 }); r.position.set(0, y, -.16 + k * .032); canard.add(r); }
}
for (const z of [-.12, -.04, .04, .12]) rod(canard, [0, .003, z], [0, .045, z], .0017, SPRUCE);
for (const z of [-.1, .1]) { rod(canard, [-.03, .02, z], [-.38, -.012, z], .0022, SPRUCE); rod(canard, [-.03, .03, z], [-.33, .115, z], .0018, SPRUCE); }
bake(canard); dropIn(canard, 12.9, .6, .5, .05);
// gouvernail de direction double à l'arrière, qui se déplie sur ses poutres
const rudderH = group(body); rudderH.position.set(-.36, Y0 + .01, 0);
const rudder = group(rudderH);
for (const z of [-.025, .025]) {
  uvScale(4);
  const r = cardPiece(shapeOf([[-.045, 0], [.045, 0], [.047, .12], [.035, .132], [-.035, .132], [-.047, .12]]), MUSLIN, .003); r.position.z = z; rudder.add(r);
  for (let k = 0; k <= 5; k++) rod(rudder, [-.042 + k * .0168, .002, z + .002], [-.042 + k * .0168, .128, z + .002], .0012, shade(MUSLIN, .88));
}
for (const z of [-.06, .06]) { rod(rudderH, [0, .05, z], [.24, .08, z], .002, SPRUCE); rod(rudderH, [0, .0, z * .5], [.24, -.02, z], .0018, SPRUCE); }
bake(rudder); bake(rudderH, { skip: [rudder] });
onUpdate(t => { const p = life(t, 13.0, 13.6); rudderH.visible = p > 0; rudder.rotation.x = -Math.PI / 2 * (1 - spring(p, 4.5, 10)); });
// moteur de 12 ch : carter, 4 cylindres à ailettes, volant, radiateur à lamelles et réservoir suspendu
const engine = group(body); engine.position.set(-.02, Y0 + .012, .06);
{
  const dark = paperMat('#4a4a50'), fin = paperMat('#5c5c62');
  const crank = new THREE.Mesh(new THREE.CylinderGeometry(.014, .014, .07, 18), dark); crank.rotation.x = Math.PI / 2; crank.position.y = .012; engine.add(crank);
  for (let k = 0; k < 4; k++) {
    const cyl = new THREE.Group(); cyl.position.set(.004, .03, -.026 + k * .0175); cyl.rotation.z = -.35; engine.add(cyl);
    const b = new THREE.Mesh(new THREE.CylinderGeometry(.0065, .0065, .03, 14), dark); b.position.y = .012; cyl.add(b);
    for (let f = 0; f < 6; f++) { const d = new THREE.Mesh(new THREE.CylinderGeometry(.0088, .0088, .0012, 16), fin); d.position.y = .002 + f * .004; cyl.add(d); }
  }
  const fly = new THREE.Mesh(new THREE.CylinderGeometry(.022, .022, .005, 32), paperMat('#3a3a3e')); fly.rotation.x = Math.PI / 2; fly.position.set(0, .012, .04); engine.add(fly);
  for (let k = 0; k < 6; k++) rod(engine, [0, .012, .0428], [Math.cos(k) * .019, .012 + Math.sin(k) * .019, .0428], .0012, '#55555a');
  const rad = group(engine); rad.position.set(-.02, .02, -.075);
  rad.add(cardPiece(rect(-.004, 0, .004, .09), '#6b6b70', .02));
  for (let k = 0; k < 14; k++) { const sl = cardPiece(rect(-.0055, 0, .0055, .0014), '#8a8a90', .022, null, { cut: false }); sl.position.y = .004 + k * .006; rad.add(sl); }
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(.007, .007, .03, 14), paperMat('#7d7f84')); tank.position.set(.02, GAP - .02, -.03); engine.add(tank);
  engine.traverse(o => { if (o.isMesh) o.castShadow = true; });
}
bake(engine); dropIn(engine, 12.3, .5, .5, .02);
// hélices propulsives contrarotatives (pales vrillées en deux demi-cartes) et leurs chaînes
const props = [], hubY = Y0 + GAP / 2;
for (const z of [-.2, .2]) {
  const hub = group(body); hub.position.set(-.13, hubY, z);
  const blade = sgn => { const b = new THREE.Group(); const m = cardPiece(shapeOf([[-.006, .012], [.006, .012], [.014, .07], [.016, .105], [.008, .122], [-.006, .118], [-.012, .09], [-.008, .04]]), SPRUCE, .003); b.add(m); b.rotation.x = sgn > 0 ? 0 : Math.PI; m.rotation.y = .5 * sgn * Math.sign(z); return b; };
  const bl = group(hub); bl.rotation.y = Math.PI / 2; bl.add(blade(1), blade(-1));
  const boss = new THREE.Mesh(new THREE.CylinderGeometry(.009, .009, .012, 16), paperMat(ASH)); boss.rotation.z = Math.PI / 2; hub.add(boss);
  props.push({ hub: bl, dir: Math.sign(z) });
  const chain = group(body);     // les chaînes apparaissent avec leur hélice (sinon elles flottent dès l'ouverture)
  rod(chain, [-.13, hubY, z * .97], [-.02, Y0 + .024, .06 + Math.sign(z) * .02], .0013, STEEL, { metal: true, segs: 5 });     // chaîne, brin haut
  rod(chain, [-.13, hubY - .012, z * .97], [-.02, Y0 + .012, .06 + Math.sign(z) * .02], .0013, STEEL, { metal: true, segs: 5 });  // brin bas
  onUpdate(t => { const p = life(t, 13.1, 13.6); hub.visible = chain.visible = p > 0; hub.scale.setScalar(Math.max(.01, spring(p))); });
}
uvScale(1);
// Orville, couché à plat ventre sur l'aile inférieure, à gauche du moteur
const orville = puppet({ body: '#3b3a3d', body2: '#353437', legs: '#2e2d30', hat: 'cap', hatColor: '#4a4743', hair: '#3a2a20' });
orville.g.rotation.z = -Math.PI / 2; orville.g.position.set(-.09, Y0 + .02, -.04); body.add(orville.g);
onUpdate(t => { const p = life(t, 13.4, 13.9); orville.g.visible = p > 0; orville.g.scale.setScalar(Math.max(.01, spring(p))); posePuppet(orville, t, 'idle'); });

// chronologie du vol
const XS = -3.35, T = { spin: 15.4, roll: 17.0, lift: 18.6, touch: 23.8, stop: 24.8 };
function flyerState(t) {
  if (t < T.roll) return { x: XS, y: 0, pitch: 0 };
  if (t < T.lift) { const u = prog(t, T.roll, T.lift); return { x: lerp(XS, -2.2, u * u), y: 0, pitch: -.03 * u }; }
  if (t < T.touch) {                                                  // vol ondulant, jamais plus de 3 m au-dessus du sable
    const u = prog(t, T.lift, T.touch);
    return { x: lerp(-2.2, 1.35, u), y: .32 * Math.pow(Math.sin(u * Math.PI), .55) + .035 * Math.sin(u * 14), pitch: .09 * Math.cos(u * 14) + .1 * (1 - 2 * u) };
  }
  const u = easeOut(prog(t, T.touch, T.stop)); return { x: lerp(1.35, 1.62, u), y: 0, pitch: -.04 * (1 - u) };
}
const railY = G + .026;
// le chariot de lancement : une traverse de bois posée sur le feuillard, sous les patins ; elle roule avec l'avion
// et reste sur le rail à l'envol (sans elle, les patins, de part et d'autre du rail, ne reposaient sur rien)
const TRUCK = .006, SKID_LOW = .0014;
const truck = group(), plank = flatPiece(rect(-.03, -.115, .03, .115), '#8a6a44', TRUCK); truck.add(plank);
onUpdate(t => { const p = life(t, 11.7, 12.2); truck.visible = p > 0; truck.scale.y = Math.max(.01, spring(p)); truck.position.set(flyerState(Math.min(t, T.lift)).x, railY, RZ); });
onUpdate(t => {
  const s = flyerState(t);                                            // trajectoire continue
  // au-dessus du rail : sur le chariot ; au-delà, sur le sable (raccord lissé en vol)
  const onRail = railY + TRUCK + SKID_LOW, base = lerp(onRail, groundAt(s.x, RZ) + SKID_LOW, smooth(prog(s.x, RX1, RX1 + .4)));
  flyer.position.set(s.x, base + s.y, RZ);
  body.rotation.z = s.pitch; body.rotation.x = s.y > .01 ? .035 * osc(t, 6) : 0;
  canard.rotation.z = -s.pitch * 2;
  const k = easeInOut(prog(t, T.spin, T.stop + 1.5)), a = k * Math.PI * 2 * 44;    // nombre de tours entier (assez lent pour ne pas stroboscoper à 60 i/s)
  props.forEach(p => p.hub.rotation.x = p.dir * a);
});
paperSmoke(t => V(flyerState(t).x - .1, G, RZ), { t0: 13.5, count: 6, rise: .1, size: .03, color: '#e4d2a3', cycles: 18, drift: [-.25, 0], on: t => prog(t, T.touch, T.touch + .2) * (1 - prog(t, T.stop + .6, T.stop + 1.6)) });
function V(x, y, z) { return new THREE.Vector3(x, y, z); }

// ---------------------------------------------------------------- les témoins (pantins à attaches parisiennes)
// Contacts (contrôle : ./diorama contacts) : chaque pantin a sa place, à côté de ce qu'il regarde, jamais dedans ;
// sur un escalier ou une terrasse, yAt = le dessus exact de ce qui le porte ; ce qu'il foule est sans touffes ni cailloux.
const tip = RZ + SPAN / 2 + .07;
// Wilbur tient le bout de l'aile, court à côté pendant le roulage, puis rejoint l'avion
actor(puppet({ body: '#2f2e33', legs: '#2a292c', hat: 'cap', hatColor: '#3a3632', hair: '#3a2a20' }), [
  [0, [XS, tip]], [T.roll, [XS, tip]], [T.lift, [-2.2, tip]], [19.6, [-1.75, tip + .05]], [24.9, [-1.7, tip + .05]], [26.8, [1.35, tip - .1]],
], 13.6, { face: () => [10, RZ], pose: (t, m) => (t > 19.7 && t < 24.6 ? 'cheer' : m) });
// John T. Daniels, sauveteur, à l'appareil photo — il presse la poire au moment où l'avion quitte le rail
const tri = group(); tri.position.set(-1.9, G, 1.3);
uvScale(4);
for (const [a, l] of [[0, .2], [2.1, .2], [4.2, .2]]) { const leg = cardPiece(rect(-.003, 0, .003, l), '#6b5236', .004); leg.position.set(Math.cos(a) * .03, 0, Math.sin(a) * .03); leg.rotation.set(Math.sin(a) * .18, -a, -Math.cos(a) * .18); tri.add(leg); }
const box = new THREE.Mesh(new THREE.BoxGeometry(.06, .055, .05), paperMat('#3a2c22')); box.position.y = .21; tri.add(box);
const lens = cardPiece(circle(.014), '#1a1a1a', .02); lens.rotation.y = Math.PI / 2; lens.position.set(-.035, .21, 0); tri.add(lens);
uvScale(1);
tri.rotation.y = .5;
onUpdate(t => { const p = life(t, 13.2, 13.8); tri.visible = p > 0; tri.scale.y = Math.max(.01, spring(p)); });
const flash = new THREE.Mesh(new THREE.SphereGeometry(.03, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff6dc').multiplyScalar(5) }));
flash.position.set(-1.93, G + .24, 1.33); flash.userData.noShadow = true; flash.userData.noContact = true; world.add(flash);   // un éclair de magnésium : de la lumière, pas un solide
onUpdate(t => { const f = prog(t, T.lift - .05, T.lift + .1) * (1 - prog(t, T.lift + .1, T.lift + .45)); flash.visible = f > 0; flash.scale.setScalar(.4 + 1.6 * f); });
actor(puppet({ body: '#4a5a6c', legs: '#2f2d2b', hat: 'kepi', hatColor: '#2a3340', beard: '#5a4030' }), [[0, [-1.78, 1.38]]], 13.4, {
  face: () => [-2.6, RZ], pose: t => (t > T.lift - .3 && t < T.lift + .6 ? 'point' : 'idle'),
});
// les sauveteurs de la station de Kill Devil Hills : regardent depuis le camp, applaudissent, accourent
[['#3d4a5c', 'kepi'], ['#5c4636', 'cap'], ['#4a5a3d', 'top'], ['#6a3a32', 'cap']].forEach(([c, hat], i) => {
  const home = [-2.75 + i * .2, -.35 - (i % 2) * .14], dest = [1.1 + i * .14, RZ + (i % 2 ? -.62 : .55)];
  actor(puppet({ body: c, legs: '#2f2d2b', hat, hatColor: shade(c, .6), hair: pick(['#2b1d14', '#4a3022', '#1a1410']) }), [
    [0, home], [24.9 + i * .25, home], [27.2 + i * .1, dest],
  ], 13.5 + i * .12, { face: t => [flyerState(t).x, RZ], pose: (t, m) => (t > 19.2 + i * .2 && t < 24.7 ? 'cheer' : m), ph: i * 1.7 });
});
// le chien du camp poursuit l'avion
actor(puppet({ body: '#d9a441', legs: '#8a5d32' }, 'dog'), [
  [0, [-2.35, 1.05]], [T.lift - .2, [-2.35, 1.05]], [23.4, [.9, 1.0]], [24.4, [1.15, .98]],
], 13.7, { face: t => [flyerState(t).x, RZ] });

// ---------------------------------------------------------------- mouettes en origami au-dessus de la mer
for (let i = 0; i < 3; i++) {
  const b = origamiBird(i === 1 ? '#e9e5dc' : '#f6f2ea', .9); world.add(b.g);
  const n = i === 1 ? -3 : 2 + i, r = .9 + i * .3, cx = .8 - i * .8, cz = -2.4, y0 = .75 + i * .18;
  onUpdate(t => {
    const p = life(t, 13.0 + i * .3, 14.0 + i * .3), a = cyc(t, n) * Math.PI * 2 + i * 2.1;
    b.g.visible = p > 0;
    b.g.position.set(cx + Math.cos(a) * r, y0 + 2.5 * (1 - easeOut(p)) + .04 * osc(t, 1.5, i), cz + Math.sin(a) * r * .45);
    b.g.rotation.set(0, -a - Math.sign(n) * Math.PI / 2, -Math.sign(n) * .25);
    b.flap(t, i * 1.3, 8 + i);
  });
}

// ---------------------------------------------------------------- lumière : matin froid et clair de décembre
Object.assign(LOOK, { key: '#fff0d8', keyDir: [-6.5, 6.0, 5.0], hemi: '#d3dde8', rim: '#c0d4ff', bg: '#15120f', keyI: 4.8, hemiI: .5, rimI: 1.0, glow: .35 });

// ---------------------------------------------------------------- caméra (boucle fermée : la dernière clé rejoint la première)
const livre = bookShots();
run({
  title: meta.titre, subtitle: meta.sousTitre,
  // découpage en plans (temps de la scène ; joué TL.slow fois plus lentement). Un plan = un seul mouvement lent.
  // Plans enchaînés : `from` reprend le `to` précédent ; sinon c'est une coupe franche. Contrôle : node capture.mjs camcheck
  // le livre (fermé, ouverture, introduction, double page qui se dresse ; page de fin, gravure, fermeture) est cadré
  // par bookShots() ; les plans de la scène vont de livre.opening.at(-1).t[1] (6,4) à TL.read[0] (29,6)
  shots: [
    ...livre.opening,
    { t: [6.4, 9.6], from: livre.opening.at(-1).to, to: [[-0.3, 3.3, 7.8], [-.2, .7, -1.4]] },                    // lente avancée : dunes, mer, soleil, nuages
    // coupe : le camp et le rail s'assemblent
    { t: [9.6, 14.4], from: [[-1.0, 1.5, 3.6], [-2.8, .22, -.3]], to: [[-1.6, .75, 2.7], [-3.0, .18, .4]] },
    // coupe : au ras du sable, le Flyer, les hélices se lancent (presque fixe)
    { t: [14.4, 16.9], from: [[-2.25, .38, 2.2], [-3.2, .17, .6]], to: [[-2.35, .34, 2.1], [-3.2, .17, .6]] },
    // coupe : plan large du rail, le roulage
    { t: [16.9, 18.6], from: [[-1.9, .5, 2.75], [-2.75, .2, .55]], to: [[-1.85, .48, 2.7], [-2.6, .2, .55]] },
    // coupe : travelling latéral à la vitesse du Flyer, tout le vol
    { t: [18.6, 23.6], from: [[-1.7, .52, 2.8], [-2.05, .3, .55]], to: [[1.05, .46, 2.8], [1.2, .2, .55]], ease: x => x },
    // coupe : contrechamp, l'atterrissage dans le sable
    { t: [23.6, 25.4], from: [[2.55, .32, 2.1], [1.45, .18, .6]], to: [[2.5, .3, 2.0], [1.55, .16, .6]] },
    // coupe : plan d'ensemble qui s'élève, on accourt
    { t: [25.4, 27.4], from: [[2.8, 1.1, 3.6], [.6, .25, .1]], to: [[2.9, 1.3, 3.95], [.5, .25, .1]] },
    // coupe : de profil, la page se relève et presse le décor
    { t: [27.4, 29.6], from: [[10.2, 3.2, .6], [-.4, 1.3, -2.6]], to: [[10.6, 3.4, .1], [-.4, 1.5, -2.8]] },
    // la page de fin, sa gravure, la couverture qui revient
    ...livre.ending,
  ],
});
