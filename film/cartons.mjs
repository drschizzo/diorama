// Rend les cartons de texte du film (film/cartons.html) image par image.
//   node film/cartons.mjs invite 3.0  → film/rushes/c-invite.mp4
//   node film/cartons.mjs fin 3.2     → film/rushes/c-fin.mp4
//   node film/cartons.mjs fin 3.2 --png 2.5 → une image fixe à t = 2,5 s (relecture)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const [nom, dureeS] = process.argv.slice(2), duree = +dureeS, FPS = 30;
const iPng = process.argv.indexOf('--png'), tPng = iPng > 0 ? +process.argv[iPng + 1] : null;
const types = { '.html': 'text/html', '.woff2': 'font/woff2' };
const server = http.createServer((req, res) => {
  const f = path.join(root, decodeURIComponent(req.url.split('?')[0]));
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
}).listen(0);
const { default: puppeteer } = await import('puppeteer-core');
const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const page = await browser.newPage();
await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
await page.goto(`http://localhost:${server.address().port}/film/cartons.html`);
await page.waitForFunction('window.pret === true');
const rendre = async t => { await page.evaluate((n, t) => window.carton(n, t), nom, t); return page.screenshot({ type: 'png' }); };
const iSt = process.argv.indexOf('--st');
if (nom === 'st') { // node film/cartons.mjs st <fichier> --st "the Cassini-Huygens mission" → PNG transparent
  await page.evaluate(t => window.carton('st', t), process.argv[iSt + 1]);
  const f = path.join(root, 'film', 'rushes', `st-${dureeS}.png`); fs.writeFileSync(f, await page.screenshot({ type: 'png', omitBackground: true })); console.log('→', f);
} else if (tPng !== null) { const f = path.join(root, 'film', 'rushes', `c-${nom}-${tPng}.png`); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, await rendre(tPng)); console.log('→', f); }
else {
  const out = path.join(root, 'film', 'rushes', `c-${nom}.mp4`);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '10', '-pix_fmt', 'yuv420p', '-r', String(FPS), out], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = 0, N = Math.round(duree * FPS); i < N; i++) { const b = await rendre(i / FPS); if (!ff.stdin.write(b)) await new Promise(r => ff.stdin.once('drain', r)); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); console.log('→', out);
}
await browser.close(); server.close();
