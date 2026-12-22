// Mesures de qualité que l'œil fait d'habitude, exécutées DANS la page (voir ./diorama qualite). Renvoie :
//  cadres   : pour chaque plan, à 20, 50 et 80 % : part du cadre hors du décor (table, noir), part brûlée, part bouchée,
//             contraste, part de grandes surfaces vides, mouvement depuis la mesure précédente
//  plats    : personnages et bêtes sans épaisseur (vus de face, une tranche)
//  plantes  : arbres et touffes que le moteur n'a pas pu dégager d'un mur, d'un toit ou d'une marche
//  fenetres : fenêtre de jeu de chaque page, en secondes réelles
export async function mesurePage() {
  const E = await import('diorama'), T = await import('three'), S = window.SLOW || 1, D = window.DURATION, sc = window.__dbg.scene, pages = window.__dbg.pages, R = E.renderer;
  const fen = E.pagesTL().map(p => ({ t0: p.build[1] * S, t1: p.press[0] * S })), W = 192, H = 108, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true });
  const rt = new T.WebGLRenderTarget(W, H), blanc = new T.MeshBasicMaterial({ color: '#fff', side: T.DoubleSide }), px = new Uint8Array(W * H * 4), src = document.querySelector('canvas');
  // le décor en blanc, tout le reste (table, couverture, fond) en noir
  const masque = () => {
    const cache = [], livre = new Set(); for (const w of pages) for (let q = w; q; q = q.parent) livre.add(q); const pan = q => { let r = false; q.traverse(n => { if (n.userData?.onPanel || E.PAGES.some(P => P.skyMat && [].concat(n.material || []).includes(P.skyMat)) || E.BOOK.skyMat && [].concat(n.material || []).includes(E.BOOK.skyMat)) r = true; }); return r; };
    for (const q of sc.children) if (q.visible && !livre.has(q) && !q.isLight && (q.name === 'fond' || q.isPoints || !pan(q))) { q.visible = false; cache.push(q); }
    const o = { rt: R.getRenderTarget(), c: R.getClearColor(new T.Color()), a: R.getClearAlpha(), om: sc.overrideMaterial, b: sc.background, s: R.shadowMap.enabled };
    sc.overrideMaterial = blanc; sc.background = null; R.shadowMap.enabled = false; R.setRenderTarget(rt); R.setClearColor(0, 1); R.clear(); R.render(sc, E.camera); R.readRenderTargetPixels(rt, 0, 0, W, H, px);
    sc.overrideMaterial = o.om; sc.background = o.b; R.shadowMap.enabled = o.s; R.setRenderTarget(o.rt); R.setClearColor(o.c, o.a); cache.forEach(q => { q.visible = true; });
    let n = 0; for (let i = 0; i < px.length; i += 4) if (px[i] < 100) n++; return n / (W * H);
  };
  const cadres = [], jeu = t => fen.some(f => t >= f.t0 && t <= f.t1), st = [...(window.shotStarts || [0]), D]; let der = null;
  for (let i = 0; i < st.length - 1; i++) for (const k of [.2, .5, .8]) {
    const t = st[i] + (st[i + 1] - st[i]) * k; if (!jeu(t)) continue; window.renderAt(t); g.drawImage(src, 0, 0, W, H); const p = g.getImageData(0, 0, W, H).data, L = new Float32Array(W * H); let m = 0, bru = 0, bou = 0;
    for (let j = 0; j < L.length; j++) { L[j] = (.2126 * p[4 * j] + .7152 * p[4 * j + 1] + .0722 * p[4 * j + 2]) / 255; m += L[j]; if (Math.min(p[4 * j], p[4 * j + 1], p[4 * j + 2]) > 250) bru++; if (L[j] < .025) bou++; }
    m /= L.length; let v = 0; for (const l of L) v += (l - m) ** 2;
    let vide = 0; for (let y = 0; y < 9; y++) for (let x = 0; x < 16; x++) { let a = 0, b = 0; for (let q = 0; q < 144; q++) { const l = L[(y * 12 + (q / 12 | 0)) * W + x * 12 + q % 12]; a += l; b += l * l; } a /= 144; if (Math.sqrt(Math.max(0, b / 144 - a * a)) < .012) vide++; }
    window.renderAt(t + .25); g.drawImage(src, 0, 0, W, H); const p2 = g.getImageData(0, 0, W, H).data; let mv = 0; for (let j = 0; j < p.length; j += 4) if (Math.abs(p[j] - p2[j]) + Math.abs(p[j + 1] - p2[j + 1]) + Math.abs(p[j + 2] - p2[j + 2]) > 18) mv++; window.renderAt(t);
    cadres.push({ plan: i, t: +t.toFixed(1), hors: +masque().toFixed(3), brule: +(bru / L.length).toFixed(3), bouche: +(bou / L.length).toFixed(3), clarte: +m.toFixed(3), contraste: +Math.sqrt(v / L.length).toFixed(3), vide: +(vide / 144).toFixed(3), mouvement: +(mv / L.length).toFixed(4) });
  }
  const plats = [], M = new T.Matrix4(), B = new T.Box3(), b = new T.Box3(), vus = new Set();
  for (const p of E.ACTEURS || []) { if (vus.has(p) || !(p.legs?.length)) continue; vus.add(p); p.g.updateMatrixWorld(true); M.copy(p.g.matrixWorld).invert(); B.makeEmpty(); (p.body || p.g).traverse(q => { if (q.isMesh) { q.geometry.computeBoundingBox(); b.copy(q.geometry.boundingBox).applyMatrix4(q.matrixWorld).applyMatrix4(M); B.union(b); } });
    const s = B.getSize(new T.Vector3()), k = s.z / Math.max(s.x, s.y); if (k < .13) plats.push({ nom: p.g.userData.coulisses?.nom || p.kind || 'figure', rapport: +k.toFixed(3), haut: +s.y.toFixed(3), at: p.g.position.toArray().map(v => +v.toFixed(2)) }); }
  // passagers : un pantin dont la tête ou le buste traverse le toit, le dossier ou la caisse de ce qui le porte (contacts ne compare
  // pas entre elles les pièces d'un même véhicule)
  // assis : le dessus du siège doit se trouver sous les fesses, à la hauteur de l'origine du pantin (un tapis, un banc, le sol)
  const assis = [], RA = new T.Raycaster(), bas = new T.Vector3(0, -1, 0), o3 = new T.Vector3(), bx = new T.Box3(); RA.camera = E.camera; let nAssis = 0;
  for (const [k, f] of fen.entries()) for (const u of [.25, .5, .75]) { window.renderAt(f.t0 + (f.t1 - f.t0) * u); sc.updateMatrixWorld(true); let decor = null;
    for (const p of E.PANTINS || []) { if (p.kind !== 'person' || !p.assise || assis.some(r => r.id === p.g.id)) continue; let q = p.g, vis = true, porte = false; while (q.parent && !pages.includes(q)) { if (!q.visible) vis = false; if (q.parent.userData?.pantin) porte = true; q = q.parent; } if (!vis || porte || pages.indexOf(q) !== k) continue;
      if (!decor) { decor = []; const v = o => { if (o.userData.pantin || !o.visible || o.userData.noContact || o.userData.onPanel) return; if (o.isMesh) decor.push([o, bx.setFromObject(o).clone()]); o.children.forEach(v); }; v(pages[k]); }
      const s = p.s || 1, E_ = p.g.matrixWorld, y0 = o3.setFromMatrixPosition(E_).y, ec = []; nAssis++;
      for (const [x, z] of [[0, 0], [.011, 0], [-.011, 0], [0, .011], [0, -.011]]) { o3.set(x, .03, z).applyMatrix4(E_); RA.set(o3, bas); RA.far = 1; const C = decor.filter(([, b]) => b.min.x <= o3.x && b.max.x >= o3.x && b.min.z <= o3.z && b.max.z >= o3.z && b.min.y <= o3.y).map(d => d[0]), H = RA.intersectObjects(C, false)[0]; ec.push(H ? (y0 - H.point.y) * 1000 : 999); }
      ec.sort((a, b) => a - b); const m = ec[2], g = p.g.getWorldPosition(new T.Vector3()); if (m > 6 || m < -12) assis.push({ id: p.g.id, nom: p.g.userData.coulisses?.nom || `pantin en ${g.toArray().map(v => +v.toFixed(2)).join(', ')}`, mm: +m.toFixed(1), t: +(f.t0 + (f.t1 - f.t0) * u).toFixed(1) }); } }
  // le personnage le plus grand de chaque plan : son visage doit être dans le cadre et devant ce qui l'entoure
  const caches = [], RV = new T.Raycaster(), v1 = new T.Vector3(), v2 = new T.Vector3(); RV.camera = E.camera;
  for (let i = 0; i < st.length - 1; i++) { const pris = []; for (const k of [.3, .5, .7]) { const t = st[i] + (st[i + 1] - st[i]) * k; if (!jeu(t)) continue; window.renderAt(t); sc.updateMatrixWorld(true); E.camera.updateMatrixWorld(true); let mieux = null;
      for (const p of E.PANTINS || []) { if (p.kind !== 'person') continue; let vis = true, dans = false; for (let q = p.g; q; q = q.parent) { if (!q.visible) vis = false; if (pages.includes(q)) dans = true; } if (!vis || !dans) continue;
        p.body.localToWorld(v1.set(.012, .128, 0)); p.g.localToWorld(v2.set(0, 0, 0)); const d = v1.distanceTo(E.camera.position), n1 = v1.clone().project(E.camera), n2 = v2.clone().project(E.camera); if (n1.z > 1 || n2.z > 1) continue; const h = Math.abs(n1.y - n2.y) / 2, bord = Math.max(Math.abs(n1.x), Math.abs(n1.y)); if (h < .22 || bord > 1.25 || Math.abs(n2.x) > 1.3) continue; if (!mieux || h > mieux.h) mieux = { p, h, bord, d, v: v1.clone() }; }
      if (!mieux) continue; let pb = mieux.bord > .97 ? 'le visage sort du cadre' : null; if (!pb) { RV.set(E.camera.position, v2.copy(mieux.v).sub(E.camera.position).normalize()); RV.near = .05; RV.far = mieux.d - .035 * (mieux.p.s || 1); const L = []; for (const w of pages) w.traverseVisible(m => { if (m.isMesh && !m.userData.noContact && !(mieux.p.g === m || (() => { for (let q = m; q; q = q.parent) if (q === mieux.p.g) return true; return false; })())) L.push(m); }); if (RV.intersectObjects(L, false).some(h => ![].concat(h.object.material).every(m => m.transparent && m.opacity < .6))) pb = 'le visage est caché derrière autre chose'; }
      pris.push({ t: +t.toFixed(1), pb, id: mieux.p.g.id, nom: mieux.p.g.userData.coulisses?.nom || `pantin en ${mieux.p.g.getWorldPosition(v2).toArray().map(v => +v.toFixed(2)).join(', ')}` }); }
    const f = pris.filter(p => p.pb); if (pris.length > 1 && f.length === pris.length) caches.push(f[1] || f[0]); }
  const perces = [], RC = new T.Raycaster(), a = new T.Vector3(), d = new T.Vector3(); RC.camera = E.camera;
  for (const [k, f] of fen.entries()) for (const u of [.3, .6]) { window.renderAt(f.t0 + (f.t1 - f.t0) * u); sc.updateMatrixWorld(true);
    for (const p of E.PANTINS || []) { if (p.kind !== 'person') continue; let q = p.g, vis = true, top = p.g; while (q.parent) { if (!q.visible) vis = false; if (q.parent.userData?.pantin) vis = false; q = q.parent; } if (!vis) continue; q = p.g; while (q.parent && !pages.includes(q.parent)) { q = q.parent; if (q.matrixAutoUpdate !== false) top = q; } if (!q.parent || pages.indexOf(q.parent) !== k || top === p.g) continue;
      const cibles = []; const v = o => { if (o.userData.pantin || !o.visible || o.userData.noContact) return; if (o.isMesh) cibles.push(o); o.children.forEach(v); }; v(top); if (!cibles.length) continue;
      const h = p.g.userData.head; for (const [x0, y0, z0, x1, y1, z1, qui] of [[0, .066, 0, .003, .149, 0, 'la tête'], [-.004, .07, .006, -.012, .135, .008, 'la tête'], [-.004, .07, -.006, -.012, .135, -.008, 'la tête']]) { p.body.localToWorld(a.set(x0, y0, z0)); p.body.localToWorld(d.set(x1, y1, z1)); const L = d.sub(a).length(); RC.set(a, d.normalize()); RC.far = L; const H = RC.intersectObjects(cibles, false)[0]; if (H && H.distance / (p.s || 1) > .012) { const n = p.g.userData.coulisses?.nom || `pantin en ${p.g.getWorldPosition(a).toArray().map(v => +v.toFixed(2)).join(', ')}`; if (!perces.some(r => r.p === p.g.id)) perces.push({ p: p.g.id, nom: n, t: +(f.t0 + (f.t1 - f.t0) * u).toFixed(1), haut: +(H.distance / (p.s || 1)).toFixed(3) }); break; } } } }
  rt.dispose(); return { D, caches, assis, nAssis, tenus: (E.LACHES || []).length, laches: (E.LACHES || []).filter(l => !l.ok).map(l => ({ nom: l.p.g.userData.coulisses?.nom || l.p.kind, mm: l.mm, coul: l.coul, at: l.p.g.position.toArray().map(v => +v.toFixed(2)) })), perces, S, fenetres: fen, cadres, plats, plantes: (E.DEGAGEES || []).filter(d => d.reste > 0), degagees: (E.DEGAGEES || []).length };
}
