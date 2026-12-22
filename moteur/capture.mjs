// Serveur + rendu hors ligne (Chrome headless, GPU Metal sur macOS), commun à tous les dioramas.
// À lancer depuis le dossier d'un diorama (dioramas/<nom>/), ou via le raccourci ./diorama à la racine du projet :
//   ./diorama serve                                          → la bibliothèque (tous les dioramas) sur http://localhost:8787
//   ./diorama vignettes [nom] · ./diorama catalogue           → aperçus pour la bibliothèque · validation des fiches
//   ./diorama moteur <nom> [x.y.z|dev] · ./diorama figer      → version du moteur d'un diorama · figer moteur/engine.js
//   ./diorama lecteur [nom]                                  → régénère index.html depuis la fiche (sans nom : tous)
//   ./diorama serve <nom>                                    → lecteur interactif d'un diorama
//   ./diorama stills <nom> --times 0,6,12 --out frames       → PNG à des instants précis (--cam x,y,z,tx,ty,tz pour forcer la caméra)
//   ./diorama sheet  <nom> --n 12 --out frames/sheet.png     → planche contact de n images réparties sur la boucle
//   ./diorama loopcheck <nom>                                → mesure le raccord de boucle (fin → début)
//   ./diorama audit <nom>                                    → liste les pièces visibles avant que le monde ne se construise
//   ./diorama zcheck <nom>                                   → faces coplanaires qui se recouvrent (z-fighting)
//   ./diorama eval <nom> --js 'world.children.length'        → évalue une expression dans la page (débogage ; `world`, `scene` disponibles)
//   ./diorama camcheck <nom>                                 → caméra : vitesse, allers-retours, durée des plans
//   ./diorama qualite <nom> [--p 4]                          → tous les contrôles en parallèle, un verdict, frames/qualite/ (voir moteur/qualite.mjs)
//   ./diorama casting <nom>                                  → chaque personnage, seul, sous quatre angles
//   ./diorama decor <nom>                                    → décor fixe : pièces sans appui, objets enfoncés l'un dans l'autre
//   ./diorama contacts <nom>                                 → pièces mobiles qui entrent dans le décor (ou l'une dans l'autre) ou qui flottent
//   ./diorama fluidite <nom> [--legere]                      → ce qui gèlerait la lecture (compilation, envoi, création, image > 50 ms)
//   ./diorama video <nom> --w 1920 --h 1080 --fps 30 --loops 2 --out film.mp4
// Les chemins --out sont relatifs au dossier du diorama.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { buildCatalogue } from './catalogue.mjs';
import { verifierPaquet, copierPaquet, verifierMiseAJour } from './publication.mjs';
import { spawnSync } from 'node:child_process';
import os from 'node:os';
import { registre, versionDev, figer, ecrireLecteur, changerMoteur, verifierMoteur } from './versions.mjs';

const mode = process.argv[2] || 'serve';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const W = +arg('w', mode === 'leger' ? 412 : ['contacts', 'decor', 'fluidite'].includes(mode) ? 320 : 1280), H = +arg('h', mode === 'leger' ? 869 : ['contacts', 'decor', 'fluidite'].includes(mode) ? 180 : 720);   // leger : un téléphone tenu droit ; contacts : on calcule, on ne regarde pas
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');   // racine du projet (moteur, node_modules, dioramas)
const sceneDir = process.cwd(), sceneRel = path.relative(root, sceneDir).split(path.sep).join('/');
const hasScene = fs.existsSync(path.join(sceneDir, 'scene.js')) && !sceneRel.startsWith('..');
if (mode === 'catalogue') {
  const cat = buildCatalogue(root), out = path.join(root, 'catalogue.json');
  fs.writeFileSync(out, JSON.stringify(cat, null, 1) + '\n');
  for (const e of cat.erreurs) console.log('  ✘', e);
  for (const e of cat.avertissements || []) console.log('  !', e);
  console.log(`${cat.erreurs.length ? '✘' : '✔'} ${cat.livres.length} livre(s) → ${path.relative(process.cwd(), out) || out}`);
  process.exit(cat.erreurs.length ? 1 : 0);
}
if (mode === 'figer') {
  try { const v = figer(root, arg('note', '')); console.log(`✔ moteur ${v} figé → moteur/versions/${v}/engine.js ; passe un diorama dessus : ./diorama moteur <nom> ${v}`); process.exit(0); }
  catch (e) { console.log('✘', e.message); process.exit(1); }
}
if (mode === 'qualite') { const { qualite } = await import('./qualite.mjs'); process.exit(await qualite(sceneDir, arg) ? 1 : 0); }      // tous les contrôles, un verdict
if (mode === 'preparer') {          // appelé par ./diorama nouveau : identifiant, auteur, moteur courant, lecteur
  const f = path.join(sceneDir, 'diorama.json'), m = JSON.parse(fs.readFileSync(f, 'utf8'));
  m.id = path.basename(sceneDir); m.auteur = m.auteur || arg('auteur', 'auteur'); m.moteur = registre(root).courante;
  fs.writeFileSync(f, JSON.stringify(m, null, 2) + '\n'); ecrireLecteur(sceneDir);
  console.log(`→ dioramas/${m.id} (moteur ${m.moteur}) : scene.js et diorama.json à réécrire`); process.exit(0);
}
if (mode === 'lecteur') { const m = ecrireLecteur(sceneDir); console.log(`✔ ${m.id} : index.html (moteur ${m.moteur})`); process.exit(0); }
if (mode === 'moteur') {
  const v = process.argv[3] && !process.argv[3].startsWith('--') ? process.argv[3] : null, R = registre(root);
  const cur = JSON.parse(fs.readFileSync(path.join(sceneDir, 'diorama.json'), 'utf8')).moteur;
  if (!v) { console.log(`moteur de ce diorama : ${cur}\nversions figées : ${Object.keys(R.versions).join(', ')} (courante ${R.courante}) ; dev = moteur/engine.js (VERSION ${versionDev(root)})`); process.exit(0); }
  try { changerMoteur(root, sceneDir, v); } catch (e) { console.log('✘', e.message); process.exit(1); }
  const { erreurs, avertissements } = verifierMoteur(root, v); [...erreurs, ...avertissements].forEach(e => console.log('  !', e));
  console.log(`✔ ${path.basename(sceneDir)} : moteur ${cur} → ${v} ; revérifie-le (./diorama sheet, audit, loopcheck)`); process.exit(0);
}
if (mode === 'publier-verifier') {        // contrôles statiques avant publication (le lanceur enchaîne ensuite audit et loopcheck)
  const { erreurs, avertissements, fiche } = verifierPaquet(root, sceneDir);
  for (const e of avertissements) console.log('  !', e);
  for (const e of erreurs) console.log('  ✘', e);
  console.log(erreurs.length ? `✘ ${path.basename(sceneDir)} n'est pas publiable` : `✔ fiche, moteur ${fiche.moteur}, fichiers et aperçus en ordre`);
  process.exit(erreurs.length ? 1 : 0);
}
if (mode === 'publier-envoyer') {
  const { fiche } = verifierPaquet(root, sceneDir), local = arg('local');
  const run = (cmd, args, o = {}) => { const r = spawnSync(cmd, args, { encoding: 'utf8', ...o }); if (r.status !== 0 && !o.tolere) { console.log(`✘ ${cmd} ${args.join(' ')}\n${r.stderr || r.stdout}`); process.exit(1); } return (r.stdout || '').trim(); };
  const dejaPublie = d => { const f = path.join(d, 'dioramas', fiche.id, 'diorama.json'); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null; };
  if (local) {                           // vers une copie locale de la bibliothèque (essais, ou mainteneur)
    const bib = path.resolve(root, local), anc = dejaPublie(bib);
    if (!fs.existsSync(path.join(bib, 'dioramas'))) { console.log(`✘ ${bib} n'est pas une bibliothèque (pas de dossier dioramas/)`); process.exit(1); }
    const pb = anc ? verifierMiseAJour(anc, fiche) : []; if (pb.length && !process.argv.includes('--remplacer')) { pb.forEach(e => console.log('  ✘', e)); process.exit(1); }
    copierPaquet(sceneDir, path.join(bib, 'dioramas', fiche.id));
    console.log(`✔ ${fiche.id} ${fiche.version} ${anc ? 'mis à jour' : 'ajouté'} dans ${path.join(bib, 'dioramas', fiche.id)}`); process.exit(0);
  }
  const conf = JSON.parse(fs.readFileSync(path.join(root, 'publication.json'), 'utf8')), depot = conf.depot, base = conf.branche || 'main';
  const login = run('gh', ['api', 'user', '--jq', '.login']);
  if (login !== fiche.auteur) { console.log(`✘ la fiche dit auteur « ${fiche.auteur} », mais tu es connecté à GitHub en tant que « ${login} » : l'auteur doit être ton identifiant GitHub`); process.exit(1); }
  const branche = `diorama/${fiche.id}-${fiche.version}`;
  console.log(`Paquet : ${fiche.id} ${fiche.version} (« ${fiche.titre} », moteur ${fiche.moteur}, ${fiche.langue})\nDestination : pull request sur ${depot} depuis la branche ${branche} de ${login}`);
  if (!process.argv.includes('--oui')) { console.log('Rien n\'a été envoyé. Relance avec --oui pour publier.'); process.exit(2); }
  const [owner, nomDepot] = depot.split('/'), fork = login !== owner, cible = fork ? `${login}/${nomDepot}` : depot;
  if (fork) run('gh', ['repo', 'fork', depot, '--clone=false'], { tolere: true });
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'publier-'));
  run('gh', ['repo', 'clone', cible, tmp, '--', '--depth', '1', '--no-single-branch']);
  const git = (...a) => run('git', ['-C', tmp, ...a]);
  if (fork) { git('remote', 'add', 'amont', `https://github.com/${depot}.git`); git('fetch', '--depth', '1', 'amont', base); git('checkout', '-b', branche, `amont/${base}`); }
  else git('checkout', '-b', branche);
  const anc = dejaPublie(tmp), pb = anc ? verifierMiseAJour(anc, fiche) : [];
  if (pb.length) { pb.forEach(e => console.log('  ✘', e)); process.exit(1); }
  copierPaquet(sceneDir, path.join(tmp, 'dioramas', fiche.id));
  git('add', '-A', `dioramas/${fiche.id}`); git('commit', '-m', `${anc ? 'Met à jour' : 'Publie'} ${fiche.id} ${fiche.version} : ${fiche.titre}`);
  git('push', '-u', 'origin', branche);
  const corps = `**${fiche.titre}** — ${fiche.sousTitre}\n\n${fiche.resume}\n\n- id : \`${fiche.id}\` · version ${fiche.version}${anc ? ` (publiée : ${anc.version})` : ' (nouveau)'}\n- famille : ${fiche.famille} · langue : ${fiche.langue} · moteur ${fiche.moteur} · licence ${fiche.licence}\n\nEnvoyé par \`./diorama publier\`.`;
  const url = run('gh', ['pr', 'create', '--repo', depot, '--base', base, '--head', `${login}:${branche}`, '--title', `${anc ? 'Mise à jour' : 'Nouveau livre'} : ${fiche.titre} (${fiche.id} ${fiche.version})`, '--body', corps]);
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(`✔ envoyé pour relecture : ${url}\n  Il sera en ligne une fois la pull request acceptée${conf.site ? ` : ${conf.site}` : ''}.`); process.exit(0);
}
if (mode !== 'serve' && !hasScene) { console.error(`Aucun scene.js dans ${sceneDir} : lance la commande depuis dioramas/<nom>/ (ou ./diorama ${mode} <nom>).`); process.exit(1); }
const types = { '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.mp4': 'video/mp4', '.css': 'text/css', '.md': 'text/plain; charset=utf-8' };
const server = http.createServer((req, res) => {
  if (req.url.split('?')[0] === '/catalogue.json') {   // toujours à jour : reconstruit à chaque demande
    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
    return res.end(JSON.stringify(buildCatalogue(root)));
  }
  let f = path.join(root, decodeURIComponent(req.url.split('?')[0]));
  if (f.endsWith('/')) f += 'index.html';
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' });
  fs.createReadStream(f).pipe(res);
}).listen(mode === 'serve' ? +arg('port', process.env.PORT || 8787) : 0);
const port = server.address().port;
if (mode === 'serve') { console.log(`${hasScene ? 'Diorama' : 'Étagère'} : http://localhost:${port}/${hasScene ? sceneRel + '/' : ''}  (Ctrl+C pour arrêter)`); }
else {
  const { default: puppeteer } = await import('puppeteer-core');
  const chrome = arg('chrome', process.env.CHROME || (process.platform === 'darwin' ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : '/usr/bin/google-chrome'));
  const browser = await puppeteer.launch({
    executablePath: chrome, headless: true, protocolTimeout: 600000,
    args: [process.platform === 'darwin' ? '--use-angle=metal' : '--use-gl=angle', '--enable-gpu', '--ignore-gpu-blocklist', `--window-size=${W},${H}`],
  });
  const page = await browser.newPage();
  page.on('console', m => { if (m.type() !== 'debug') console.log('[page]', m.text()); });
  page.on('pageerror', e => { console.log('[pageerror]', e.message); process.exit(1); });
  await page.setViewport({ width: Math.min(W, 1920), height: Math.min(H, 1080) });
  const qual = mode === 'leger' || process.argv.includes('--legere') ? 'légère' : 'haute';
  if (mode === 'fluidite') await page.evaluateOnNewDocument(() => {
    const P = WebGL2RenderingContext.prototype, F = window.__fluide = { on: false, t: 0, prog: [], tex: [], vivants: {} }, lie = P.linkProgram;
    P.linkProgram = function (g) { if (F.on) F.prog.push(F.t); return lie.call(this, g); };
    for (const m of ['texImage2D', 'texSubImage2D']) { const o = P[m]; P[m] = function (...a) { if (F.on) { const i = a.find(x => x && typeof x === 'object' && (x.byteLength || x.width)), n = i ? (i.byteLength || i.width * i.height * 4) / 1e6 : 0; if (n > .3) F.tex.push([F.t, n]); } return o.apply(this, a); }; }
    for (const [k, nom] of [['Buffer', 'tampon(s)'], ['Texture', 'texture(s)'], ['Program', 'programme(s)'], ['Framebuffer', 'cible(s)']]) { F.vivants[nom] = 0; const c = P['create' + k], d = P['delete' + k]; P['create' + k] = function () { F.vivants[nom]++; return c.call(this); }; P['delete' + k] = function (x) { if (x) F.vivants[nom]--; return d.call(this, x); }; }
  });
  const debut = Date.now();
  await page.goto(`http://localhost:${port}/${sceneRel}/index.html?capture&w=${W}&h=${H}${qual === 'légère' ? '&qualite=legere' : ''}${arg('cam') ? '&cam=' + arg('cam') : ''}${mode === 'decor' ? '&origine' : ''}${arg('flags') ? '&' + arg('flags') : ''}`);
  await page.waitForFunction('window.ready === true', { timeout: 120000 });
  const D = await page.evaluate('window.DURATION');
  const grab = (t, fmt = 'image/png', q, n = 0) => page.evaluate((t, fmt, q, n) => { window.renderAt(t); window.renderAt(t, n); return document.querySelector('canvas').toDataURL(fmt, q); }, t, fmt, q, n);
  const save = (url, f) => fs.writeFileSync(f, Buffer.from(url.split(',')[1], 'base64'));

  if (mode === 'stills') {
    const out = arg('out', 'frames'); fs.mkdirSync(out, { recursive: true });
    for (const t of arg('times', '0').split(',').map(Number)) { save(await grab(t, 'image/png', undefined, +arg('pose', 64)), path.join(out, `t${t.toFixed(2).padStart(6, '0')}.png`)); process.stdout.write(`${t} `); }
    console.log('→', out);
  } else if (mode === 'sheet') {
    const n = +arg('n', 12), cols = +arg('cols', 4), out = arg('out', 'frames/sheet.png');
    fs.mkdirSync(path.dirname(out), { recursive: true });
    const shots = []; for (let i = 0; i < n; i++) shots.push(await grab(i * D / n, 'image/jpeg', .85));
    const url = await page.evaluate(async (shots, cols, D) => {
      const imgs = await Promise.all(shots.map(s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = s; })));
      const w = 480, h = Math.round(w * imgs[0].height / imgs[0].width), rows = Math.ceil(imgs.length / cols);
      const c = document.createElement('canvas'); c.width = w * cols; c.height = h * rows; const g = c.getContext('2d');
      imgs.forEach((im, i) => { const x = i % cols * w, y = Math.floor(i / cols) * h; g.drawImage(im, x, y, w, h); g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(x, y, 70, 24); g.fillStyle = '#fff'; g.font = '15px system-ui'; g.fillText((i * D / imgs.length).toFixed(1) + ' s', x + 8, y + 17); });
      return c.toDataURL('image/png');
    }, shots, cols, D);
    save(url, out); console.log('→', out);
  } else if (mode === 'loopcheck') {
    // compare le saut fin→début au saut entre deux images consécutives ordinaires
    const fps = +arg('fps', 30);
    const diff = (a, b) => page.evaluate(async (a, b) => {
      const load = s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = s; });
      const [A, B] = await Promise.all([load(a), load(b)]);
      const c = document.createElement('canvas'); c.width = 320; c.height = 180; const g = c.getContext('2d');
      g.drawImage(A, 0, 0, 320, 180); const da = g.getImageData(0, 0, 320, 180).data;
      g.drawImage(B, 0, 0, 320, 180); const db = g.getImageData(0, 0, 320, 180).data;
      let s = 0; for (let i = 0; i < da.length; i += 4) s += Math.abs(da[i] - db[i]) + Math.abs(da[i + 1] - db[i + 1]) + Math.abs(da[i + 2] - db[i + 2]);
      return s / (da.length / 4) / 3;
    }, a, b);
    const seam = await diff(await grab(D - 1 / fps, 'image/png'), await grab(0, 'image/png'));
    let normal = 0; const probes = [D * .25, D * .5, D * .75];
    for (const t of probes) normal += await diff(await grab(t, 'image/png'), await grab(t + 1 / fps, 'image/png'));
    normal /= probes.length;
    const ratio = seam / Math.max(normal, .01);
    console.log(`raccord fin→début : ${seam.toFixed(2)}  · écart moyen entre images : ${normal.toFixed(2)}  · ratio ${ratio.toFixed(2)}`);
    console.log(ratio < 2.5 ? '✔ boucle propre' : '✘ saut visible à la boucle : chercher ce qui ne revient pas à son état initial');
    if (ratio >= 2.5) process.exitCode = 1;
  } else if (mode === 'audit') {
    // une pièce en relief visible dès l'ouverture de la double page n'est passée par aucune apparition (life / bâtisseur)
    const r = await page.evaluate(a => window.auditAppearances(a), arg('at') ? { at: +arg('at') } : {});
    for (const it of r.items) console.log(`  ${it.page ? `page ${it.page} (t = ${it.at}) ` : ''}world.children[${it.worldChild}] ${it.name} ${it.color}  centre ${it.center.join(', ')}  haut ${it.top}  taille ${it.size.join(' × ')}`);
    if (r.count) process.exitCode = 1;
    console.log(r.count ? `✘ ${r.count} pièce(s) visible(s) à t = ${r.at.toFixed(2)} s, avant la construction : enveloppe-les dans life() ou un bâtisseur` : '✔ aucune apparition prématurée');
  } else if (mode === 'vignettes') {
    // aperçus pour l'étagère : couverture à plat (couleur, or, relief), affiche, et infos mesurées → apercu/
    const meta = JSON.parse(fs.readFileSync(path.join(sceneDir, 'diorama.json'), 'utf8')), out = path.join(sceneDir, 'apercu');
    fs.mkdirSync(out, { recursive: true });
    const cov = await page.evaluate('window.exportCover ? window.exportCover(1024) : null');
    if (!cov || !cov.couleur) { console.log('✘ ce moteur n\'exporte pas la couverture (window.exportCover)'); process.exit(1); }
    save(cov.couleur, path.join(out, 'couverture.jpg')); save(cov.or, path.join(out, 'couverture-or.png')); save(cov.relief, path.join(out, 'couverture-relief.png'));
    const pages = await page.evaluate('window.__dbg?.pages?.length || 1');
    const tA = meta.affiche?.t ?? D * .45;
    if (meta.affiche?.cam) await page.goto(`http://localhost:${port}/${sceneRel}/index.html?capture&w=${W}&h=${H}&cam=${meta.affiche.cam}`), await page.waitForFunction('window.ready === true', { timeout: 120000 });
    save(await grab(tA, 'image/jpeg', .88, 96), path.join(out, 'affiche.jpg'));
    fs.writeFileSync(path.join(out, 'infos.json'), JSON.stringify({ duree: +D.toFixed(2), pages, affiche: tA, genere: new Date().toISOString().slice(0, 10) }, null, 1) + '\n');
    console.log(`✔ ${meta.id} → apercu/ (couverture, affiche à ${tA} s, ${pages} page(s), ${D.toFixed(1)} s)`);
  } else if (mode === 'coulisses') {
    // l'envers du décor : chaque pièce balisée dans la scène (obj.userData.coulisses = { nom, note, t }) est posée à
    // l'instant t (par défaut : juste avant le pressage de sa page), détachée du monde, recentrée et exportée en .glb
    // → coulisses/. Les fibres du papier ne sont pas exportées (la page de l'atelier les recrée) : fichiers légers.
    const meta = JSON.parse(fs.readFileSync(path.join(sceneDir, 'diorama.json'), 'utf8')), out = path.join(sceneDir, 'coulisses');
    const pieces = await page.evaluate(exporterCoulisses);
    if (!pieces.length) { console.log(`✘ ${meta.id} : aucune pièce balisée (obj.userData.coulisses = { nom, note } dans scene.js)`); process.exit(1); }
    fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
    const slug = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
    const fiche = { id: meta.id, titre: meta.titre, genere: new Date().toISOString().slice(0, 10), pieces: [] };
    // compression : sommets identiques soudés, attributs quantifiés et compressés (meshopt) ; l'atelier décode avec MeshoptDecoder
    const { NodeIO } = await import('@gltf-transform/core'), { ALL_EXTENSIONS } = await import('@gltf-transform/extensions');
    const { dedup, weld, meshopt, prune } = await import('@gltf-transform/functions'), { MeshoptEncoder } = await import('meshoptimizer');
    await MeshoptEncoder.ready;
    const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
    let avant = 0, apres = 0;
    for (const [i, p] of pieces.entries()) {
      const fichier = `${String(i + 1).padStart(2, '0')}-${slug(p.nom)}.glb`, brut = Buffer.from(p.glb, 'base64');
      const doc = await io.readBinary(new Uint8Array(brut));
      // les notes de travail du moteur (geometry.userData) n'ont rien à faire dans la pièce exportée ; seules celles des matériaux servent à l'atelier
      for (const m of doc.getRoot().listMeshes()) { m.setExtras({}); for (const q of m.listPrimitives()) q.setExtras({}); }
      await doc.transform(dedup(), weld(), meshopt({ encoder: MeshoptEncoder, level: 'medium' }), prune({ keepAttributes: true }));
      const fin = await io.writeBinary(doc);
      fs.writeFileSync(path.join(out, fichier), fin); avant += brut.length; apres += fin.length;
      fiche.pieces.push({ fichier, nom: p.nom, note: p.note || '', t: p.t, page: p.page, taille: p.taille });
      console.log(`  ${fichier}  ${p.taille.join(' × ')}  ${(brut.length / 1024).toFixed(0)} → ${(fin.length / 1024).toFixed(0)} ko`);
    }
    console.log(`  compression : ${(avant / 1048576).toFixed(1)} → ${(apres / 1048576).toFixed(1)} Mo`);
    fs.writeFileSync(path.join(out, 'pieces.json'), JSON.stringify(fiche, null, 1) + '\n');
    console.log(`✔ ${meta.id} → coulisses/ (${pieces.length} pièce(s))`);
  } else if (mode === 'eval') {
    console.log(JSON.stringify(await page.evaluate(js => { const { world, scene } = window.__dbg || {}; return eval(js); }, arg('js', '0')), null, 1));
  } else if (mode === 'zcheck') {
    const r = await page.evaluate(a => window.auditZFight(a), arg('at') ? { at: +arg('at') } : {});
    for (const it of r.items.slice(0, 25)) console.log(`  ${it.a}  ↔  ${it.b}   ${it.triangles} recouvrement(s) vers ${it.at.join(', ')}  normale ${it.normal.join(', ')}  écart ${it.gap}`);
    console.log(r.count ? `✘ ${r.count} paire(s) de pièces coplanaires qui se recouvrent : décale l'une d'au moins son épaisseur + 0,0003` : '✔ aucun z-fighting');
  } else if (mode === 'contacts') {
    // interpénétrations et pièces qui flottent, calculées sur toute la fenêtre de jeu (voir moteur/contacts.mjs)
    const { contactsPage } = await import('./contacts.mjs');
    const num = k => arg(k) != null ? +arg(k) : undefined, mm = k => arg(k) != null ? +arg(k) / 1000 : undefined;
    const o = Object.fromEntries(Object.entries({ pas: num('pas'), de: num('de'), a: num('a'), page: num('page'), tol: mm('tol'), flotte: mm('flotte'), flotteMax: mm('flotte-max'), duree: num('duree'), sommets: num('sommets') }).filter(([, v]) => v !== undefined));
    const t0 = Date.now(), init = await page.evaluate(contactsPage, 'init', o);
    if (init.horsJeu) { console.log(`✘ fenêtre hors du temps de jeu (${init.horsJeu}) : pendant l'ouverture et le pliage, tout se couche dans tout`); process.exit(1); }
    console.log(`fenêtre ${init.wins.map(w => `${w.t0}–${w.t1} s${init.wins.length > 1 ? ` (page ${w.page})` : ''}`).join(', ')} · ${init.frames} images · ${init.mobiles} pièce(s) mobile(s), ${init.decor} maillages de décor`);
    if (process.argv.includes('--liste')) init.unites.forEach(u => console.log('  · ' + u));
    const lot = +arg('lot', 20);
    for (let i = 0; i < init.frames; i += lot) {
      await page.evaluate(contactsPage, 'run', { i0: i, i1: i + lot });
      if (process.stdout.isTTY) process.stdout.write(`\r  ${Math.min(i + lot, init.frames)}/${init.frames} images · ${((Date.now() - t0) / 1000).toFixed(0)} s`);
    }
    if (process.stdout.isTTY) process.stdout.write('\n');
    const r = await page.evaluate(contactsPage, 'rapport');
    const max = process.argv.includes('--tout') ? Infinity : 40;
    for (const p of r.pen.slice(0, max)) console.log(`  ✘ ${p.t.toFixed(2)} s  ${p.unit}${p.piece ? ` (pièce ${p.piece})` : ''}  ${p.mobiles ? '↔' : p.inverse ? 'est percé par' : 'entre dans'}  ${p.cible}  : ${p.mm} mm  (${p.images} image(s), ${p.de}–${p.a} s, vers ${p.at.join(', ')})`);
    if (r.ancrages) console.log(`  · ${r.ancrages} ancrage(s) ignoré(s) : pièces animées sur place, en contact à toutes leurs images (tronc planté, axe dans son mur) ou qui se frôlent de moins de ${2 * r.o.tol * 1000} mm`);
    if (r.pen.length > max) console.log(`  … ${r.pen.length - max} autre(s) : --tout`);
    if (process.argv.includes('--ancrages')) for (const p of r.ancres) console.log(`    ⚓ ${p.unit}${p.piece ? ` (pièce ${p.piece})` : ''}  dans  ${p.cible}  : ${p.mm} mm  (vers ${p.at.join(', ')})`);   // à relire : une lanterne prise dans un toit se cache ici
    for (const f of r.air.slice(0, max)) console.log(`  ✘ ${f.de.toFixed(2)}–${f.a.toFixed(2)} s  ${f.unit}  flotte jusqu'à ${f.mm} mm au-dessus de  ${f.sur}  (pire à ${f.t} s, vers ${f.at.join(', ')})${f.jamaisPose ? '  · jamais posé' : ''}`);
    const n = r.pen.length + r.air.length; if (n) process.exitCode = 1;
    console.log(n ? `✘ ${r.pen.length} interpénétration(s) au-delà de ${r.o.tol * 1000} mm, ${r.air.length} pièce(s) qui flottent (> ${r.o.flotte * 1000} mm pendant ${r.o.duree} s) — ${((Date.now() - t0) / 1000).toFixed(0)} s`
      : `✔ aucun contact : rien n'entre de plus de ${r.o.tol * 1000} mm, rien ne flotte (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  } else if (mode === 'fluidite') {
    // ce qui arrête l'image en pleine lecture : un shader compilé, une texture envoyée à la carte, une mémoire qui gonfle.
    // La cadence moyenne ne le montre pas, et une carte rapide le cache : on compte donc ces travaux au lieu de les chronométrer.
    const r = await page.evaluate(async () => {
      if (!window.prechauffer) return { vieux: true };
      const t0 = performance.now(); await prechauffer(); const ms = Math.round(performance.now() - t0), F = window.__fluide; F.on = true;
      const lent = [], duree = t => { const a = performance.now(); renderAt(t); return performance.now() - a; };
      for (let t = 0; t < DURATION; t += .16) { F.t = t; const d = duree(t); if (d > 50) lent.push([t, d]); }
      const pire = lent.sort((a, b) => b[1] - a[1]).slice(0, 12).map(([t, d]) => [t, Math.min(d, duree(t), duree(t), duree(t))]).filter(x => x[1] > 50);      // lente à chaque fois, pas une seule
      const v = { ...F.vivants }; F.on = false; for (let t = 0; t < DURATION; t += .4) renderAt(t);
      return { ms, pire, prog: F.prog, tex: F.tex, fuite: Object.entries(F.vivants).filter(([k, n]) => n > v[k]).map(([k, n]) => `${n - v[k]} ${k} de plus à chaque boucle`) };
    });
    const e = r.vieux ? ['moteur antérieur à 2.2.1 : il compile ses shaders pendant la lecture → ./diorama moteur <nom> <version récente>']
      : [...r.prog.slice(0, 8).map(t => `shader compilé à ${t.toFixed(1)} s, en pleine lecture → pas de matière ni de lampe créée ou de needsUpdate dans onUpdate`), ...r.tex.slice(0, 8).map(([t, m]) => `texture de ${m.toFixed(1)} Mo envoyée à ${t.toFixed(1)} s → la dessiner à la construction, pas dans onUpdate`), ...r.pire.slice(0, 6).map(([t, d]) => `image à ${t.toFixed(1)} s : ${Math.round(d)} ms de calcul (20 images par seconde au plus) → une boucle trop longue dans onUpdate, ou piedsPoses sur trop de monde`), ...r.fuite.map(f => `mémoire : ${f} → rien ne se crée dans onUpdate`)];
    for (const l of e) console.log('  ✘', l); console.log(e.length ? `✘ ${e.length} arrêt(s) possible(s) en lecture` : `✔ rien ne se compile ni ne se charge en lecture (${qual}, préparation ${(r.ms / 1000).toFixed(1)} s)`); await browser.close(); process.exit(e.length ? 1 : 0);
  } else if (mode === 'mesure') {
    const { mesurePage } = await import('./mesure.mjs'), r = await page.evaluate(mesurePage), out = arg('out'); if (out) fs.writeFileSync(out, JSON.stringify(r)); else console.log(JSON.stringify(r));
  } else if (mode === 'casting') {
    // tous les personnages du livre, seuls, sous quatre angles (voir moteur/casting.mjs)
    const { castingPage } = await import('./casting.mjs'), fic = arg('essai');
    const L = await page.evaluate(castingPage, { essai: fic ? JSON.parse(fs.readFileSync(fic, 'utf8')) : null }), dir = arg('out', 'frames/casting'); fs.mkdirSync(dir, { recursive: true });
    for (const [i, x] of L.entries()) save(x.image, path.join(dir, `${String(i).padStart(2, '0')}.jpg`));
    console.log(L.map((x, i) => `  ${String(i).padStart(2, '0')}  ${x.nom}`).join('\n')); console.log(`✔ ${L.length} personnage(s) → ${dir} (face, trois quarts, profil, dos)`);
  } else if (mode === 'decor') {
    // le décor fixe tient-il ? pièces qui ne touchent rien, objets enfoncés l'un dans l'autre (voir moteur/decor.mjs)
    const { decorPage } = await import('./decor.mjs'), t0 = Date.now();
    const pages = await page.evaluate(async () => { const E = await import('diorama'), S = window.SLOW || 1; return E.pagesTL().map(p => (p.build[1] + p.press[0]) / 2 * S); });
    let nf = 0, np = 0; const max = process.argv.includes('--tout') ? Infinity : 30;
    for (const [i, tm] of pages.entries()) {
      if (arg('page') && +arg('page') !== i + 1) continue;
      const o = { t: arg('at') ? +arg('at') : tm, page: i + 1 }; if (arg('jeu')) o.jeu = +arg('jeu') / 1000; if (arg('tol')) o.tol = +arg('tol') / 1000;
      const r = await page.evaluate(decorPage, o); const mob = r.flottent.filter(f => f.mobile); r.flottent = r.flottent.filter(f => !f.mobile); nf += r.total; np += r.pen.length;
      console.log(`${pages.length > 1 ? `page ${i + 1}, ` : ''}${o.t.toFixed(1)} s · ${r.ilots} morceaux de papier`);
      for (const f of r.flottent.slice(0, max)) console.log(`  ✘ flotte   ${f.lab}  ${f.n} morceau(x), ${f.taille.join(' × ')} mm, vers ${f.at.join(', ')}  · ${f.mm ? `à moins de ${f.mm} mm du reste` : 'rien à moins de 60 mm'}${f.fois > 1 ? `  (× ${f.fois})` : ''}  · chute ${f.chute} mm  ${f.src}`);
      if (process.argv.includes('--mobiles')) for (const f of mob) console.log(`  · en vol   ${f.lab}  ${f.taille.join(' × ')} mm, vers ${f.at.join(', ')}${f.fois > 1 ? `  (× ${f.fois})` : ''}`);
      if (r.flottent.length > max) console.log(`  … ${r.flottent.length - max} autre(s) : --tout`);
      for (const p of r.pen.slice(0, max)) console.log(`  ✘ enfoncé  ${p.a} ↔ ${p.b}  : ${p.max} mm vers ${p.at.join(', ')} (${p.n} points)  ${p.src}`);
      if (r.pen.length > max) console.log(`  … ${r.pen.length - max} autre(s) : --tout`);
    }
    if (nf + np) process.exitCode = 1;
    console.log(nf + np ? `✘ décor : ${nf} pièce(s) sans appui, ${np} paire(s) d'objets enfoncés (${((Date.now() - t0) / 1000).toFixed(0)} s)` : `✔ décor : tout tient, rien n'est enfoncé (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  } else if (mode === 'camcheck') {
    // Mesure la caméra en temps RÉEL (lecteur à 30 i/s). Un plan = intervalle entre deux coupes franches.
    const maxDeg = +arg('maxdeg', 12), maxRel = +arg('maxrel', .3), minShot = +arg('minshot', 2);
    const fps = 30, n = Math.round(D * fps), SLOW = await page.evaluate('window.SLOW || 1');
    const cams = await page.evaluate((n, D) => { const r = []; for (let i = 0; i <= n; i++) { const c = window.camAt(i * D / n); r.push([...c.p, ...c.q]); } return r; }, n, D);
    const dir = c => { const v = [c[3] - c[0], c[4] - c[1], c[5] - c[2]], l = Math.hypot(...v); return [v.map(x => x / l), l]; };
    const ang = (a, b) => Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])) * 180 / Math.PI;
    const frames = []; for (let i = 0; i < n; i++) { const [d0, l0] = dir(cams[i]), [d1] = dir(cams[i + 1]);
      const mv = Math.hypot(cams[i + 1][0] - cams[i][0], cams[i + 1][1] - cams[i][1], cams[i + 1][2] - cams[i][2]);
      const w = [d0[1] * d1[2] - d0[2] * d1[1], d0[2] * d1[0] - d0[0] * d1[2], d0[0] * d1[1] - d0[1] * d1[0]];
      frames.push({ t: i / fps, deg: ang(d0, d1) * fps, rel: mv / l0 * fps, w, cut: ang(d0, d1) > 6 || mv / l0 > .15 }); }
    const starts = await page.evaluate('window.shotStarts');   // run({ shots }) : chaque plan déclaré est jugé seul, même enchaîné
    if (starts) for (const f of frames) if (starts.some(t0 => t0 > 0 && Math.abs(f.t + 1 / fps - t0) < .5 / fps)) f.cut = true;
    const shots = []; let cur = { t0: 0, frames: [] };
    for (const f of frames) { if (f.cut) { shots.push(cur); cur = { t0: f.t + 1 / fps, frames: [] }; } else cur.frames.push(f); }
    if (shots.length && !frames[n - 1].cut && !frames[0].cut) { shots[0].frames = cur.frames.concat(shots[0].frames); shots[0].t0 = cur.t0; } else shots.push(cur);
    let bad = 0;
    for (const s of shots) {
      if (!s.frames.length) continue;
      const len = s.frames.length / fps;
      // vitesses moyennées sur 0,5 s, et allers-retours (la rotation change de sens dans le même plan)
      const W = 15, sm = []; for (let i = 0; i + W <= s.frames.length; i += 5) { const g = s.frames.slice(i, i + W);
        sm.push({ t: g[0].t, deg: g.reduce((a, f) => a + f.deg, 0) / W, rel: g.reduce((a, f) => a + f.rel, 0) / W, w: [0, 1, 2].map(k => g.reduce((a, f) => a + f.w[k], 0)) }); }
      const mdeg = Math.max(0, ...sm.map(x => x.deg)), mrel = Math.max(0, ...sm.map(x => x.rel));
      let rev = 0, last = null; for (const x of sm) { if (x.deg < 2) continue; if (last && last.w[0] * x.w[0] + last.w[1] * x.w[1] + last.w[2] * x.w[2] < 0) rev++; last = x; }
      const pb = []; if (mdeg > maxDeg) pb.push(`rotation ${mdeg.toFixed(0)}°/s`); if (mrel > maxRel) pb.push(`déplacement ${mrel.toFixed(2)} × distance/s`);
      if (rev) pb.push(`${rev} changement(s) de sens`); if (len < minShot - .1 && s.t0 > 0) pb.push(`plan trop court`);
      if (pb.length) bad++;
      console.log(`${pb.length ? '✘' : '✔'} plan ${s.t0.toFixed(1)} s (scène ${(s.t0 / SLOW).toFixed(1)})  ${len.toFixed(1)} s  ${pb.join(' · ')}`);
    }
    console.log(bad ? `✘ ${bad} plan(s) trop agités : un plan = un seul mouvement lent (run({ shots }))` : `✔ caméra posée : ${shots.length} plans`);
  } else if (mode === 'leger') {
    // budget mobile : le diorama dans le profil léger (celui des téléphones), au pire instant de sa boucle
    const BUDGET = { triangles: 1.2e6, texturesMo: 128, geometrieMo: 96, construction: 4000 };
    const r = await page.evaluate(async () => {
      const D = window.DURATION, sc = window.__dbg.scene; let pire = { tris: 0 };
      for (let i = 1; i < 12; i++) { const t = D * i / 12; window.renderAt(t); let tris = 0;
        sc.traverseVisible(o => { if (o.isMesh && o.geometry) { const g = o.geometry; tris += (g.index ? g.index.count : g.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1); } });
        if (tris > pire.tris) pire = { tris, t }; }
      const tex = new Set(), geos = new Set(); let px = 0, oct = 0;
      sc.traverse(o => { for (const m of [].concat(o.material || [])) for (const v of Object.values(m)) if (v?.isTexture) tex.add(v);
        const g = o.geometry; if (g && !geos.has(g)) { geos.add(g); for (const a of Object.values(g.attributes)) oct += a.array?.byteLength || 0; if (g.index) oct += g.index.array.byteLength; } });
      for (const t of tex) { const im = t.image; if (im?.width) px += im.width * im.height * (t.generateMipmaps === false ? 1 : 4 / 3); }
      const t0 = performance.now(); for (let k = 0; k < 10; k++) window.renderAt(pire.t); const ms = (performance.now() - t0) / 10;
      return { qualite: window.QUALITE, triangles: Math.round(pire.tris), t: +(pire.t).toFixed(1), texturesMo: Math.round(px * 4 / 1048576), geometrieMo: Math.round(oct / 1048576), ms: +ms.toFixed(1) };
    });
    const construction = Date.now() - debut;
    if (r.qualite !== 'legere') { console.log('✘ ce moteur n\'a pas de profil léger (moteur ≥ 1.1.0)'); process.exit(1); }
    const ligne = (nom, v, max, u = '') => { const ok = v <= max; if (!ok) process.exitCode = 1; console.log(`  ${ok ? '✔' : '!'} ${nom.padEnd(12)} ${String(v).padStart(9)}${u}   (budget ${max}${u})`); };
    console.log(`profil léger, ${W}×${H} :`);
    ligne('triangles', r.triangles, BUDGET.triangles); ligne('textures', r.texturesMo, BUDGET.texturesMo, ' Mo'); ligne('géométrie', r.geometrieMo, BUDGET.geometrieMo, ' Mo');
    ligne('construction', construction, BUDGET.construction, ' ms');
    console.log(`  · pire instant t = ${r.t} s · ${r.ms} ms par image sur cette machine`);
    console.log(process.exitCode ? '! au-dessus du budget mobile : le diorama risque d\'être lent ou de ne pas s\'ouvrir sur un vieux téléphone' : '✔ dans le budget mobile');
  } else if (mode === 'video' || mode === 'film') {
    // film : la boucle pour la bibliothèque (apercu/film.mp4), montrée aux appareils trop faibles pour la 3D.
    // 1280×720, H.264 « main » (décodé en matériel par tous les téléphones), compressé pour rester sous 16 Mo.
    const film = mode === 'film', fps = +arg('fps', 30), loops = film ? 1 : +arg('loops', 1), out = arg('out', film ? 'apercu/film.mp4' : 'film.mp4');
    if (film) fs.mkdirSync(path.dirname(out), { recursive: true });
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
      '-c:v', 'libx264', '-preset', arg('preset', 'slow'), '-crf', arg('crf', film ? '27' : '16'), ...(film ? ['-profile:v', 'main', '-level', '4.0', '-tune', 'grain', '-g', String(fps * 2)] : []),
      '-pix_fmt', 'yuv420p', '-r', String(fps), '-an', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    const N = Math.round(D * fps), t0 = Date.now();
    for (let i = 0; i < N; i++) {
      const buf = Buffer.from((await grab(i / fps, 'image/jpeg', .95, +arg('pose', 24))).split(',')[1], 'base64');
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if (i % fps === 0) { const el = (Date.now() - t0) / 1000; console.log(`image ${i}/${N}  ${(i / el || 0).toFixed(1)} i/s`); }
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
    if (loops > 1) {   // concatène la boucle sans réencoder
      const list = path.join(path.dirname(out), '.loops.txt'), tmp = out.replace(/\.mp4$/, '.once.mp4');
      fs.renameSync(out, tmp); fs.writeFileSync(list, Array(loops).fill(`file '${path.resolve(tmp)}'`).join('\n'));
      await new Promise(r => spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', out], { stdio: 'inherit' }).on('close', r));
      fs.unlinkSync(list); fs.unlinkSync(tmp);
    }
    console.log('→', out, `${(fs.statSync(out).size / 1048576).toFixed(1)} Mo`, ((Date.now() - t0) / 60000).toFixed(1), 'min');
  }
  await Promise.race([browser.close(), new Promise(ok => setTimeout(ok, 5000))]);      // il arrive que Chrome ne réponde plus à la fermeture
  server.close(); setTimeout(() => process.exit(process.exitCode || 0), 300);
}

// exécutée dans la page du diorama (Chrome headless) : voir le mode « coulisses »
async function exporterCoulisses() {
  const E = await import('diorama'), THREE = E.THREE;
  const { GLTFExporter } = await import('three/addons/exporters/GLTFExporter.js');
  const pages = window.__dbg.pages, PT = E.pagesTL(), SLOW = window.SLOW || 1, glow = new Set(E.glowMats || []), racine = window.__dbg.scene;
  const found = []; pages.forEach((W, k) => W.traverse(o => { if (o.userData.coulisses) found.push({ o, k }); }));
  const same = (tx, ref) => tx && ref && tx.image === ref.image;
  const conv = m => {
    const n = m.clone(), paper = same(m.map, E.TEX.albedo) || same(m.normalMap, E.TEX.normal);
    if (same(m.map, E.TEX.albedo)) n.map = null;
    if (same(m.normalMap, E.TEX.normal)) n.normalMap = null;
    n.envMap = null; n.onBeforeCompile = () => {};
    n.userData = { papier: paper ? 1 : 0, lueur: glow.has(m) ? 1 : 0, ...(m.sheen ? { sheen: m.sheen } : {}) };   // glTF ne garde pas l'intensité du lustre : le chargeur la remettrait à 1
    if (glow.has(m)) n.emissiveIntensity = 1;
    return n;
  };
  const copy = o => {
    if (!o.visible) return null;
    let c;
    if (o.isInstancedMesh) { c = new THREE.InstancedMesh(o.geometry.clone(), Array.isArray(o.material) ? o.material.map(conv) : conv(o.material), o.count); c.instanceMatrix.copy(o.instanceMatrix); if (o.instanceColor) c.instanceColor = o.instanceColor.clone(); }
    else if (o.isMesh) c = new THREE.Mesh(o.geometry.clone(), Array.isArray(o.material) ? o.material.map(conv) : conv(o.material));
    else if (o.isLight || o.isPoints || o.isLine || o.isSprite) return null;
    else c = new THREE.Group();
    c.position.copy(o.position); c.quaternion.copy(o.quaternion); c.scale.copy(o.scale);
    for (const ch of o.children) { const cc = copy(ch); if (cc) c.add(cc); }
    return c;
  };
  const res = [];
  for (const { o, k } of found) {
    const info = o.userData.coulisses, t = info.t ?? PT[k].press[0] - .1;
    window.renderAt(t * SLOW); racine.updateMatrixWorld(true);
    const inner = copy(o); if (!inner) { console.log(`! ${info.nom} : invisible à t = ${t}`); continue; }
    inner.position.set(0, 0, 0); inner.quaternion.identity(); inner.scale.set(1, 1, 1);
    new THREE.Matrix4().copy(pages[k].matrixWorld).invert().multiply(o.matrixWorld).decompose(inner.position, inner.quaternion, inner.scale);
    const root = new THREE.Group(); root.add(inner); root.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(root), ctr = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3());
    inner.position.sub(new THREE.Vector3(ctr.x, box.min.y, ctr.z));
    root.name = info.nom;
    const buf = await new GLTFExporter().parseAsync(root, { binary: true, onlyVisible: true, maxTextureSize: 1024 });
    let bin = ''; const u8 = new Uint8Array(buf); for (let i = 0; i < u8.length; i += 0x8000) bin += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
    res.push({ nom: info.nom, note: info.note, t: +t.toFixed(2), page: k + 1, taille: size.toArray().map(v => +v.toFixed(3)), glb: btoa(bin) });
  }
  return res;
}
