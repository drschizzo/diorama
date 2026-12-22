// Plan de l'étagère pour le film : la page de la bibliothèque tourne sur une horloge virtuelle (performance.now et
// requestAnimationFrame remplacés avant chargement), qu'on avance d'une image à la fois : capture régulière, sans saccade.
//   node film/etagere.mjs --duree 3.6 --de 0 --a 3 --out film/rushes/e1-etagere.mp4
//   --de / --a : rayon de départ et d'arrivée (0 = le plus haut) ; --essai : une seule image PNG
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { buildCatalogue } from '../moteur/catalogue.mjs';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const W = 1920, H = 1080, FPS = 30, duree = +arg('duree', 3.6), de = +arg('de', 0), a = +arg('a', 2), out = arg('out', 'film/rushes/e1-etagere.mp4');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.css': 'text/css', '.woff2': 'font/woff2' };
const server = http.createServer((req, res) => {
  const u = req.url.split('?')[0];
  if (u === '/catalogue.json') { res.writeHead(200, { 'content-type': 'application/json' }); return res.end(JSON.stringify(buildCatalogue(root))); }
  let f = path.join(root, decodeURIComponent(u)); if (f.endsWith('/')) f += 'index.html';
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
}).listen(0);
const port = server.address().port;
const { default: puppeteer } = await import('puppeteer-core');
const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, protocolTimeout: 600000,
  args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', `--window-size=${W},${H}`] });
const page = await browser.newPage();
page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
await page.evaluateOnNewDocument(() => {
  let v = 0, q = [], id = 0; const realRaf = window.requestAnimationFrame.bind(window);
  performance.now = () => v;
  window.requestAnimationFrame = cb => { q.push([++id, cb]); return id; };
  window.cancelAnimationFrame = k => { q = q.filter(e => e[0] !== k); };
  window.__tick = ms => { v += ms; const cur = q; q = []; for (const [, cb] of cur) cb(v); };
  window.__pompe = true;      // pendant le chargement, l'horloge suit le temps réel
  const pompe = () => { if (window.__pompe) window.__tick(16.7); realRaf(pompe); }; realRaf(pompe);
});
await page.goto(`http://localhost:${port}/index.html`);
await page.waitForFunction('window.__etagere && document.querySelector(".leve")', { timeout: 180000 });
await new Promise(r => setTimeout(r, 2500));            // le noir se lève (transition CSS en temps réel), les dos se chargent
await page.addStyleTag({ content: 'header, nav, footer, #bulle, #fiche, #noir { display: none !important; }' });   // le film ne montre que les livres
const nb = await page.evaluate((de) => { const E = window.__etagere; E.view.ty = E.view.y = E.rayons[de].y; return E.rayons.length; }, de);
await page.evaluate(() => { for (let i = 0; i < 120; i++) window.__tick(1000 / 30); });   // tout se pose
await new Promise(r => setTimeout(r, 1500));
await page.evaluate(() => { window.__pompe = false; });
console.log(`${nb} rayons`);
const shot = () => page.screenshot({ type: 'jpeg', quality: 95 });
if (process.argv.includes('--essai')) { fs.writeFileSync(out, await page.screenshot({ type: 'png' })); }
else {
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '10', '-pix_fmt', 'yuv420p', '-r', String(FPS), '-an', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const N = Math.round(duree * FPS);
  for (let i = 0; i < N; i++) {
    // l'image est lue dans le canevas dans la même tâche que son rendu (le tampon n'est pas encore présenté ni effacé)
    const url = await page.evaluate((i, N, de, a) => {
      const E = window.__etagere, u = i / (N - 1), e = u * u * (3 - 2 * u);
      E.view.ty = E.rayons[de].y + (E.rayons[a].y - E.rayons[de].y) * e; window.__tick(1000 / 30);
      return document.getElementById('scene').toDataURL('image/jpeg', .95);
    }, i, N, de, a);
    const buf = Buffer.from(url.split(',')[1], 'base64'); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
}
console.log('→', out);
await browser.close(); server.close();
