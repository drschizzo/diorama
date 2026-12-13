// ESSAI TECHNIQUE — un livre animé en trois doubles pages (fiction originale minimale).
// Sert à vérifier le moteur multi-pages : chaque page a son monde, son ciel, sa construction et son pressage ;
// entre deux pages, le verso de la page pressée (texte) et la page de chapitre suivante se lisent, puis la page tourne.
//
// SYNOPSIS (temps de scène, timeline({ pages: [22, 20, 20] }) → 81,1 s de scène, ≈ 2 min 10 à l'écran)
//  0.0 –  3.8  livre fermé, couverture, page de titre
//  page 1 « Le matin au village »   ouverture 3.9 – 5.9 · construction 5.6 – 14.5 · pressage 22.9 – 25.9
// 25.9 – 30.5  on lit le verso (« À midi… ») et la page de chapitre II, puis la double page bascule derrière la reliure
//  page 2 « La forêt »              ouverture 30.5 – 32.5 · construction 32.2 – 41.1 · pressage 47.5 – 50.5
//  page 3 « Le soir au lac »        ouverture 55.1 – 57.1 · construction 56.8 – 65.7 · pressage 72.1 – 75.1
// 75.1 – 81.1  la page de fin, puis la couverture ramasse toutes les pages
import {
  THREE, TL, timeline, seed, R, symBlob, blob, popupBook, page, groundPiece, contourHill, foldHouse, popTree, grassTuft,
  scatter, ribbon, skyTheatre, patches, blockers, run,
} from 'diorama';   // le moteur, dans la version fixée par la fiche (champ « moteur »)
import meta from './diorama.json' with { type: 'json' };   // la fiche du diorama : titre et couleurs du livre (lue aussi par l'étagère)

timeline({ pages: [22, 20, 20] });
seed(7);

popupBook({
  title: meta.titre, subtitle: meta.sousTitre,
  cloth: meta.livre.toile, gold: meta.livre.or, ground: '#c9c48e',
  fin: {
    title: 'Fin',
    text: `La nuit est tombée sur le lac. Au village, les fenêtres s'éteignent une à une.

Ce livre d'essai vérifie qu'un diorama peut tourner ses pages : trois mondes construits l'un après l'autre, chacun pressé puis rangé derrière la reliure.

Demain, la journée recommencera à la première page.`,
    caption: 'Le village, le bois et le lac, vus du clocher.',
  },
});

const P1 = page(1, { end: { title: 'À midi', text: 'Le soleil est haut. Les enfants prennent le sentier qui monte vers la forêt.' } });
{
  groundPiece({ pts: symBlob(4.4, 3.0), color: '#8fae5a', second: { pts: blob(0, .2, 3.6, 2.3, 120, .7, 3), color: '#a9c36a' } });
  contourHill(-2.6, -1.4, .8, 4, ['#7fa04f', '#8fae58', '#9bbb62'], 6.4);
  contourHill(2.9, -1.6, .7, 3, ['#7fa04f', '#8fae58', '#9bbb62'], 6.7);
  patches(24, [-3.8, 3.8, -1.8, 2.6], ['#b7cd78', '#9fbd63', '#c4d688'], 7.2, { accept: (x, z) => (x / 3.9) ** 2 + (z / 2.6) ** 2 < 1 });
  skyTheatre({ t0: 7.5, sky: ['#4f86bd', '#7ba7d0', '#b4cfe2', '#eae2c8'], ranges: ['#9db6c9', '#8aa5ba'], rangeH: [.5, 1.2], clouds: 4 });
  const H = [[-1.2, .2, .1], [-.5, .7, -.2], [.4, .1, .25], [1.2, .8, -.1], [.1, 1.4, .05]];
  H.forEach(([x, z, rot], i) => foldHouse({ x, z, rot, t0: 9 + i * .5, wall: ['#efe1c9', '#e8d2b0', '#f1e6d4'][i % 3], roof: ['#b85a3f', '#a14e3a', '#8f4a3d'][i % 3] }));
  scatter(14, [-3.6, 3.6, -1.4, 2.4], (x, z, i) => popTree(x, z, 'round', 11 + i * .12), { minDist: .5, accept: (x, z) => (x / 3.7) ** 2 + (z / 2.5) ** 2 < 1, pad: .1 });
  scatter(40, [-3.8, 3.8, -1.6, 2.6], (x, z, i) => grassTuft(x, z, 12.5 + i * .03), { minDist: .2, accept: (x, z) => (x / 3.9) ** 2 + (z / 2.6) ** 2 < 1 });
}

const P2 = page(2, {
  ground: '#b7b384', title: 'La forêt', text: 'Sous les pins, le sentier longe la rivière.',
  end: { title: 'Le soir', text: 'La lumière baisse. Au bout du bois, le lac apparaît entre les troncs.' },
});
{
  const t0 = P2.build[0];
  groundPiece({ pts: symBlob(4.5, 3.1), color: '#5f7d48', second: { pts: blob(.2, 0, 3.7, 2.4, 120, .7, 8), color: '#6f8c50' }, t0 });
  contourHill(-2.2, -1.2, 1.0, 5, ['#4f6d40', '#5b7a47', '#678650'], t0 + .6);
  ribbon([[-4.2, 1.6], [-2, 1.0], [0, 1.5], [2.2, .7], [4.2, 1.2]], { width: () => .3, color: '#4f86a8', t0: t0 + 1.2, t1: t0 + 3.2, waves: 20 });
  skyTheatre({ t0: t0 + 2, sky: ['#6d7fb0', '#b48fa0', '#e7a982', '#f3d2a2'], ranges: ['#7f8a7a', '#6b7766'], rangeH: [.6, 1.4], sun: { color: '#f2a04a', rays: '#e07a3a', pos: [2.6, 1.9] }, clouds: 3 });
  blockers.push({ x: 0, z: 1.2, r: .1 });
  scatter(34, [-4, 4, -1.8, 2.6], (x, z, i) => popTree(x, z, i % 4 ? 'pine' : 'round', t0 + 3.5 + i * .1), {
    minDist: .38, accept: (x, z) => (x / 4) ** 2 + (z / 2.7) ** 2 < 1 && Math.abs(z - (1.2 + .3 * Math.sin(x))) > .35,
  });
}

const P3 = page(3, { ground: '#3f4c63', title: 'Le soir au lac', text: 'Les fenêtres s’allument une à une.' });
{
  const t0 = P3.build[0];
  groundPiece({ pts: symBlob(4.4, 3.0), color: '#59705a', second: { pts: blob(0, 0, 3.6, 2.3, 120, .7, 13), color: '#68806a' }, t0 });
  ribbon([[-3.6, .9], [-1.5, .4], [0, .6], [1.6, .2], [3.6, .7]], { width: u => .9 + .4 * Math.sin(u * 3), color: '#2f4f72', t0: t0 + .8, t1: t0 + 3, waves: 26 });
  skyTheatre({ t0: t0 + 2, skyGlow: .25, sky: ['#141c3a', '#263460', '#4b5585', '#8a7f9e'], ranges: ['#2e3858', '#3b466a'], rangeH: [.4, 1.0], stars: 260, washes: false, sun: { color: '#f3ead0', rays: null, pos: [-2.4, 2.4] }, clouds: 2, cloudCol: ['#8a8fa8', '#a4a8bc'] });
  [[-1.4, -1.2, .1], [-.4, -1.6, -.15], [.7, -1.3, .2], [1.8, -1.5, -.1]].forEach(([x, z, rot], i) => foldHouse({ x, z, rot, t0: t0 + 3.5 + i * .5, wall: '#d9cdb6', roof: '#6a3f3a' }));
  scatter(16, [-3.8, 3.8, -1.8, 2.4], (x, z, i) => popTree(x, z, 'pine', t0 + 5.5 + i * .1, { colors: ['#2f4a3c', '#36513f'] }), {
    minDist: .45, accept: (x, z) => (x / 3.9) ** 2 + (z / 2.6) ** 2 < 1 && (z < -.2 || z > 1.6), pad: .15,
  });
}

// caméra : pour chaque page, plan large qui avance, panoramique plus proche, profil du pressage, lecture et bascule
const READ0 = [[0.3, 6.0, 10.4], [0, 2.3, -2.3]], READ1 = [[0.3, 6.3, 10.8], [0, 2.2, -2.2]];   // le verso debout et la page de chapitre à plat
const CLOSED = [[0.6, 10.6, 9.4], [0, 0, -.2]], WIDE = [[0.4, 4.8, 12.0], [0, 2.3, -1.7]], NEAR = [[-0.3, 3.3, 7.8], [-.2, .7, -1.4]];
const pageShots = (P, first) => [
  ...(first ? [] : [{ t: [P.open[0] - .1, P.build[0] + 3], from: READ1, to: WIDE }]),
  { t: [first ? 6.4 : P.build[0] + 3, P.build[1] + 1], from: WIDE, to: NEAR },
  { t: [P.build[1] + 1, P.press[0] - .5], from: [[-2.4, 1.6, 4.4], [-1, .3, 0]], to: [[2.2, 1.6, 4.4], [1, .3, 0]] },
  { t: [P.press[0] - .5, P.press[1] + .3], from: [[10.2, 3.2, .6], [-.4, 1.3, -2.6]], to: [[10.6, 3.4, .1], [-.4, 1.5, -2.8]] },
];
run({
  title: meta.titre, subtitle: meta.sousTitre,
  look: t => t > P3.open[0] ? { glow: 1.2, key: '#b9c4ff', keyI: 2.4, hemi: '#6f7fb8', hemiI: .25 } : {},
  shots: [
    { t: [0, 1.0], from: CLOSED, to: [[0.6, 10.5, 9.5], [0, 0, -.25]], ease: x => x },
    { t: [1.0, 3.2], from: [[0.6, 10.5, 9.5], [0, 0, -.25]], to: [[0.9, 8.8, 12.2], [0, .9, -.9]] },
    { t: [3.2, 6.4], from: [[0.9, 8.8, 12.2], [0, .9, -.9]], to: WIDE },
    ...pageShots(P1, true),
    { t: [P1.press[1] + .3, P2.open[0] - .1], from: READ0, to: READ1 },   // lecture, la page tourne
    ...pageShots(P2),
    { t: [P2.press[1] + .3, P3.open[0] - .1], from: READ0, to: READ1 },
    ...pageShots(P3),
    { t: [P3.press[1] + .3, TL.close[0] - .6], from: [[0.3, 4.4, 9.6], [0, 4.0, -4.4]], to: [[0.2, 4.6, 8.4], [0, 4.4, -4.6]] },   // la page de fin
    { t: [TL.close[0] - .6, TL.D], from: [[0.2, 4.6, 8.4], [0, 4.4, -4.6]], to: CLOSED },
  ],
});
