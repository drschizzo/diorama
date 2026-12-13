// Versions du moteur et lecteurs des dioramas.
//
// moteur/engine.js                    version de développement (sa constante VERSION = la prochaine version à figer)
// moteur/versions/<x.y.z>/engine.js   versions figées : on n'y touche plus jamais
// moteur/versions/registre.json       empreinte sha256 de chaque version figée, et la version courante
//
// Une scène importe le moteur par son nom nu : `import { ... } from 'diorama'`. C'est l'importmap de son index.html
// qui choisit la version, d'après le champ `moteur` de sa fiche (`"1.0.0"`, ou `"dev"` pendant qu'on ajoute une
// brique au moteur). index.html n'est jamais écrit à la main : `./diorama lecteur <nom>` le régénère depuis la fiche.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export const SEMVER = /^(\d+)\.(\d+)\.(\d+)$/;
const sha = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const cmp = (a, b) => { const x = a.match(SEMVER).slice(1).map(Number), y = b.match(SEMVER).slice(1).map(Number); return x[0] - y[0] || x[1] - y[1] || x[2] - y[2]; };

export function registre(root) {
  const f = path.join(root, 'moteur/versions/registre.json');
  return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : { courante: null, versions: {} };
}
export const versionDev = root => (fs.readFileSync(path.join(root, 'moteur/engine.js'), 'utf8').match(/export const VERSION = '([^']+)'/) || [])[1];

// fige moteur/engine.js sous sa VERSION ; refuse d'écraser une version existante
export function figer(root, note = '') {
  const v = versionDev(root), R = registre(root);
  if (!v || !SEMVER.test(v)) throw new Error("moteur/engine.js n'exporte pas de VERSION x.y.z");
  if (R.versions[v]) throw new Error(`la version ${v} est déjà figée : augmente VERSION dans moteur/engine.js (ajout de brique → ${v.replace(SEMVER, (m, a, b) => `${a}.${+b + 1}.0`)})`);
  const dir = path.join(root, 'moteur/versions', v); fs.mkdirSync(dir, { recursive: true });
  fs.copyFileSync(path.join(root, 'moteur/engine.js'), path.join(dir, 'engine.js'));
  const three = JSON.parse(fs.readFileSync(path.join(root, 'node_modules/three/package.json'), 'utf8')).version;   // un moteur figé l'est avec sa version de three
  R.versions[v] = { sha256: sha(path.join(dir, 'engine.js')), three, date: new Date().toISOString().slice(0, 10), note };
  if (!R.courante || cmp(v, R.courante) > 0) R.courante = v;
  fs.writeFileSync(path.join(root, 'moteur/versions/registre.json'), JSON.stringify(R, null, 2) + '\n');
  return v;
}

// chemin du moteur vu depuis dioramas/<nom>/
export const cheminMoteur = v => v === 'dev' ? '../../moteur/engine.js' : `../../moteur/versions/${v}/engine.js`;
export const threeDe = (root, v) => v === 'dev' ? JSON.parse(fs.readFileSync(path.join(root, 'node_modules/three/package.json'), 'utf8')).version : registre(root).versions[v]?.three;

// contrôle d'une fiche : version connue, fichier intact ; renvoie { erreurs, avertissements }
export function verifierMoteur(root, v) {
  const R = registre(root), erreurs = [], avertissements = [];
  if (v === 'dev') avertissements.push('moteur « dev » : à figer avant de publier (./diorama figer, puis ./diorama moteur <nom> <version>)');
  else if (!R.versions[v]) erreurs.push(`moteur ${v} inconnu (versions : ${Object.keys(R.versions).join(', ')})`);
  else { const f = path.join(root, 'moteur/versions', v, 'engine.js');
    if (!fs.existsSync(f)) erreurs.push(`moteur ${v} : fichier manquant`);
    else if (sha(f) !== R.versions[v].sha256) erreurs.push(`moteur ${v} : le fichier a été modifié depuis qu'il est figé (empreinte différente)`);
    const t = fs.existsSync(path.join(root, 'node_modules/three/package.json')) && JSON.parse(fs.readFileSync(path.join(root, 'node_modules/three/package.json'), 'utf8')).version;
    if (t && R.versions[v].three && t !== R.versions[v].three) avertissements.push(`moteur ${v} figé avec three ${R.versions[v].three}, installé : ${t} (la bibliothèque centrale utilisera ${R.versions[v].three})`); }
  return { erreurs, avertissements };
}

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const h256 = t => `'sha256-${crypto.createHash('sha256').update(t).digest('base64')}'`;
// Le lecteur d'un diorama. Sa politique de sécurité (CSP) n'autorise que les fichiers du site : pas de script ni de
// requête vers l'extérieur, pas de formulaire. Dans l'atelier on lit la même chose que dans la bibliothèque centrale,
// où le lecteur ne s'ouvre en plus que dans une iframe isolée (lire.html) : ouvert directement, il y renvoie.
// options : three = chemin (vu depuis dioramas/<nom>/) du dossier three, contenant build/ et examples/jsm/ ;
//           central = true pour la bibliothèque centrale.
export function pageLecteur(fiche, { three = '../../node_modules/three', central = false } = {}) {
  const map = `
{ "imports": {
  "diorama": "${cheminMoteur(fiche.moteur)}",
  "three": "${three}/build/three.module.js",
  "three/addons/": "${three}/examples/jsm/"
} }
`;
  const garde = `if (window.top === window.self) location.replace('../../lire.html?id=${encodeURIComponent(fiche.id)}');`;
  const csp = [`default-src 'none'`, `script-src 'self' ${h256(map)}${central ? ' ' + h256(garde) : ''}`, `style-src 'self' 'unsafe-inline'`,
    `img-src 'self' data: blob:`, `connect-src 'self' data: blob:`, `font-src 'self' data:`, `media-src 'self' blob:`, `worker-src 'self' blob:`,
    `base-uri 'none'`, `form-action 'none'`].join('; ');
  return `<!DOCTYPE html>
<!-- Généré depuis diorama.json (./diorama lecteur) : ne pas modifier à la main. -->
<html lang="${esc(fiche.langue || 'fr')}">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${csp}">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="icon" href="data:,">
<title>${esc(fiche.titre)} — dioramas en papier</title>
<meta name="description" content="${esc(fiche.sousTitre)}">
<meta name="diorama-moteur" content="${esc(fiche.moteur)}">
<style>html,body{margin:0;background:#0b0a09;overflow:hidden}canvas{display:block;width:100vw!important;height:100vh!important;object-fit:contain}${central ? '.pw-bib{display:none}' : ''}</style>
${central ? `<script>${garde}</script>\n` : ''}<script type="importmap">${map}</script>
</head>
<body>
<script type="module" src="./scene.js"></script>
</body>
</html>
`;
}
export function ecrireLecteur(dir) {
  const fiche = JSON.parse(fs.readFileSync(path.join(dir, 'diorama.json'), 'utf8'));
  fs.writeFileSync(path.join(dir, 'index.html'), pageLecteur(fiche));
  return fiche;
}
export function lecteurAJour(dir) {
  const f = path.join(dir, 'index.html');
  if (!fs.existsSync(f)) return false;
  return fs.readFileSync(f, 'utf8') === pageLecteur(JSON.parse(fs.readFileSync(path.join(dir, 'diorama.json'), 'utf8')));
}
// change la version du moteur d'un diorama (fiche + lecteur), en gardant la mise en forme de la fiche
export function changerMoteur(root, dir, v) {
  if (v !== 'dev' && !registre(root).versions[v]) throw new Error(`moteur ${v} inconnu (versions : ${Object.keys(registre(root).versions).join(', ')}, ou dev)`);
  const f = path.join(dir, 'diorama.json'); let s = fs.readFileSync(f, 'utf8');
  s = /"moteur": "[^"]*"/.test(s) ? s.replace(/"moteur": "[^"]*"/, `"moteur": "${v}"`) : s.replace(/("langue": "[^"]*",)/, `$1\n  "moteur": "${v}",`);
  fs.writeFileSync(f, s); ecrireLecteur(dir);
}
