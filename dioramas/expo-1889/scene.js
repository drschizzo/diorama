// L'EXPOSITION UNIVERSELLE DE 1889 — Paris, le Champ-de-Mars vu depuis le Trocadéro, un soir d'été 1889.
//
// RÉFÉRENCES (consultées pour la maquette)
//  · Servando, « Vue générale de l'Exposition universelle de Paris, 1889 », chromolithographie, musée Carnavalet (G.30813) :
//    plan d'ensemble, tour brun-rouge, longues verrières grises, dômes dorés, hautes cheminées rouges de la Galerie des
//    machines, ballon captif, bateaux sur la Seine.
//  · Neurdein frères, photographies de l'Exposition (BnF, domaine public) : grand arc sous le 1er étage, pavillons des
//    restaurants sur la plate-forme, campanile, fontaine de Coutan au pied de la tour ; foule en tenues sombres, ombrelles.
//  · Wikipédia FR (Exposition universelle de 1889, Tour Eiffel, Histoire de la tour Eiffel, Galerie des machines, Decauville).
//    Tour : 300 m (312 avec le drapeau), base de 125 m, plates-formes à 57,6 m, 115,7 m et 276 m, arcs décoratifs de 74 m de
//    diamètre à 39 m, 18 038 pièces, 2,5 millions de rivets ; peinte en brun-rouge. Phare tricolore au sommet et deux
//    projecteurs sur rails. Fontaine monumentale de Coutan devant le Dôme central, illuminée en couleurs chaque soir.
//    Chemin de fer Decauville (voie de 60 cm, 3 km, ouvert le 4 mai 1889). Ballons captifs. Galerie des machines : 420 m.
//  Compression d'échelle : 1 unité ≈ 93 m pour la tour (elle doit tenir sur la page), les pantins restent à l'échelle du
//  livre (≈ 0,15). Les couleurs des voitures Decauville, des bateaux et des pavillons ne sont pas documentées : elles sont
//  choisies, pas affirmées.
//
// SYNOPSIS DE BOUCLE (36 s)
//  0.0 –  1.0  livre toilé bleu nuit, fermé, sous un projecteur : « Exposition universelle », la tour dorée en médaillon
//  1.0 –  3.8  la couverture bascule ; la page de titre (plan gravé du Champ-de-Mars) tourne
//  3.9 –  5.9  la double page se dresse : ciel d'été imprimé, pelouse du Champ-de-Mars collée sur la page
//  5.6 – 14.5  CONSTRUCTION
//    5.9  la couche de gravier des allées tombe ;  6.3 les parterres déchirés et les haies se posent
//    6.4  la Seine se déroule avec ses quais ;  7.0 le pont d'Iéna se dresse arche par arche
//    7.4  les toits de Paris et le dôme des Invalides se lèvent devant le ciel, le soleil sort de sa fente
//    7.6  la Galerie des machines : murs qui se plient, verrière qui tombe, fermes qui s'emboîtent, cheminées rouges
//    8.4  le palais des Industries diverses, puis le Dôme central dont les fuseaux dorés se referment comme une fleur
//    8.8  les palais des Beaux-Arts et des Arts libéraux, leurs dômes ;  9.0 la fontaine de Coutan et son navire
//    9.2  les marronniers, les candélabres, la voie Decauville et ses portails, le ballon captif qui se gonfle
//    9.6 – 14.2  LA TOUR : piles de maçonnerie, quatre piliers ajourés qui montent tronçon par tronçon, les arcs,
//                la 1re plate-forme et ses quatre restaurants, la 2e, le fût qui descend du ciel, le campanile, le drapeau
//   13.6 – 14.5 les pantins se lèvent
// 14.5 – 27.0  L'ÉVÉNEMENT : une fin de journée à l'Exposition
//   14.6  le petit train Decauville sort du tunnel, s'arrête à la halte de la tour (19 – 21.4), repart, rentre au tunnel
//   15.0  les ascenseurs montent le long des piliers ; le ballon captif s'élève (15.2 – 19.5)
//   18.5 – 22  le soleil descend dans sa fente, le ciel rosit ; l'allumeur de réverbères passe dans l'allée
//   22.0  la nuit : le phare tricolore s'allume au sommet, les deux projecteurs balaient le ciel, la fontaine s'illumine
//         en couleurs, les fenêtres des restaurants s'éclairent, la foule applaudit
//   23.4 – 26.3  le ballon redescend ;  25.6 – 27.4 les lumières s'éteignent, le jour revient
// 27.0 – 30.0  la page du sol se relève contre le ciel : la tour se couche, tout s'aplatit
// 30.0 – 32.4  épilogue : 32 millions d'entrées, la tour sauvée par la science, Eiffel et ses 1 710 marches
// 32.4 – 35.0  la couverture revient en ramassant les pages → livre fermé
//
// MICRO-ÉVÉNEMENTS : le peintre qui boude la tour devant son chevalet (la « protestation des artistes » de 1887),
// la fillette au cerceau poursuivie par un chien, les pigeons en origami qui tournent autour de la tour, la fumée des
// cheminées de la Galerie, les deux bateaux à vapeur, les soldats en pantalon garance, l'allumeur de réverbères,
// la petite fontaine sous la tour, le ballon captif.
import {
  THREE, V3, TL, timeline, LOOK, seed, R, pick, clamp, lerp, prog, smooth, easeInOut, easeOut, spring, step12, cyc, osc, life, track,
  world, G, BOOK, paperMat, shade, jitter, flatPiece, cardPiece, shapeOf, rect, circle, blob, uvScale, glowMat,
  group, onUpdate, dropIn, blockers, popupBook, groundPiece, groundAt, foldHouse, grassTuft, scatter, makeHinge, hillLayers,
  ribbon, skyTheatre, paperSmoke, bake, patches, footprints, rod, curvedCard, tornPiece, litter, ripples, paperFlag, origamiBird,
  puppet, actor, posePuppet, popTree, crumpleGeo, rule, run,
} from 'diorama';   // le moteur, dans la version fixée par la fiche (champ « moteur »)
import meta from './diorama.json' with { type: 'json' };   // la fiche du diorama : titre et couleurs du livre (lue aussi par l'étagère)

timeline({ D: 36 });
seed(18890506);

// ---------------------------------------------------------------- outils
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const hex = c => '#' + c.getHexString();
const mixHex = (a, b, k) => hex(new THREE.Color(a).lerp(new THREE.Color(b), clamp(k)));
const interp = (T, y) => { if (y <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (y <= T[i][0]) { const [y0, v0] = T[i - 1], [y1, v1] = T[i]; return lerp(v0, v1, (y - y0) / (y1 - y0)); } return T[T.length - 1][1]; };
const show = (o, p) => { o.visible = p > 0; };
// pop vertical (carte ou assemblage qui se dresse sur sa base)
const rise = (o, t0, d = .5) => onUpdate(t => { const p = life(t, t0, t0 + d); o.visible = p > 0; o.scale.y = Math.max(.01, spring(p, 5, 11)); });
// dôme en fuseaux de papier : chaque fuseau est charnière à la base et se referme comme un pétale
function goreDome(parent, r, h, n, cols, t0, { rib = '#c79a3c', y = 0, lanternCol = '#c79a3c' } = {}) {
  const g = new THREE.Group(); g.position.y = y; parent.add(g);
  const petals = [];
  for (let k = 0; k < n; k++) {
    const a0 = k / n * Math.PI * 2, a1 = (k + 1) / n * Math.PI * 2, am = (a0 + a1) / 2;
    const hinge = new THREE.Group(); hinge.position.set(Math.cos(am) * r, 0, Math.sin(am) * r); hinge.rotation.y = -am; g.add(hinge);
    const P = [], rows = 8, prof = v => [r * Math.pow(Math.cos(v * Math.PI / 2), .85), h * Math.sin(v * Math.PI / 2)];
    const pt = (v, a) => { const [rr, yy] = prof(v); const da = a - am; return [rr * Math.cos(da) - r, yy, rr * Math.sin(da)]; };
    for (let j = 0; j < rows; j++) {
      const v0 = j / rows, v1 = (j + 1) / rows;
      for (const [aa, bb] of [[a0, am], [am, a1]]) {
        const p00 = pt(v0, aa), p01 = pt(v0, bb), p10 = pt(v1, aa), p11 = pt(v1, bb);
        P.push(...p00, ...p10, ...p01, ...p01, ...p10, ...p11);
      }
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    const uv = []; for (let i = 0; i < P.length / 3; i++) uv.push(P[i * 3 + 2] * 6, P[i * 3 + 1] * 6); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, paperMat(cols[k % cols.length], { side: THREE.DoubleSide, flatShading: true })); m.castShadow = true;
    const fold = new THREE.Group(); hinge.add(fold); fold.add(m);
    // nervure dorée le long de l'arête du fuseau
    const ribPts = []; for (let j = 0; j <= rows; j++) ribPts.push(V(...pt(j / rows, a0)).multiplyScalar(1.004));
    const rm = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ribPts), 16, Math.max(.0018, r * .02), 5), paperMat(rib)); fold.add(rm);
    petals.push(fold);
  }
  const lantern = new THREE.Group(); lantern.position.y = h; g.add(lantern);
  const lt = new THREE.Mesh(new THREE.CylinderGeometry(r * .16, r * .2, r * .35, 8), paperMat(lanternCol, { flatShading: true })); lt.position.y = r * .17; lantern.add(lt);
  const lc = new THREE.Mesh(new THREE.ConeGeometry(r * .2, r * .3, 8), paperMat(shade(lanternCol, .8), { flatShading: true })); lc.position.y = r * .5; lantern.add(lc);
  onUpdate(t => {
    petals.forEach((f, i) => { const p = life(t, t0 + i * .05, t0 + .7 + i * .05); f.visible = p > 0; f.rotation.z = -Math.PI / 2 * (1 - spring(p, 4.5, 10)); });
    const q = life(t, t0 + .7 + n * .05, t0 + 1.1 + n * .05); lantern.visible = q > 0; lantern.scale.setScalar(Math.max(.01, spring(q)));
  });
  return { g, lantern };
}
// grand hall à verrière : murs à charnières (fenêtres en arcade), voûte de verre cintrée, fermes en relief
function hall({ x, z, L, D, H, rise: vr = .12, rot = 0, wall = '#e6d7b8', trim = '#b4553a', glass = '#9fb3c2', t0, arches = 14, ribs = 12, band = '#3e6b92' }) {
  const g = group(); g.position.set(x, G, z); g.rotation.y = rot;
  g.add(flatPiece(rect(-L / 2, -D / 2, L / 2, D / 2), '#8c8273', .004));
  blockers.push({ x, z, r: Math.max(L, D) * .5 });
  const gm = glowMat(0xffc070), walls = [];
  const facade = (len, hh, n, gable) => {
    const sh = shapeOf(gable ? [[-len / 2, 0], [len / 2, 0], [len / 2, hh], ...Array.from({ length: 13 }, (_, i) => { const u = i / 12; return [len / 2 - u * len, hh + vr * Math.sin(Math.PI * u)]; }), [-len / 2, hh]] : [[-len / 2, 0], [len / 2, 0], [len / 2, hh], [-len / 2, hh]]);
    const sw = len / n, ww = sw * .52, wh = hh * .55;
    for (let i = 0; i < n; i++) {
      const cx = -len / 2 + (i + .5) * sw, hp = new THREE.Path(); hp.moveTo(cx - ww / 2, hh * .14); hp.lineTo(cx + ww / 2, hh * .14); hp.lineTo(cx + ww / 2, hh * .14 + wh - ww / 2);
      hp.absarc(cx, hh * .14 + wh - ww / 2, ww / 2, 0, Math.PI, false); hp.lineTo(cx - ww / 2, hh * .14); sh.holes.push(hp);
    }
    if (gable) { const fp = new THREE.Path(); fp.absarc(0, hh, vr * .75, 0, Math.PI, false); fp.lineTo(vr * .75, hh); sh.holes.push(fp); }
    return sh;
  };
  const deco = (f, shp, col, off, m) => { const p = flatPiece(shp, col, .002, m, { cut: false }); p.position.y = -.0035 - off; f.add(p); return p; };
  // les quatre murs se lèvent (charnières), avec bandeau de céramique, corniche et vitrages éclairés en retrait
  for (const sgn of [1, -1]) {
    const f = makeHinge(g, 0, 0, sgn * D / 2, 0, sgn);
    f.add(flatPiece(facade(L, H, arches, false), wall, .01));
    const glowP = flatPiece(rect(-L / 2 + .01, H * .12, L / 2 - .01, H * .74), '#000', .002, gm, { cut: false }); glowP.position.y = .012; f.add(glowP);
    deco(f, rect(-L / 2, H * .8, L / 2, H * .88), band, 0); deco(f, rect(-L / 2, H * .94, L / 2, H), trim, 0); deco(f, rect(-L / 2, 0, L / 2, H * .08), shade(wall, .78), 0);
    for (let i = 0; i <= arches; i++) deco(f, rect(-L / 2 + i * L / arches - .004, H * .08, -L / 2 + i * L / arches + .004, H * .8), shade(wall, .86), .0005);   // pilastres
    walls.push(f);
  }
  for (const sgn of [1, -1]) {
    const f = makeHinge(g, sgn * L / 2, 0, 0, sgn, 0);
    f.add(flatPiece(facade(D, H, Math.max(2, Math.round(D / .1)), true), wall, .01));
    const fan = new THREE.Shape(); fan.absarc(0, H, vr * .75, 0, Math.PI, false); const gp = flatPiece(fan, '#000', .002, gm, { cut: false }); gp.position.y = .012; f.add(gp);
    deco(f, rect(-D / 2, H * .94, D / 2, H), trim, 0);
    walls.push(f);
  }
  walls.forEach(f => bake(f));
  // verrière : carte cintrée + fermes (tourillons cintrés) + faîtage
  const roof = new THREE.Group(); roof.position.y = H; g.add(roof);
  const prof = u => vr * Math.sin(Math.PI * u);
  const vault = curvedCard(D, L, prof, glass, { thick: .004, nx: 18, nz: 8 }); vault.rotation.y = Math.PI / 2; roof.add(vault);
  for (let i = 0; i <= ribs; i++) {
    const xx = -L / 2 + i * L / ribs, pts = [];
    for (let j = 0; j <= 10; j++) { const u = j / 10; pts.push(V(xx, prof(u) + .004, -D / 2 + u * D)); }
    roof.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, .0045, 5), paperMat(shade(trim, .8))));
  }
  for (const zz of [-.25, 0, .25]) rod(roof, [-L / 2, prof(.5 + zz) + .006, zz * D], [L / 2, prof(.5 + zz) + .006, zz * D], .003, '#e9e2d0');
  bake(roof);
  dropIn(g, t0 - .7, .55, .6, .06);
  onUpdate(t => {
    walls.forEach((f, i) => f.rotation.x = Math.PI / 2 * spring(life(t, t0 + i * .1, t0 + .8 + i * .1), 6, 9));
    const p = life(t, t0 + .9, t0 + 1.5); roof.visible = p > 0; roof.position.y = H + 1.2 * (1 - easeOut(p));
  });
  return g;
}

// ---------------------------------------------------------------- le livre : gravures et emblème
const PROF = [[0, 62.5], [12, 56], [26, 49.5], [39, 43.5], [48, 39.5], [57.6, 35.5], [72, 30], [86, 26], [100, 22.8], [115.7, 20], [135, 16.5], [158, 13.5], [183, 11], [210, 9], [240, 7.3], [276, 5.8]];
const WLEG = [[0, 25], [26, 21], [57.6, 16], [86, 12.5], [115.7, 10]];
const hOut = y => interp(PROF, y), wLeg = y => interp(WLEG, y);
function towerOutline(c, cx, base, s) {            // silhouette (m → px à l'échelle s), avec le grand arc
  const L = [], Rr = []; for (let y = 0; y <= 276; y += 6) { L.push([cx - hOut(y) * s, base - y * s]); Rr.push([cx + hOut(y) * s, base - y * s]); }
  return { L, R: Rr };
}
function engravePlan(c, x, y, w, h, ink) {        // plan gravé du Champ-de-Mars : la Seine, le pont d'Iéna, la tour, les jardins, le Dôme, la Galerie
  c.save(); c.strokeStyle = c.fillStyle = ink; c.lineWidth = 2;
  const sy = y + h * .14;
  for (let yy = y + 6; yy < sy - 10; yy += 8) { c.beginPath(); c.moveTo(x, yy); c.lineTo(x + w, yy); c.stroke(); }     // rive du Trocadéro
  c.fillStyle = '#efe6d3'; c.fillRect(x + w * .3, y + 8, w * .4, sy - y - 30); c.fillStyle = ink;
  c.lineWidth = 2.4; c.strokeRect(x + w * .33, y + 14, w * .34, sy - y - 44);                                          // palais du Trocadéro
  for (const px of [.44, .56]) c.fillRect(x + w * px - 6, y + 6, 12, sy - y - 36);
  c.lineWidth = 3; c.beginPath(); c.moveTo(x, sy); c.lineTo(x + w, sy); c.moveTo(x, sy + 40); c.lineTo(x + w, sy + 40); c.stroke();   // la Seine
  c.lineWidth = 1.2; for (let k = 0; k < 40; k++) { const px = x + (k * 61 % 97) / 97 * w, py = sy + 10 + (k * 37 % 20); c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo(px + 10, py - 4, px + 22, py); c.stroke(); }
  c.fillStyle = '#efe6d3'; c.fillRect(x + w * .46, sy - 2, w * .08, 44); c.fillStyle = ink; c.lineWidth = 2.4; c.strokeRect(x + w * .46, sy - 2, w * .08, 44);
  const cx = x + w / 2, ty = sy + 120, ts = w * .11;
  c.lineWidth = 3; c.strokeRect(cx - ts, ty - ts, ts * 2, ts * 2);
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) c.fillRect(cx + a * ts - (a > 0 ? 26 : 0), ty + b * ts - (b > 0 ? 26 : 0), 26, 26);
  c.lineWidth = 1.4; c.beginPath(); c.moveTo(cx - ts, ty - ts); c.lineTo(cx + ts, ty + ts); c.moveTo(cx + ts, ty - ts); c.lineTo(cx - ts, ty + ts); c.stroke();
  const gy0 = ty + ts + 30, gy1 = y + h * .74;
  c.lineWidth = 2; for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) { const rx = cx + sx * (40 + k * 70), ry = gy0 + k * 0; c.strokeRect(Math.min(rx, rx + sx * 60), gy0, 60, gy1 - gy0 - 80); }
  c.beginPath(); c.ellipse(cx, gy1 - 40, 60, 30, 0, 0, Math.PI * 2); c.stroke();                                         // fontaine
  for (const sx of [-1, 1]) { c.lineWidth = 2.6; c.strokeRect(sx < 0 ? x + 10 : x + w - 130, gy0 - 30, 120, gy1 - gy0); c.lineWidth = 1; for (let yy = gy0 - 24; yy < gy1 - 34; yy += 9) { c.beginPath(); c.moveTo(sx < 0 ? x + 14 : x + w - 126, yy); c.lineTo(sx < 0 ? x + 126 : x + w - 14, yy); c.stroke(); } }
  c.lineWidth = 2.6; c.beginPath(); c.arc(cx, gy1 + 20, 34, 0, Math.PI * 2); c.stroke();                                  // Dôme central
  c.strokeRect(x + 40, gy1 + 60, w - 80, y + h - gy1 - 76); c.lineWidth = 1; for (let xx = x + 52; xx < x + w - 44; xx += 14) { c.beginPath(); c.moveTo(xx, gy1 + 64); c.lineTo(xx, y + h - 20); c.stroke(); }
  c.font = 'italic 30px Georgia, serif'; c.textAlign = 'center';
  const label = (s, px, py) => { const m = c.measureText(s).width; c.fillStyle = '#efe6d3'; c.fillRect(px - m / 2 - 6, py - 26, m + 12, 34); c.fillStyle = ink; c.fillText(s, px, py); };
  label('Trocadéro', cx, y + 48); label('la Seine', x + w * .2, sy + 30); label('Tour de 300 mètres', cx, ty + 8);
  label('Dôme central', cx, gy1 + 30); label('Galerie des machines', cx, y + h - 40); label('Beaux-Arts', x + 70, gy0 - 40); label('Arts libéraux', x + w - 70, gy0 - 40);
  c.lineWidth = 2; c.strokeRect(x, y, w, h);
  c.restore();
}
function engraveTower(c, x, y, w, h, ink) {       // la tour en élévation, au-dessus du bassin de Coutan, en taille-douce
  c.save(); c.strokeStyle = c.fillStyle = ink;
  c.lineWidth = 1.6; for (let yy = y + 6; yy < y + h * .78; yy += 10) { c.beginPath(); c.moveTo(x, yy); c.lineTo(x + w, yy); c.stroke(); }   // ciel en trame
  const cx = x + w / 2, base = y + h * .8, s = h * .74 / 300;
  const { L, R: Rr } = towerOutline(c, cx, base, s);
  c.fillStyle = '#efe6d3'; c.beginPath(); c.moveTo(...L[0]); L.forEach(p => c.lineTo(...p)); c.lineTo(cx, base - 300 * s); [...Rr].reverse().forEach(p => c.lineTo(...p)); c.closePath(); c.fill();
  c.fillStyle = ink; c.lineWidth = 3.2; c.beginPath(); c.moveTo(...L[0]); L.forEach(p => c.lineTo(...p)); c.stroke(); c.beginPath(); c.moveTo(...Rr[0]); Rr.forEach(p => c.lineTo(...p)); c.stroke();
  c.lineWidth = 1.3;                                                   // treillis
  for (let yy = 4; yy < 270; yy += 9) { const a = hOut(yy) * s, b = hOut(yy + 9) * s; c.beginPath(); c.moveTo(cx - a, base - yy * s); c.lineTo(cx + b, base - (yy + 9) * s); c.moveTo(cx + a, base - yy * s); c.lineTo(cx - b, base - (yy + 9) * s); c.stroke(); }
  c.fillStyle = '#efe6d3'; c.beginPath(); c.moveTo(cx - (hOut(20) - wLeg(20)) * s, base); c.lineTo(cx - (hOut(20) - wLeg(20)) * s, base - 20 * s);
  c.ellipse(cx, base - 20 * s, (hOut(20) - wLeg(20)) * s, 19 * s, 0, Math.PI, 0); c.lineTo(cx + (hOut(20) - wLeg(20)) * s, base); c.closePath(); c.fill();
  c.fillStyle = ink; c.lineWidth = 3; c.beginPath(); c.ellipse(cx, base - 20 * s, (hOut(20) - wLeg(20)) * s, 19 * s, 0, Math.PI, 0); c.stroke();
  for (const [yy, ww] of [[57.6, 38], [115.7, 22], [276, 9]]) c.fillRect(cx - ww * s, base - yy * s - 6, ww * 2 * s, 9);
  c.lineWidth = 2.4; c.beginPath(); c.moveTo(cx, base - 300 * s); c.lineTo(cx, base - 318 * s); c.stroke(); c.fillRect(cx, base - 318 * s, 26, 15);
  c.lineWidth = 2.6; c.beginPath(); c.ellipse(cx, base + h * .09, w * .42, h * .06, 0, 0, Math.PI * 2); c.stroke();   // bassin
  c.lineWidth = 1.2; for (let k = 0; k < 30; k++) { const px = cx - w * .36 + (k * 47 % 100) / 100 * w * .72, py = base + h * .07 + (k * 29 % 10) * 2.4; c.beginPath(); c.moveTo(px, py); c.lineTo(px + 22, py); c.stroke(); }
  c.lineWidth = 2; c.strokeRect(x, y, w, h);
  c.restore();
}
function emblemTower(c, cx, cy, r, col) {
  c.save(); c.strokeStyle = c.fillStyle = col; c.lineWidth = r * .03;
  c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.stroke(); c.lineWidth = r * .012; c.beginPath(); c.arc(cx, cy, r * .93, 0, Math.PI * 2); c.stroke();
  const s = r * 1.35 / 300, base = cy + r * .6;
  const { L, R: Rr } = towerOutline(c, cx, base, s);
  c.beginPath(); c.moveTo(...L[0]); L.forEach(p => c.lineTo(...p)); c.lineTo(cx, base - 300 * s); [...Rr].reverse().forEach(p => c.lineTo(...p)); c.closePath(); c.fill();
  c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.ellipse(cx, base, (hOut(20) - wLeg(20)) * s, 34 * s, 0, Math.PI, 0); c.fill(); c.globalCompositeOperation = 'source-over';
  c.lineWidth = r * .02; c.beginPath(); c.moveTo(cx, base - 300 * s); c.lineTo(cx, base - 322 * s); c.stroke();
  c.font = `italic ${Math.round(r * .19)}px Georgia, serif`; c.textAlign = 'center'; c.fillText('1889', cx, cy + r * .82);
  c.restore();
}
popupBook({
  title: meta.titre, subtitle: meta.sousTitre,
  cloth: meta.livre.toile, gold: meta.livre.or, ground: '#a9b57a', emblem: emblemTower, frontispiece: engravePlan,
  epilogue: {
    title: 'Épilogue',
    text: `Inaugurée par le président Sadi Carnot, cent ans après la réunion des États généraux, l'Exposition ferme ses portes le 31 octobre 1889. Plus de trente-deux millions d'entrées ont été comptées ; près de deux millions de visiteurs sont montés à la tour.

La tour ne devait vivre que vingt ans : la concession d'Eiffel expirait à la fin de 1909. Ses expériences scientifiques, la météorologie puis la télégraphie sans fil à partir de 1898, lui évitent la démolition.

Le 31 mars 1889, avant l'ouverture, Gustave Eiffel avait gravi à pied les 1 710 marches de l'époque pour déployer le drapeau tricolore au sommet : les ascenseurs n'étaient pas encore en service.`,
    caption: 'Sa voisine, la Galerie des machines, n’a pas eu cette chance : elle est démolie en 1910.',
    illustration: engraveTower,
  },
});

// ---------------------------------------------------------------- le Champ-de-Mars collé sur la page
const groundPts = []; for (let i = 0; i < 160; i++) {                 // rectangle aux coins arrondis, bord découpé
  const a = i / 160 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), p = 6;
  const k = Math.pow(Math.pow(Math.abs(c), p) + Math.pow(Math.abs(s), p), -1 / p);
  groundPts.push([5.85 * c * k + .03 * Math.sin(a * 13), -.08 + 4.18 * s * k + .025 * Math.sin(a * 9)]);
}
groundPiece({ pts: groundPts, color: '#7d9450', second: { pts: blob(0, -.9, 3.35, 2.25, 120, .35, 3.1).map(([x, z]) => [x, z]), color: '#dcc99c' }, t0: 5.9 });
// tissu urbain des bords : pièces de papier gris pierre déchirées, et le quai
tornPiece(blob(-5.0, -2.6, .85, 1.5, 80, .5, 11), '#c9bfae', .006).position.y = G;
tornPiece(blob(5.0, -2.6, .85, 1.5, 80, .5, 12), '#cdc3b0', .006).position.y = G;
for (const m of world.children.slice(-2)) dropIn(m, 6.1 + R(0, .2), .6, .8, .15);

// ---------------------------------------------------------------- la Seine, ses quais, le pont d'Iéna
const SZ = 3.55;
const seine = ribbon([[-5.95, SZ + .1], [-3, SZ + .02], [0, SZ], [3, SZ - .02], [5.95, SZ - .1]], { width: () => .54, color: '#4d7f9e', t0: 6.4, t1: 7.6, waves: 54, flow: 2, waveSide: .8 });
for (const off of [-.36, .36]) ribbon([[-5.95, SZ + .1 + off], [-3, SZ + .02 + off], [0, SZ + off], [3, SZ - .02 + off], [5.95, SZ - .1 + off]], { width: () => .16, color: off < 0 ? '#bdb4a2' : '#c4bba8', t0: 6.5, t1: 7.5, thick: .016, y: G + .002 });
{ // pont d'Iéna : cinq arches, tympans en carte découpée, tablier, candélabres, piédestaux des statues
  const br = group(); br.position.set(0, G, SZ);
  const span = 1.05, hh = .13, wd = .3;
  const side = () => {
    const s = shapeOf([[-span / 2, 0], [span / 2, 0], [span / 2, hh], [-span / 2, hh]]);
    for (let k = 0; k < 5; k++) { const cx = -span / 2 + (k + .5) * span / 5, ra = span / 5 * .4; const p = new THREE.Path(); p.moveTo(cx - ra, 0); p.lineTo(cx - ra, .02); p.absarc(cx, .02, ra, Math.PI, 0, true); p.lineTo(cx + ra, 0); p.lineTo(cx - ra, 0); s.holes.push(p); }
    return s;
  };
  for (const sx of [-1, 1]) { const m = cardPiece(side(), '#d6cdb8', .02); m.rotation.y = Math.PI / 2; m.position.x = sx * wd / 2; br.add(m);
    for (let k = 0; k <= 5; k++) { const pz = -span / 2 + k * span / 5; const pil = cardPiece(rect(-.012, 0, .012, hh + .006), '#c8bea8', .03); pil.rotation.y = Math.PI / 2; pil.position.set(sx * (wd / 2 + .012), 0, pz); br.add(pil); } }
  const deck = flatPiece(rect(-wd / 2 - .02, -span / 2, wd / 2 + .02, span / 2), '#b9b0a0', .012); deck.position.y = hh; br.add(deck);
  for (const sx of [-1, 1]) { rod(br, [sx * (wd / 2 + .008), hh + .03, -span / 2], [sx * (wd / 2 + .008), hh + .03, span / 2], .004, '#9c9382');
    for (let k = 0; k <= 10; k++) rod(br, [sx * (wd / 2 + .008), hh + .012, -span / 2 + k * span / 10], [sx * (wd / 2 + .008), hh + .03, -span / 2 + k * span / 10], .0025, '#9c9382');
    for (const sz of [-1, 1]) { const ped = new THREE.Mesh(new THREE.BoxGeometry(.05, .07, .07), paperMat('#cfc6b2')); ped.position.set(sx * (wd / 2 + .01), hh + .045, sz * (span / 2 - .02)); br.add(ped);
      const eagle = cardPiece(shapeOf([[-.02, 0], [.02, 0], [.012, .02], [.03, .045], [.008, .032], [0, .05], [-.008, .032], [-.03, .045], [-.012, .02]]), '#d9c79a', .006); eagle.position.set(sx * (wd / 2 + .01), hh + .08, sz * (span / 2 - .02)); eagle.rotation.y = Math.PI / 2; br.add(eagle); } }
  bake(br);
  onUpdate(t => { const p = life(t, 7.0, 7.7); br.visible = p > 0; br.scale.y = Math.max(.01, spring(p, 5, 10)); });
  blockers.push({ x: 0, z: SZ, r: .6 });
}

// ---------------------------------------------------------------- ciel d'été et toits de Paris
const sky = skyTheatre({
  t0: 7.4, skyGlow: .38, sky: ['#3d70a8', '#5c8fc2', '#8db4d6', '#c4d8e4', '#eadfc8'], ranges: ['#b9b3c4'], rangeH: [.3, .6],
  sun: { color: '#f6c459', rays: '#ec9c45', pos: [-3.6, 2.4] }, clouds: 0, backZ: BOOK.Zg + .15,
});
// nuages de cumulus : quatre épaisseurs de papier déchiré (ombre bleutée derrière, blanc, crème devant, ventre gris),
// boulettes de papier de soie froissé sur le dessus, montés sur une languette pliée qui les fait sortir de la page
const cloudMats = [];
function cumulus(x, y, z, w, ph) {
  const g = group(); g.userData.onPanel = true; g.position.set(x, y, z);
  const inner = new THREE.Group(); g.add(inner);
  const cm = (col, e = .22) => { const m = paperMat(col, { emissive: new THREE.Color(col), emissiveIntensity: e }); m.userData.e0 = e; cloudMats.push(m); return m; };   // papier blanc éclairé par l'arrière
  const bumps = []; let bx = -w * .78; while (bx < w * .8) { const e = Math.abs(bx) / w, r = w * (.42 - .26 * e) * R(.85, 1.12); bumps.push([bx, r * R(.2, .5) * (1 - e), r]); bx += r * R(.6, .85); }
  const outline = (k, lift) => { const pts = [[-w * k, 0]]; for (let i = 0; i <= 34; i++) { const xx = -w * k + i / 34 * 2 * w * k; let yy = 0; for (const [cx, cy, r] of bumps) { const d = (xx / k - cx) / r; if (Math.abs(d) < 1) yy = Math.max(yy, (cy + r * Math.sqrt(1 - d * d)) * k + lift); } pts.push([xx, Math.max(.03 * w, yy)]); } pts.push([w * k, 0]); for (let i = 1; i < 8; i++) pts.push([w * k - i / 8 * 2 * w * k, -.03 * w * Math.abs(Math.sin(i * 1.3))]); return shapeOf(pts); };
  const layer = (k, lift, col, dz, dx, dy, th, e) => { const m = new THREE.Mesh(cardPiece(outline(k, lift), col, th, null, { torn: true }).geometry, [cm(col, e), cm('#ffffff', e)]); m.position.set(dx, dy, dz); inner.add(m); return m; };
  layer(1.05, .02 * w, '#d3e0ee', -.06, -.05 * w, .06 * w, .014, .12);   // contre-forme bleutée, décalée
  layer(1, 0, '#ffffff', 0, 0, 0, .016, .25);                            // blanc
  layer(.78, -.1 * w, '#f7f3ea', .04, .07 * w, -.03 * w, .012, .2);       // crème, devant
  layer(.5, -.2 * w, '#ffffff', .07, -.12 * w, -.05 * w, .01, .25);       // petit feston blanc au premier plan
  const belly = new THREE.Mesh(cardPiece(shapeOf(Array.from({ length: 24 }, (_, i) => { const a = Math.PI + i / 23 * Math.PI; return [Math.cos(a) * w * .8, -.02 * w + Math.sin(a) * .06 * w]; }).concat([[w * .72, .035 * w], [-w * .72, .035 * w]])), '#d9e1ea', .01, null, { torn: true }).geometry, cm('#d9e1ea', .1));
  belly.position.set(.03 * w, .01 * w, .085); inner.add(belly);
  // deux festons de papier en relief, à demi-épaisseur, qui donnent le volume du cumulus
  for (const [k, lift, col, dz, dx, e] of [[.62, .05 * w, '#fbfbf8', .1, .1 * w, .28], [.4, .12 * w, '#ffffff', .125, -.08 * w, .3]]) layer(k, lift, col, dz, dx, -.02 * w, .008, e);
  const tabM = new THREE.Mesh(new THREE.BoxGeometry(.07, .05, Math.max(.01, z - BOOK.Zg)), paperMat('#efe6d3')); tabM.position.set(0, .03 * w, -(z - BOOK.Zg) / 2 - .01); g.add(tabM);
  onUpdate(t => {
    const p = spring(prog(t, TL.spread[1] - .5 + ph, TL.spread[1] + .5 + ph), 4, 10);
    g.visible = t >= TL.spread[1] - .5 + ph; g.position.z = BOOK.Zg + (z - BOOK.Zg) * Math.max(.02, p);
    const ts = step12(t); inner.position.set(.05 * osc(ts, .25, ph * 7), .03 * osc(ts, .6, ph * 5), 0); inner.rotation.z = .025 * osc(ts, .4, ph * 3);
  });
}
[[-1.5, 3.5, .95, 1.25], [1.6, 4.0, 1.25, 1.05], [3.9, 3.0, .7, .85], [-4.3, 3.95, .8, .8], [.2, 2.85, 1.5, .62], [4.8, 4.35, .6, .55], [-2.9, 2.55, 1.15, .55]].forEach(([x, y, dz, w], i) => cumulus(x, y, BOOK.Zg + dz, w, i * .1));
{ // silhouette de Paris : immeubles à mansardes et cheminées, dôme doré des Invalides, Panthéon, Notre-Dame
  const zc = BOOK.Zg + .53, W2 = 6.05, pts = [[-W2, 0]]; let xx = -W2;
  while (xx < W2) {
    const w = R(.14, .3), h = R(.36, .5); pts.push([xx, h], [xx + .02, h + .07], [xx + w - .02, h + .07], [xx + w, h]);
    if (R() < .5) { const cx = xx + R(.04, w - .06); pts.splice(pts.length - 2, 0, [cx, h + .07], [cx, h + .12], [cx + .025, h + .12], [cx + .025, h + .07]); }
    xx += w;
  }
  pts.push([W2, .4], [W2, 0]);
  const city = cardPiece(shapeOf(pts), '#a9a2b8', .018); city.position.set(0, .001, zc); world.add(city);
  const dome = (x, r, hgt, col, z) => { const s = new THREE.Shape(); s.moveTo(-r * 1.3, 0); s.lineTo(-r * 1.3, hgt * .45); s.lineTo(-r, hgt * .45); s.absarc(0, hgt * .45, r, Math.PI, 0, true); s.lineTo(r * 1.3, hgt * .45); s.lineTo(r * 1.3, 0);
    const m = cardPiece(s, col, .016); m.position.set(x, .001, z); world.add(m); const sp = cardPiece(rect(-.012, 0, .012, .2), col, .01); sp.position.set(x, hgt * .45 + r - .01, z + .001); world.add(sp); return [m, sp]; };
  const domes = [...dome(-4.3, .22, 1.2, '#c9a04f', zc - .02), ...dome(4.6, .2, 1.0, '#a7a0b3', zc - .02)];
  const nd = cardPiece(shapeOf([[-.35, 0], [.35, 0], [.35, .62], [.22, .62], [.22, .9], [.12, .9], [.12, .62], [-.12, .62], [-.12, .9], [-.22, .9], [-.22, .62], [-.35, .62]]), '#9e98ad', .016); nd.position.set(-1.9, .001, zc - .03); world.add(nd);
  [city, ...domes, nd].forEach((m, i) => { const tk = 7.7 + i * .12; onUpdate(t => { const p = life(t, tk, tk + .8); m.visible = p > 0; m.rotation.x = -Math.PI / 2 * (1 - spring(p, 5, 9)); }); });
}

// ---------------------------------------------------------------- l'allée, les parterres, les haies
const LAWN = ['#6f9448', '#7aa04f', '#679043', '#82a858'];
const parterre = (x0, x1, z0, z1, t0) => {
  const pts = []; const n = 40, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, rx = (x1 - x0) / 2, rz = (z1 - z0) / 2;
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), k = Math.pow(Math.pow(Math.abs(c), 8) + Math.pow(Math.abs(s), 8), -1 / 8); pts.push([cx + rx * c * k, cz + rz * s * k]); }
  const m = tornPiece(pts, pick(LAWN), .009); m.position.y = G + .0003; world.add(m); dropIn(m, t0, .6, .7, .1);
  hillLayers.push({ pts, top: G + .0093 });
  // haie de buis en bordure
  const hedge = new THREE.Group(); world.add(hedge); uvScale(4);
  for (let i = 0; i < n; i++) {
    const [ax0, az0] = pts[i], [bx0, bz0] = pts[(i + 1) % n], ax = lerp(ax0, cx, .012 / rx), az = lerp(az0, cz, .012 / rz), bx = lerp(bx0, cx, .012 / rx), bz = lerp(bz0, cz, .012 / rz);
    const L = Math.hypot(bx - ax, bz - az) + .006, sc = Math.max(2, Math.round(L / .022)), top = [];
    for (let q = 0; q <= sc * 4; q++) { const u = q / (sc * 4); top.push([L / 2 - u * L, .024 + .006 * Math.abs(Math.sin(u * sc * Math.PI))]); }
    for (const [off, col, hh] of [[-.004, '#3c6638', 1], [.004, '#4f7a42', .82]]) {
      const card = cardPiece(shapeOf([[-L / 2, 0], [L / 2, 0], ...top.map(([x, y]) => [x, y * hh])]), jitter(col, .03), .005, null, { cut: false });
      const hold = new THREE.Group(); hold.position.set((ax + bx) / 2, G + .0085, (az + bz) / 2); hold.rotation.y = -Math.atan2(bz - az, bx - ax); card.position.z = off; hold.add(card); hedge.add(hold);
    }
  }
  uvScale(1); bake(hedge); rise(hedge, t0 + .4, .4);
  // massif de fleurs au centre
  // massif à la française : une couronne de fleurs à cinq pétales sur leurs feuilles, un motif central
  const fb = new THREE.Group(); world.add(fb); uvScale(6);
  const rosette = (r, np) => shapeOf(Array.from({ length: np * 8 }, (_, q) => { const a = q / (np * 8) * Math.PI * 2, rr = r * (.55 + .45 * Math.abs(Math.cos(a * np / 2))); return [Math.cos(a) * rr, Math.sin(a) * rr]; }));
  const leaf = l => shapeOf([[-l, 0], [-l * .4, l * .28], [l * .5, l * .22], [l, 0], [l * .5, -l * .22], [-l * .4, -l * .28]]);
  const palette = pick([['#c8423a', '#e8dfcf'], ['#d9a33d', '#b8456a'], ['#e07a3a', '#efe6d3'], ['#b8456a', '#e8dfcf']]);
  const flower = (fx, fz, col, r, k) => {
    for (let l = 0; l < 2; l++) { const lf = flatPiece(leaf(r * 1.5), l ? '#3f6e35' : '#4f803f', .0018, null, { cut: false }); lf.position.set(fx, G + .0124 + l * .0004, fz); lf.rotation.y = R(0, 6); fb.add(lf); }
    const f = flatPiece(rosette(r, 5), col, .0025, null, { cut: false }); f.position.set(fx, G + .0134 + (k % 2) * .0005, fz); f.rotation.y = R(0, 6); fb.add(f);
    const c2 = flatPiece(circle(r * .3), '#f2d65a', .0015, null, { cut: false }); c2.position.set(fx, G + .0164 + (k % 2) * .0005, fz); fb.add(c2);
  };
  // collage de verts : bande tondue plus claire, déchirée, entre la haie et la couronne de fleurs
  const band = []; for (let q = 0; q < 48; q++) { const a = q / 48 * Math.PI * 2, c = Math.cos(a), s2 = Math.sin(a), k8 = Math.pow(Math.pow(Math.abs(c), 6) + Math.pow(Math.abs(s2), 6), -1 / 6); band.push([cx + rx * .86 * c * k8, cz + rz * .8 * s2 * k8]); }
  const bandM = tornPiece(band, shade(pick(LAWN), 1.1), .0016); bandM.position.y = G + .0093; fb.add(bandM);
  const inner = []; for (let q = 0; q < 40; q++) { const a = q / 40 * Math.PI * 2; inner.push([cx + Math.cos(a) * rx * .5, cz + Math.sin(a) * rz * .42]); }
  const innerM = tornPiece(inner, shade(pick(LAWN), .92), .0012); innerM.position.y = G + .0109; fb.add(innerM);
  const nr = 40; for (let k = 0; k < nr; k++) { const a = k / nr * Math.PI * 2; flower(cx + Math.cos(a) * rx * .68, cz + Math.sin(a) * rz * .6, palette[k % 2], .009 + (k % 3) * .0015, k); }
  for (let k = 0; k < 13; k++) { const a = k / 12 * Math.PI * 2, rr = k ? (k % 2 ? .3 : .18) : 0; flower(cx + Math.cos(a) * rx * rr, cz + Math.sin(a) * rz * rr, palette[(k + 1) % 2], .013, k); }
  uvScale(1); bake(fb); rise(fb, t0 + .6, .4);
  return pts;
};
let tp = 6.3;
for (const sx of [-1, 1]) {
  parterre(sx * .45, sx * 1.55, -1.05, -.2, tp += .08);
  parterre(sx * .45, sx * 1.55, -2.35, -1.25, tp += .08);
  parterre(sx * 1.75, sx * 2.85, -1.05, -.2, tp += .08);
  parterre(sx * 1.75, sx * 2.85, -2.35, -1.25, tp += .08);
  parterre(sx * .95, sx * 2.6, .35, .95, tp += .08);
}
// gravier ratissé dans les allées, traces de pas
ripples(0, .1, 2.6, 5, 7.0, { color: '#cbb684', rot: 0, gap: .05 });
ripples(-3.15, -1.4, 1.6, 4, 7.1, { color: '#cbb684', rot: Math.PI / 2, gap: .05 });
ripples(3.15, -1.4, 1.6, 4, 7.2, { color: '#cbb684', rot: Math.PI / 2, gap: .05 });
for (const half of [-1, 1]) {
  const gv = new THREE.Group(); world.add(gv); uvScale(6);
  for (let k = 0; k < 420; k++) {
    const x = half * R(0, 3.2), z = R(-2.6, 2.45);
    if (groundAt(x, z) > G + .005 || Math.hypot(x, (z - 1.4) * 1.1) < .75 || Math.hypot(x, (z + 1.72) * 1.6) < .78 || (x / 3.4) ** 2 + ((z + .9) / 2.3) ** 2 > 1) continue;
    const r = R(.0035, .008), sides = 5 + Math.floor(R(0, 3));
    const pb = flatPiece(shapeOf(Array.from({ length: sides }, (_, q) => { const a = q / sides * Math.PI * 2; return [Math.cos(a) * r * R(.8, 1.2), Math.sin(a) * r * R(.6, 1)]; })), pick(['#c8b68e', '#b9a67c', '#e4d6b4', '#a8987a', '#d6c7a2']), R(.0015, .0028), null, { cut: false });
    pb.position.set(x, G + .0003 + (k % 4) * .0003, z); pb.rotation.y = R(0, 6); gv.add(pb);
  }
  uvScale(1); bake(gv); dropIn(gv, 7.3 + (half > 0 ? .15 : 0), .5, .4, .02);
}
footprints([[0, 2.4], [.1, 1.5], [0, .3], [-.1, -.8]], 8.2, { color: '#bba77a' });
footprints([[2.0, .1], [1.0, .2], [.3, -.1]], 8.4, { color: '#bba77a', span: 1.2 });

// ---------------------------------------------------------------- la Galerie des machines, les Industries diverses, le Dôme central
hall({ x: 0, z: -3.72, L: 6.4, D: .64, H: .17, rise: .22, wall: '#e2d2b0', trim: '#a94a33', glass: '#a3b6c4', t0: 7.6, arches: 24, ribs: 20, band: '#3e6b92' });
hall({ x: 0, z: -3.05, L: 5.4, D: .42, H: .12, rise: .1, wall: '#e9dcc0', trim: '#b4553a', glass: '#b2c1cc', t0: 8.3, arches: 22, ribs: 16, band: '#c59a45' });
// cheminées de brique rouge de la Galerie (chromolithographie Servando) : tubes de carton roulés, bagues, fumée
for (const [i, cx] of [-2.75, -1.55, 1.55, 2.75].entries()) {
  const ch = new THREE.Group(); ch.position.set(cx, G, -3.33); world.add(ch);
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(.034, .046, .78, 12, 1, true), paperMat('#a7432e', { flatShading: true, side: THREE.DoubleSide })); tube.position.y = .39; ch.add(tube);
  for (const y of [.12, .45, .7, .77]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.04 + (y > .7 ? .008 : 0), .04 + (y > .7 ? .008 : 0), .018, 12), paperMat('#7f2f22', { flatShading: true })); b.position.y = y; ch.add(b); }
  const base = new THREE.Mesh(new THREE.BoxGeometry(.11, .06, .11), paperMat('#c7bca6')); base.position.y = .03; ch.add(base);
  bake(ch); rise(ch, 8.9 + i * .12, .5);
  paperSmoke(t => V(cx, G + .8, -3.33), { t0: 10 + i * .2, count: 4, rise: .7, size: .036, color: '#d9d4cc', cycles: 9 + i, drift: [.35, .1] });
}
// Dôme central (Bouvard) : socle carré, porche en arc, céramiques, coupole en fuseaux, statue de la France
{
  const dc = group(); dc.position.set(0, G, -2.72);
  const base = new THREE.Group(); dc.add(base);
  const bw = .36, bh = .3;
  const porch = shapeOf([[-bw, 0], [bw, 0], [bw, bh], [-bw, bh]]); const ap = new THREE.Path(); ap.moveTo(-.12, 0); ap.lineTo(.12, 0); ap.lineTo(.12, .14); ap.absarc(0, .14, .12, 0, Math.PI, false); ap.lineTo(-.12, 0); porch.holes.push(ap);
  for (const [rx, rz, ry, front] of [[0, bw, 0, true], [bw, 0, Math.PI / 2, false], [-bw, 0, -Math.PI / 2, false], [0, -bw, Math.PI, false]]) {
    const w = cardPiece(front ? porch : rect(-bw, 0, bw, bh), '#eadcc0', .014); w.position.set(rx, 0, rz); w.rotation.y = ry; base.add(w);
    for (const [y0, y1, col] of [[bh - .03, bh - .012, '#3e6b92'], [bh - .012, bh, '#b4553a'], [.0, .025, '#cdbf9f'], [bh - .07, bh - .055, '#c99b45']]) { const b = cardPiece(rect(-bw, y0, bw, y1), col, .004, null, { cut: false }); b.position.set(rx * 1.03, 0, rz * 1.03); b.rotation.y = ry; base.add(b); }
  }
  const glowIn = flatPiece(rect(-.12, 0, .12, .26), '#000', .002, glowMat(0xffc27a), { cut: false }); glowIn.rotation.x = Math.PI / 2; glowIn.rotation.set(0, 0, 0); glowIn.position.set(0, .0, bw - .03);
  const gi = cardPiece(shapeOf([[-.12, 0], [.12, 0], [.12, .14], ...Array.from({ length: 9 }, (_, i) => [Math.cos(i / 8 * Math.PI) * .12, .14 + Math.sin(i / 8 * Math.PI) * .12]), [-.12, .14]]), '#000', .002, glowMat(0xffc27a), { cut: false }); gi.position.set(0, 0, bw - .03); base.add(gi);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const tw = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, bh + .1, 8), paperMat('#e3d4b4', { flatShading: true })); tw.position.set(sx * bw, (bh + .1) / 2, sz * bw); base.add(tw);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(.045, .08, 8), paperMat('#c99b45', { flatShading: true })); cap.position.set(sx * bw, bh + .14, sz * bw); base.add(cap); }
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(.27, .29, .12, 16, 1), paperMat('#e6d6b6', { flatShading: true })); drum.position.y = bh + .06; base.add(drum);
  for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; const win = cardPiece(rect(-.02, 0, .02, .065), '#000', .003, glowMat(0xffc27a), { cut: false }); win.position.set(Math.cos(a) * .282, bh + .025, Math.sin(a) * .282); win.rotation.y = -a + Math.PI / 2; base.add(win); }
  bake(base);
  dropIn(base, 8.5, .6, .8, .05);
  const dm = goreDome(dc, .27, .4, 16, ['#c99b45', '#b8573b'], 9.2, { y: bh + .12, rib: '#e8cf86', lanternCol: '#c99b45' });
  // la France de Delaplanche au sommet : pantin blanc, bras levé
  const fr = puppet({ body: '#f2eee5', body2: '#f2eee5', legs: '#f2eee5', skin: '#f2eee5', hair: '#e6e0d4', shirt: '#f2eee5', shoes: '#f2eee5', dress: true, scale: .55 });
  fr.g.position.y = .13; dm.lantern.add(fr.g); posePuppet(fr, 0, 'wave'); fr.g.rotation.y = -Math.PI / 2; fr.arms[1].rotation.z = 2.8;
  blockers.push({ x: 0, z: -2.72, r: .5 });
}

// ---------------------------------------------------------------- palais des Beaux-Arts (à gauche) et des Arts libéraux (à droite) — Formigé
for (const sx of [-1, 1]) {
  hall({ x: sx * 3.75, z: -1.45, L: 2.55, D: .62, H: .17, rise: .16, rot: Math.PI / 2, wall: sx < 0 ? '#e9dbbd' : '#e4d6bb', trim: '#b4553a', glass: '#a9bcc8', t0: 8.8 + (sx > 0 ? .3 : 0), arches: 12, ribs: 10, band: '#3e6b92' });
  const dg = group(); dg.position.set(sx * 3.38, G, -1.45);
  const drum = new THREE.Group(); dg.add(drum);
  const sq = new THREE.Mesh(new THREE.BoxGeometry(.32, .22, .32), paperMat('#eadcc0')); sq.position.y = .11; drum.add(sq);
  const arch = cardPiece(shapeOf([[-.08, 0], [.08, 0], [.08, .1], ...Array.from({ length: 9 }, (_, i) => [Math.cos(i / 8 * Math.PI) * .08, .1 + Math.sin(i / 8 * Math.PI) * .08]), [-.08, .1]]), '#000', .003, glowMat(0xffc27a), { cut: false });
  arch.position.set(-sx * .162, 0, 0); arch.rotation.y = Math.PI / 2; drum.add(arch);
  for (const [y0, col] of [[.19, '#3e6b92'], [.205, '#b4553a']]) { const b = new THREE.Mesh(new THREE.BoxGeometry(.33, .012, .33), paperMat(col)); b.position.y = y0; drum.add(b); }
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(.13, .14, .06, 12), paperMat('#e3d3b2', { flatShading: true })); ring.position.y = .25; drum.add(ring);
  bake(drum); dropIn(drum, 9.0 + (sx > 0 ? .3 : 0), .5, .7, .04);
  goreDome(dg, .13, .2, 12, ['#c99b45', '#3e6b92'], 9.5 + (sx > 0 ? .3 : 0), { y: .28, rib: '#e8cf86' });
}

// ---------------------------------------------------------------- quartiers de Paris aux coins (immeubles de pierre, toits de zinc)
const ZINC = '#76808c';
[[-5.15, -3.4, .2], [-4.7, -3.55, -.1], [-5.3, -2.2, .1], [-5.05, -1.1, -.15], [5.2, -3.3, -.2], [4.75, -3.6, .1], [5.25, -2.1, .05], [5.05, -1.0, .2]].forEach(([x, z, r], i) =>
  foldHouse({ x, z, w: .42, d: .34, h: .28, rh: .1, wall: pick(['#e8dcc4', '#ded0b4', '#e6d8bf']), roof: ZINC, rot: r, t0: 8.0 + i * .1, door: '#4b3a30', round: false, chimney: true, shingles: false }));

// ---------------------------------------------------------------- la fontaine monumentale de Coutan (devant le Dôme central)
const FZ = -1.72;
const waterMat = paperMat('#5d92b4', { emissive: new THREE.Color('#5d92b4'), emissiveIntensity: .05 });
const jetMat = paperMat('#eef3f5', { emissive: new THREE.Color('#ffffff'), emissiveIntensity: .1 });
{
  const fg = group(); fg.position.set(0, G, FZ);
  const ring = (rx, rz, n = 64) => Array.from({ length: n }, (_, i) => [Math.cos(i / n * Math.PI * 2) * rx, Math.sin(i / n * Math.PI * 2) * rz]);
  const rimS = shapeOf(ring(.72, .4)); rimS.holes.push(new THREE.Path(ring(.66, .35).map(([a, b]) => new THREE.Vector2(a, b)).reverse()));
  const rim = flatPiece(rimS, '#ddd5c2', .045); fg.add(rim);
  const water = flatPiece(shapeOf(ring(.665, .352)), '#5d92b4', .02, waterMat); fg.add(water);
  // marches de la cascade vers l'avant
  for (let k = 0; k < 3; k++) { const st = flatPiece(rect(-.28 + k * .05, -.02, .28 - k * .05, .06), '#d6cdb9', .03 - k * .008); st.position.set(0, 0, .36 + k * .06); fg.add(st); }
  // le navire de la Ville de Paris (coque blanche, proue, voile de papier)
  const hull = cardPiece(shapeOf([[-.2, 0], [.18, 0], [.26, .06], [.21, .07], [.14, .045], [-.16, .045], [-.22, .075], [-.25, .07]]), '#f1ede4', .09); hull.position.y = .02; fg.add(hull);
  for (const sz of [1, -1]) {
    const gb = cardPiece(shapeOf([[-.2, .03], [.17, .03], [.2, .045], [.17, .038], [-.2, .038]]), '#d2a94a', .003, null, { cut: false }); gb.position.set(0, .02, sz * .046); fg.add(gb);
    for (let k = 0; k < 5; k++) { const sb = cardPiece(circle(.0055, -.14 + k * .06, .018), '#3a3a40', .002, null, { cut: false }); sb.position.set(0, .02, sz * .046); fg.add(sb); }
    for (let k = 0; k < 4; k++) rod(fg, [-.12 + k * .07, .04, sz * .045], [-.15 + k * .07, -.0, sz * .1], .0022, '#e9e4d8');
  }
  const scroll = new THREE.Mesh(new THREE.TorusGeometry(.018, .006, 6, 14, Math.PI * 1.5), paperMat('#d2a94a')); scroll.position.set(.25, .095, 0); fg.add(scroll);
  const sail = curvedCard(.12, .16, u => .02 * Math.sin(Math.PI * u), '#f5f2ea', { thick: .003, nx: 8, nz: 2 }); sail.rotation.set(Math.PI / 2, 0, Math.PI / 2); sail.position.set(-.03, .16, 0); fg.add(sail);
  rod(fg, [-.03, .06, 0], [-.03, .27, 0], .004, '#e9e4d8');
  bake(fg, { skip: [water] });
  dropIn(fg, 9.0, .6, .7, .03);
  // statues : pantins de plâtre blanc (la Ville de Paris debout à la proue, flambeau levé ; figures assises)
  const statue = (x, z, rot, mode, sc = .8) => {
    const p = puppet({ body: '#efebe2', body2: '#efebe2', legs: '#efebe2', skin: '#efebe2', hair: '#e2ddd2', shirt: '#efebe2', shoes: '#efebe2', dress: true, scale: sc });
    p.g.position.set(x, .065, z); p.g.rotation.y = rot; fg.add(p.g); posePuppet(p, 0, mode); return p;
  };
  const ville = statue(.16, 0, 0, 'wave', .95); ville.arms[1].rotation.z = 2.9;
  const torch = new THREE.Mesh(new THREE.ConeGeometry(.008, .025, 6), paperMat('#e2b748', { emissive: new THREE.Color('#ffb040'), emissiveIntensity: .2 })); torch.position.set(0, -.06, 0); torch.rotation.z = Math.PI; ville.arms[1].add(torch);
  for (const [x, z, r] of [[-.12, .03, Math.PI], [.02, .035, .4], [-.05, -.035, -.6], [.09, -.03, 2.6]]) { const s = statue(x, z, r, 'sit', .7); }
  const statues = fg.children.filter(c => c.type === 'Group');
  onUpdate(t => statues.forEach((s, i) => { const p = life(t, 9.6 + i * .08, 10.0 + i * .08); s.visible = p > 0; }));
  // jets d'eau : tubes de papier calque, hauteur qui respire ; la nuit, ils prennent les couleurs des verres
  const jets = [];
  for (let k = 0; k < 22; k++) {
    const a = k / 22 * Math.PI * 2, j = new THREE.Mesh(new THREE.CylinderGeometry(.0018, .0034, 1, 6, 1), jetMat);
    j.userData.noShadow = true; fg.add(j); jets.push({ j, x: Math.cos(a) * .5, z: Math.sin(a) * .26, ph: k * .9, h: k % 2 ? .12 : .18 });
  }
  const big = new THREE.Mesh(new THREE.CylinderGeometry(.003, .006, 1, 8, 1), jetMat); big.userData.noShadow = true; fg.add(big);
  onUpdate(t => {
    const on = life(t, 10.0, 10.6), ts = step12(t);
    jets.forEach(q => { const h = Math.max(.002, on * q.h * (.85 + .15 * osc(ts, 3, q.ph))); q.j.visible = on > 0; q.j.scale.y = h; q.j.position.set(q.x, .03 + h / 2, q.z); });
    const hb = Math.max(.002, on * .42 * (.9 + .1 * osc(ts, 2.2))); big.visible = on > 0; big.scale.y = hb; big.position.set(-.03, .27 + hb / 2 - .02, 0);
  });
  blockers.push({ x: 0, z: FZ, r: .8 });
}

// ---------------------------------------------------------------- arbres : marronniers en alignement, quelques platanes
const CHESTNUT = ['#5d8a45', '#6b9750', '#527d3f', '#78a05a'];
for (let k = 0; k < 9; k++) for (const sx of [-1, 1]) popTree(sx * 3.15, -3.25 + k * .5 + (k > 4 ? .05 : 0), 'round', 9.3 + k * .06 + (sx > 0 ? .03 : 0), { h: R(.3, .38), colors: CHESTNUT });
for (let k = 0; k < 12; k++) { const x = -5.4 + k * .98; if (Math.abs(x) < .55) continue; popTree(x, 2.38 + R(-.03, .03), 'round', 9.6 + k * .05, { h: R(.32, .4), colors: CHESTNUT }); }
scatter(10, [-5.6, 5.6, -.6, 2.2], (x, z) => popTree(x, z, pick(['round', 'round', 'cypress']), 9.8 + R(0, .8), { colors: CHESTNUT }), {
  minDist: .45, accept: (x, z) => Math.abs(x) > 3.2 && Math.abs(x) < 5.6, pad: .1,
});
scatter(80, [-5.7, 5.7, -4.0, 3.0], (x, z) => grassTuft(x, z, 10 + R(0, 1.2), { color: pick(['#6d8f45', '#7e9d4e', '#5f8240', '#8aa55a']), h: R(.025, .045), w: R(.04, .06) }), {
  minDist: .12, accept: (x, z) => groundAt(x, z) < G + .005 && (Math.abs(x) > 3.3 || z > .3) && Math.abs(z - 2.72) > .1 && z < 3.0, pad: .03,
});

// ---------------------------------------------------------------- la voie Decauville le long du quai, ses portails de tunnel et sa halte
const TRZ = 2.72, TX0 = -5.35, TX1 = 5.35;
{
  const tr = group(); tr.position.y = G;
  for (let x = TX0 + .02; x < TX1; x += .05) { const sl = flatPiece(rect(-.009, -.04, .009, .04), jitter('#7a5c3e', .04), .006); sl.position.set(x, 0, TRZ); tr.add(sl); }
  for (const dz of [-.026, .026]) rod(tr, [TX0, .009, TRZ + dz], [TX1, .009, TRZ + dz], .0032, '#4a4a50');
  bake(tr);
  onUpdate(t => { const p = life(t, 10.2, 11.2); tr.visible = p > 0; tr.scale.x = Math.max(.01, easeOut(p)); });
  for (const sx of [-1, 1]) {      // portails de tunnel en pierre de taille
    const pg = group(); pg.position.set(sx * (TX1 + .02), G, TRZ); pg.rotation.y = Math.PI / 2;
    const s = shapeOf([[-.16, 0], [.16, 0], [.16, .2], [.12, .23], [-.12, .23], [-.16, .2]]); const h = new THREE.Path(); h.moveTo(-.07, 0); h.lineTo(.07, 0); h.lineTo(.07, .08); h.absarc(0, .08, .07, 0, Math.PI, false); h.lineTo(-.07, 0); s.holes.push(h);
    const face = cardPiece(s, '#cfc5b0', .03); pg.add(face);
    const dark = cardPiece(shapeOf([[-.07, 0], [.07, 0], [.07, .08], ...Array.from({ length: 9 }, (_, i) => [Math.cos(i / 8 * Math.PI) * .07, .08 + Math.sin(i / 8 * Math.PI) * .07]), [-.07, .08]]), '#1d1814', .004); dark.position.z = .016 * sx; pg.add(dark);
    const mound = new THREE.Mesh(new THREE.BoxGeometry(.36, .2, .25), paperMat('#a8b07c')); mound.position.set(0, .1, -sx * .14); pg.add(mound);
    for (let k = 0; k < 7; k++) { const st = cardPiece(rect(-.15 + k * .045, .195, -.15 + k * .045 + .04, .23), shade('#cfc5b0', .92), .034, null, { cut: false }); pg.add(st); }
    bake(pg); rise(pg, 10.4 + (sx > 0 ? .2 : 0), .5);
  }
  // la halte « Tour Eiffel » : quai de bois, abri à auvent, panneau
  const st = group(); st.position.set(1.05, G, TRZ + .12);
  st.add(flatPiece(rect(-.34, -.04, .34, .04), '#9c7b52', .014));
  for (const x of [-.25, 0, .25]) rod(st, [x, .014, .025], [x, .14, .025], .004, '#3f5a46');
  const roof = curvedCard(.11, .62, u => .015 * Math.sin(Math.PI * u), '#c9573e', { thick: .004, nx: 8, nz: 4 }); roof.rotation.y = Math.PI / 2; roof.position.set(0, .14, .02); st.add(roof);
  const sign = cardPiece(rect(-.06, 0, .06, .03), '#efe6d3', .004); sign.position.set(0, .1, .03); st.add(sign);
  bake(st); rise(st, 11.0, .5);
  blockers.push({ x: 0, z: TRZ, r: 0 });
}

// ---------------------------------------------------------------- la tour de 300 mètres (héros)
// Piliers en tronçons ajourés (cartes découpées en treillis), arcs décoratifs, trois plates-formes, campanile, drapeau.
const K = 3.2 / 300, TZ = 1.4, TC = '#8b3c2a', TC2 = '#6a2a1d', TCL = '#a8553b';
const tower = group(); tower.position.set(0, G, TZ);
blockers.push({ x: 0, z: TZ, r: .78 });
// treillis : trapèze plan découpé, une croix de Saint-André par travée (quatre triangles évidés)
function latticeFace(parent, P0, P1, P2, P3, { bays = 2, bw = .011, col = TC, th = .0055 } = {}) {
  const ex = P1.clone().sub(P0).normalize(), n = new THREE.Vector3().crossVectors(ex, P3.clone().sub(P0)).normalize(), ey = new THREE.Vector3().crossVectors(n, ex);
  const to2 = P => { const d = P.clone().sub(P0); return new THREE.Vector2(d.dot(ex), d.dot(ey)); };
  const a = to2(P0), b = to2(P1), c = to2(P2), d = to2(P3);
  const Q = (u, v) => new THREE.Vector2(lerp(lerp(a.x, b.x, u), lerp(d.x, c.x, u), v), lerp(lerp(a.y, b.y, u), lerp(d.y, c.y, u), v));
  const sh = new THREE.Shape([a, b, c, d]); sh.userData = {};
  const H = (c.y + d.y) / 2 - a.y;
  for (let i = 0; i < bays; i++) {
    const s0 = i / bays, s1 = (i + 1) / bays, w = lerp(a.distanceTo(b), d.distanceTo(c), (s0 + s1) / 2), fu = bw / w, fv0 = (i ? bw * .6 : bw) / H, fv1 = (i < bays - 1 ? bw * .6 : bw) / H;
    const q = [Q(fu, s0 + fv0), Q(1 - fu, s0 + fv0), Q(1 - fu, s1 - fv1), Q(fu, s1 - fv1)], m = Q(.5, (s0 + s1) / 2);
    for (let k = 0; k < 4; k++) {
      const tri = [q[k], q[(k + 1) % 4], m], cen = tri[0].clone().add(tri[1]).add(tri[2]).multiplyScalar(1 / 3);
      const per = tri[0].distanceTo(tri[1]) + tri[1].distanceTo(tri[2]) + tri[2].distanceTo(tri[0]);
      const area = Math.abs((tri[1].x - tri[0].x) * (tri[2].y - tri[0].y) - (tri[2].x - tri[0].x) * (tri[1].y - tri[0].y)) / 2, rin = 2 * area / per;
      const sc = 1 - clamp(bw * .42 / rin, .1, .8);
      if (rin * sc < .0025) continue;
      sh.holes.push(new THREE.Path(tri.map(v => cen.clone().add(v.clone().sub(cen).multiplyScalar(sc)))));
    }
  }
  const mesh = cardPiece(sh, jitter(col, .025), th, null, { cut: false });   // treillis découpé au laser : arêtes nettes
  mesh.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(ex, ey, n)); mesh.position.copy(P0);
  parent.add(mesh); return mesh;
}
// un tronçon de pilier : 4 faces ajourées + 4 membrures d'angle
function legSegment(corners, yb, yt, bays) {      // corners(y) → 4 points [x, z] (m)
  const g = new THREE.Group(); tower.add(g);
  const cb = corners(yb).map(([x, z]) => V(x * K, yb * K, z * K)), ct = corners(yt).map(([x, z]) => V(x * K, yt * K, z * K));
  for (let k = 0; k < 4; k++) { const k2 = (k + 1) % 4; latticeFace(g, cb[k], cb[k2], ct[k2], ct[k], { bays }); }
  for (let k = 0; k < 4; k++) rod(g, cb[k], ct[k], .0048, TC2);
  bake(g); return g;
}
uvScale(3);
const LEGS = [[-1, 1], [1, 1], [1, -1], [-1, -1]];
const legCorners = (sx, sz) => y => { const o = hOut(y), i = o - wLeg(y); return [[sx * o, sz * o], [sx * i, sz * o], [sx * i, sz * i], [sx * o, sz * i]]; };
const LOW = [0, 13, 26, 39, 48, 57.6], MID = [57.6, 72, 86, 100, 115.7], TOP = [115.7, 135, 158, 183, 210, 240, 276];
// piles de maçonnerie sous chaque pied (quatre massifs de pierre de taille)
LEGS.forEach(([sx, sz], li) => {
  const pg = new THREE.Group(); tower.add(pg);
  const o = hOut(0) * K, w = wLeg(0) * K, cx = sx * (o - w / 2), cz = sz * (o - w / 2);
  const ped = flatPiece(rect(-w / 2 - .03, -w / 2 - .03, w / 2 + .03, w / 2 + .03), '#d2c8b2', .03); ped.position.set(cx, 0, cz); pg.add(ped);
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const blk = new THREE.Mesh(new THREE.BoxGeometry(.07, .045, .07), paperMat(jitter('#cbbfa6', .03))); blk.position.set(cx + a * w * .36, .03 + .0225, cz + b * w * .36); pg.add(blk); }
  bake(pg); dropIn(pg, 9.6 + li * .08, .45, .5, .03);
});
// piliers : du sol au 1er étage, puis jusqu'au 2e
const segs = [];
LEGS.forEach(([sx, sz], li) => {
  const cf = legCorners(sx, sz);
  LOW.slice(0, -1).forEach((yb, k) => { const g = legSegment(cf, yb + (k ? 0 : 4), LOW[k + 1], 2); dropIn(g, 9.9 + k * .16 + li * .05, .45, .3, .015); segs.push(g); });
  MID.slice(0, -1).forEach((yb, k) => { const g = legSegment(cf, yb, MID[k + 1], 2); dropIn(g, 11.45 + k * .14 + li * .05, .45, .3, .015); segs.push(g); });
});
// arcs décoratifs : 74 m de diamètre, clef à 39 m, tympan ajouré de cercles jusque sous la plate-forme
[[0, 1, 0], [1, 0, Math.PI / 2], [0, -1, Math.PI], [-1, 0, -Math.PI / 2]].forEach(([nx, nz, ry], k) => {
  const yS = 22, yA = 39, yT = 50, xi = (hOut(yS) - wLeg(yS)) * K * 1.02, xt = (hOut(yT) - wLeg(yT)) * K * 1.02;
  const pts = [[-xi, yS * K]]; for (let i = 0; i <= 24; i++) { const th = Math.PI - i / 24 * Math.PI; pts.push([Math.cos(th) * xi, yS * K + Math.sin(th) * (yA - yS) * K]); }
  pts.push([xt, yT * K], [-xt, yT * K]);
  const sh = shapeOf(pts);
  for (let i = -3; i <= 3; i++) { const cx = i * xi * .26, top = yT * K - .02, bot = yS * K + Math.sqrt(Math.max(0, 1 - (cx / xi) ** 2)) * (yA - yS) * K + .028; if (top - bot > .03) sh.holes.push(new THREE.Path(circle(Math.min(.013, (top - bot) * .38), cx, (top + bot) / 2).getPoints(12))); }
  const ag = new THREE.Group(); tower.add(ag);
  const m = cardPiece(sh, TCL, .006); ag.add(m);
  const band = []; for (let i = 0; i <= 24; i++) { const th = Math.PI - i / 24 * Math.PI; band.push(V(Math.cos(th) * xi, yS * K + Math.sin(th) * (yA - yS) * K, .004)); }
  ag.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(band), 40, .0055, 6), paperMat(TC2)));
  const zf = (hOut(36) - wLeg(36) * .5) * K;
  ag.position.set(nx * zf, 0, nz * zf); ag.rotation.y = ry; bake(ag);
  onUpdate(t => { const p = life(t, 10.85 + k * .08, 11.35 + k * .08); ag.visible = p > 0; ag.scale.y = Math.max(.01, spring(p, 5, 10)); });
});
// 1re plate-forme (57,6 m) : plancher en anneau, frise ajourée d'arcatures, balustrade, quatre restaurants
const Y1 = 57.6 * K, Y2 = 115.7 * K, Y3 = 276 * K;
function platform(y, half, hole, friezeH, t0, nArc) {
  const g = new THREE.Group(); g.position.y = y; tower.add(g);
  const s = rect(-half, -half, half, half); if (hole) s.holes.push(new THREE.Path([[-hole, -hole], [hole, -hole], [hole, hole], [-hole, hole]].map(([a, b]) => new THREE.Vector2(a, b))));
  const deck = flatPiece(s, '#8f6a4c', .012); g.add(deck);
  for (const [ry, i] of [[0, 0], [Math.PI / 2, 1], [Math.PI, 2], [-Math.PI / 2, 3]]) {
    const fs = shapeOf([[-half, -friezeH], [half, -friezeH], [half, .012], [-half, .012]]);
    for (let k = 0; k < nArc; k++) { const cx = -half + (k + .5) * 2 * half / nArc, r = half / nArc * .62; const p = new THREE.Path(); p.moveTo(cx - r, -friezeH + .008); p.lineTo(cx + r, -friezeH + .008); p.lineTo(cx + r, -friezeH * .45); p.absarc(cx, -friezeH * .45, r, 0, Math.PI, false); p.lineTo(cx - r, -friezeH + .008); p.userData = {}; fs.holes.push(p); }
    const f = cardPiece(fs, TCL, .006); const hold = new THREE.Group(); hold.rotation.y = ry; g.add(hold); f.position.z = half + .003; hold.add(f);
    const cor = cardPiece(rect(-half - .006, .008, half + .006, .016), TC2, .01, null, { cut: false }); cor.position.z = half + .004; hold.add(cor);
    for (let k = 0; k <= nArc * 2; k++) rod(hold, [-half + k * half / nArc, .012, half - .004], [-half + k * half / nArc, .042, half - .004], .0018, TC2);
    rod(hold, [-half, .042, half - .004], [half, .042, half - .004], .0022, TC2);
  }
  bake(g); dropIn(g, t0, .5, .45, .03);
  return g;
}
const P1 = platform(Y1, 37 * K, 14 * K, .07, 11.2, 7);
// restaurants du 1er étage : pavillons à colonnes, toits d'ardoise, petits dômes, fenêtres qui s'allument le soir
const restGlow = glowMat(0xffc27a);
[[0, 1, '#e9dcc0'], [1, 0, '#e8d1bf'], [0, -1, '#dfe0c6'], [-1, 0, '#eadbb4']].forEach(([nx, nz, wall], k) => {
  const pv = new THREE.Group(); pv.position.set(nx * .26, Y1 + .012, nz * .26); pv.rotation.y = Math.atan2(nx, nz); tower.add(pv);
  const L = .5, Dd = .1, Hh = .07;
  const front = shapeOf([[-L / 2, 0], [L / 2, 0], [L / 2, Hh], [-L / 2, Hh]]);
  for (let i = 0; i < 9; i++) { const cx = -L / 2 + (i + .5) * L / 9; const p = new THREE.Path(); p.moveTo(cx - .014, .012); p.lineTo(cx + .014, .012); p.lineTo(cx + .014, .04); p.absarc(cx, .04, .014, 0, Math.PI, false); p.lineTo(cx - .014, .012); front.holes.push(p); }
  for (const sz of [1, -1]) { const w = cardPiece(front, wall, .006); w.position.z = sz * Dd / 2; pv.add(w); const gl = cardPiece(rect(-L / 2 + .01, .01, L / 2 - .01, .058), '#000', .002, restGlow, { cut: false }); gl.position.z = sz * (Dd / 2 - .006); pv.add(gl); }
  for (const sx of [1, -1]) { const w = cardPiece(rect(-Dd / 2, 0, Dd / 2, Hh), wall, .006); w.rotation.y = Math.PI / 2; w.position.x = sx * L / 2; pv.add(w); }
  const roof = flatPiece(rect(-L / 2 - .012, -Dd / 2 - .012, L / 2 + .012, Dd / 2 + .012), '#4e5c6b', .01); roof.position.y = Hh; pv.add(roof);
  const ridge = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, L, 4, 1), paperMat('#4e5c6b', { flatShading: true })); ridge.rotation.z = Math.PI / 2; ridge.rotation.x = Math.PI / 4; ridge.scale.set(1, 1, .7); ridge.position.y = Hh + .012; pv.add(ridge);
  for (const sx of [1, -1]) { const dm = new THREE.Mesh(new THREE.SphereGeometry(.03, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), paperMat('#c99b45', { flatShading: true })); dm.position.set(sx * (L / 2 - .02), Hh + .01, 0); pv.add(dm);
    const pin = rod(pv, [sx * (L / 2 - .02), Hh + .035, 0], [sx * (L / 2 - .02), Hh + .065, 0], .002, '#c99b45'); }
  const band = cardPiece(rect(-L / 2, Hh - .012, L / 2, Hh - .004), '#b4553a', .004, null, { cut: false }); band.position.z = Dd / 2 + .004; pv.add(band);
  bake(pv);
  onUpdate(t => { const p = life(t, 11.55 + k * .1, 12.0 + k * .1); pv.visible = p > 0; pv.scale.y = Math.max(.01, spring(p, 5, 10)); });
});
// 2e plate-forme (115,7 m) : plancher plein, frise, kiosques
const P2 = platform(Y2, 21 * K, 0, .05, 12.15, 5);
for (const [i, [x, z]] of [[-.1, .1], [.1, -.1]].entries()) {
  const ks = new THREE.Group(); ks.position.set(x, Y2 + .012, z); tower.add(ks);
  const b = new THREE.Mesh(new THREE.BoxGeometry(.07, .045, .07), paperMat('#e6d8ba')); b.position.y = .0225; ks.add(b);
  const r = new THREE.Mesh(new THREE.ConeGeometry(.06, .035, 4), paperMat('#4e5c6b', { flatShading: true })); r.rotation.y = Math.PI / 4; r.position.y = .062; ks.add(r);
  bake(ks); rise(ks, 12.5 + i * .1, .4);
}
// le fût : six tronçons qui descendent du ciel et s'emboîtent
const shaftCorners = y => { const o = hOut(y); return [[-o, o], [o, o], [o, -o], [-o, -o]]; };
TOP.slice(0, -1).forEach((yb, k) => { const g = legSegment(shaftCorners, yb, TOP[k + 1], k < 2 ? 3 : 2); dropIn(g, 12.45 + k * .14, .5, .7, .01); segs.push(g); });
// 3e plate-forme (276 m) : galerie vitrée, puis le campanile, le phare et le drapeau
const top = new THREE.Group(); top.position.y = Y3; tower.add(top);
onUpdate(t => { top.visible = life(t, 13.3, 13.8) > 0; });   // plancher, phare et projecteurs n'existent qu'une fois le sommet posé
{
  const h3 = 9 * K;
  top.add(flatPiece(rect(-h3 - .012, -h3 - .012, h3 + .012, h3 + .012), '#6a2a1d', .01));
  const cab = new THREE.Group(); cab.position.y = .01; top.add(cab);
  for (const ry of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
    const hold = new THREE.Group(); hold.rotation.y = ry; cab.add(hold);
    const s = rect(-h3, 0, h3, .06); for (let i = 0; i < 4; i++) { const cx = -h3 + (i + .5) * 2 * h3 / 4; s.holes.push(new THREE.Path(rect(cx - .008, .012, cx + .008, .048).getPoints())); }
    const w = cardPiece(s, TC, .004); w.position.z = h3; hold.add(w);
    const gl = cardPiece(rect(-h3 + .004, .01, h3 - .004, .05), '#000', .002, restGlow, { cut: false }); gl.position.z = h3 - .004; hold.add(gl);
  }
  const lid = flatPiece(rect(-h3 - .006, -h3 - .006, h3 + .006, h3 + .006), TC2, .008); lid.position.y = .07; cab.add(lid);
  // campanile : quatre arcs qui se rejoignent, coupole, lanterne
  for (const [sx, sz] of LEGS) { const pts = []; for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push(V(sx * h3 * .8 * (1 - u * .75), .078 + u * .16, sz * h3 * .8 * (1 - u * .75))); } cab.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, .0042, 5), paperMat(TC))); }
  const cup = new THREE.Mesh(new THREE.SphereGeometry(.035, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), paperMat(TC, { flatShading: true })); cup.position.y = .232; cab.add(cup);
  bake(cab); dropIn(cab, 13.3, .5, .4, .01);
}
// phare tricolore et projecteurs (cônes de papier calque) — allumés à la nuit
const beacon = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, .03, 10), new THREE.MeshStandardMaterial({ color: 0x222222, emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0, roughness: .4 }));
beacon.position.y = .285; top.add(beacon);
const beams = [], beamAlpha = (() => { const cv = document.createElement('canvas'); cv.width = 4; cv.height = 128; const c = cv.getContext('2d'); const gr = c.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, '#fff'); gr.addColorStop(.35, '#777'); gr.addColorStop(1, '#000'); c.fillStyle = gr; c.fillRect(0, 0, 4, 128); return new THREE.CanvasTexture(cv); })();
for (const s of [1, -1]) {
  const geo = new THREE.ConeGeometry(.36, 2.5, 24, 1, true); geo.translate(0, -1.25, 0); geo.rotateZ(Math.PI / 2);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff2cf'), alphaMap: beamAlpha, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
  m.userData.noShadow = true; const piv = new THREE.Group(); piv.position.y = .2; top.add(piv); piv.add(m); beams.push({ piv, m, s });
}
// drapeau : la hampe au paratonnerre, le tricolore qui se déploie
{
  const f = paperFlag(0, 0, 13.65, { colors: ['#23408e', '#f2efe6', '#c0272d'], vertical: true, w: .19, h: .12, pole: .26, cycles: 54, dir: -.3 });
  top.add(f); f.position.set(0, .24, 0);
}
// ascenseurs : cabines à double étage qui montent dans les piliers avant (jusqu'au 2e à gauche, jusqu'au 1er à droite)
const lifts = [];
for (const [sx, yTop, ph] of [[-1, 112, 0], [1, 55, 1.3]]) {
  const cab = new THREE.Group(); tower.add(cab);
  const b = new THREE.Mesh(new THREE.BoxGeometry(.06, .05, .055), paperMat('#e4d2a6')); cab.add(b);
  for (const dy of [-.012, .012]) { const w = cardPiece(rect(-.026, -.007, .026, .007), '#000', .002, restGlow, { cut: false }); w.position.set(0, dy, .029); cab.add(w); }
  const r = new THREE.Mesh(new THREE.BoxGeometry(.066, .008, .061), paperMat('#5b4a3a')); r.position.y = .029; cab.add(r);
  bake(cab); lifts.push({ cab, sx, yTop, ph });
}
onUpdate(t => {
  lifts.forEach(({ cab, sx, yTop, ph }) => {
    const p = life(t, 13.8, 14.2);
    const u = t < 15 ? 0 : t < 26 ? (1 - Math.cos(2 * Math.PI * 2 * prog(t, 15 + ph * .3, 25.6))) / 2 : 0;      // deux allers-retours
    const y = 6 + u * (yTop - 8), o = hOut(y), i = o - wLeg(y);
    cab.visible = p > 0; cab.scale.setScalar(Math.max(.01, spring(p)));
    cab.position.set(sx * (i - .005 / K) * K, y * K, (o - wLeg(y) * .5) * K);
    cab.rotation.z = sx * .45;
  });
});
uvScale(1);
// petite fontaine sous la tour (Saint-Vidal)
{
  const fv = group(); fv.position.set(0, G, TZ);
  const bs = shapeOf(Array.from({ length: 40 }, (_, i) => [Math.cos(i / 40 * Math.PI * 2) * .2, Math.sin(i / 40 * Math.PI * 2) * .2]));
  fv.add(flatPiece(bs, '#d8d0bd', .03)); const w = flatPiece(shapeOf(Array.from({ length: 40 }, (_, i) => [Math.cos(i / 40 * Math.PI * 2) * .175, Math.sin(i / 40 * Math.PI * 2) * .175])), '#5d92b4', .01, waterMat); w.position.y = .025; fv.add(w);
  const col = new THREE.Mesh(new THREE.CylinderGeometry(.02, .03, .09, 8), paperMat('#ece6da', { flatShading: true })); col.position.y = .075; fv.add(col);
  const vasque = new THREE.Mesh(new THREE.CylinderGeometry(.06, .02, .025, 12), paperMat('#ece6da', { flatShading: true })); vasque.position.y = .12; fv.add(vasque);
  bake(fv, { skip: [w] }); dropIn(fv, 10.6, .5, .5, .02);
}

// ---------------------------------------------------------------- le petit train Decauville (voie de 60)
function locomotive() {
  const g = new THREE.Group();
  const boiler = new THREE.Mesh(new THREE.CylinderGeometry(.024, .024, .13, 14), paperMat('#2f4a3a', { flatShading: true })); boiler.rotation.z = Math.PI / 2; boiler.position.set(.01, .052, 0); g.add(boiler);
  for (const x of [-.03, .02, .06]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.0255, .0255, .006, 14), paperMat('#c9a54a')); b.rotation.z = Math.PI / 2; b.position.set(x, .052, 0); g.add(b); }
  const smoke = new THREE.Mesh(new THREE.CylinderGeometry(.026, .026, .025, 14), paperMat('#232220')); smoke.rotation.z = Math.PI / 2; smoke.position.set(.085, .052, 0); g.add(smoke);
  const chim = new THREE.Mesh(new THREE.CylinderGeometry(.011, .008, .045, 10), paperMat('#232220')); chim.position.set(.085, .095, 0); g.add(chim);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(.012, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), paperMat('#c9a54a')); dome.position.set(.02, .075, 0); g.add(dome);
  const cab = new THREE.Mesh(new THREE.BoxGeometry(.05, .06, .056), paperMat('#2f4a3a')); cab.position.set(-.07, .07, 0); g.add(cab);
  for (const sz of [1, -1]) { const w = cardPiece(rect(-.012, -.012, .012, .012), '#e7dcc2', .002, null, { cut: false }); w.position.set(-.07, .08, sz * .029); g.add(w); }
  const croof = flatPiece(rect(-.03, -.034, .03, .034), '#1e1d1c', .006); croof.position.set(-.07, .1, 0); g.add(croof);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(.2, .014, .05), paperMat('#2a2624')); frame.position.set(0, .024, 0); g.add(frame);
  const buf = new THREE.Mesh(new THREE.BoxGeometry(.008, .014, .058), paperMat('#b13a2c')); buf.position.set(.1, .024, 0); g.add(buf);
  const wheels = [];
  for (const x of [-.07, -.035, .025, .06]) for (const sz of [1, -1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.016, .016, .005, 14), paperMat('#b13a2c')); w.rotation.x = Math.PI / 2; w.position.set(x, .016, sz * .03); g.add(w); wheels.push(w); }
  return { g, wheels };
}
function carriage(col) {
  const g = new THREE.Group();
  const floor = new THREE.Mesh(new THREE.BoxGeometry(.16, .012, .06), paperMat('#5b4434')); floor.position.y = .03; g.add(floor);
  const sideS = rect(-.08, 0, .08, .025);
  for (const sz of [1, -1]) { const s = cardPiece(sideS, col, .004); s.position.set(0, .036, sz * .03); g.add(s); const stripe = cardPiece(rect(-.08, .018, .08, .022), '#e6d3a0', .002, null, { cut: false }); stripe.position.set(0, .036, sz * .033); g.add(stripe); }
  for (const x of [-.075, 0, .075]) for (const sz of [1, -1]) rod(g, [x, .036, sz * .028], [x, .1, sz * .028], .0022, '#3a2f28');
  const roof = curvedCard(.07, .17, u => .012 * Math.sin(Math.PI * u), '#efe3c6', { thick: .003, nx: 8, nz: 2 }); roof.rotation.y = Math.PI / 2; roof.position.y = .1; g.add(roof);
  for (let k = 0; k < 8; k++) { const st = cardPiece(rect(-.085 + k * .0212, .094, -.085 + k * .0212 + .0106, .1), '#c6433a', .002, null, { cut: false }); st.position.z = .034; g.add(st); }
  for (const x of [-.045, .02]) { const bench = new THREE.Mesh(new THREE.BoxGeometry(.012, .02, .05), paperMat('#7a5c3e')); bench.position.set(x, .046, 0); g.add(bench); }
  const wheels = [];
  for (const x of [-.05, .05]) for (const sz of [1, -1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.014, .014, .005, 12), paperMat('#2a2624')); w.rotation.x = Math.PI / 2; w.position.set(x, .014, sz * .03); g.add(w); wheels.push(w); }
  return { g, wheels };
}
const train = [];
{
  const loco = locomotive(); const head = new THREE.Group(); head.add(loco.g); world.add(head); train.push({ g: head, wheels: loco.wheels, off: 0 });
  ['#7a2e26', '#2d4a6a', '#7a2e26'].forEach((c, i) => {
    const car = carriage(c), holder = new THREE.Group(); holder.add(car.g); world.add(holder); train.push({ g: holder, wheels: car.wheels, off: -.2 - i * .185 });
    for (const [x, hat, body] of [[-.045, 'top', '#2b2a30'], [.02, i === 1 ? 'lady' : 'boater', i === 1 ? '#6b2f3a' : '#3b3a36']]) {
      const p = puppet({ body, body2: body, legs: '#26252a', hat, hatColor: hat === 'boater' ? '#e3cf8e' : hat === 'lady' ? '#3a2b2e' : '#1c1b1f', dress: hat === 'lady', hair: pick(['#3a2a20', '#5a3e2a', '#2a1d16']), scale: .75 });
      p.g.position.set(x + .006, .07, 0); car.g.add(p.g); posePuppet(p, 0, 'sit');
    }
  });
  train.forEach(c => bake(c.g.children[0], { skip: c.wheels.concat(c.g.children[0].children.filter(o => o.type === 'Group')) }));
}
const trainX = track([[0, -5.75], [14.6, -5.75], [18.9, .95], [21.4, .95], [25.3, 5.95]], easeInOut);
onUpdate(t => {
  const x = trainX(t), ts = step12(t), app = life(t, 11.6, 12.0);
  train.forEach(c => {
    const cx = x + c.off; c.g.position.set(cx, G + .012, TRZ);
    c.g.visible = app > 0 && cx > TX0 + .04 && cx < TX1 - .04;
    c.wheels.forEach(w => w.rotation.y = -cx / .016);
    c.g.position.y = G + .012 + (Math.abs(x - trainX(t - .1)) > .001 ? .0015 * Math.abs(osc(ts, 20)) : 0);
  });
});
paperSmoke(t => V(trainX(t) + .085, G + .13, TRZ), { t0: 14.6, count: 7, rise: .22, size: .02, color: '#e4e0d8', cycles: 30, drift: [-.18, .02], on: t => (trainX(t) > TX0 + .1 && trainX(t) < TX1 - .1 ? 1 : 0) });

// ---------------------------------------------------------------- deux bateaux à vapeur sur la Seine
function steamer(hull, cabin) {
  const g = new THREE.Group();
  const h = cardPiece(shapeOf([[-.22, .0], [.2, 0], [.26, .03], [.22, .034], [-.22, .034], [-.25, .022]]), hull, .07); g.add(h);
  const deck = flatPiece(rect(-.21, -.032, .21, .032), '#b99c74', .006); deck.position.y = .034; g.add(deck);
  const cb = new THREE.Mesh(new THREE.BoxGeometry(.24, .04, .05), paperMat(cabin)); cb.position.set(-.03, .06, 0); g.add(cb);
  for (const sz of [1, -1]) for (let k = 0; k < 7; k++) { const w = cardPiece(rect(-.009, -.009, .009, .009), '#000', .002, glowMat(0xffc27a), { cut: false }); w.position.set(-.13 + k * .034, .062, sz * .026); g.add(w); }
  const roof = flatPiece(rect(-.135, -.03, .135, .03), '#3c3a38', .006); roof.position.set(-.03, .08, 0); g.add(roof);
  const fun = new THREE.Mesh(new THREE.CylinderGeometry(.013, .013, .08, 10), paperMat('#2a2624')); fun.position.set(.08, .12, 0); g.add(fun);
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(.0135, .0135, .012, 10), paperMat('#c6433a')); ring.position.set(.08, .15, 0); g.add(ring);
  for (const sz of [1, -1]) rod(g, [-.2, .05, sz * .03], [.2, .05, sz * .03], .0016, '#e8e2d4');
  bake(g); return g;
}
const boats = [
  { g: steamer('#2a2a30', '#efe6d3'), x: track([[0, -4.9], [14.8, -4.9], [22.5, -1.0]], easeInOut), z: SZ + .12, t0: 11.8 },
  { g: steamer('#3a2622', '#e7dcc4'), x: track([[0, 1.0], [15.6, 1.0], [24.0, 4.9]], easeInOut), z: SZ - .12, t0: 12.0 },
];
boats.forEach((b, i) => {
  world.add(b.g);
  onUpdate(t => { const p = life(t, b.t0, b.t0 + .6), ts = step12(t); b.g.visible = p > 0; b.g.scale.y = Math.max(.01, spring(p));
    b.g.position.set(b.x(t), seine.top + .002 + .003 * osc(ts, 4, i), b.z); b.g.rotation.set(.03 * osc(ts, 3.3, i), 0, .02 * osc(ts, 2.1, i)); });
  paperSmoke(t => V(b.x(t) + .08, seine.top + .17, b.z), { t0: b.t0 + .5, count: 6, rise: .3, size: .022, color: '#dcd8d0', cycles: 20 + i * 3, drift: [-.25, .04] });
});

// ---------------------------------------------------------------- ballon captif : il se gonfle, s'élève au bout de son câble, redescend
const BX = -4.85, BZ = .8;
{
  const st = group(); st.position.set(BX, G, BZ);
  st.add(flatPiece(shapeOf(Array.from({ length: 30 }, (_, i) => [Math.cos(i / 30 * Math.PI * 2) * .2, Math.sin(i / 30 * Math.PI * 2) * .2])), '#b7a98e', .02));
  const winch = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .1, 12), paperMat('#4a3c32')); winch.rotation.x = Math.PI / 2; winch.position.set(.13, .05, 0); st.add(winch);
  const hut = new THREE.Mesh(new THREE.BoxGeometry(.1, .08, .08), paperMat('#c9573e')); hut.position.set(.15, .04, .12); st.add(hut);
  bake(st); dropIn(st, 10.6, .5, .5, .03);
  const bal = new THREE.Group(); world.add(bal);
  const env = new THREE.Group(); bal.add(env);
  const gores = 12;
  for (let k = 0; k < gores; k++) {
    const geo = new THREE.SphereGeometry(.2, 2, 12, k / gores * Math.PI * 2, Math.PI * 2 / gores, 0, Math.PI * .82);
    env.add(new THREE.Mesh(geo, paperMat(k % 2 ? '#e6cf7c' : '#d7b65a', { flatShading: true })));
  }
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; rod(env, [Math.cos(a) * .17, -.1, Math.sin(a) * .17], [Math.cos(a) * .035, -.29, Math.sin(a) * .035], .0012, '#6b5a44'); }
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(.05, .004, 5, 16), paperMat('#6b5a44')); ring2.rotation.x = Math.PI / 2; ring2.position.y = -.29; env.add(ring2);
  const basket = new THREE.Mesh(new THREE.CylinderGeometry(.04, .035, .04, 10), paperMat('#a9834f', { flatShading: true })); basket.position.y = -.33; env.add(basket);
  bake(env);
  env.position.y = .37;
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(.0018, .0018, 1, 4), paperMat('#3a3430')); world.add(cable);
  const balY = track([[0, 0], [15.2, 0], [19.5, 1.75], [23.4, 1.75], [26.3, 0]], easeInOut);
  onUpdate(t => {
    const inf = life(t, 10.8, 11.8), ts = step12(t), y = balY(t);
    bal.visible = inf > 0; env.scale.setScalar(Math.max(.01, lerp(.15, 1, easeOut(inf)))); env.position.y = .37 * Math.max(.15, easeOut(inf));
    const sway = y > .05 ? .05 * osc(ts, .7) * y : 0;
    bal.position.set(BX + sway, G + .02 + y, BZ); bal.rotation.z = -sway * .4;
    cable.visible = y > .02; const top = G + .02 + y + .02; cable.scale.y = Math.max(.001, top - G - .03); cable.position.set(BX + sway / 2 + .065, G + .03 + (top - G - .03) / 2, BZ); cable.rotation.z = Math.atan2(-sway + .065, top - G);
  });
}

// ---------------------------------------------------------------- candélabres de l'allée centrale (allumés un à un par l'allumeur)
const lamps = [];
for (let k = 0; k < 5; k++) for (const sx of [-1, 1]) {
  const x = sx * .32, z = .75 - k * .55;
  const g = group(); g.position.set(x, G, z);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(.005, .009, .2, 6), paperMat('#2f3b33')); post.position.y = .1; g.add(post);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(.015, .018, .02, 6), paperMat('#2f3b33')); base.position.y = .01; g.add(base);
  const mat = new THREE.MeshStandardMaterial({ color: 0x3a3226, emissive: new THREE.Color('#ffcf7a'), emissiveIntensity: 0, roughness: .8 });
  const lan = new THREE.Mesh(new THREE.CylinderGeometry(.016, .01, .03, 6), mat); lan.position.y = .215; g.add(lan);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(.019, .016, 6), paperMat('#2f3b33', { flatShading: true })); cap.position.y = .238; g.add(cap);
  bake(g); rise(g, 12.6 + k * .06, .4);
  lamps.push({ mat, z, x, tOn: 20.7 + k * .62 + (sx > 0 ? .25 : 0) });
}

// ---------------------------------------------------------------- les pantins (visiteurs, soldats, gardien, peintre, enfants)
const night = t => smooth(prog(t, 19.8, 22.2)) * (1 - smooth(prog(t, 25.6, 27.2)));
const lightsOn = t => prog(t, 22.0, 22.4) * (1 - prog(t, 25.6, 26.2));
const WOMEN = ['#2b3a5c', '#5c2632', '#2f4a3a', '#4a3a5c', '#6a4a2e', '#33302e', '#7a4a52'];
const MEN = ['#2b2a30', '#3b3a36', '#34393f', '#4a3f35', '#26272b'];
const cheer = (t, m, i) => (t > 22.4 + (i % 5) * .12 && t < 24.6 + (i % 3) * .2 ? 'cheer' : m);
const faceTower = () => [0, TZ];
function parasol(p, col) {
  const g = new THREE.Group(); p.arms[1].add(g); g.position.set(0, -.044, 0);
  rod(g, [0, -.01, 0], [0, .12, 0], .0012, '#3a2f28');
  const c = new THREE.Mesh(new THREE.ConeGeometry(.042, .024, 8, 1, true), paperMat(col, { flatShading: true, side: THREE.DoubleSide })); c.position.y = .12; g.add(c);
  for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; rod(g, [0, .131, 0], [Math.cos(a) * .041, .108, Math.sin(a) * .041], .0008, shade(col, .7)); }
  return g;
}
const visitors = [];
function visitor(i, keys, t0, opts = {}) {
  const woman = opts.woman ?? i % 2 === 0;
  const col = woman ? WOMEN[i % WOMEN.length] : MEN[i % MEN.length];
  const hat = woman ? 'lady' : pick(['top', 'top', 'bowler', 'boater']);
  const p = puppet({ body: col, body2: col, legs: woman ? col : '#2a292e', dress: woman, bustle: woman, hat, hatColor: hat === 'boater' ? '#e3cf8e' : hat === 'lady' ? pick(['#3a2b2e', '#e0d2b0', '#5c2632']) : '#1c1b1f', hatBand: hat === 'boater' ? '#2b3a5c' : undefined,
    hair: pick(['#3a2a20', '#5a3e2a', '#2a1d16', '#8a6a3e']), mustache: !woman && R() < .6 ? '#3a2a20' : undefined, tie: woman ? undefined : '#e9e1cf', shirt: '#efe9dc', scale: opts.scale || 1 });
  actor(p, keys, t0, { face: opts.face || faceTower, pose: opts.pose || ((t, m) => cheer(t, m, i)), ph: i * 1.3 });
  if (woman && opts.parasol !== false) { const ps = parasol(p, pick(['#efe3c6', '#d9a3a3', '#f2ede2', '#c9d3b8'])); onUpdate(t => { const m = p.arms[1].rotation.z; if (Math.abs(m) < 1.2) { p.arms[1].rotation.z = .9; } ps.rotation.z = -p.arms[1].rotation.z; ps.visible = t < 22.4 || t > 24.8 ? true : false; }); }
  visitors.push(p); return p;
}
// sous la tour : on lève le nez
[[-.35, 1.9], [.3, 1.95], [-.15, 2.15], [.42, 1.3], [-.45, 1.1], [.12, .85], [-.25, .78]].forEach(([x, z], i) =>
  visitor(i, [[0, [x, z]], [16 + i * .4, [x, z]], [19 + i * .4, [x + .15 * Math.sign(.1 - x), z - .1]], [22, [x + .15 * Math.sign(.1 - x), z - .1]]], 13.6 + i * .07));
// promeneurs de l'allée centrale, entre la tour et la fontaine
[[[.12, .2], [.15, -1.0], [.0, -.95]], [[-.1, -.9], [-.12, .3], [-.05, .45]], [[.6, .05], [.55, -1.1], [.6, -1.15]], [[-.6, -1.15], [-.58, .0], [-.62, .1]], [[1.6, .18], [.9, .15], [.7, .1]], [[-1.7, .15], [-.95, .1], [-.75, .12]]].forEach((path, j) => {
  const i = 7 + j, a = 14.6 + j * .5, b = 21 + j * .3;
  visitor(i, [[0, path[0]], [a, path[0]], [b, path[1]], [b + 2.2, path[2]], [26, path[2]]], 13.7 + j * .08);
});
// sur le quai de la halte : on attend le train, on monte
[[.85, 2.95], [1.0, 2.97], [1.25, 2.93]].forEach(([x, z], j) => visitor(13 + j, [[0, [x, z]], [19.2, [x, z]], [20.2, [x - .05, z - .04]], [26, [x - .05, z - .04]]], 13.9 + j * .07, { face: () => [x, TRZ] }));
// soldats en capote bleue et pantalon garance
[[2.2, -.05], [2.36, -.08]].forEach(([x, z], j) => actor(puppet({ body: '#2b3a6a', body2: '#2b3a6a', legs: '#b8322a', hat: 'kepi', hatColor: '#b8322a', hatBand: '#2b3a6a', buttons: '#d9c27a', mustache: '#3a2a20' }), [
  [0, [x, z]], [15.5, [x, z]], [20.5, [x - 1.1, z + .2]], [26, [x - 1.1, z + .2]]], 13.8 + j * .1, { face: faceTower, pose: (t, m) => cheer(t, m, 20 + j), ph: j * 2 }));
// le gardien de la paix
actor(puppet({ body: '#1f2433', body2: '#1f2433', legs: '#1f2433', hat: 'kepi', hatColor: '#1f2433', buttons: '#c9b46a', mustache: '#2a1d16' }), [[0, [-1.0, 2.45]]], 13.9, { face: () => [0, 2.6], pose: (t, m) => (t > 18.6 && t < 19.4 ? 'point' : m) });
// l'allumeur de réverbères et sa perche
{
  const lam = puppet({ body: '#4a4436', body2: '#4a4436', legs: '#2f2b26', hat: 'cap', hatColor: '#3a352c', mustache: '#5a4030' });
  const pole = new THREE.Group(); lam.arms[1].add(pole); pole.position.set(0, -.045, 0); rod(pole, [0, -.02, 0], [0, .2, 0], .0015, '#5b4a3a');
  const wick = new THREE.Mesh(new THREE.SphereGeometry(.004, 6, 4), new THREE.MeshStandardMaterial({ color: 0x332211, emissive: new THREE.Color('#ffb040'), emissiveIntensity: 2 })); wick.position.y = .2; pole.add(wick);
  actor(lam, [[0, [0, 1.0]], [20.5, [0, 1.0]], [23.8, [0, -1.4]], [26, [0, -1.4]]], 14.0, { face: () => [.3, -1.4], pose: (t, m) => m });
  onUpdate(t => { lam.arms[1].rotation.z = .5; pole.rotation.z = -.2; wick.visible = t > 20.3 && t < 24; });
}
// le peintre qui boude la tour : chevalet, toile, palette
{
  const px = 2.05, pz = .45;
  const painter = puppet({ body: '#6b5a3a', body2: '#6b5a3a', legs: '#3a352c', hat: 'bonnet', hatColor: '#2a2624', beard: '#7a6248', shirt: '#e9e1cf', tie: '#b8322a' });
  actor(painter, [[0, [px, pz]]], 13.95, { face: () => [px - .3, pz + .05], pose: (t, m) => (t > 16 && t < 17.2 ? 'point' : t > 22.4 && t < 23.6 ? 'idle' : m) });
  const ez = group(); ez.position.set(px - .1, G, pz + .02); ez.rotation.y = Math.PI / 2 - .15;
  for (const [a, b] of [[[-.03, 0, .02], [0, .17, 0]], [[.03, 0, .02], [0, .17, 0]], [[0, 0, -.05], [0, .17, 0]]]) rod(ez, a, b, .0022, '#8a6a46');
  const canvas = cardPiece(rect(-.045, .07, .045, .14), '#f1ead8', .005); canvas.position.z = .01; canvas.rotation.x = -.15; ez.add(canvas);
  const sketch = cardPiece(shapeOf([[-.012, .076], [.012, .076], [.003, .132], [-.003, .132]]), '#8b3c2a', .002, null, { cut: false }); sketch.position.z = .014; sketch.rotation.x = -.15; ez.add(sketch);   // la tour, à contrecœur
  bake(ez); rise(ez, 13.9, .5);
}
// la fillette au cerceau et le chien qui la poursuit
{
  const girl = puppet({ body: '#c9573e', body2: '#c9573e', legs: '#efe6d3', dress: true, hat: 'boater', hatColor: '#efe3b6', hatBand: '#2b3a5c', hair: '#a87a3e', scale: .72 });
  const path = [[0, [-1.9, -.05]], [16.0, [-1.9, -.05]], [18.0, [-.9, -.15]], [20.0, [-1.4, .2]], [22.2, [-2.4, -.1]], [24.0, [-1.8, .15]]];
  actor(girl, path, 14.0, { face: faceTower, pose: (t, m) => (m === 'idle' ? cheer(t, m, 3) : 'run') });
  const hoop = new THREE.Mesh(new THREE.TorusGeometry(.04, .0022, 5, 24), paperMat('#a87a3e')); world.add(hoop);
  const hp = track(path, x => x);
  onUpdate(t => { const a = life(t, 14.0, 14.6), q = hp(t + .12), q0 = hp(t); hoop.visible = a > 0; hoop.position.set(q[0], G + .04 * Math.max(.01, a), q[1]); hoop.rotation.y = -Math.atan2(q[1] - q0[1], q[0] - q0[0] + 1e-6) + Math.PI / 2; hoop.rotation.x = -(q[0] + q[1]) / .04; });
  actor(puppet({ body: '#e9e1cf', legs: '#5a3d2b' }, 'dog'), [[0, [-2.2, .1]], [16.4, [-2.2, .1]], [18.4, [-1.05, -.05]], [20.4, [-1.55, .3]], [22.6, [-2.55, 0]], [24.4, [-2.0, .25]]], 14.05, { face: () => [-1.8, .15] });
}
// autour de la fontaine : on s'assoit sur la margelle, on regarde les jets
[[-.38, -1.15], [.4, -1.17], [-.15, -1.12], [.22, -1.14], [.36, -.98]].forEach(([x, z], j) => visitor(17 + j, [[0, [x, z]], [17 + j * .7, [x, z]], [19.5 + j * .5, [x * 1.08, z + .02]], [26, [x * 1.08, z + .02]]], 13.75 + j * .06, { face: () => [0, FZ] }));
// on traverse le pont d'Iéna vers la tour (le tablier est à 0,13 au-dessus du sol)
const onBridge = (x, z) => (Math.abs(x) < .17 && Math.abs(z - SZ) < .53 ? G + .142 : groundAt(x, z));
[[.07, 4.05, 14.8], [-.06, 4.1, 16.2], [.04, 4.12, 17.4], [-.08, 3.0, 15.0]].forEach(([x, z, ta], j) => {
  const woman = j % 2 === 1, col = woman ? WOMEN[(j + 3) % WOMEN.length] : MEN[(j + 2) % MEN.length];
  const p = puppet({ body: col, body2: col, legs: woman ? col : '#2a292e', dress: woman, bustle: woman, hat: woman ? 'lady' : (j ? 'boater' : 'top'), hatColor: woman ? '#e0d2b0' : j ? '#e3cf8e' : '#1c1b1f', hair: '#3a2a20', mustache: woman ? undefined : '#3a2a20', tie: woman ? undefined : '#e9e1cf' });
  actor(p, j < 3 ? [[0, [x, z]], [ta, [x, z]], [ta + 4.2, [x, 2.95]], [ta + 5.2, [x + .2 * (j - 1), 2.6]], [26, [x + .2 * (j - 1), 2.6]]] : [[0, [x, z]], [15, [x, z]], [19.5, [x, 4.08]], [26, [x, 4.08]]], 13.85 + j * .05, { yAt: onBridge, face: faceTower, pose: (t, m) => cheer(t, m, 30 + j), ph: j * 1.9 });
  if (woman) parasol(p, '#efe3c6');
});
// le quai : bancs, candélabres, platanes, bornes
for (let k = 0; k < 9; k++) {
  const x = -5.0 + k * 1.25; if (Math.abs(x) < .6) continue;
  const b = group(); b.position.set(x + .35, G, 2.98); b.rotation.y = Math.PI;
  b.add(cardPiece(rect(-.05, .02, .05, .026), '#5b4a3a', .02)); const back = cardPiece(rect(-.05, .03, .05, .05), '#5b4a3a', .004); back.position.z = -.01; b.add(back);
  for (const sx of [-1, 1]) rod(b, [sx * .045, 0, 0], [sx * .045, .026, 0], .002, '#2f3b33');
  bake(b); rise(b, 11.4 + k * .05, .3);
}
// un fiacre sur le quai d'en face (rive du Trocadéro)
{
  const cab = new THREE.Group(); world.add(cab);
  const box = new THREE.Mesh(new THREE.BoxGeometry(.1, .065, .07), paperMat('#2a2a30')); box.position.set(-.02, .065, 0); cab.add(box);
  const hood = curvedCard(.06, .074, u => .02 * Math.sin(Math.PI * u * .5 + Math.PI / 2), '#1d1c1f', { thick: .003, nx: 6, nz: 2 }); hood.position.set(-.04, .1, 0); cab.add(hood);
  for (const sz of [1, -1]) { const d = cardPiece(rect(-.02, -.02, .02, .02), '#7a2e26', .002, null, { cut: false }); d.position.set(-.01, .068, sz * .036); cab.add(d); }
  for (const sz of [1, -1]) { const w = cardPiece(rect(-.012, -.012, .012, .012), '#efe6d3', .002, null, { cut: false }); w.position.set(-.045, .078, sz * .036); cab.add(w); }
  const wheels = [];
  for (const [x, r] of [[-.04, .032], [.04, .022]]) for (const sz of [1, -1]) { const w = new THREE.Mesh(new THREE.TorusGeometry(r, .003, 5, 18), paperMat('#7a2e26')); w.position.set(x, r, sz * .042); cab.add(w); wheels.push(w);
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI; rod(w, [Math.cos(a) * r, Math.sin(a) * r, 0], [-Math.cos(a) * r, -Math.sin(a) * r, 0], .0012, '#7a2e26'); } }
  for (const sz of [1, -1]) rod(cab, [.03, .045, sz * .025], [.13, .06, sz * .025], .002, '#3a2f28');
  const horse = puppet({ body: '#6a4a32', legs: '#2b211c' }, 'horse'); horse.g.position.set(.19, 0, 0); horse.g.scale.setScalar(.8); cab.add(horse.g);
  const coach = puppet({ body: '#3b3a36', body2: '#3b3a36', legs: '#26252a', hat: 'top', hatColor: '#1c1b1f', mustache: '#5a4030', scale: .8 }); coach.g.position.set(.025, .1, 0); cab.add(coach.g); posePuppet(coach, 0, 'sit');
  const fx = track([[0, -5.4], [15.0, -5.4], [25.5, -.55]], x => x);
  onUpdate(t => { const p = life(t, 12.6, 13.1), x = fx(t), moving = t > 15 && t < 25.5; cab.visible = p > 0; cab.scale.y = Math.max(.01, spring(p));
    cab.position.set(x, G + .018, SZ + .36); wheels.forEach(w => w.rotation.z = -x / .03); posePuppet(horse, moving ? t : 0, moving ? 'walk' : 'idle'); });
}
// pigeons en origami autour de la tour
for (let i = 0; i < 4; i++) {
  const b = origamiBird(i % 2 ? '#a9aab2' : '#c9cad0', .55); world.add(b.g);
  const n = i % 2 ? -3 : 3 + (i > 1 ? 1 : 0), r = .75 + i * .12, y0 = .9 + i * .28;
  onUpdate(t => { const p = life(t, 13.2 + i * .25, 14 + i * .25), a = cyc(t, n) * Math.PI * 2 + i * 1.7; b.g.visible = p > 0;
    b.g.position.set(Math.cos(a) * r, y0 + 1.8 * (1 - easeOut(p)) + .05 * osc(t, 1.4, i), TZ + Math.sin(a) * r * .8); b.g.rotation.set(0, -a - Math.sign(n) * Math.PI / 2, -Math.sign(n) * .3); b.flap(t, i, 9 + i); });
}

// ---------------------------------------------------------------- la nuit : phare, projecteurs, fontaine en couleurs, réverbères
const FOUNT = ['#ff4a3a', '#ffcf40', '#4aa0ff', '#5cff8a', '#ff6ad0'];
const TRI = ['#3a6bff', '#ffffff', '#ff3a3a'];
onUpdate(t => {
  const n = night(t), on = lightsOn(t);
  cloudMats.forEach(m => m.emissiveIntensity = m.userData.e0 * (1 - .85 * n));
  // phare tricolore : bleu, blanc, rouge par intermittence
  const ci = Math.floor(cyc(step12(t), 24) * 3);
  beacon.material.emissive.set(TRI[ci]); beacon.material.emissiveIntensity = 6 * on;
  beams.forEach(({ piv, m, s }) => { m.material.opacity = .32 * on; m.visible = on > 0; piv.rotation.y = s * cyc(t, 3) * Math.PI * 2 + (s < 0 ? Math.PI : 0); piv.rotation.z = .16; });
  // fontaine lumineuse : les verres de couleur changent toutes les ~1,5 s
  const fi = Math.floor(cyc(t, 24) * FOUNT.length) % FOUNT.length, fc = new THREE.Color(FOUNT[fi]);
  waterMat.emissive.copy(new THREE.Color('#5d92b4').lerp(fc, on)); waterMat.emissiveIntensity = .05 + 1.4 * on;
  jetMat.emissive.copy(new THREE.Color('#ffffff').lerp(fc, on)); jetMat.emissiveIntensity = .1 + 1.3 * on;
  lamps.forEach(l => { l.mat.emissiveIntensity = 3.2 * prog(t, l.tOn, l.tOn + .15) * (1 - prog(t, 25.6, 26.3)); });
  // le ciel imprimé rosit puis s'assombrit
  if (BOOK.skyMat) { BOOK.skyMat.emissiveIntensity *= 1 - .7 * n; BOOK.skyMat.color.set(mixHex('#ffffff', n < .5 ? '#ffc9b0' : '#7f7fae', n < .5 ? n * 2 : 1)).lerp(new THREE.Color('#5e6694'), Math.max(0, n * 2 - 1)); }
  // le soleil descend dans sa fente
  if (sky.sun) { const d = smooth(prog(t, 18.4, 21.8)) * (1 - smooth(prog(t, 25.8, 27.4))); sky.sun.position.y -= 2.0 * d; sky.sun.position.x += .6 * d; sky.sun.scale.setScalar(1 - .62 * d); }
});

// pas d'ombres sales sur la toile du ciel : soleil et nuages n'en portent pas
world.children.filter(c => c.userData.onPanel).forEach(g => g.traverse(o => { if (o.isMesh) o.userData.noShadow = true; }));
// parapets des quais (lisse de pierre sur dés) et candélabres du quai
for (const zq of [SZ - .27, SZ + .27]) {
  const pg = group(); pg.position.y = G + .018;
  for (const [x0, x1] of [[-5.9, -.36], [.36, 5.9]]) { rod(pg, [x0, .022, zq], [x1, .022, zq], .0045, '#d9d1bf'); for (let x = x0; x <= x1; x += .14) rod(pg, [x, 0, zq], [x, .02, zq], .004, '#cfc6b2'); }
  bake(pg); onUpdate(t => { const p = life(t, 7.3, 8.0); pg.visible = p > 0; pg.scale.y = Math.max(.01, spring(p)); });
}
for (let k = 0; k < 10; k++) { const x = -5.3 + k * 1.18; if (Math.abs(x) < .5) continue; const g = group(); g.position.set(x, G + .018, SZ - .33);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(.004, .008, .18, 6), paperMat('#2f3b33')); post.position.y = .09; g.add(post);
  const lan = new THREE.Mesh(new THREE.CylinderGeometry(.014, .009, .026, 6), glowMat(0xffcf7a)); lan.position.y = .19; g.add(lan);
  bake(g); rise(g, 12.8 + k * .04, .35); }
// ---------------------------------------------------------------- lumière : après-midi d'été, puis la nuit, puis le jour revient
Object.assign(LOOK, { key: '#fff0d8', keyDir: [-6.5, 6.8, 5.2], hemi: '#d6e2f0', rim: '#c3d6ff', bg: '#16110d', keyI: 4.7, hemiI: .48, rimI: 1.0, glow: .2 });
const look = t => {
  const n = night(t), dusk = smooth(prog(t, 18.4, 21)) * (1 - smooth(prog(t, 25.6, 27.2)));
  return {
    key: mixHex(mixHex('#fff0d8', '#ff9a58', dusk), '#8aa0e0', n), keyI: lerp(4.7, 1.0, n) - .8 * dusk * (1 - n), keyDir: [-6.5, lerp(6.8, 3.2, dusk), 5.2],
    hemi: mixHex('#d6e2f0', '#4c5a8c', n), hemiI: lerp(.48, .3, n), rim: mixHex('#c3d6ff', '#7f9cff', n), rimI: lerp(1.0, 1.6, n), glow: lerp(.2, 2.2, Math.max(n, lightsOn(t))), bg: mixHex('#16110d', '#0a0b14', n),
  };
};

// ---------------------------------------------------------------- caméra
run({
  title: meta.titre, subtitle: meta.sousTitre,
  look,
  camera: [
    [0.0, [0.6, 10.6, 9.4], [0, 0, -.2]],              // le livre fermé : titre et médaillon dorés
    [0.9, [0.6, 10.3, 9.6], [0, 0, -.3]],
    [2.4, [1.3, 7.4, 13.2], [0, 1.8, -1.2]],           // la couverture bascule
    [3.6, [0.7, 8.4, 9.6], [0, .2, -.6]],              // le plan gravé du Champ-de-Mars
    [5.6, [0.5, 5.4, 12.6], [0, 2.4, -1.6]],           // la double page se dresse
    [8.2, [-.4, 4.3, 9.6], [-.2, .5, -1.3]],           // lente poussée : gravier, parterres, Seine, palais, dôme
    [11.0, [-1.5, 2.9, 7.4], [0, .8, .1]],             // les piliers montent
    [13.8, [-.3, 2.3, 6.8], [0, 1.5, .8]],             // le fût descend, le drapeau
    [16.6, [-1.0, .8, 4.3], [-.1, .6, 1.4]],        // on descend au ras du quai, la tour en contre-plongée
    [18.6, [.55, .52, 3.85], [.95, .2, 2.65]],         // glissement latéral : le petit train à la halte
    [22.0, [1.45, 1.15, 2.6], [0, .35, -1.5]],         // entre les piliers, l'allée et la fontaine au crépuscule
    [24.3, [1.25, 1.25, 2.3], [0, .45, -1.7]],         // tenu : la fontaine s'illumine, les lampes
    [26.6, [2.0, 2.0, 4.9], [0, 1.4, .3]],             // recul lent : la tour, le phare, les projecteurs
    [28.6, [10.2, 3.2, .6], [-.4, 1.3, -2.6]],         // de profil : la page se relève, la tour se couche
    [30.6, [0.3, 4.4, 9.4], [0, 4.0, -4.4]],           // l'épilogue
    [32.2, [0.2, 4.6, 8.2], [0, 4.4, -4.6]],
    [34.0, [1.2, 8.6, 13.4], [0, 1.6, -1.0]],          // la couverture revient
    [35.4, [0.6, 10.6, 9.4], [0, 0, -.2]],             // livre fermé
  ],
});
