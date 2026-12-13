// Catalogue des dioramas : lit chaque dioramas/<nom>/diorama.json, le valide contre schema/diorama.schema.json
// et y ajoute ce que ./diorama vignettes a mesuré (apercu/infos.json : durée, nombre de pages, images).
// Utilisé par le serveur (/catalogue.json, toujours à jour) et par ./diorama catalogue (fichier statique à publier).
import fs from 'node:fs';
import path from 'node:path';
import { verifierMoteur, lecteurAJour } from './versions.mjs';

// validateur minimal : les mots-clés de JSON Schema utilisés par schema/diorama.schema.json
export function validate(v, s, at = 'fiche') {
  const err = [], typeOf = x => x === null ? 'null' : Array.isArray(x) ? 'array' : Number.isInteger(x) ? 'integer' : typeof x;
  const ok = (x, t) => t === typeOf(x) || (t === 'number' && typeof x === 'number');
  if (s.type && ![].concat(s.type).some(t => ok(v, t))) return [`${at} : type ${typeOf(v)}, attendu ${[].concat(s.type).join(' ou ')}`];
  if (s.enum && !s.enum.includes(v)) err.push(`${at} : « ${v} » n'est pas dans ${s.enum.join(', ')}`);
  if (typeof v === 'string') {
    if (s.minLength != null && v.length < s.minLength) err.push(`${at} : trop court (au moins ${s.minLength} caractères)`);
    if (s.maxLength != null && v.length > s.maxLength) err.push(`${at} : trop long (${v.length} > ${s.maxLength} caractères)`);
    if (s.pattern && !new RegExp(s.pattern).test(v)) err.push(`${at} : « ${v} » ne respecte pas le format ${s.pattern}`);
  }
  if (typeof v === 'number' && s.minimum != null && v < s.minimum) err.push(`${at} : inférieur à ${s.minimum}`);
  if (typeOf(v) === 'object') {
    for (const k of s.required || []) if (!(k in v)) err.push(`${at}.${k} : manquant`);
    for (const [k, x] of Object.entries(v)) {
      if (s.properties?.[k]) err.push(...validate(x, s.properties[k], `${at}.${k}`));
      else if (s.additionalProperties === false) err.push(`${at}.${k} : champ inconnu`);
    }
  }
  if (typeOf(v) === 'object' && s.propertyNames) for (const k of Object.keys(v)) err.push(...validate(k, s.propertyNames, `${at} (clé « ${k} »)`).map(e => e.replace(/ : .*/, ` : clé « ${k} » invalide`)));
  if (typeOf(v) === 'object' && s.additionalProperties && typeof s.additionalProperties === 'object')
    for (const [k, x] of Object.entries(v)) if (!s.properties?.[k]) err.push(...validate(x, s.additionalProperties, `${at}.${k}`));
  if (Array.isArray(v) && s.items) v.forEach((x, i) => err.push(...validate(x, s.items, `${at}[${i}]`)));
  return err;
}

export function buildCatalogue(root) {
  const schema = JSON.parse(fs.readFileSync(path.join(root, 'schema/diorama.schema.json'), 'utf8'));
  const dir = path.join(root, 'dioramas'), livres = [], erreurs = [], avertissements = [];
  for (const nom of fs.readdirSync(dir).sort()) {
    const f = path.join(dir, nom, 'diorama.json');
    if (!fs.existsSync(f)) { if (fs.existsSync(path.join(dir, nom, 'scene.js'))) erreurs.push(`${nom} : pas de diorama.json`); continue; }
    let m; try { m = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { erreurs.push(`${nom} : JSON invalide (${e.message})`); continue; }
    const pb = validate(m, schema); if (m.id !== nom) pb.push(`fiche.id : « ${m.id} » devrait être le nom du dossier « ${nom} »`);
    if (!pb.length) { const mv = verifierMoteur(root, m.moteur); pb.push(...mv.erreurs); avertissements.push(...mv.avertissements.map(e => `${nom} : ${e}`));
      if (!lecteurAJour(path.join(dir, nom))) pb.push('index.html ne correspond pas à la fiche : ./diorama lecteur ' + nom); }
    if (pb.length) { erreurs.push(...pb.map(e => `${nom} : ${e}`)); continue; }
    const ap = path.join(dir, nom, 'apercu'), infos = fs.existsSync(path.join(ap, 'infos.json')) ? JSON.parse(fs.readFileSync(path.join(ap, 'infos.json'), 'utf8')) : {};
    const img = n => fs.existsSync(path.join(ap, n)) ? `dioramas/${nom}/apercu/${n}` : null;
    const { $schema, ...fiche } = m;
    livres.push({ ...fiche, url: `dioramas/${nom}/`, duree: infos.duree ?? null, pages: infos.pages ?? 1,
      images: { couverture: img('couverture.jpg'), or: img('couverture-or.png'), relief: img('couverture-relief.png'), affiche: img('affiche.jpg'), film: img('film.mp4') },
      coulisses: fs.existsSync(path.join(dir, nom, 'coulisses', 'pieces.json')) ? `dioramas/${nom}/coulisses/pieces.json` : null });
  }
  return { version: 1, genere: new Date().toISOString(), livres, erreurs, avertissements };
}
