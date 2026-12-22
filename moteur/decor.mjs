// ./diorama decor <nom> : le décor tient-il debout ? Pièces qui ne touchent rien (à quelque hauteur que ce soit), et
// pièces de deux objets différents enfoncées l'une dans l'autre. Complète `contacts`, qui ne suit que ce qui bouge.
// Exécutée DANS la page (Chrome headless) par moteur/capture.mjs ; autonome (sérialisée par puppeteer).
//
// Méthode, à un instant donné (le milieu de la fenêtre de jeu de chaque double page, ou --at) :
//  1. Chaque maillage visible est découpé en îlots : les morceaux de papier d'un seul tenant (bake() en fusionne des
//     centaines dans un maillage, ils sont retrouvés par leurs sommets communs).
//  2. Deux îlots se tiennent si leurs surfaces passent à moins de --jeu (6 mm). De proche en proche, tout ce qui remonte
//     jusqu'au livre est porté. Le reste flotte ; on cherche alors l'écart qui le rattacherait (jusqu'à 60 mm).
//  3. Entre deux objets différents de la scène, un point d'un îlot fermé plus profond que --tol (12 mm) dans l'autre est
//     une pénétration. Ce qui est planté dans le sol n'en est pas une.
// Ignorés : userData.noContact, la page du ciel (onPanel), userData.fil (suspendu exprès : fil invisible, vol), la fumée.
// userData.encastre : bâti dans son voisin exprès (avant-corps d'un palais), ses pénétrations ne comptent pas.
export async function decorPage(o = {}) {
  const THREE = await import('three'), E = await import('diorama');
  const worlds = window.__dbg.pages, scene = window.__dbg.scene, JEU = o.jeu ?? .006, TOL = o.tol ?? .012, PAL = [JEU, .012, .025, .06];
  const crumple = new Set([0, 1, 2, 3].flatMap(v => [E.crumpleGeo(v), E.nuageGeo?.(v)]));
  // ce qui bouge autour de cet instant est signalé à part (oiseau, ballon, pantin : c'est `contacts` qui les suit)
  const pose = () => { const r = new Map(); scene.updateMatrixWorld(true); scene.traverse(n => { if (n.isMesh) r.set(n, n.matrixWorld.elements.slice(12, 15)); }); return r; };
  const bouge = new Set(); { const P = [-1.7, .9, 2.3].map(d => { window.renderAt(o.t + d); return pose(); }); for (const [n, a] of P[0]) for (const q of P) { const b = q.get(n); if (b && Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) > .004) bouge.add(n); } }
  window.renderAt(o.t); scene.updateMatrixWorld(true);
  const k0 = o.page - 1, W = worlds[k0], V = new THREE.Vector3(), M = new THREE.Matrix4(), ws = new THREE.Vector3();
  const solid = m => [].concat(m).some(x => x && x.visible !== false && !(x.transparent && x.opacity < .5) && x.depthWrite !== false && !x.isShadowMaterial);
  // ---- îlots
  const isl = [];       // { T: triangles, lo, hi, top, livre }
  const topOf = m => { let x = m; while (x.parent && x.parent !== W) x = x.parent; return x.parent === W ? x : null; };
  scene.traverse(m => {
    if (!m.isMesh || m.isSkinnedMesh || !m.geometry?.attributes?.position || !solid(m.material) || crumple.has(m.geometry) && m.parent?.children.length === 3 && m.parent.children.every(c => crumple.has(c.geometry))) return;
    let livre = true, fil = false, enc = false; for (let x = m; x; x = x.parent) { if (!x.visible || x.userData?.noContact || x.userData?.onPanel) return; if (x.userData?.fil) fil = true; if (x.userData?.encastre || x.userData?.liquide) enc = true; if (worlds.includes(x)) { if (x !== W) return; livre = false; } }
    if (m.name === 'fond') return;
    m.getWorldScale(ws); const s = [ws.x, ws.y, ws.z].map(Math.abs); if (Math.min(...s) < 1e-4 || Math.min(...s) < .02 * Math.max(...s)) return;
    const g = m.geometry, p = g.attributes.position, idx = g.index, nt = (idx ? Math.min(idx.count, g.drawRange.count) : Math.min(p.count, g.drawRange.count)) / 3 | 0;
    // sommets soudés par position
    const key = new Map(), id = new Int32Array(p.count), par = [];
    for (let i = 0; i < p.count; i++) { const q = Math.round(p.getX(i) * 2e4) + ',' + Math.round(p.getY(i) * 2e4) + ',' + Math.round(p.getZ(i) * 2e4); let j = key.get(q); if (j === undefined) { key.set(q, j = par.length); par.push(j); } id[i] = j; }
    const f = a => { while (par[a] !== a) a = par[a] = par[par[a]]; return a; };
    const at = i => idx ? idx.getX(i) : i;
    for (let i = 0; i < nt; i++) { const a = f(id[at(3 * i)]), b = f(id[at(3 * i + 1)]), c = f(id[at(3 * i + 2)]); par[b] = a; par[f(c)] = a; }
    const by = new Map(); for (let i = 0; i < nt; i++) { const r = f(id[at(3 * i)]); (by.get(r) || by.set(r, []).get(r)).push(i); }
    const inst = m.isInstancedMesh ? m.count : 1, top = livre ? null : topOf(m);
    for (let q = 0; q < inst; q++) {
      if (m.isInstancedMesh) { m.getMatrixAt(q, M); M.premultiply(m.matrixWorld); if (Math.abs(M.determinant()) < 1e-15) continue; } else M.copy(m.matrixWorld);
      for (const tr of by.values()) {
        const T = new Float32Array(tr.length * 9), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; let n = 0;
        for (const i of tr) for (let j = 0; j < 3; j++) { V.fromBufferAttribute(p, at(3 * i + j)).applyMatrix4(M); for (let c = 0; c < 3; c++) { const v = V.getComponent(c); T[n++] = v; if (v < lo[c]) lo[c] = v; if (v > hi[c]) hi[c] = v; } }
        isl.push({ T, n: tr.length, lo, hi, top, livre, fil, enc, m });
      }
    }
  });
  // ---- distances
  const grille = I => { if (I.G) return I.G; const g = Math.max(1, Math.min(96, Math.round(Math.sqrt(I.n / 3)))), cx = Math.max((I.hi[0] - I.lo[0]) / g, 1e-6), cz = Math.max((I.hi[2] - I.lo[2]) / g, 1e-6), C = Array.from({ length: g * g }, () => []), T = I.T;
    for (let i = 0; i < I.n; i++) { const a = i * 9, c = (v, l, s) => Math.max(0, Math.min(g - 1, Math.floor((v - l) / s)));
      const x0 = c(Math.min(T[a], T[a + 3], T[a + 6]), I.lo[0], cx), x1 = c(Math.max(T[a], T[a + 3], T[a + 6]), I.lo[0], cx), z0 = c(Math.min(T[a + 2], T[a + 5], T[a + 8]), I.lo[2], cz), z1 = c(Math.max(T[a + 2], T[a + 5], T[a + 8]), I.lo[2], cz);
      for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) C[x * g + z].push(i); }
    return I.G = { g, cx, cz, C }; };
  const d2tri = (px, py, pz, T, a) => {       // Ericson : point le plus proche d'un triangle
    const ax = T[a], ay = T[a + 1], az = T[a + 2], abx = T[a + 3] - ax, aby = T[a + 4] - ay, abz = T[a + 5] - az, acx = T[a + 6] - ax, acy = T[a + 7] - ay, acz = T[a + 8] - az;
    let x = px - ax, y = py - ay, z = pz - az; const d1 = abx * x + aby * y + abz * z, d2 = acx * x + acy * y + acz * z;
    const L = (u, v) => { const dx = x - u * abx - v * acx, dy = y - u * aby - v * acy, dz = z - u * abz - v * acz; return dx * dx + dy * dy + dz * dz; };
    if (d1 <= 0 && d2 <= 0) return L(0, 0);
    const bb = abx * abx + aby * aby + abz * abz, bc = abx * acx + aby * acy + abz * acz, cc = acx * acx + acy * acy + acz * acz, d3 = d1 - bb, d4 = d2 - bc; if (d3 >= 0 && d4 <= d3) return L(1, 0);
    const vc = d1 * d4 - d3 * d2; if (vc <= 0 && d1 >= 0 && d3 <= 0) return L(d1 / (d1 - d3), 0);
    const d5 = d1 - bc, d6 = d2 - cc; if (d6 >= 0 && d5 <= d6) return L(0, 1);
    const vb = d5 * d2 - d1 * d6; if (vb <= 0 && d2 >= 0 && d6 <= 0) return L(0, d2 / (d2 - d6));
    const va = d3 * d6 - d5 * d4; if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const w = (d4 - d3) / ((d4 - d3) + (d5 - d6)); return L(1 - w, w); }
    const s = va + vb + vc; if (s < 1e-20) return Math.min(L(0, 0), L(1, 0), L(0, 1)); return L(vb / s, vc / s);
  };
  const near = (px, py, pz, B, e) => { const { g, cx, cz, C } = grille(B), c = (v, s) => Math.max(0, Math.min(g - 1, Math.floor(v / s)));
    const x0 = c(px - e - B.lo[0], cx), x1 = c(px + e - B.lo[0], cx), z0 = c(pz - e - B.lo[2], cz), z1 = c(pz + e - B.lo[2], cz), e2 = e * e;
    for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) for (const i of C[x * g + z]) if (d2tri(px, py, pz, B.T, i * 9) <= e2) return true; return false; };
  // points des arêtes de A dans la boîte de B élargie de e
  const pts = (A, B, e, pas, fn) => { const T = A.T, lo = B.lo, hi = B.hi;
    for (let i = 0; i < A.n * 9; i += 9) for (const [p, q] of [[0, 3], [3, 6], [6, 0]]) {
      const P = [T[i + p], T[i + p + 1], T[i + p + 2]], D = [T[i + q] - P[0], T[i + q + 1] - P[1], T[i + q + 2] - P[2]]; let u0 = 0, u1 = 1;
      for (let c = 0; c < 3 && u0 <= u1; c++) { const a = lo[c] - e, b = hi[c] + e; if (Math.abs(D[c]) < 1e-9) { if (P[c] < a || P[c] > b) u0 = 2; } else { let s = (a - P[c]) / D[c], t = (b - P[c]) / D[c]; if (s > t) [s, t] = [t, s]; u0 = Math.max(u0, s); u1 = Math.min(u1, t); } }
      if (u0 > u1) continue; const n = Math.max(1, Math.min(200, Math.ceil(Math.hypot(...D) * (u1 - u0) / pas)));
      for (let k = 0; k <= n; k++) { const u = u0 + (u1 - u0) * k / n; if (fn(P[0] + D[0] * u, P[1] + D[1] * u, P[2] + D[2] * u)) return true; }
    } return false; };
  const touche = (A, B, e) => pts(A, B, e, Math.max(.003, e), (x, y, z) => near(x, y, z, B, e)) || pts(B, A, e, Math.max(.003, e), (x, y, z) => near(x, y, z, A, e));
  // ---- union : du livre vers le reste, paliers d'écart croissants
  const N = isl.length, P = Int32Array.from({ length: N }, (_, i) => i), F = a => { while (P[a] !== a) a = P[a] = P[P[a]]; return a; };
  let sol = -1; isl.forEach((I, i) => { if (I.livre) { if (sol < 0) sol = i; else P[F(i)] = F(sol); } });
  const ordre = [...isl.keys()].sort((a, b) => isl[a].lo[0] - isl[b].lo[0]);
  const paires = e => { const r = []; let act = []; for (const i of ordre) { const A = isl[i]; act = act.filter(j => isl[j].hi[0] >= A.lo[0] - e); for (const j of act) { const B = isl[j]; if (A.lo[1] - e <= B.hi[1] && A.hi[1] + e >= B.lo[1] && A.lo[2] - e <= B.hi[2] && A.hi[2] + e >= B.lo[2]) r.push([i, j]); } act.push(i); } return r; };
  const lab = I => { const t = I.top; if (!t) return 'livre'; let col = ''; t.traverse(x => { if (!col && x.isMesh) for (const mm of [].concat(x.material)) { const h = mm?.color?.getHexString(); if (h && h !== 'ffffff') { col = '#' + h; break; } } });
    return `world.children[${W.children.indexOf(t)}] ${t.name || t.userData?.coulisses?.nom || ''} ${col}`.replace(/ +/g, ' ').trim(); };
  const src = m => { for (let x = m; x; x = x.parent) if (x.userData?.src) return x.userData.src; return ''; };
  const flottent = [];
  for (const [pi, e] of PAL.entries()) {
    const taille = I => I.livre ? 1e9 : I.n, av = new Map(); if (pi) for (let i = 0; i < N; i++) av.set(i, F(i));
    const L = paires(e).filter(([a, b]) => F(a) !== F(b)).sort((x, y) => Math.min(taille(isl[y[0]]), 1e9) + taille(isl[y[1]]) - taille(isl[x[0]]) - taille(isl[x[1]]));
    // au-delà du premier palier, on ne cherche que ce qui rattacherait un groupe encore en l'air au livre
    for (const [a, b] of L) { if (F(a) === F(b)) continue; if (touche(isl[a], isl[b], e)) P[F(a)] = F(b); }
    if (pi) { const vus = new Map(); for (let i = 0; i < N; i++) { const r = av.get(i); if (r !== avSol && !isl[i].ecart && F(i) === F(sol)) isl[i].ecart = e; } }
    var avSol = F(sol); if (!pi) for (let i = 0; i < N; i++) { isl[i].g0 = F(i); isl[i].vol = F(i) !== avSol; }
  }
  const G = new Map(); isl.forEach(I => { if (!I.vol || I.fil) return; const g = G.get(I.g0) || G.set(I.g0, { lab: lab(I), lo: [...I.lo], hi: [...I.hi], id: I.g0, n: 0, ecart: 0, mobile: false, src: src(I.m) }).get(I.g0); g.n++; if (bouge.has(I.m)) g.mobile = true; g.ecart = I.ecart ? Math.max(g.ecart, I.ecart) : Infinity; for (let c = 0; c < 3; c++) { g.lo[c] = Math.min(g.lo[c], I.lo[c]); g.hi[c] = Math.max(g.hi[c], I.hi[c]); } });
  // chute : de combien la pièce descendrait avant de toucher quelque chose
  const chute = g => { let best = Infinity; const mine = isl.filter(I => I.vol && I.g0 === g.id); for (const A of mine) { const T = A.T, st = Math.max(1, Math.ceil(A.n * 3 / 300)) * 3;
    for (let i = 0; i < T.length; i += st) { const x = T[i] + 1e-6, y = T[i + 1], z = T[i + 2] + 1e-6; if (y > g.lo[1] + .03) continue;
      for (const B of isl) { if (B.vol && B.g0 === g.id || x < B.lo[0] || x > B.hi[0] || z < B.lo[2] || z > B.hi[2] || B.lo[1] > y) continue; const { g: gg, cx, cz, C } = grille(B), U = B.T, cc = (v, s) => Math.max(0, Math.min(gg - 1, Math.floor(v / s)));
        for (const q of C[cc(x - B.lo[0], cx) * gg + cc(z - B.lo[2], cz)]) { const a = q * 9, ax = U[a], az = U[a + 2], bx = U[a + 3], bz = U[a + 5], dx = U[a + 6], dz = U[a + 8], D = (bz - dz) * (ax - dx) + (dx - bx) * (az - dz); if (Math.abs(D) < 1e-14) continue;
          const l1 = ((bz - dz) * (x - dx) + (dx - bx) * (z - dz)) / D, l2 = ((dz - az) * (x - dx) + (ax - dx) * (z - dz)) / D; if (l1 < 0 || l2 < 0 || l1 + l2 > 1) continue; const h = y - (l1 * U[a + 1] + l2 * U[a + 4] + (1 - l1 - l2) * U[a + 7]); if (h >= 0 && h < best) best = h; } } } } return best; };
  for (const g of G.values()) flottent.push({ chute: g.mobile ? 0 : +(chute(g) * 1000).toFixed(1), lab: g.lab, mobile: g.mobile, src: g.src, n: g.n, mm: g.ecart === Infinity ? null : Math.round(g.ecart * 1000), at: g.lo.map((v, c) => +((v + g.hi[c]) / 2).toFixed(3)), taille: g.lo.map((v, c) => Math.round((g.hi[c] - v) * 1000)) });
  // pièces semblables d'un même objet (les 40 cartes d'une étagère) : une seule ligne
  const sem = new Map(); for (const f of flottent) { const key = [f.lab, f.n, f.mm, f.mobile, ...f.taille.map(v => Math.round(v / 20))].join(); const r = sem.get(key); r ? r.fois++ : sem.set(key, { ...f, fois: 1 }); }
  // ---- pénétrations entre objets différents
  const AX = [[0, 2, 1], [0, 1, 2], [1, 2, 0]];
  const parite = (B, a, Q) => { const [u, v, h] = AX[a], T = B.T; let up = 0, dn = 0, d = 1e9; const cells = a === 0 ? (() => { const { g, cx, cz, C } = grille(B); return C[Math.max(0, Math.min(g - 1, Math.floor((Q[0] - B.lo[0]) / cx))) * g + Math.max(0, Math.min(g - 1, Math.floor((Q[2] - B.lo[2]) / cz)))]; })() : null, n = cells ? cells.length : B.n;
    for (let c = 0; c < n; c++) { const o9 = (cells ? cells[c] : c) * 9, ax = T[o9 + u], az = T[o9 + v], bx = T[o9 + 3 + u], bz = T[o9 + 3 + v], cx = T[o9 + 6 + u], cz = T[o9 + 6 + v], x = Q[u] + 1.3e-7, z = Q[v] + 2.1e-7, D = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz); if (Math.abs(D) < 1e-14) continue;
      const l1 = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / D, l2 = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / D; if (l1 < 0 || l2 < 0 || l1 + l2 > 1) continue;
      const y = l1 * T[o9 + h] + l2 * T[o9 + 3 + h] + (1 - l1 - l2) * T[o9 + 6 + h]; y > Q[h] ? up++ : dn++; d = Math.min(d, Math.abs(y - Q[h])); }
    return up % 2 && dn % 2 ? d : -1; };
  const prof = (B, Q) => { let d = 1e9; for (let a = 0; a < 3; a++) { const r = parite(B, a, Q); if (r < TOL) return -1; d = Math.min(d, r); } return d; };
  const pen = new Map(), sols = new Set((o.sols || []).map(i => W.children[i]));
  // nappe : couche de sol, tache de couleur, eau, route (large et mince) : on y plante sans faute
  const large = I => { const l = Math.max(I.hi[0] - I.lo[0], I.hi[2] - I.lo[2]), h = I.hi[1] - I.lo[1]; return (l > 1.2 && h < .12) || (l > .12 && h < .04 && I.lo[1] < .06); };
  for (const [a, b] of paires(-TOL)) { const A = isl[a], B = isl[b]; if (A.top === B.top || A.enc || B.enc || A.livre || B.livre || large(A) || large(B) || sols.has(A.top) || sols.has(B.top)) continue;
    for (const [X, Y] of [[A, B], [B, A]]) if (Y.n < 20000) pts(X, Y, -TOL, .008, (x, y, z) => { const d = prof(Y, [x, y, z]); if (d >= TOL) { const [l1, l2] = [lab(X), lab(Y)], key = [l1, l2].sort().join(' ↔ '), r = pen.get(key) || pen.set(key, { a: l1, b: l2, max: 0, n: 0, src: `${src(X.m)} | ${src(Y.m)}` }).get(key); r.n++; if (d > r.max) { r.max = d; r.at = [x, y, z].map(v => +v.toFixed(3)); } } return false; }); }
  return { ilots: N, total: flottent.filter(f => !f.mobile).length, flottent: [...sem.values()].sort((x, y) => Math.max(...y.taille) - Math.max(...x.taille)), pen: [...pen.values()].sort((x, y) => y.max - x.max).map(r => ({ ...r, max: Math.round(r.max * 1000) })) };
}
