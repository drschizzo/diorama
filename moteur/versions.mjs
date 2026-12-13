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
const ICI = path.dirname(new URL(import.meta.url).pathname), RACINE = path.resolve(ICI, '..');

// Modules que charge le lecteur, pour les annoncer d'emblée (<link rel="modulepreload">) : sans cela le navigateur ne
// découvre qu'un étage d'imports à la fois (scene.js → moteur → three → three.core, passes → Pass → shaders…), un aller-
// retour réseau par étage. On suit les imports du moteur puis ceux de three/examples/jsm dans le dossier three local.
const IMPORTS = /(?:^|[;\s])(?:import|export)\s[^'"]*?from\s*['"]([^'"]+)['"]|(?:^|[;\s])import\s*['"]([^'"]+)['"]/gm;
const importsDe = f => fs.existsSync(f) ? [...fs.readFileSync(f, 'utf8').matchAll(IMPORTS)].map(m => m[1] || m[2]) : [];
export function modulesDuLecteur(v, threeDir = path.join(RACINE, 'node_modules/three')) {
  const moteur = v === 'dev' ? path.join(RACINE, 'moteur/engine.js') : path.join(RACINE, 'moteur/versions', v, 'engine.js');
  const addons = new Set(), file = [];
  const voir = spec => { const r = spec.startsWith('three/addons/') ? spec.slice(13) : null; if (r && !addons.has(r)) { addons.add(r); file.push(r); } };
  importsDe(moteur).forEach(voir);
  while (file.length) {
    const rel = file.shift(), f = path.join(threeDir, 'examples/jsm', rel);
    for (const sp of importsDe(f)) if (sp.startsWith('.')) voir('three/addons/' + path.posix.normalize(path.posix.join(path.posix.dirname(rel), sp)));
  }
  return { moteur: true, three: ['build/three.module.js', 'build/three.core.js'], addons: [...addons].sort() };
}

// écran de chargement du lecteur : le même petit livre que la bibliothèque (etagere/chargement.css), en ligne pour que
// le lecteur reste autonome. Il se lève quand le moteur est prêt (window.ready) et qu'une première image est rendue ; dans
// la page de lecture (iframe), il prévient la page parente, qui tient son propre écran par-dessus jusque-là.
const CSS_CHARGEMENT = `#pw-chargement{position:fixed;inset:0;z-index:50;display:grid;place-content:center;justify-items:center;gap:22px;background:radial-gradient(ellipse at 50% 46%,#17110b 0%,#0b0806 55%,#050403 100%);transition:opacity 1s ease;font-family:'Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif;pointer-events:none}
#pw-chargement.leve{opacity:0}
#pw-chargement p{margin:0;font-style:italic;color:#b9ab8e;letter-spacing:.08em;font-size:15px;text-align:center;max-width:80vw}
#pw-chargement b{font-weight:400;display:block;margin-top:8px;font-style:normal;font-size:12px;letter-spacing:.32em;text-transform:uppercase;color:#d8b25c;opacity:.8}
.pw-feuilleter{position:relative;width:92px;height:60px;perspective:360px;transform:rotateX(18deg);transform-style:preserve-3d}
.pw-feuilleter i{position:absolute;top:0;left:46px;width:46px;height:60px;box-sizing:border-box;border:1px solid rgba(216,178,92,.75);border-radius:0 3px 3px 0;background:#16110b repeating-linear-gradient(transparent 0 9px,rgba(216,178,92,.16) 9px 10px) 7px 10px/32px 40px no-repeat}
.pw-feuilleter i:first-child{left:0;border-radius:3px 0 0 3px}
.pw-feuilleter i.f{transform-origin:0 50%;animation:pw-feuillet 2.7s cubic-bezier(.5,.05,.3,1) infinite;will-change:transform}
.pw-feuilleter i.f2{animation-delay:.35s}.pw-feuilleter i.f3{animation-delay:.7s}
@keyframes pw-feuillet{0%{transform:rotateY(0);opacity:0}8%{transform:rotateY(0);opacity:1}58%{transform:rotateY(-180deg);opacity:1}88%,100%{transform:rotateY(-180deg);opacity:0}}
.pw-filet{width:200px;height:1px;background:rgba(216,178,92,.16);overflow:hidden}.pw-filet span{display:block;width:45%;height:100%;background:linear-gradient(90deg,rgba(240,215,154,.2),#f0d79a);transform:translateX(-100%);animation:pw-reflet 1.8s ease-in-out infinite}
@keyframes pw-reflet{to{transform:translateX(225%)}}`;
const scriptChargement = echec => `(() => {
  const el = document.getElementById('pw-chargement'), dans = window.parent !== window, q = new URLSearchParams(location.search);
  if (q.has('capture') || q.has('t')) { el.remove(); return; }
  let fait = false;
  const dire = m => { if (dans) parent.postMessage({ diorama: m }, '*'); };
  const fini = () => { if (fait) return; fait = true; el.classList.add('leve'); setTimeout(() => el.remove(), 1100); dire('pret'); };
  const attendre = () => window.ready ? requestAnimationFrame(() => requestAnimationFrame(fini)) : setTimeout(attendre, 40);
  attendre(); setTimeout(fini, 60000);
  addEventListener('error', () => { if (fait) return; el.querySelector('p').firstChild.textContent = ${JSON.stringify(echec)}; el.querySelector('.pw-filet').remove(); dire('erreur'); });
  document.addEventListener('webglcontextlost', () => dire('perdu'), true);   // le GPU a lâché (souvent un téléphone à court de mémoire)
})();`;

// Le lecteur d'un diorama. Sa politique de sécurité (CSP) n'autorise que les fichiers du site : pas de script ni de
// requête vers l'extérieur, pas de formulaire. Dans l'atelier on lit la même chose que dans la bibliothèque centrale,
// où le lecteur ne s'ouvre en plus que dans une iframe isolée (lire.html) : ouvert directement, il y renvoie.
// options : three = chemin (vu depuis dioramas/<nom>/) du dossier three, contenant build/ et examples/jsm/ ;
//           threeDir = ce même dossier sur le disque (pour suivre les imports des addons) ; central = bibliothèque centrale.
export function pageLecteur(fiche, { three = '../../node_modules/three', threeDir, central = false } = {}) {
  const map = `
{ "imports": {
  "diorama": "${cheminMoteur(fiche.moteur)}",
  "three": "${three}/build/three.module.js",
  "three/addons/": "${three}/examples/jsm/"
} }
`;
  const en = !/^fr/.test(fiche.langue || 'fr');
  const charge = scriptChargement(en ? 'This diorama could not be opened.' : 'Ce diorama n’a pas pu s’ouvrir.');
  const garde = `if (window.top === window.self) location.replace('../../lire.html?id=${encodeURIComponent(fiche.id)}');`;
  const csp = [`default-src 'none'`, `script-src 'self' ${h256(map)} ${h256(charge)}${central ? ' ' + h256(garde) : ''}`, `style-src 'self' 'unsafe-inline'`,
    `img-src 'self' data: blob:`, `connect-src 'self' data: blob:`, `font-src 'self' data:`, `media-src 'self' blob:`, `worker-src 'self' blob:`,
    `base-uri 'none'`, `form-action 'none'`].join('; ');
  const M = modulesDuLecteur(fiche.moteur, threeDir);
  const pre = ['./scene.js', cheminMoteur(fiche.moteur), ...M.three.map(f => `${three}/${f}`), ...M.addons.map(f => `${three}/examples/jsm/${f}`)]
    .map(h => `<link rel="modulepreload" href="${esc(h)}">`).join('\n');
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
<style>html,body{margin:0;background:#0b0a09;overflow:hidden}canvas{display:block;width:100vw!important;height:100vh!important;object-fit:contain}${central ? '.pw-bib{display:none}' : ''}
${CSS_CHARGEMENT}</style>
${central ? `<script>${garde}</script>\n` : ''}<script type="importmap">${map}</script>
${pre}
</head>
<body>
<div id="pw-chargement" role="status"><div class="pw-feuilleter" aria-hidden="true"><i></i><i></i><i class="f"></i><i class="f f2"></i><i class="f f3"></i></div><p>${en ? 'The scenery unfolds…' : 'Le décor se déplie…'}<b>${esc(fiche.titre)}</b></p><div class="pw-filet"><span></span></div></div>
<script>${charge}</script>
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
