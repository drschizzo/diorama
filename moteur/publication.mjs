// Publication d'un diorama dans la bibliothèque centrale.
//
// Un paquet ne contient que : diorama.json, scene.js, briques.js (facultatif) et apercu/ (couverture, affiche, infos).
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
const IGNORES = new Set(['index.html', 'frames', 'apercu', '.DS_Store', 'film.mp4']);
const IMPORTS_PERMIS = s => s === 'diorama' || s === 'three' || s.startsWith('three/addons/') || s === './briques.js' || s === './diorama.json';
// ce qu'un diorama n'a jamais besoin de faire : la politique de sécurité du lecteur l'empêche déjà, on le refuse dès l'envoi
const INTERDITS = [
  [/\bimport\s*\(/, 'import() dynamique'], [/\bfetch\s*\(/, 'fetch()'], [/XMLHttpRequest|WebSocket|EventSource|sendBeacon/, 'requête réseau'],
  [/document\.cookie|localStorage|sessionStorage|indexedDB/, 'stockage du navigateur'], [/\beval\s*\(|new\s+Function\s*\(/, 'eval / new Function'],
  [/window\.open\s*\(|\btop\.location|parent\.location|postMessage\s*\(/, 'sortie de la page'], [/https?:\/\//, 'adresse externe'],
];
const LIMITE_JS = 1024 * 1024, LIMITE_APERCU = 3 * 1024 * 1024;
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
  if (fs.existsSync(f('apercu'))) for (const n of fs.readdirSync(f('apercu'))) if (!APERCU.includes(n) && n !== '.DS_Store') (central ? erreurs : avertissements).push(`apercu/${n} : ${central ? 'fichier non autorisé' : 'non publié'}`);
  if (tailleAp > LIMITE_APERCU) erreurs.push(`aperçus trop lourds (${(tailleAp / 1048576).toFixed(1)} Mo > 3 Mo)`);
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
}

// règles d'une mise à jour : même auteur, version plus grande
export function verifierMiseAJour(ancienne, nouvelle) {
  const e = [];
  if (ancienne.auteur !== nouvelle.auteur) e.push(`ce diorama appartient à ${ancienne.auteur} : choisis un autre id`);
  if (ancienne.version && cmpVersions(nouvelle.version, ancienne.version) <= 0) e.push(`version ${nouvelle.version} ≤ version publiée ${ancienne.version} : augmente fiche.version`);
  return e;
}
