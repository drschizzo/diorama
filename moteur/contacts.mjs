// ./diorama contacts <nom> : interpénétrations et pièces qui flottent, calculées (pas à l'œil).
// Exécutée DANS la page du diorama (Chrome headless) par moteur/capture.mjs, en plusieurs appels pour ne jamais
// dépasser le délai de puppeteer : contactsPage('init', o) → contactsPage('run', { i0, i1 }) × n → contactsPage('rapport').
// Autonome (sérialisée par puppeteer) : elle ne dépend que de `three`, de `diorama` (pagesTL) et de window.__dbg / renderAt.
//
// Méthode
//  1. Fenêtre de jeu de chaque double page : de la fin de la construction (build[1]) au début du pressage (press[0]),
//     en secondes réelles (celles de renderAt et des planches). --de / --a pour n'en regarder qu'une partie.
//  2. Pièces mobiles : sur toute la fenêtre, on relève position, rotation, échelle, visibilité et version des sommets de
//     chaque nœud des mondes. Une « pièce mobile » est le plus haut ancêtre (sous le monde) qui bouge : un pantin, une
//     voiture, une herse, un drapeau. Tout le reste est le décor (livre compris : la page est le sol).
//  3. À chaque image : chaque sommet d'une pièce mobile est testé contre les maillages voisins (boîtes englobantes
//     d'abord) par parité de rayons verticaux (impair au-dessus ET au-dessous = dedans) ; profondeur = distance à la
//     surface la plus proche, en haut ou en bas. Puis l'inverse : les sommets du voisin qui tombent dans la pièce.
//  4. Flotte : les sommets bas de chaque pièce mobile (bande de 1 cm) cherchent la surface la plus haute sous eux ;
//     l'écart minimal est l'appui. Signalé quand il reste entre --flotte et --flotte-max pendant au moins --duree s, et
//     que la pièce ne touche rien (une pièce qui touche un voisin est tenue : aiguille sur son axe, auvent sur sa
//     charnière, plateau pendu, volet contre son cadre à moins de 1,5 mm). Un point de sa moitié basse posé sur un voisin la porte aussi (pantin assis).
//     Un saut ou un vol court (moins de 2 s, écart qui varie de plus de 1,5 cm) n'est pas « en l'air ».
//     Les rayons verticaux, et les profondeurs le long de x et z, sont des requêtes dans une grille des triangles de chaque
//     maillage (pas des Raycaster) : rapide.
// Marques et exclusions :
//  - userData.noContact = true (la pièce ou un ancêtre) : ignorée. Pour ce qui n'est pas solide : lueurs, éclairs, poussière.
//  - userData.liquide = true : eau. On peut y entrer (barque, gué), mais elle porte (une barque à flot est posée).
//  - ignorés d'office : ce qui est accroché à la page du ciel (userData.onPanel : soleil, nuages, astres), la fumée de
//    paperSmoke, les matériaux sans depthWrite et les transparents d'opacité < 0,5. Le verre (opacité 0,5 à 0,99) porte
//    comme l'eau, sans être compté en faute quand on y entre.
//  - un pantin est mobile tout entier (userData.head), son corps immobile compris ; de même une petite pièce (< 60 cm).
//  - livre à plusieurs pages : le décor est relu à chaque fenêtre (les feuilles ont tourné).
//  - une pièce animée sur place (centre qui bouge de moins de 2 cm), sauf un pantin, en contact à toutes ses images est
//    un ancrage (tronc planté), compté mais pas signalé ; de même deux pièces sur place qui se frôlent de moins de 2 × tol.
export async function contactsPage(cmd, o = {}) {
  const THREE = await import('three');
  if (cmd === 'init') {
    const E = await import('diorama');
    const PT = E.pagesTL(), SLOW = window.SLOW || 1, D = window.DURATION, worlds = window.__dbg.pages, scene = window.__dbg.scene;
    const pas = o.pas ?? .1, mpas = Math.max(pas, .25);
    // fenêtres, en temps réel
    let wins = [];
    // --de / --a : bornés au temps de jeu de chaque page (pendant le pliage, tout se couche dans tout : ce ne serait que des faux défauts)
    if (o.de != null || o.a != null) PT.forEach((p, k) => { if (o.page != null && o.page !== k + 1) return; const t0 = Math.max(o.de ?? 0, p.build[1] * SLOW), t1 = Math.min(o.a ?? D, p.press[0] * SLOW); if (t1 > t0) wins.push({ k, t0, t1 }); });
    if (wins.length) ; else if (o.de != null || o.a != null) return { horsJeu: PT.map((p, k) => `page ${k + 1} : ${(p.build[1] * SLOW).toFixed(1)}–${(p.press[0] * SLOW).toFixed(1)} s`).join(', ') };
    else PT.forEach((p, k) => { if (o.page == null || o.page === k + 1) wins.push({ k, t0: p.build[1] * SLOW, t1: p.press[0] * SLOW }); });
    wins = wins.filter(w => w.t1 > w.t0 && w.t0 >= 0 && w.t1 <= D);
    const frames = []; for (const w of wins) for (let t = w.t0; t <= w.t1 + 1e-6; t += pas) frames.push({ t: +t.toFixed(3), k: w.k });
    // ombres coupées pendant le calcul (renderAt rend une image à chaque appel : autant qu'elle coûte peu)
    const shadows = []; scene.traverse(l => { if (l.isLight && l.castShadow) { shadows.push(l); l.castShadow = false; } });
    const worldOf = new Map(); worlds.forEach((w, k) => w.traverse(n => worldOf.set(n, k)));
    // ---- passe 1 : qui bouge ?
    const first = new Map(), moved = new Set(), sig = n => {
      const a = [n.position.x, n.position.y, n.position.z, n.quaternion.x, n.quaternion.y, n.quaternion.z, n.quaternion.w, n.scale.x, n.scale.y, n.scale.z, n.visible ? 1 : 0];
      if (n.isMesh) { a.push(n.geometry?.attributes?.position?.version || 0, n.geometry?.id || 0); if (n.isInstancedMesh) a.push(n.instanceMatrix.version, n.count); }
      return a;
    };
    for (const w of wins) for (let t = w.t0; t <= w.t1 + 1e-6; t += mpas) {
      window.renderAt(t);
      worlds.forEach((W, k) => { if (w.k >= 0 && k !== w.k) return; W.traverse(n => { if (n === W || moved.has(n)) return;
        const s = sig(n), f = first.get(n); if (!f) { first.set(n, s); return; }
        for (let i = 0; i < s.length; i++) { const d = Math.abs(s[i] - f[i]); if (d > (i < 3 ? 2e-4 : i < 10 ? 1e-4 : 0)) { moved.add(n); return; } } }); });
    }
    // ---- maillages solides, pièces mobiles
    const noContact = n => { for (let x = n; x; x = x.parent) if (x.userData?.noContact || x.userData?.onPanel) return true; return false; };   // onPanel : accroché à la page du ciel (soleil, nuages)
    const solidMat = m => { const ms = Array.isArray(m) ? m : [m]; return ms.some(x => x && x.visible !== false && !(x.transparent && x.opacity < .99) && x.depthWrite !== false && !x.isShadowMaterial); };
    // fumée de paperSmoke (grappes de 3 boulettes froissées crumpleGeo) : pas un solide, reconnue d'office
    const crumple = new Set(E.crumpleGeo ? [0, 1, 2, 3].flatMap(v => [E.crumpleGeo(v), E.nuageGeo?.(v)]) : []);
    const smoke = n => crumple.has(n.geometry) && n.parent?.children.length === 3 && n.parent.children.every(c => crumple.has(c.geometry));
    // verre (transparent mais encore visible, opacité ≥ 0,5) : il porte ce qui est posé dessus (couvercle sur son bocal)
    const glass = m => [].concat(m).some(x => x && x.visible !== false && x.transparent && x.opacity >= .5 && x.opacity < .99 && !x.isShadowMaterial);
    const meshes = []; scene.traverse(n => { if (n.isMesh && n.geometry?.attributes?.position && !n.isSkinnedMesh && (solidMat(n.material) || glass(n.material)) && !noContact(n) && !smoke(n)) meshes.push(n); });
    const units = new Map();    // nœud mobile → { meshes }
    const info = new Map();     // maillage → { unit, top, k }
    // une petite pièce de world (< 60 cm) dont une partie bouge est mobile tout entière : le pantin qui ne fait que
    // bouger les bras garde ses pieds dans la vérification, l'arbre qui ondule garde son tronc
    const small = new Map(), isSmall = top => { if (!small.has(top)) { const b = new THREE.Box3().setFromObject(top), z = b.getSize(new THREE.Vector3()); small.set(top, !b.isEmpty() && Math.max(z.x, z.y, z.z) < .6); } return small.get(top); };
    const where = m => { const k = worldOf.has(m) ? worldOf.get(m) : -1; return { k, W: k >= 0 ? worlds[k] : null }; };
    const prom = new Set();     // 1er passage : nœuds mobiles, élargis au pantin entier ou au plus haut ancêtre encore petit
    for (const m of meshes) {
      const { W } = where(m); let mover = null;
      for (let x = m; x && x !== W && x !== scene; x = x.parent) if (moved.has(x)) mover = x;
      // le pantin tout entier (userData.head), ou le plus haut ancêtre encore petit, même s'il est dans un grand groupe
      if (mover) { for (let x = mover.parent; x && x !== W && x !== scene; x = x.parent) if (x.userData?.head || (isSmall(x) && x.parent === W)) mover = x; prom.add(mover); }
    }
    for (const m of meshes) {   // 2e passage : chaque maillage rejoint le plus haut nœud mobile au-dessus de lui (le corps immobile du pantin aussi)
      const { k, W } = where(m);
      let mover = null, top = m;
      for (let x = m; x && x !== W && x !== scene; x = x.parent) { if (prom.has(x)) mover = x; top = x; }
      let liq = !solidMat(m.material); for (let x = m; x; x = x.parent) if (x.userData?.liquide) liq = true;   // eau et verre : portent, ne se traversent pas en faute
      if (mover && (m.isInstancedMesh || liq)) { info.set(m, { unit: null, top, k, dyn: true, liq }); continue; }   // foule instanciée, eau animée : obstacle seulement
      info.set(m, { unit: mover, top, k, dyn: !!mover, liq });
      if (mover) (units.get(mover) || units.set(mover, { node: mover, meshes: [], k, top }).get(mover)).meshes.push(m);
    }
    const label = (n, k) => {
      if (k < 0) return 'livre';
      const W = worlds[k]; let top = n; while (top.parent && top.parent !== W) top = top.parent;
      const i = W.children.indexOf(top), pg = worlds.length > 1 ? `page ${k + 1}, ` : '';
      // nom : celui que la scène a donné (name, coulisses), sinon la première couleur de papier qui n'est pas blanche
      let col = ''; n.traverse(x => { if (!col && x.isMesh) for (const mm of [].concat(x.material)) { const h = mm?.color?.getHexString(); if (h && h !== 'ffffff') { col = '#' + h; break; } } });
      const nom = x => x.name || x.userData?.coulisses?.nom || '';
      let inner = ''; for (let x = n; x && x !== top; x = x.parent) if (nom(x)) { inner = nom(x); break; }
      const nm = [nom(top), n === top ? '' : '› ' + (inner || n.type)].filter(Boolean).join(' ');
      return `${pg}world.children[${i}]${nm ? ' ' + nm : ''}${col ? ' ' + col : ''}`.trim();
    };
    window.__CT = { o: { tol: .004, flotte: .006, flotteMax: .03, duree: 1, sommets: 1500, ...o, pas }, frames, wins, shadows, info, label,
      units: [...units.values()], statics: meshes.filter(m => !info.get(m).dyn), dyn: meshes.filter(m => info.get(m).dyn), pen: new Map(), air: new Map(), cache: new Map() };
    window.__CT.units.forEach((u, i) => { u.id = i; u.label = label(u.node, u.k); u.node.traverse(x => { if (x.userData?.head) u.pantin = true; }); });
    window.__CT.unitOf = new Map(window.__CT.units.map(u => [u.node, u]));
    return { frames: frames.length, wins: wins.map(w => ({ page: w.k + 1, t0: +w.t0.toFixed(2), t1: +w.t1.toFixed(2) })), mobiles: units.size, decor: window.__CT.statics.length,
      unites: window.__CT.units.map(u => u.label) };
  }

  const C = window.__CT, O = C.o;
  if (cmd === 'run') {
    const vis = n => { for (let x = n; x; x = x.parent) if (!x.visible) return false; return true; };
    const ws = new THREE.Vector3(), M = new THREE.Matrix4(), V = new THREE.Vector3();
    const flat = n => { n.getWorldScale(ws); return Math.min(Math.abs(ws.x), Math.abs(ws.y), Math.abs(ws.z)) < .05 * Math.max(Math.abs(ws.x), Math.abs(ws.y), Math.abs(ws.z), 1e-9) || Math.min(Math.abs(ws.x), Math.abs(ws.y), Math.abs(ws.z)) < 1e-4; };
    // triangles en coordonnées du monde, rangés dans une grille XZ (requêtes de rayons verticaux)
    // axes des rayons : y (vertical, parité et appui), puis z et x pour la profondeur dans les murs et cartes debout
    const AX = [[0, 2, 1], [0, 1, 2], [1, 2, 0]];      // [u, v, h] : coordonnées du plan de la grille, coordonnée le long du rayon
    // pièce mobile : sommets uniques, triangles et arêtes relevés une fois pour toutes ; à chaque image on ne fait que les déplacer
    const TOPO = C.topo ??= new WeakMap();
    function topo(g) {
      const p = g.attributes.position; let L = TOPO.get(g); if (L && L.v === p.version) return L;
      const idx = g.index, n = idx ? idx.count : p.count, seen = new Map(), P = [], I = new Uint32Array(n - n % 3), E = [], es = new Set();
      for (let i = 0; i < I.length; i++) { const q = idx ? idx.getX(i) : i, x = p.getX(q), y = p.getY(q), z = p.getZ(q), key = Math.round(x * 2e4) + ',' + Math.round(y * 2e4) + ',' + Math.round(z * 2e4); let k = seen.get(key); if (k === undefined) { seen.set(key, k = P.length / 3); P.push(x, y, z); } I[i] = k; }
      for (let i = 0; i < I.length; i += 3) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) { const p0 = Math.min(I[i + a], I[i + b]), p1 = Math.max(I[i + a], I[i + b]), k = p0 * 1e7 + p1; if (p0 !== p1 && !es.has(k)) { es.add(k); E.push(p0, p1); } }
      TOPO.set(g, L = { v: p.version, P: new Float32Array(P), I, E: new Uint32Array(E) }); return L;
    }
    function mobile(m) {
      const L = topo(m.geometry), e = m.matrixWorld.elements, nP = L.P.length, W = new Float32Array(nP), T = new Float32Array(L.I.length * 3), box = new THREE.Box3(), lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity], plus = [];
      for (let i = 0; i < nP; i += 3) { const x = L.P[i], y = L.P[i + 1], z = L.P[i + 2]; for (let a = 0; a < 3; a++) { const v = e[a] * x + e[4 + a] * y + e[8 + a] * z + e[12 + a]; W[i + a] = v; if (v < lo[a]) lo[a] = v; if (v > hi[a]) hi[a] = v; } }
      for (let i = 0, n = 0; i < L.I.length; i++) { const q = L.I[i] * 3; T[n++] = W[q]; T[n++] = W[q + 1]; T[n++] = W[q + 2]; }
      for (let i = 0; i < L.E.length; i += 2) { const a = L.E[i] * 3, b = L.E[i + 1] * 3, dx = W[b] - W[a], dy = W[b + 1] - W[a + 1], dz = W[b + 2] - W[a + 2], l = Math.hypot(dx, dy, dz);
        if (l > .008) for (let k = 1, nk = Math.min(40, Math.floor(l / .005)); k < nk; k++) plus.push(W[a] + dx * k / nk, W[a + 1] + dy * k / nk, W[a + 2] + dz * k / nk); }
      const verts = new Float32Array(nP + plus.length); verts.set(W); verts.set(plus, nP); box.min.fromArray(lo); box.max.fromArray(hi);
      return { T, nT: T.length / 9, box, lo, hi, grids: [], verts };
    }
    // décor : sommets rangés par x, pour ne lire que la tranche où se trouve la pièce
    const parX = G => { const n = G.verts.length / 3, V0 = G.verts, o = Array.from({ length: n }, (_, i) => i).sort((a, b) => V0[3 * a] - V0[3 * b]), R = new Float32Array(3 * n); o.forEach((q, i) => { R[3 * i] = V0[3 * q]; R[3 * i + 1] = V0[3 * q + 1]; R[3 * i + 2] = V0[3 * q + 2]; }); G.verts = R; G.trie = true; return G; };
    const debut = (G, x) => { if (!G.trie) return 0; let a = 0, b = G.verts.length / 3; while (a < b) { const c = a + b >> 1; if (G.verts[3 * c] < x) a = c + 1; else b = c; } return 3 * a; };
    function build(m, edges = false) {
      if (edges && !m.isInstancedMesh) return mobile(m);
      const g = m.geometry, p = g.attributes.position, idx = g.index, nt = (idx ? idx.count : p.count) / 3 | 0;
      const inst = m.isInstancedMesh ? m.count : 1, T = new Float32Array(nt * inst * 9);
      let n = 0; const box = new THREE.Box3();
      for (let q = 0; q < inst; q++) {
        if (m.isInstancedMesh) { m.getMatrixAt(q, M); M.premultiply(m.matrixWorld); } else M.copy(m.matrixWorld);
        for (let i = 0; i < nt; i++) for (let j = 0; j < 3; j++) {
          V.fromBufferAttribute(p, idx ? idx.getX(3 * i + j) : 3 * i + j).applyMatrix4(M); T[n++] = V.x; T[n++] = V.y; T[n++] = V.z; box.expandByPoint(V);
        }
      }
      const seen = new Set(), verts = [];          // sommets uniques : pour le test inverse, et pour les pièces mobiles
      const add = (x, y, z) => { const key = Math.round(x * 2e4) + ',' + Math.round(y * 2e4) + ',' + Math.round(z * 2e4); if (!seen.has(key)) { seen.add(key); verts.push(x, y, z); } };
      for (let i = 0; i < n; i += 3) add(T[i], T[i + 1], T[i + 2]);
      // pièces mobiles : aussi des points le long des arêtes longues (une tige qui traverse une dalle mince de part en
      // part n'a aucun sommet dedans)
      if (edges) for (let i = 0; i < n; i += 9) for (const [a, b] of [[0, 3], [3, 6], [6, 0]]) {
        const ax = T[i + a], ay = T[i + a + 1], az = T[i + a + 2], dx = T[i + b] - ax, dy = T[i + b + 1] - ay, dz = T[i + b + 2] - az, L = Math.hypot(dx, dy, dz);
        if (L > .008) for (let k = 1, nk = Math.min(40, Math.floor(L / .005)); k < nk; k++) add(ax + dx * k / nk, ay + dy * k / nk, az + dz * k / nk);
      }
      return { T, nT: n / 9, box, lo: box.min.toArray(), hi: box.max.toArray(), grids: [], verts: new Float32Array(verts) };
    }
    function grid(G, a) {
      if (G.grids[a]) return G.grids[a];
      const [u, v] = AX[a], T = G.T, nT = G.nT, lo = G.lo, hi = G.hi;
      const gx = Math.max(1, Math.min(64, Math.round(Math.sqrt(nT / 4)))), cw = Math.max((hi[u] - lo[u]) / gx, 1e-6), ch = Math.max((hi[v] - lo[v]) / gx, 1e-6);
      const cells = Array.from({ length: gx * gx }, () => []);
      for (let i = 0; i < nT; i++) {
        const o9 = i * 9, x0 = Math.min(T[o9 + u], T[o9 + 3 + u], T[o9 + 6 + u]), x1 = Math.max(T[o9 + u], T[o9 + 3 + u], T[o9 + 6 + u]), z0 = Math.min(T[o9 + v], T[o9 + 3 + v], T[o9 + 6 + v]), z1 = Math.max(T[o9 + v], T[o9 + 3 + v], T[o9 + 6 + v]);
        const a0 = Math.max(0, Math.floor((x0 - lo[u]) / cw)), a1 = Math.min(gx - 1, Math.floor((x1 - lo[u]) / cw)), b0 = Math.max(0, Math.floor((z0 - lo[v]) / ch)), b1 = Math.min(gx - 1, Math.floor((z1 - lo[v]) / ch));
        for (let p = a0; p <= a1; p++) for (let q = b0; q <= b1; q++) cells[p * gx + q].push(i);
      }
      return G.grids[a] = { gx, cw, ch, cells };
    }
    // abscisses (le long de l'axe a) des surfaces de m traversées par la droite passant par P parallèle à a
    function heights(G, a, P, out) {
      out.length = 0; const [u, v, h] = AX[a], x = P[u], z = P[v], lo = G.lo, hi = G.hi;
      if (x < lo[u] || x > hi[u] || z < lo[v] || z > hi[v]) return out;
      const R = grid(G, a), T = G.T, c = R.cells[Math.min(R.gx - 1, Math.floor((x - lo[u]) / R.cw)) * R.gx + Math.min(R.gx - 1, Math.floor((z - lo[v]) / R.ch))];
      for (const i of c) {
        const o9 = i * 9, ax = T[o9 + u], az = T[o9 + v], bx = T[o9 + 3 + u], bz = T[o9 + 3 + v], cx = T[o9 + 6 + u], cz = T[o9 + 6 + v];
        const d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz); if (Math.abs(d) < 1e-14) continue;
        const l1 = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d, l2 = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d, l3 = 1 - l1 - l2;
        if (l1 < -1e-9 || l2 < -1e-9 || l3 < -1e-9) continue;
        out.push(l1 * T[o9 + h] + l2 * T[o9 + 3 + h] + l3 * T[o9 + 6 + h]);
      }
      if (out.length > 1) { out.sort((p, q) => p - q); let w = 1; for (let i = 1; i < out.length; i++) if (out[i] - out[w - 1] > 1e-6) out[w++] = out[i]; out.length = w; }
      return out;
    }
    // dedans ? (parité du rayon vertical : impair au-dessus ET au-dessous) → profondeur = distance à la surface la plus
    // proche le long des trois axes (une carte debout se traverse par le côté, pas par le haut) ; sinon −1
    const H = [], P3 = [0, 0, 0];
    function depth(G, x, y, z) {
      P3[0] = x; P3[1] = y; P3[2] = z;
      heights(G, 0, P3, H); let up = 0, dn = 0, d = Infinity;
      for (const h of H) { if (h > y) { up++; d = Math.min(d, h - y); } else { dn++; d = Math.min(d, y - h); } }
      if (!(up % 2 && dn % 2)) return -1;
      for (let a = 1; a < 3 && d > tol; a++) { const c = P3[AX[a][2]]; heights(G, a, P3, H); let best = Infinity, ab = 0, be = 0;
        for (const h of H) { if (h > c) ab++; else be++; best = Math.min(best, Math.abs(h - c)); }
        if (ab % 2 && be % 2) d = Math.min(d, best); }
      return d;
    }
    const tol = O.tol, fMax = O.flotteMax;
    const cached = m => { let G = C.cache.get(m); if (!G) C.cache.set(m, G = parX(build(m))); return G; };
    for (let fi = o.i0; fi < Math.min(o.i1, C.frames.length); fi++) {
      const { t, k } = C.frames[fi];
      // livre à plusieurs pages : les feuilles du livre bougent d'une fenêtre à l'autre, le décor mis en cache aussi
      if (C.lastK !== k) { C.cache.clear(); C.info.forEach(inf => { delete inf.box; }); C.lastK = k; }
      window.renderAt(t); window.__dbg.scene.updateMatrixWorld(true);
      const onPage = inf => k < 0 || inf.k < 0 || inf.k === k;
      // géométries de l'image : décor (une fois), pièces mobiles (à chaque image)
      const dynG = new Map(); const geo = m => C.info.get(m).dyn ? (dynG.get(m) || dynG.set(m, build(m, !!C.info.get(m).unit)).get(m)) : cached(m);
      const stat = C.statics.filter(m => onPage(C.info.get(m)) && vis(m) && !flat(m));
      const dyn = C.dyn.filter(m => onPage(C.info.get(m)) && vis(m) && !flat(m));
      // boîtes du décor (une fois : il ne bouge pas)
      const sbox = m => { const inf = C.info.get(m); if (!inf.box) { m.isInstancedMesh ? (m.computeBoundingBox(), inf.box = m.boundingBox.clone().applyMatrix4(m.matrixWorld)) : inf.box = new THREE.Box3().setFromObject(m); } return inf.box; };
      const dbox = new Map(); dyn.forEach(m => dbox.set(m, geo(m).box));
      for (const u of C.units) {
        const ms = u.meshes.filter(m => dbox.has(m)); if (!ms.length) continue;
        const ub = new THREE.Box3(); ms.forEach(m => ub.union(dbox.get(m)));
        const reach = ub.clone(); reach.min.y -= fMax + .01; reach.expandByScalar(.002);
        const near = [];
        for (const m of stat) if (sbox(m).intersectsBox(reach)) near.push(m);
        for (const m of dyn) if (C.info.get(m).unit !== u.node && !ms.includes(m) && dbox.get(m).intersectsBox(reach)) near.push(m);
        const nb = near.map(m => ({ m, G: geo(m), b: C.info.get(m).dyn ? dbox.get(m) : sbox(m), liq: C.info.get(m).liq }));
        u.vis = (u.vis || 0) + 1; const c = ub.getCenter(V);
        if (!u.c0) { u.c0 = c.toArray(); u.c1 = c.toArray(); } else for (let i = 0; i < 3; i++) { u.c0[i] = Math.min(u.c0[i], c.getComponent(i)); u.c1[i] = Math.max(u.c1[i], c.getComponent(i)); }
        // un contact par paire (pièce mobile, pièce du décor) ou (pièce mobile, pièce mobile), quel que soit le sens
        let tient = false;   // la pièce touche un voisin (axe, charnière, corde) : elle est tenue, pas en l'air
        const hit = (m, d, x, y, z, rev, mm) => {
          if (d >= 0) tient = true;
          if (d < tol) return; const inf = C.info.get(m); if (inf.liq) return;   // l'eau porte, on y entre
          const v = inf.unit && C.unitOf.get(inf.unit);
          const key = v ? Math.min(u.id, v.id) + '~' + Math.max(u.id, v.id) : u.id + '|' + (inf.lab ??= C.label(inf.top, inf.k));
          const r = C.pen.get(key) || C.pen.set(key, { u: v ? [u, v] : [u], cible: v ? null : inf.lab, n: 0, max: 0, last: -1, t0: t, t1: t }).get(key);
          if (r.last !== fi) { r.n++; r.last = fi; } r.t1 = t;
          if (d > r.max) { r.max = d; r.t = t; r.at = [x, y, z]; r.rev = rev; const mt = [].concat(mm?.material)[0]; r.pc = mt?.color ? '#' + mt.color.getHexString() : ''; }
        };
        // 1. sommets de la pièce mobile dans un voisin ; et repérage de ses points bas
        // repos : un point de la moitié basse posé (à moins de --flotte) sur un voisin porte la pièce (pantin assis
        // sur un banc, les pieds pendants ; caisse sur une charrette)
        let minY = Infinity, rest = Infinity, restM = null, restP = null; const lows = [], yRest = ub.min.y + .6 * (ub.max.y - ub.min.y);
        for (const m of ms) {
          const G = geo(m), vs = G.verts, st = Math.max(1, Math.ceil(vs.length / 3 / O.sommets));
          for (let i = 0; i < vs.length; i += 3 * st) {
            const x = vs[i], y = vs[i + 1], z = vs[i + 2]; if (y < minY) minY = y; lows.push(x, y, z);
            for (const q of nb) {
              const b = q.b; if (q.liq || x < b.min.x || x > b.max.x || z < b.min.z || z > b.max.z || y < b.min.y || y > b.max.y + O.flotte) continue;
              if (y <= b.max.y) hit(q.m, depth(q.G, x, y, z), x, y, z, false, m);
              if (y < yRest && rest > 0) { P3[0] = x; P3[1] = y; P3[2] = z; heights(q.G, 0, P3, H); let bl = Infinity, up = 0, dn = 0;
                for (const h of H) { if (h > y) up++; else { dn++; bl = Math.min(bl, y - h); } }
                const g = up % 2 && dn % 2 ? 0 : bl; if (g < rest) { rest = g; restM = q.m; restP = [x, y, z]; } }
            }
          }
        }
        // 2. sommets des voisins dans la pièce mobile (un coin de marche dans un pied, un poteau dans une caisse)
        for (const q of nb) {
          const vs = q.G.verts; if (!q.b.intersectsBox(ub) || C.info.get(q.m).liq) continue;
          for (let i = debut(q.G, ub.min.x); i < vs.length; i += 3) {
            const x = vs[i], y = vs[i + 1], z = vs[i + 2]; if (q.G.trie && x > ub.max.x) break; if (x < ub.min.x || x > ub.max.x || y < ub.min.y || y > ub.max.y || z < ub.min.z || z > ub.max.z) continue;
            for (const m of ms) { const b = dbox.get(m); if (x < b.min.x || x > b.max.x || y < b.min.y || y > b.max.y || z < b.min.z || z > b.max.z) continue; hit(q.m, depth(geo(m), x, y, z), x, y, z, true, m); }
          }
        }
        // 3. appui : écart entre les points bas (bande d'1 cm) et la surface la plus haute dessous
        let gap = Infinity, sup = null, gp = null;
        for (let i = 0; i < lows.length && gap > 0; i += 3) {
          const x = lows[i], y = lows[i + 1], z = lows[i + 2]; if (y > minY + .01) continue;
          for (const q of nb) {
            const b = q.b; if (x < b.min.x || x > b.max.x || z < b.min.z || z > b.max.z || b.min.y > y + .001) continue;
            P3[0] = x; P3[1] = y; P3[2] = z; heights(q.G, 0, P3, H); let below = -Infinity, up = 0, dn = 0;
            for (const h of H) { if (h <= y + .0005) { dn++; below = Math.max(below, h); } else up++; }
            if (up % 2 && dn % 2) { gap = 0; sup = q.m; gp = [x, y, z]; break; }   // le point bas est dans le voisin : posé (ou enfoncé, voir 1.)
            if (below > -Infinity && y - below < gap) { gap = Math.max(0, y - below); sup = q.m; gp = [x, y, z]; }
          }
        }
        if (rest <= O.flotte && rest < gap) { gap = rest; sup = restM; gp = restP; }
        const a = C.air.get(u.id) || C.air.set(u.id, { u, touche: false, run: null, runs: [] }).get(u.id);
        if (gap <= O.flotte) a.touche = true;
        // tenue par le côté (volet sur ses gonds, plateau pendu à son fléau) : un de ses sommets à moins de 1,5 mm d'une
        // face voisine, le long de x ou de z
        if (gap > O.flotte && gap <= fMax && !tient) {
          for (let i = 0, st = 3 * Math.max(1, Math.ceil(lows.length / 3 / 400)); i < lows.length && !tient; i += st) {
            P3[0] = lows[i]; P3[1] = lows[i + 1]; P3[2] = lows[i + 2];
            for (const q of nb) { if (q.liq) continue; const b = q.b;
              if (P3[0] < b.min.x - .002 || P3[0] > b.max.x + .002 || P3[1] < b.min.y || P3[1] > b.max.y || P3[2] < b.min.z - .002 || P3[2] > b.max.z + .002) continue;
              for (let ax = 1; ax < 3 && !tient; ax++) { const c = P3[AX[ax][2]]; heights(q.G, ax, P3, H); for (const h of H) if (Math.abs(h - c) < .0015) { tient = true; break; } }
              if (tient) break; }
          }
        }
        if (gap > O.flotte && gap <= fMax && !tient) {
          if (!a.run || a.run.last !== fi - 1) { a.run = { t0: t, t1: t, max: 0, min: Infinity, last: fi }; a.runs.push(a.run); }
          a.run.t1 = t; a.run.last = fi; a.run.min = Math.min(a.run.min, gap); if (gap > a.run.max) { a.run.max = gap; a.run.t = t; const si = C.info.get(sup); a.run.sur = si.lab ??= C.label(si.top, si.k); a.run.at = gp; }
        } else a.run = null;
      }
    }
    return { fait: Math.min(o.i1, C.frames.length) };
  }

  if (cmd === 'rapport') {
    C.shadows.forEach(l => l.castShadow = true);
    const r3 = v => v.map(x => +x.toFixed(2));
    // pièce « sur place » : son centre bouge de moins de 2 cm (arbre dans le vent, enseigne, aile de moulin). Un contact
    // présent à toutes ses images est un ancrage (tronc planté, axe dans son mur) : compté, pas signalé. Jamais pour un
    // pantin (userData.head) : un pantin immobile n'a pas plus le droit d'avoir les pieds dans une touffe.
    const travel = u => u.c0 ? Math.hypot(u.c1[0] - u.c0[0], u.c1[1] - u.c0[1], u.c1[2] - u.c0[2]) : 0, surPlace = u => travel(u) < .02;
    let ancrages = 0; const pen = [], ancres = [];
    for (const r of C.pen.values()) {
      if (r.u.every(x => surPlace(x) && !x.pantin) && (r.n >= .98 * Math.min(...r.u.map(u => u.vis)) || r.max < 2 * O.tol)) { ancrages++; ancres.push({ unit: r.u[0].label, piece: r.pc, cible: r.cible ?? r.u[1].label, mm: +(r.max * 1000).toFixed(1), at: r3(r.at) }); continue; }   // et frôlements de décor qui ondule
      pen.push({ piece: r.pc, unit: r.u[0].label, cible: r.cible ?? r.u[1].label, mobiles: r.u.length > 1, mm: +(r.max * 1000).toFixed(1), t: +r.t.toFixed(2), de: +r.t0.toFixed(2), a: +r.t1.toFixed(2), images: r.n, at: r3(r.at), inverse: r.rev });
    }
    pen.sort((x, y) => y.mm - x.mm);
    // flotte : une pièce qui se pose à un moment (pantin, voiture) et reste en l'air ≥ duree ; ou une pièce qui se
    // déplace sans jamais se poser à hauteur constante (voiture au-dessus de la route). Fumées, oiseaux, ballons : ignorés.
    const air = []; for (const a of C.air.values()) for (const r of a.runs) {
      const d = r.t1 - r.t0 + O.pas; if (d < O.duree - 1e-6) continue;
      if (!a.touche && r.max - r.min > .005) continue;
      if (d < 2 && r.max - r.min > .015) continue;   // saut ou vol court (paillette lancée, chat qui bondit) : l'écart change sans cesse
      air.push({ unit: a.u.label, de: +r.t0.toFixed(2), a: +r.t1.toFixed(2), mm: +(r.max * 1000).toFixed(1), t: +r.t.toFixed(2), sur: r.sur, at: r3(r.at), jamaisPose: !a.touche });
    }
    air.sort((x, y) => y.mm - x.mm);
    ancres.sort((x, y) => y.mm - x.mm);
    return { pen, air, ancrages, ancres, o: O };
  }
}
