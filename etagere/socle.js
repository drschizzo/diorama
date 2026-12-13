// Socle commun à l'étagère et à l'atelier : ce que coûte une page doit dépendre de ce qu'on regarde, pas du nombre de
// livres. Trois outils :
//   Lampes : un petit nombre fixe de projecteurs à ombre, déplacés vers les lieux éclairés les plus proches de la vue
//            (chaque ombre occupe une unité de texture dans tous les shaders : on ne peut pas en avoir une par rayon).
//   Flux   : charge à la demande ce qui est près de la vue, garde un nombre borné d'éléments, libère les plus anciens.
//   banc() : ?banc=80 multiplie le catalogue (copies des vrais livres) pour mesurer la page avec beaucoup de livres ;
//   mesure() : mémoire de textures, géométries, appels de dessin et images par seconde.
import * as THREE from 'three';

// ---------------------------------------------------------------- profil de qualité (même règle que le moteur ≥ 1.1.0)
// « haute » : le rendu de référence ; « legere » : téléphones, tablettes, petites machines (≤ 4 Go ou ≤ 4 cœurs, sans puce graphique puissante).
// ?qualite=haute|legere force le choix. En léger : pas de passes d'effets (occlusion, halo), ombres plus petites, ni vernis
// ni transparence physique, et l'interface tactile.
export function profilQualite(q = new URLSearchParams(location.search).get('qualite')) {
  if (q === 'haute' || q === 'legere') return q;
  const nav = navigator, mem = nav.deviceMemory || 8, coeurs = nav.hardwareConcurrency || 8;
  const mobile = nav.userAgentData?.mobile || /Android|iPhone|iPod|Mobi/i.test(nav.userAgent);
  const tablette = nav.maxTouchPoints > 1 && /Macintosh|iPad|Android/i.test(nav.userAgent);
  if (mobile || tablette) return 'legere';
  // cœurs et mémoire ne suffisent pas sur un ordinateur : Brave, Firefox (résistance au pistage), LibreWolf… annoncent
  // volontairement moins de cœurs (2, ou un nombre tiré au hasard). Une puce graphique puissante l'emporte alors.
  return (mem <= 4 || coeurs <= 4) && !gpuPuissant() ? 'legere' : 'haute';
}
// Apple M…, NVIDIA, Radeon RX / Pro ; Safari ne donne que « Apple GPU » (les iPhone et iPad sont écartés avant)
export function gpuPuissant() {
  try {
    const cv = document.createElement('canvas'), gl = cv.getContext('webgl2') || cv.getContext('webgl');
    if (!gl) return false;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const nom = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /Apple (M\d|GPU)|NVIDIA|GeForce|Quadro|Radeon (RX|Pro)/i.test(nom);
  } catch { return false; }
}
export const LEGER = profilQualite() === 'legere';
export const TACTILE = matchMedia('(pointer: coarse)').matches;
// léger : vernis et transparence physique retirés de tous les matériaux de la scène (la transparence coûte un rendu
// complet de la scène en plus) ; les objets restent les mêmes
export function alleger(scene) {
  if (!LEGER) return;
  const vus = new Set();
  scene.traverse(o => { for (const m of [].concat(o.material || [])) {
    if (!m || vus.has(m)) continue; vus.add(m);
    if (m.isMeshPhysicalMaterial) { m.clearcoat = 0; m.transmission = 0; m.iridescence = 0; }
    for (const v of Object.values(m)) if (v?.isTexture && v.anisotropy > 4) v.anisotropy = 4;
  } });
}

// ---------------------------------------------------------------- lampes partagées
export class Lampes {
  // fabrique(i) → un SpotLight réglé (couleur, cône, ombre) ; les lampes sont toujours dans la scène, toujours avec ombre :
  // leur nombre ne change jamais, donc les shaders ne se recompilent jamais.
  constructor(scene, n, fabrique) {
    this.lampes = Array.from({ length: n }, (_, i) => { const l = fabrique(i); scene.add(l, l.target); l.intensity = 0; l.userData.lieu = null; return l; });
    this.lieux = []; this.facteur = 1;
  }
  // un lieu éclairable : position de la lampe, point visé, intensité, et tout réglage propre (angle, distance…)
  lieu(pos, cible, intensite, regl = {}) { const L = { pos: pos.clone(), cible: cible.clone(), intensite, regl }; this.lieux.push(L); return L; }
  // donne les lampes aux lieux les plus proches du point regardé ; renvoie true si une lampe a changé de lieu (ombres à refaire)
  placer(focus) {
    const pris = [...this.lieux].sort((a, b) => a.cible.distanceToSquared(focus) - b.cible.distanceToSquared(focus)).slice(0, this.lampes.length);
    let change = false;
    // une lampe déjà sur un lieu retenu y reste (pas de saut de lumière), les autres prennent les lieux restants
    const libres = this.lampes.filter(l => !pris.includes(l.userData.lieu)), restants = pris.filter(L => !this.lampes.some(l => l.userData.lieu === L));
    for (const l of libres) {
      const L = restants.shift() || null; l.userData.lieu = L; change = true;
      if (L) { l.position.copy(L.pos); l.target.position.copy(L.cible); Object.assign(l, L.regl); l.target.updateMatrixWorld(); }
    }
    for (const l of this.lampes) l.intensity = l.userData.lieu ? l.userData.lieu.intensite * this.facteur : 0;
    return change;
  }
}

// ---------------------------------------------------------------- chargement à la demande
export class Flux {
  // charger(cle) → Promise<valeur> ; liberer(valeur, cle) ; garder : nombre maximal d'éléments chargés ; parallele : chargements simultanés
  constructor({ charger, liberer = () => {}, garder = 6, parallele = 2, pret = () => {} }) {
    Object.assign(this, { charger, liberer, garder, parallele, pret });
    this.etat = new Map();          // cle → { valeur, promesse, vu }
    this.file = []; this.encours = 0; this.horloge = 0;
  }
  has(cle) { return this.etat.get(cle)?.valeur !== undefined; }
  get(cle) { return this.etat.get(cle)?.valeur; }
  // les clés voulues, la plus urgente d'abord ; tout le reste peut être libéré si on dépasse « garder »
  vouloir(cles) {
    this.horloge++;
    cles.forEach((c, i) => { let e = this.etat.get(c); if (!e) { e = {}; this.etat.set(c, e); } e.vu = this.horloge * 1000 - i; });
    this.file = cles.filter(c => { const e = this.etat.get(c); return e.valeur === undefined && !e.promesse; });
    this.pomper(); this.elaguer(new Set(cles));
  }
  attendre(cle) { const e = this.etat.get(cle); if (e?.valeur !== undefined) return Promise.resolve(e.valeur); if (!e?.promesse) this.vouloir([cle, ...this.file]); return this.etat.get(cle).promesse; }
  pomper() {
    while (this.encours < this.parallele && this.file.length) {
      const cle = this.file.shift(), e = this.etat.get(cle); if (!e || e.promesse || e.valeur !== undefined) continue;
      this.encours++;
      e.promesse = Promise.resolve().then(() => this.charger(cle)).then(v => {
        this.encours--;
        if (this.etat.get(cle) !== e) { this.liberer(v, cle); this.pomper(); return v; }      // abandonné entre-temps
        e.valeur = v; e.promesse = null; this.pret(cle, v); this.pomper(); this.elaguer(); return v;
      }, err => { this.encours--; e.promesse = null; this.etat.delete(cle); console.warn('Flux :', cle, err); this.pomper(); });
    }
  }
  elaguer(voulus = new Set()) {
    const charges = [...this.etat].filter(([, e]) => e.valeur !== undefined);
    if (charges.length <= this.garder) return;
    charges.sort((a, b) => a[1].vu - b[1].vu);
    for (const [cle, e] of charges.slice(0, charges.length - this.garder)) { if (voulus.has(cle) && voulus.size <= this.garder) continue; this.etat.delete(cle); this.liberer(e.valeur, cle); }
  }
}

// libère la mémoire graphique d'un objet (géométries, matériaux, textures) ; garde = textures partagées à ne pas libérer
export function liberer(obj, garde = new Set()) {
  if (!obj) return;
  obj.removeFromParent?.();
  obj.traverse?.(o => {
    o.geometry?.dispose();
    for (const m of [].concat(o.material || [])) {
      for (const k of Object.keys(m)) { const v = m[k]; if (v?.isTexture && !garde.has(v)) v.dispose(); }
      m.dispose();
    }
  });
}

// ---------------------------------------------------------------- banc d'essai
// ?banc=80 : le catalogue est complété jusqu'à 80 livres par des copies des vrais (même fichiers, identifiants distincts),
// pour mesurer la page comme si la bibliothèque était pleine. Rien n'est écrit nulle part.
export function banc(cat, garder = () => true) {
  const n = +new URLSearchParams(location.search).get('banc');
  if (!n || !cat?.livres?.some(garder)) return cat;
  const vrais = cat.livres.filter(garder), livres = [];
  for (let i = 0; i < n; i++) {
    const b = vrais[i % vrais.length], k = Math.floor(i / vrais.length);
    livres.push(k ? { ...b, id: `${b.id}~${k}`, titre: `${b.titre} (${k + 1})`, annee: b.annee != null ? b.annee + k : b.annee } : b);
  }
  return { ...cat, livres };
}

// ---------------------------------------------------------------- mesure
// mémoire de textures estimée (largeur × hauteur × 4 octets, + 1/3 pour les mipmaps), en Mo
export function mesure(renderer, scene) {
  const tx = new Set(); let geo = 0, meshes = 0;
  scene.traverse(o => { if (!o.isMesh) return; meshes++; for (const m of [].concat(o.material || [])) for (const v of Object.values(m)) if (v?.isTexture) tx.add(v); });
  let octets = 0;
  for (const t of tx) { const im = t.image; if (!im) continue; const w = im.width || im.videoWidth || 0, h = im.height || im.videoHeight || 0; octets += w * h * 4 * (t.generateMipmaps === false ? 1 : 4 / 3); }
  const mem = renderer.info.memory;
  return { texturesMo: Math.round(octets / 1048576), textures: tx.size, texturesGPU: mem.textures, geometries: mem.geometries, meshes, appels: renderer.info.render.calls };
}
// cadence d'images : moyenne de n images, en ms
export const cadence = (n = 30) => new Promise(res => { const ts = []; const f = t => { ts.push(t); if (ts.length <= n) requestAnimationFrame(f); else res(Math.round((ts.at(-1) - ts[0]) / n)); }; requestAnimationFrame(f); });
