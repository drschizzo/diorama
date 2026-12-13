// Publication d'un diorama dans la bibliothèque centrale.
//
// Un paquet ne contient que : diorama.json, scene.js, briques.js (facultatif), apercu/ (couverture, affiche, infos ; et
// film.mp4, facultatif : la boucle filmée que la bibliothèque montre aux appareils trop faibles pour la 3D)
// et coulisses/ (facultatif : les pièces exportées pour l'atelier, pieces.json + des .glb sans fichier ni adresse externe).
// Le lecteur index.html n'en fait pas partie : la bibliothèque le régénère depuis la fiche, avec sa propre politique
// de sécurité ; le moteur et three non plus : elle a déjà toutes les versions figées.
//
// verifierPaquet() est aussi utilisé par la bibliothèque centrale (CI) : les mêmes règles des deux côtés.
import fs from 'node:fs';
import path from 'node:path';
import { validate } from './catalogue.mjs';
import { verifierMoteur, SEMVER } from './versions.mjs';

export const FICHIERS = ['diorama.json', 'scene.js', 'briques.js'];
export const APERCU = ['couverture.jpg', 'couverture-or.png', 'couverture-relief.png', 'affiche.jpg', 'infos.json'];
export const FILM = 'film.mp4';          // apercu/film.mp4 : ./diorama film <nom>
const IGNORES = new Set(['index.html', 'frames', 'apercu', 'coulisses', '.DS_Store', 'film.mp4']);
const IMPORTS_PERMIS = s => s === 'diorama' || s === 'three' || s.startsWith('three/addons/') || s === './briques.js' || s === './diorama.json';
// ce qu'un diorama n'a jamais besoin de faire : la politique de sécurité du lecteur l'empêche déjà, on le refuse dès l'envoi
const INTERDITS = [
  [/\bimport\s*\(/, 'import() dynamique'], [/\bfetch\s*\(/, 'fetch()'], [/XMLHttpRequest|WebSocket|EventSource|sendBeacon/, 'requête réseau'],
  [/document\.cookie|localStorage|sessionStorage|indexedDB/, 'stockage du navigateur'], [/\beval\s*\(|new\s+Function\s*\(/, 'eval / new Function'],
  [/window\.open\s*\(|\btop\.location|parent\.location|postMessage\s*\(/, 'sortie de la page'], [/https?:\/\//, 'adresse externe'],
];
const LIMITE_JS = 1024 * 1024, LIMITE_APERCU = 3 * 1024 * 1024, LIMITE_COULISSES = 6 * 1024 * 1024, LIMITE_PIECE = 3 * 1024 * 1024, MAX_PIECES = 40, LIMITE_FILM = 16 * 1024 * 1024;
// extensions glTF que l'atelier sait lire ; tout le reste (et toute adresse) est refusé
const GLTF_PERMIS = new Set(['EXT_meshopt_compression', 'KHR_mesh_quantization', 'KHR_materials_emissive_strength', 'KHR_materials_unlit', 'KHR_materials_sheen',
  'KHR_materials_clearcoat', 'KHR_materials_transmission', 'KHR_materials_ior', 'KHR_materials_specular', 'KHR_texture_transform']);

// coulisses/ : pieces.json décrit chaque pièce ; chaque .glb est un fichier binaire autonome (ni fichier ni adresse externe)
export function verifierCoulisses(dir) {
  const erreurs = [], d = path.join(dir, 'coulisses');
  if (!fs.existsSync(d)) return erreurs;
  let fiche; try { fiche = JSON.parse(fs.readFileSync(path.join(d, 'pieces.json'), 'utf8')); } catch (e) { return [`coulisses/pieces.json absent ou illisible : ./diorama coulisses ${path.basename(dir)}`]; }
  const pieces = Array.isArray(fiche.pieces) ? fiche.pieces : [];
  if (!pieces.length) erreurs.push('coulisses/pieces.json : aucune pièce');
  if (pieces.length > MAX_PIECES) erreurs.push(`coulisses : ${pieces.length} pièces (${MAX_PIECES} au plus)`);
  const listes = new Set(['pieces.json']); let total = 0;
  for (const [i, p] of pieces.entries()) {
    const q = `coulisses/pieces.json, pièce ${i + 1}`;
    if (typeof p.fichier !== 'string' || !/^[a-z0-9-]+\.glb$/.test(p.fichier)) { erreurs.push(`${q} : nom de fichier invalide`); continue; }
    if (typeof p.nom !== 'string' || !p.nom.trim() || p.nom.length > 120) erreurs.push(`${q} : nom manquant ou trop long`);
    if (p.note != null && (typeof p.note !== 'string' || p.note.length > 400)) erreurs.push(`${q} : note trop longue`);
    if (!Array.isArray(p.taille) || p.taille.length !== 3 || !p.taille.every(x => Number.isFinite(x) && x > 0 && x < 5)) erreurs.push(`${q} : taille invalide`);
    if (p.t != null && !Number.isFinite(p.t)) erreurs.push(`${q} : t invalide`);
    listes.add(p.fichier);
    const f = path.join(d, p.fichier); if (!fs.existsSync(f)) { erreurs.push(`coulisses/${p.fichier} manquant`); continue; }
    const taille = fs.statSync(f).size; total += taille;
    if (taille > LIMITE_PIECE) erreurs.push(`coulisses/${p.fichier} trop lourd (${(taille / 1048576).toFixed(1)} Mo > ${LIMITE_PIECE / 1048576} Mo)`);
    erreurs.push(...verifierGlb(fs.readFileSync(f)).map(e => `coulisses/${p.fichier} : ${e}`));
  }
  for (const n of fs.readdirSync(d)) if (!listes.has(n) && n !== '.DS_Store') erreurs.push(`coulisses/${n} : fichier non autorisé (absent de pieces.json)`);
  if (total > LIMITE_COULISSES) erreurs.push(`coulisses trop lourdes (${(total / 1048576).toFixed(1)} Mo > ${LIMITE_COULISSES / 1048576} Mo)`);
  return erreurs;
}
function verifierGlb(buf) {
  if (buf.length < 20 || buf.readUInt32LE(0) !== 0x46546c67 || buf.readUInt32LE(4) !== 2) return ['pas un glTF binaire (glb v2)'];
  const n = buf.readUInt32LE(12); if (buf.readUInt32LE(16) !== 0x4e4f534a || 20 + n > buf.length) return ['glb sans en-tête JSON'];
  let j; try { j = JSON.parse(buf.subarray(20, 20 + n).toString('utf8')); } catch { return ['en-tête JSON illisible']; }
  const e = [];
  if ((j.buffers || []).some(b => b.uri != null) || (j.images || []).some(im => im.uri != null)) e.push('référence un fichier ou une adresse externe (tout doit être dans le .glb)');
  for (const x of [...(j.extensionsUsed || []), ...(j.extensionsRequired || [])]) if (!GLTF_PERMIS.has(x)) e.push(`extension glTF « ${x} » non autorisée`);
  for (const im of j.images || []) if (im.mimeType && !['image/png', 'image/jpeg', 'image/webp'].includes(im.mimeType)) e.push(`image ${im.mimeType} non autorisée`);
  return [...new Set(e)];
}
export const cmpVersions = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); return x[0] - y[0] || x[1] - y[1] || x[2] - y[2]; };

// dir : dossier d'un diorama ; root : racine où se trouvent schema/ et moteur/versions/
export function verifierPaquet(root, dir, { central = false } = {}) {
  const erreurs = [], avertissements = [], f = n => path.join(dir, n);
  if (!fs.existsSync(f('diorama.json'))) return { erreurs: ['pas de diorama.json'], avertissements, fiche: null };
  let fiche; try { fiche = JSON.parse(fs.readFileSync(f('diorama.json'), 'utf8')); } catch (e) { return { erreurs: [`diorama.json illisible (${e.message})`], avertissements, fiche: null }; }
  const schema = JSON.parse(fs.readFileSync(path.join(root, 'schema/diorama.schema.json'), 'utf8'));
  erreurs.push(...validate(fiche, schema));
  if (fiche.id !== path.basename(dir)) erreurs.push(`fiche.id « ${fiche.id} » ≠ dossier « ${path.basename(dir)} »`);
  if (!fiche.version || !SEMVER.test(fiche.version)) erreurs.push('fiche.version manquante (x.y.z, ex. 1.0.0) : elle permet de publier des corrections');
  if (fiche.moteur === 'dev') erreurs.push('moteur « dev » : fige le moteur (./diorama figer) puis ./diorama moteur <nom> <version>, ou garde tes briques dans briques.js');
  else if (fiche.moteur) erreurs.push(...verifierMoteur(root, fiche.moteur).erreurs);
  // fichiers
  if (!fs.existsSync(f('scene.js'))) erreurs.push('pas de scene.js');
  for (const n of fs.readdirSync(dir)) if (!FICHIERS.includes(n) && !IGNORES.has(n)) (central ? erreurs : avertissements).push(`${n} : ${central ? 'fichier non autorisé' : 'non publié (seuls ' + FICHIERS.join(', ') + ' et apercu/ partent)'}`);
  let tailleJs = 0;
  for (const n of ['scene.js', 'briques.js']) {
    if (!fs.existsSync(f(n))) continue;
    const src = fs.readFileSync(f(n), 'utf8'); tailleJs += Buffer.byteLength(src);
    for (const m of src.matchAll(/(?:^|[;\n])\s*(?:import|export)\s[^;'"]*?from\s*['"]([^'"]+)['"]|(?:^|[;\n])\s*import\s*['"]([^'"]+)['"]/g)) {
      const spec = m[1] || m[2]; if (!IMPORTS_PERMIS(spec)) erreurs.push(`${n} : import « ${spec} » non autorisé (seulement diorama, three, three/addons/…, ./briques.js, ./diorama.json)`);
    }
    for (const [re, quoi] of INTERDITS) if (re.test(src.replace(/(^|[^:'"`])\/\/.*$/gm, '$1'))) erreurs.push(`${n} : ${quoi} (interdit dans un diorama publié)`);
  }
  if (tailleJs > LIMITE_JS) erreurs.push(`code trop lourd (${(tailleJs / 1024).toFixed(0)} Ko > ${LIMITE_JS / 1024} Ko)`);
  // aperçus
  let tailleAp = 0;
  for (const n of APERCU) { const p = f(path.join('apercu', n)); if (!fs.existsSync(p)) erreurs.push(`apercu/${n} manquant : ./diorama vignettes ${fiche.id}`); else tailleAp += fs.statSync(p).size; }
  if (fs.existsSync(f('apercu'))) for (const n of fs.readdirSync(f('apercu'))) if (!APERCU.includes(n) && n !== FILM && n !== '.DS_Store') (central ? erreurs : avertissements).push(`apercu/${n} : ${central ? 'fichier non autorisé' : 'non publié'}`);
  if (tailleAp > LIMITE_APERCU) erreurs.push(`aperçus trop lourds (${(tailleAp / 1048576).toFixed(1)} Mo > 3 Mo)`);
  const film = f(path.join('apercu', FILM));
  if (fs.existsSync(film)) {               // un vrai MP4 (boîte ftyp en tête), de taille raisonnable
    const t = fs.statSync(film).size, tete = Buffer.alloc(12), fd = fs.openSync(film, 'r'); fs.readSync(fd, tete, 0, 12, 0); fs.closeSync(fd);
    if (tete.toString('latin1', 4, 8) !== 'ftyp') erreurs.push(`apercu/${FILM} : pas un fichier MP4`);
    if (t > LIMITE_FILM) erreurs.push(`apercu/${FILM} trop lourd (${(t / 1048576).toFixed(1)} Mo > ${LIMITE_FILM / 1048576} Mo) : ./diorama film ${fiche.id} --crf 30`);
    if (!central && fs.existsSync(f('scene.js')) && fs.statSync(f('scene.js')).mtimeMs > fs.statSync(film).mtimeMs) avertissements.push(`apercu/${FILM} plus ancien que la scène : ./diorama film ${fiche.id}`);
  } else if (!central) avertissements.push(`pas de film pour les appareils sans 3D : ./diorama film ${fiche.id} (facultatif)`);
  erreurs.push(...verifierCoulisses(dir));
  if (!central && fs.existsSync(f('coulisses/pieces.json')) && fs.existsSync(f('scene.js')) && fs.statSync(f('scene.js')).mtimeMs > fs.statSync(f('coulisses/pieces.json')).mtimeMs)
    avertissements.push(`coulisses plus anciennes que la scène : ./diorama coulisses ${fiche.id} pour les refaire`);
  if (!central && fs.existsSync(f('apercu/couverture.jpg'))) {
    const tAp = fs.statSync(f('apercu/couverture.jpg')).mtimeMs, tSrc = Math.max(...['scene.js', 'briques.js'].filter(n => fs.existsSync(f(n))).map(n => fs.statSync(f(n)).mtimeMs));
    if (tSrc > tAp) erreurs.push(`aperçus plus anciens que la scène ou la fiche : ./diorama vignettes ${fiche.id}`);
  }
  return { erreurs, avertissements, fiche };
}

// copie les seuls fichiers publiables de dir vers dest (remplacé)
export function copierPaquet(dir, dest) {
  fs.rmSync(dest, { recursive: true, force: true }); fs.mkdirSync(path.join(dest, 'apercu'), { recursive: true });
  for (const n of FICHIERS) if (fs.existsSync(path.join(dir, n))) fs.copyFileSync(path.join(dir, n), path.join(dest, n));
  for (const n of APERCU) fs.copyFileSync(path.join(dir, 'apercu', n), path.join(dest, 'apercu', n));
  if (fs.existsSync(path.join(dir, 'apercu', FILM))) fs.copyFileSync(path.join(dir, 'apercu', FILM), path.join(dest, 'apercu', FILM));
  const c = path.join(dir, 'coulisses');
  if (fs.existsSync(path.join(c, 'pieces.json'))) {
    fs.mkdirSync(path.join(dest, 'coulisses'));
    for (const p of JSON.parse(fs.readFileSync(path.join(c, 'pieces.json'), 'utf8')).pieces) fs.copyFileSync(path.join(c, p.fichier), path.join(dest, 'coulisses', p.fichier));
    fs.copyFileSync(path.join(c, 'pieces.json'), path.join(dest, 'coulisses', 'pieces.json'));
  }
}

// règles d'une mise à jour : même auteur, version plus grande
export function verifierMiseAJour(ancienne, nouvelle) {
  const e = [];
  if (ancienne.auteur !== nouvelle.auteur) e.push(`ce diorama appartient à ${ancienne.auteur} : choisis un autre id`);
  if (ancienne.version && cmpVersions(nouvelle.version, ancienne.version) <= 0) e.push(`version ${nouvelle.version} ≤ version publiée ${ancienne.version} : augmente fiche.version`);
  return e;
}
