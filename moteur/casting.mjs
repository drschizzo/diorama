// Casting : chaque personnage du livre, seul, sous quatre angles (face, trois quarts, profil, dos). Exécuté dans la page.
// o : { essai } → une galerie de types au lieu des pantins de la scène. Renvoie [{ nom, image (dataURL) }]
export async function castingPage(o) {
  const E = await import('diorama'), T = await import('three');
  let L = [];
  if (o.essai) {
    const n0 = E.PANTINS.length;
    for (const x of o.essai) { const p = E.puppet(x, x.kind || 'person'); if (x.pose) E.posePuppet(p, 1.3, x.pose, 1); else E.posePuppet(p, 1.3, 'idle', 1); }
    L = E.PANTINS.slice(n0); E.finirPantins(); L.forEach(p => { p.g.visible = true; }); E.jupes();
  } else { const vus = new Set(); L = E.PANTINS.filter(p => { const k = JSON.stringify([p.o, p.kind, p.body.children.length]); if (vus.has(k)) return false; vus.add(k); return true; }); }
  if (!o.essai) { const vus = new Set(); L.push(...E.FIGURES.filter(f => f.body.parent).map(f => ({ g: f.racine, kind: 'bête', s: 1 })).filter(p => { let n = ''; p.g.traverse(q => { if (q.isMesh) n += q.geometry.attributes.position.count + (q.material.color?.getHexString() || '') + '|'; }); if (vus.has(n)) return false; vus.add(n); return true; })); }
  const S = 360, r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setSize(S * 4, S); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.toneMapping = T.NeutralToneMapping; r.outputColorSpace = T.SRGBColorSpace; r.setScissorTest(true);
  const out = [];
  for (const p of L) {
    const sc = new T.Scene(); sc.background = new T.Color('#b9b2a4'); sc.add(new T.HemisphereLight(0xeaf0ff, 0x9a8a78, 1.6)); const k = new T.DirectionalLight(0xfff0dc, 2.4); k.position.set(.35, .6, .5); k.castShadow = true; Object.assign(k.shadow.camera, { left: -.2, right: .2, top: .3, bottom: -.1, near: .1, far: 2 }); k.shadow.mapSize.setScalar(2048); k.shadow.bias = -.0004; k.shadow.normalBias = .0006; sc.add(k);
    const g = p.g; g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.scale.setScalar(1); g.visible = true; g.traverse(q => { if (q.isMesh) { q.castShadow = q.receiveShadow = true; q.material = Array.isArray(q.material) ? q.material.map(nu) : nu(q.material); } });
    const t = new T.Group(); t.add(g); sc.add(t); const sol = new T.Mesh(new T.CircleGeometry(.6, 40), new T.MeshStandardMaterial({ color: '#a89f8e', roughness: 1, transparent: true, blending: T.NoBlending })); sol.rotation.x = -Math.PI / 2; sol.receiveShadow = true; sc.add(sol); t.updateMatrixWorld(true);
    const b = new T.Box3().setFromObject(g), h = Math.max(b.max.y, .015), w = Math.max(b.max.x - b.min.x, b.max.z - b.min.z), d = Math.max(h, w * .8) * 2.75, c = new T.PerspectiveCamera(24, 1, .002, 5);
    [[1, 0], [.72, .7], [0, 1], [-1, .25]].forEach(([x, z], i) => { const n = Math.hypot(x, z); c.position.set(x / n * d, h * .72, z / n * d); c.lookAt(0, h * .5, 0); k.position.set(x / n * .4 - z * .35, .6, z / n * .4 + x * .35); r.setViewport(i * S, 0, S, S); r.setScissor(i * S, 0, S, S); r.render(sc, c); });
    out.push({ nom: p.g.userData.coulisses?.nom || p.o?.nom || p.kind, image: r.domElement.toDataURL('image/jpeg', .92) });
  }
  r.dispose(); return out;
  function nu(m) { const q = new T.MeshStandardMaterial({ color: m.color, vertexColors: m.vertexColors, roughness: .9, metalness: m.metalness || 0, side: m.side, transparent: true, blending: T.NoBlending, map: m.map || null, normalMap: m.normalMap || null, normalScale: m.normalScale ? m.normalScale.clone().multiplyScalar(.6) : undefined }); if (q.map === null) delete q.map; return q; }
}
