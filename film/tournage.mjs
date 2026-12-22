// Tournage du film de présentation : chaque plan est rendu image par image (renderAt est une fonction pure du temps),
// avec la caméra du diorama ou un trajet de caméra propre au plan, puis encodé en H.264 quasi sans perte.
//   node film/tournage.mjs film/plans.json [id …]      → film/rushes/<id>.mp4
// Un plan : { id, diorama, t: [début, fin] (temps du lecteur, s), duree (s à l'écran ; défaut = fin - début),
//             cam: absent (caméra du diorama) | [{ u, p: [x,y,z], q: [x,y,z] }, …] (u de 0 à 1 sur le plan),
//             decal: { p, q } (caméra du diorama décalée), ease: 'lin' | 'doux' }
//   cacher : [i, …] indices de world.children à ne pas rendre
//   temps : [[u, t], …] rampe de temps (u de 0 à 1 dans le plan → t de la scène), raccords à vitesse continue (Hermite)
// Le moteur garde ses versions figées intactes : la caméra est imposée par son paramètre « cam », relu à chaque image.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const plan = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const seuls = process.argv.slice(3);
const W = plan.w || 1920, H = plan.h || 1080, FPS = plan.fps || 30;
const outDir = path.join(root, 'film', 'rushes'); fs.mkdirSync(outDir, { recursive: true });

const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.css': 'text/css', '.woff2': 'font/woff2' };
const server = http.createServer((req, res) => {
  let f = path.join(root, decodeURIComponent(req.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html';
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
}).listen(0);
const port = server.address().port;

const { default: puppeteer } = await import('puppeteer-core');
const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, protocolTimeout: 600000,
  args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', `--window-size=${W},${H}`] });

const lerp = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const doux = x => x * x * (3 - 2 * x);
// rampe de temps : interpolation monotone (Fritsch-Carlson) des points [u, t], pour accélérer sans à-coup
const rampe = (P, u) => {
  const n = P.length, d = [], m = [];
  for (let k = 0; k < n - 1; k++) d.push((P[k + 1][1] - P[k][1]) / (P[k + 1][0] - P[k][0]));
  m.push(d[0]); for (let k = 1; k < n - 1; k++) m.push(d[k - 1] * d[k] <= 0 ? 0 : 2 / (1 / d[k - 1] + 1 / d[k])); m.push(d[n - 2]);
  let k = 0; while (k < n - 2 && u > P[k + 1][0]) k++;
  const h = P[k + 1][0] - P[k][0], x = (u - P[k][0]) / h, x2 = x * x, x3 = x2 * x;
  return (2 * x3 - 3 * x2 + 1) * P[k][1] + (x3 - 2 * x2 + x) * h * m[k] + (-2 * x3 + 3 * x2) * P[k + 1][1] + (x3 - x2) * h * m[k + 1];
};
function poseAt(cam, u) {                       // interpolation par morceaux, chaque morceau adouci
  let i = 0; while (i < cam.length - 2 && u > cam[i + 1].u) i++;
  const a = cam[i], b = cam[i + 1], k = Math.min(1, Math.max(0, (u - a.u) / (b.u - a.u || 1)));
  const e = (b.ease || 'doux') === 'lin' ? k : doux(k);
  return { p: lerp(a.p, b.p, e), q: lerp(a.q, b.q, e) };
}

for (const s of plan.plans) {
  if (seuls.length && !seuls.includes(s.id)) continue;
  const page = await browser.newPage();
  page.on('pageerror', e => console.log('[pageerror]', e.message));
  await page.setViewport({ width: Math.min(W, 1920), height: Math.min(H, 1080) });
  await page.goto(`http://localhost:${port}/dioramas/${s.diorama}/index.html?capture&w=${W}&h=${H}`);
  await page.waitForFunction('window.ready === true', { timeout: 180000 });
  await page.evaluate(async () => { window.__E = await import('diorama'); });
  // cacher : indices de world.children retirés du rendu (calque 31 : ni image ni ombre), pour écarter un défaut du diorama
  if (s.cacher) await page.evaluate(ids => { const w = window.__dbg.world; ids.forEach(i => w.children[i].traverse(o => o.layers.set(31))); }, s.cacher);
  const [t0, t1] = s.t, duree = s.duree ?? (t1 - t0), N = Math.round(duree * FPS);
  const out = path.join(outDir, `${s.id}.mp4`);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '10', '-pix_fmt', 'yuv420p', '-r', String(FPS), '-an', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const tc = Date.now();
  for (let i = 0; i < N; i++) {
    const u = N > 1 ? i / (N - 1) : 0, t = s.temps ? rampe(s.temps, u) : t0 + (t1 - t0) * (s.ease === 'doux' ? doux(u) : u);
    const pose = s.cam ? poseAt(s.cam, u) : null;
    const url = await page.evaluate((t, pose, decal) => {
      if (decal) { const c = window.camAt(t); pose = { p: c.p.map((v, k) => v + decal.p[k]), q: c.q.map((v, k) => v + decal.q[k]) }; }
      if (pose) window.__E.params.set('cam', [...pose.p, ...pose.q].join(',')); else window.__E.params.delete('cam');
      window.renderAt(t); window.renderAt(t);
      return document.querySelector('canvas').toDataURL('image/jpeg', .96);
    }, t, pose, s.decal || null);
    const buf = Buffer.from(url.split(',')[1], 'base64');
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
  console.log(`✔ ${s.id} (${s.diorama} ${t0}→${t1} s, ${N} images) ${((Date.now() - tc) / 1000).toFixed(0)} s → film/rushes/${s.id}.mp4`);
  await page.close();
}
await browser.close(); server.close();
