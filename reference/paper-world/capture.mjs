// Offline renderer: serves the project, drives headless Chrome (Metal GPU) frame by frame.
//   node capture.mjs stills  --w 1280 --h 720 --times 0,5,10 --out frames/
//   node capture.mjs video   --w 3840 --h 2160 --fps 60 --from 0 --to 45 --out film.mp4
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import puppeteer from 'puppeteer-core';

const mode = process.argv[2];
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const W = +arg('w', 1280), H = +arg('h', 720);
const root = path.dirname(new URL(import.meta.url).pathname);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript' };
const server = http.createServer((req, res) => {
  const f = path.join(root, decodeURIComponent(req.url.split('?')[0]));
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
}).listen(0);
const port = server.address().port;

const browser = await puppeteer.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true,
  args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', `--window-size=${W},${H}`],
  protocolTimeout: 600000,
});
const page = await browser.newPage();
page.on('console', m => { if (m.type() !== 'debug') console.log('[page]', m.text()); });
page.on('pageerror', e => { console.log('[pageerror]', e.message); process.exit(1); });
await page.setViewport({ width: Math.min(W, 1920), height: Math.min(H, 1080) });
await page.goto(`http://localhost:${port}/index.html?capture&w=${W}&h=${H}${arg('cam')?'&cam='+arg('cam'):''}${arg('flags')?'&'+arg('flags'):''}`);
await page.waitForFunction('window.ready === true', { timeout: 120000 });

const grab = (t, fmt, q) => page.evaluate((t, fmt, q) => { window.renderAt(t); if (fmt === 'image/png') window.renderAt(t); return document.querySelector('canvas').toDataURL(fmt, q); }, t, fmt, q);

if (mode === 'lum') {
  for (const t of arg('times', '0').split(',').map(Number)) console.log(t, await page.evaluate(t => { window.renderAt(t); const c = document.querySelector('canvas'); const x = document.createElement('canvas'); x.width = 64; x.height = 36; const g = x.getContext('2d'); g.drawImage(c, 0, 0, 64, 36); const d = g.getImageData(0, 0, 64, 36).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i]; return (s / (d.length / 4)).toFixed(1); }, t));
} else if (mode === 'cam') {
  for (const t of arg('times', '0').split(',').map(Number)) console.log(t, JSON.stringify(await page.evaluate(t => window.camDbg(t), t)));
} else if (mode === 'stills') {
  const out = arg('out', 'frames'); fs.mkdirSync(out, { recursive: true });
  for (const t of arg('times', '0').split(',').map(Number)) {
    // warm-up render so time-dependent state settles identically
    const url = await grab(t, 'image/png');
    fs.writeFileSync(path.join(out, `t${t.toFixed(2).padStart(6, '0')}.png`), Buffer.from(url.split(',')[1], 'base64'));
    process.stdout.write(`${t} `);
  }
  console.log();
} else if (mode === 'video') {
  const fps = +arg('fps', 60), from = +arg('from', 0), to = +arg('to', 45), out = arg('out', 'film.mp4');
  const codec = arg('codec', 'x264');
  const venc = codec === 'x264'
    ? ['-c:v', 'libx264', '-preset', arg('preset', 'slow'), '-crf', arg('crf', '14'), '-pix_fmt', 'yuv420p', '-tune', 'grain']
    : ['-c:v', 'hevc_videotoolbox', '-q:v', '70', '-tag:v', 'hvc1', '-pix_fmt', 'yuv420p'];
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-', ...venc, '-r', String(fps), '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const N = Math.round((to - from) * fps);
  const t0 = Date.now();
  for (let i = 0; i < N; i++) {
    const url = await grab(from + i / fps, 'image/jpeg', .96);
    const buf = Buffer.from(url.split(',')[1], 'base64');
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 60 === 0) { const el = (Date.now() - t0) / 1000; console.log(`frame ${i}/${N}  ${(i / el || 0).toFixed(2)} fps  eta ${((N - i) / (i / el || 1) / 60).toFixed(1)} min`); }
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  console.log('done', out, ((Date.now() - t0) / 60000).toFixed(1), 'min');
}
await browser.close();
server.close();
