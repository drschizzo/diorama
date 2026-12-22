// ./diorama qualite <nom> : TOUS les contrôles en une commande, en parallèle, et un seul verdict. C'est la porte de
// sortie de la skill : un diorama n'est fini que quand elle est verte. Écrit frames/qualite/ : rapport.json, planche.png
// (la boucle en 24 images) et casting/ (chaque personnage sous quatre angles), à regarder avant de conclure.
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { fileURLToPath } from 'node:url';
const outil = path.join(path.dirname(fileURLToPath(import.meta.url)), 'capture.mjs');
const lance = (args, cwd) => new Promise(ok => { const t0 = Date.now(), p = spawn(process.execPath, [outil, ...args], { cwd }); let s = ''; p.stdout.on('data', d => { s += d; }); p.stderr.on('data', d => { s += d; }); p.on('close', code => ok({ code, s: s.split('\n').filter(l => l.trim() && !/status of 404|WebGLShadowMap/.test(l)), ms: Date.now() - t0 })); });
export async function qualite(cwd, arg, dit = console.log) {
  const out = path.join(cwd, 'frames/qualite'), P = +arg('p', Math.max(2, Math.min(4, Math.floor(os.cpus().length / 3)))), t0 = Date.now(), R = []; fs.mkdirSync(out, { recursive: true });
  const note = (nom, etat, lignes = []) => { R.push({ nom, etat, lignes }); dit(`${{ ok: '✔', faute: '✘', avis: '!' }[etat]} ${nom}`); lignes.slice(0, 14).forEach(l => dit('    ' + l.trim())); if (lignes.length > 14) dit(`    … ${lignes.length - 14} autre(s) : frames/qualite/rapport.json`); };
  const m = await lance(['mesure', '--out', path.join(out, 'mesure.json')], cwd); if (m.code) { note('la scène se charge', 'faute', m.s.slice(-6)); return fin(); }
  const M = JSON.parse(fs.readFileSync(path.join(out, 'mesure.json'), 'utf8'));
  // ce que l'image dit
  note('personnages en volume', M.plats.length ? 'faute' : 'ok', M.plats.map(p => `${p.nom} (vers ${p.at.join(', ')}) : une carte plate, invisible de face → relief(p) juste avant de souder ses pièces (bake)`));
  note('le personnage du plan se voit', M.caches.length ? 'avis' : 'ok', M.caches.map(c => `plan à ${c.t} s, ${c.nom} : ${c.pb} pendant tout le plan → déplacer la caméra ou le personnage`));
  note('les mains tiennent ce qu\'elles portent', M.laches.length ? 'faute' : 'ok', M.laches.map(l => `${l.nom} en ${l.at.join(', ')} : l'objet ${l.coul} est à ${l.mm} mm de sa main → la main est en (0, -.046, 0) du bras : poser l'objet là (son manche, son anse, son col)`));
  note('les assis ont un siège', M.assis.length ? 'faute' : 'ok', M.assis.map(a => `${a.nom}, à ${a.t} s : ${a.mm > 200 ? 'rien sous lui' : a.mm > 0 ? `assis ${a.mm} mm au-dessus de ce qui le porte` : `enfoncé de ${-a.mm} mm dans son siège`} → son origine est le dessus du siège (yAt: () => dessusDuBanc), le banc tourné du même côté que lui`));
  note('passagers à leur aise', M.perces.length ? 'faute' : 'ok', M.perces.map(p => `${p.nom}, à ${p.t} s : son buste traverse ce qui le porte (toit, dossier, caisse) → rehausser le toit, baisser ou rapetisser le passager`));
  note('plantes dégagées', M.plantes.length ? 'faute' : 'ok', M.plantes.map(p => `plante en ${p.x}, ${p.z} : coincée dans un mur, un toit ou à cheval sur une marche → la semer ailleurs`));
  const par = new Map(); for (const c of M.cadres) par.set(c.plan, [...(par.get(c.plan) || []), c]); const img = [], grave = [];
  for (const L of par.values()) { const max = k => Math.max(...L.map(c => c[k])), min = k => Math.min(...L.map(c => c[k])), moy = k => L.reduce((s, c) => s + c[k], 0) / L.length, q = `plan de ${L[0].t} à ${L.at(-1).t} s : `;
    if (max('hors') > .5) grave.push(q + `${Math.round(max('hors') * 100)} % du cadre hors du décor (table, noir) → resserrer ou relever la caméra`); else if (max('hors') > .3) img.push(q + `${Math.round(max('hors') * 100)} % du cadre hors du décor`);
    if (max('brule') > .12) img.push(q + `${Math.round(max('brule') * 100)} % de blanc brûlé → baisser LOOK.keyI`); if (min('contraste') < .055) img.push(q + 'image sans contraste → varier les valeurs, ou l\'heure du jour');
    if (moy('vide') > .5) img.push(q + `${Math.round(moy('vide') * 100)} % du cadre sans rien à regarder → rapprocher, ou habiter le vide (gazon, dalles, ombres, figurants)`); if (max('mouvement') < .0015) img.push(q + 'rien ne bouge → un micro-événement par plan'); }
  note('cadrage et lumière', grave.length ? 'faute' : img.length ? 'avis' : 'ok', [...grave, ...img]);
  // les calculs, en parallèle ; la fenêtre de jeu est coupée en tranches qui se recouvrent
  const T = []; for (const [k, f] of M.fenetres.entries()) { const n = Math.max(1, Math.min(3, Math.round((f.t1 - f.t0) / 14))), d = (f.t1 - f.t0) / n; for (let i = 0; i < n; i++) T.push({ nom: 'contacts', args: ['contacts', '--tout', '--ancrages', '--page', String(k + 1), '--de', (f.t0 + i * d).toFixed(2), '--a', Math.min(f.t1, f.t0 + (i + 1) * d + (i < n - 1 ? 1.2 : 0)).toFixed(2)] }); }
  T.push(...['decor', 'audit', 'loopcheck', 'zcheck', 'camcheck'].map(n => ({ nom: n, args: n === 'decor' ? [n, '--tout'] : [n] })), { nom: 'planche', args: ['sheet', '--n', '24', '--cols', '4', '--out', path.join(out, 'planche.png')] }, { nom: 'casting', args: ['casting', '--out', path.join(out, 'casting')] });
  fs.rmSync(path.join(out, 'casting'), { recursive: true, force: true });
  let i = 0; await Promise.all(Array.from({ length: P }, async () => { while (i < T.length) { const x = T[i++]; x.r = await lance(x.args, cwd); } }));
  const de = n => T.filter(x => x.nom === n), faut = n => [...new Set(de(n).flatMap(x => (x.r.s.some(l => /pageerror/.test(l)) ? x.r.s.slice(-4) : x.r.s.filter(l => /^\s+✘|^✘ plan/.test(l)))))], rate = n => de(n).some(x => x.r.code || !x.r.s.some(l => l.startsWith('✔')));
  const verdict = (n, titre, aide) => note(titre, rate(n) ? 'faute' : 'ok', rate(n) ? [...(faut(n).length ? faut(n) : de(n).flatMap(x => x.r.s.slice(-3))), aide] : []);
  verdict('contacts', 'rien ne se traverse, rien ne flotte (ce qui bouge)', '→ écarter le trajet, l\'accessoire ou l\'obstacle ; un pied dans une marche : piedsPoses(p, yAt)');
  { const A = [...new Map(de('contacts').flatMap(x => x.r.s.filter(l => l.includes('⚓'))).map(l => [l.replace(/\s*: [\d.]+ mm.*/, ''), l])).values()].filter(l => +(l.match(/: ([\d.]+) mm/)?.[1] || 0) > 12); if (A.length) note(`${A.length} pièce(s) animée(s) sur place et prises dans leur voisin : voulu (charnière, tronc) ?`, 'avis', A); }
  verdict('decor', 'le décor tient debout', '→ poser la pièce, ou montrer ce qui la porte (corde, potence, console)');
  verdict('audit', 'tout apparaît en s\'animant', '→ dropIn, popUp ou life()'); verdict('loopcheck', 'la boucle est propre', '→ chercher ce qui ne revient pas à son état initial');
  note('caméra posée', faut('camcheck').length ? 'avis' : 'ok', faut('camcheck'));
  { const L = de('zcheck').flatMap(x => x.r.s.filter(l => l.startsWith('  '))); note('pas de scintillement (faces au même plan)', L.length ? 'avis' : 'ok', L); }
  const l = await lance(['leger'], cwd); note('budget mobile', l.code ? 'avis' : 'ok', l.code ? l.s.filter(x => /^\s+!/.test(x)) : []);      // seul : il mesure un temps de construction
  for (const args of [['fluidite'], ['fluidite', '--legere']]) T.push({ nom: 'fluidite', args, r: await lance(args, cwd) });      // seuls aussi : ils chronomètrent chaque image
  verdict('fluidite', 'la lecture ne gèle pas (ordinateur et téléphone)', '→ tout créer à la construction ; ./diorama fluidite <nom> [--legere]');
  return fin();
  function fin() { const f = R.filter(r => r.etat === 'faute').length, a = R.filter(r => r.etat === 'avis').length; fs.writeFileSync(path.join(out, 'rapport.json'), JSON.stringify({ date: new Date().toISOString(), fautes: f, avis: a, controles: R }, null, 1));
    dit(f ? `✘ ${f} contrôle(s) en faute, ${a} avis — à corriger avant de publier (${Math.round((Date.now() - t0) / 1000)} s)` : `✔ qualité : tout passe${a ? `, ${a} avis à relire` : ''} (${Math.round((Date.now() - t0) / 1000)} s)`);
    dit('  à regarder : frames/qualite/planche.png et frames/qualite/casting/'); return f; }
}
