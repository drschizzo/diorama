// Moteur « monde de papier » en boucle — générique, réutilisé tel quel d'un sujet à l'autre (événement, lieu, fiction).
// Un livre animé fermé repose dans le noir ; la couverture s'ouvre, la page de titre tourne, la double page se dresse
// et le monde se lève du pli ; la scène se joue ; puis la page se relève en pressant le décor, la page de fin
// apparaît et la couverture revient : l'état à t = D est celui de t = 0, la boucle est parfaite.
// Un livre peut avoir plusieurs doubles pages (timeline({ pages }), page(n)) : chacune se construit, se presse puis bascule.
// renderAt(t) est une fonction pure du temps : capture image par image et lecture interactive donnent la même chose.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { FXAAShader } from 'three/addons/shaders/FXAAShader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// Version du moteur. Une version figée (moteur/versions/<x.y.z>/) ne change plus jamais ; pour engine.js, c'est la
// prochaine version à figer : augmente-la (ajout de brique → mineure, changement de rendu → majeure) avant ./diorama figer.
export const VERSION = '2.2.1';

export { THREE };
export const params = new URLSearchParams(location.search);
// ?origine (./diorama decor) : chaque objet retient les lignes de la scène qui l'ont posé, et bake() ne fusionne rien
const ORIGINE = params.has('origine');
if (ORIGINE) { const add = THREE.Object3D.prototype.add; Error.stackTraceLimit = 30; THREE.Object3D.prototype.add = function (...o) {
  const l = (new Error().stack || '').split('\n').filter(x => /\/dioramas\//.test(x)).map(x => x.replace(/.*\/([\w.-]+\.js):(\d+):\d+\)?$/, '$1:$2')).slice(0, 4).join(' < ');
  for (const x of o) if (x && !x.userData.src) x.userData.src = l; return add.apply(this, o); }; }
const CAPTURE = params.has('capture');
const W = +params.get('w') || innerWidth, H = +params.get('h') || innerHeight;
// ---- profil de qualité : « haute » (le rendu de référence) ou « legere » (téléphones, petites machines).
// Choisi d'après l'appareil, forcé par ?qualite=haute|legere. La capture est toujours en haute, sauf ?qualite=legere.
// Le profil léger garde la même scène, la même chronologie et le même hasard (mêmes positions, mêmes couleurs) ; il
// allège la matière : impressions et fibres en demi-définition, pièces sans biseau et à contour moins dense, une seule
// ombre, ni vernis ni transparence physique, pas de post-production (occlusion, halo, flou), 30 images par seconde au
// plus et une résolution adaptée à la cadence.
export function profilQualite(q = params.get('qualite')) {
  if (q === 'haute' || q === 'legere') return q;
  if (CAPTURE) return 'haute';
  const nav = navigator, mem = nav.deviceMemory || 8, coeurs = nav.hardwareConcurrency || 8;
  const mobile = nav.userAgentData?.mobile || /Android|iPhone|iPod|Mobi/i.test(nav.userAgent);
  const tablette = nav.maxTouchPoints > 1 && /Macintosh|iPad|Android/i.test(nav.userAgent);
  if (mobile || tablette) return 'legere';
  // cœurs et mémoire ne suffisent pas sur un ordinateur : Brave, Firefox (résistance au pistage), LibreWolf… annoncent
  // volontairement moins de cœurs (2, ou un nombre tiré au hasard). Une puce graphique puissante l'emporte alors.
  return (mem <= 4 || coeurs <= 4) && !gpuPuissant() ? 'legere' : 'haute';
}
// Apple M…, NVIDIA, Radeon RX / Pro ; Safari ne donne que « Apple GPU » (les iPhone et iPad sont écartés avant)
export function gpuPuissant() {
  try {
    const cv = document.createElement('canvas'), gl = cv.getContext('webgl2') || cv.getContext('webgl');
    if (!gl) return false;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const nom = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /Apple (M\d|GPU)|NVIDIA|GeForce|Quadro|Radeon (RX|Pro)/i.test(nom);
  } catch { return false; }
}
export const QUALITE = profilQualite();
const LEGER = QUALITE === 'legere';

// ================================================================ utilitaires
export function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
let rand = mulberry32(1789);
export const seed = s => { rand = mulberry32(s); };
// construit f() avec un hasard à part : la suite de la scène garde exactement les mêmes tirages (mêmes positions, mêmes couleurs)
export const aPart = (f, graine = 4242) => { const r = rand; rand = mulberry32(graine); try { return f(); } finally { rand = r; } };
export const R = (a = 0, b = 1) => a + (b - a) * rand();
export const pick = arr => arr[Math.floor(rand() * arr.length)];
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, x) => a + (b - a) * x;
export const prog = (t, a, b) => clamp((t - a) / (b - a));
export const smooth = x => x * x * (3 - 2 * x);
export const easeInOut = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
export const easeOut = x => 1 - Math.pow(1 - x, 3);
export const spring = (x, k = 5, w = 11) => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-k * x) * Math.cos(w * x) * (1 - x * x * x);
export const mod = (a, n) => ((a % n) + n) % n;
export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ================================================================ chronologie de la boucle
// À régler dans scene.js avec timeline({...}) AVANT de construire quoi que ce soit.
export const TL = {
  D: 44,
  cover: [0.8, 2.0],       // la couverture bascule en arrière
  flyleaf: [2.3, 3.1],     // la page de titre tourne : la page d'introduction (popupBook({ intro })) se lit jusqu'à l'ouverture
  spread: [3.9, 5.9],      // la double page s'ouvre à 90° : la page du ciel se dresse, le monde sort du pli
  build: [5.6, 14.5],      // le monde se construit (chaque pièce se pose, se plie, se dresse)
  press: [27.0, 30.0],     // la page du sol se relève contre le ciel en pressant le décor : la page de fin apparaît
  read: [29.6, 37.0],      // on lit le texte de la page de fin, debout
  plate: [37.0, 40.0],     // on regarde sa gravure, à plat en dessous
  close: [40.4, 43.0],     // la couverture revient d'un geste en ramassant toutes les pages : livre fermé
  slow: 1.6,               // tempo : le film dure D × slow secondes réelles (toutes les dates de la scène sont étirées d'autant).
                           // 1,6 par défaut : un premier jet écrit « à 36 s » paraît toujours trop pressé. Ne descends pas sous 1,4.
};
// fin du livre, d'après la fin du dernier pressage pe : 7,4 s de lecture, 3 s de gravure, puis la couverture revient
const LECTURE = 7, GRAVURE = 3;   // read [pe − .4, pe + 7], plate [pe + 7, pe + 10], close [pe + 10.4, pe + 13]
export function timeline(o) {
  Object.assign(TL, o);
  if (o.pages) {                  // livre en plusieurs doubles pages : TL.pages = [{ open, build, press, turn }], dates en temps de scène
    const spec = typeof o.pages === 'number' ? Array(o.pages).fill({}) : o.pages, n = spec.length, out = [];
    let s = TL.spread[0];
    spec.forEach((e, k) => {
      e = typeof e === 'number' ? { len: e } : e || {};
      const len = e.len ?? (k ? 24 : 26.1);       // de l'ouverture de la double page à la fin du pressage
      const open = e.open ?? [s, s + 2], build = e.build ?? [open[0] + 1.7, open[0] + 10.6], press = e.press ?? [s + len - 3, s + len];
      const pg = { open, build, press };
      if (k < n - 1) { pg.turn = e.turn ?? [press[1] + 2.4, press[1] + 4.4]; s = pg.turn[1] + .2; }
      out.push(pg);
    });
    TL.pages = out; TL.spread = out[0].open; TL.build = out[0].build; TL.press = out[0].press;
  }
  const pe = pagesTL().at(-1).press[1];
  if (!o.close) {
    // une boucle écrite pour l'ancienne fin courte (timeline({ D: 36 })) la garde : la couverture revient 3,6 s avant D
    if (o.D && o.D < pe + LECTURE + GRAVURE + 4) TL.close = [o.D - 3.6, o.D - 1];
    else TL.close = [pe + LECTURE + GRAVURE + .4, pe + LECTURE + GRAVURE + 3];
  }
  if (!o.D && (o.pages || o.press || o.close)) TL.D = TL.close[1] + 1;
  // lecture puis gravure, entre la fin du pressage et le retour de la couverture (sauf si elles sont données)
  const fin = TL.close[0] - .4, g = clamp((fin - pe) * GRAVURE / (LECTURE + GRAVURE), 0, GRAVURE);
  if (!o.read) TL.read = [pe - .4, fin - g];
  if (!o.plate) TL.plate = [fin - g, fin];
}
// fenêtres de chaque double page ; un livre d'une seule page reprend spread / build / press
export const pagesTL = () => TL.pages || [{ open: TL.spread, build: TL.build, press: TL.press }];
// temps stop-motion (12 i/s) pour pantins et mécanismes
// temps saccadé à 12 i/s, pour les GESTES uniquement (membres, ailes, hélices, vagues, flammes) ;
// jamais pour une trajectoire : un objet qui traverse l'écran par paliers paraît buggé, pas stop-motion
export const step12 = t => { const k = 12 * (TL.slow || 1); return Math.floor(t * k) / k; };   // 12 poses par seconde RÉELLE, quel que soit le tempo
// phase 0..1 d'un phénomène qui fait n cycles entiers par boucle
export const cyc = (t, n = 1) => mod(t / TL.D * n, 1);
// sinus « d'environ rate rad/s », arrondi à un nombre entier de cycles par boucle → raccord parfait
export const osc = (t, rate, ph = 0) => Math.sin(2 * Math.PI * Math.max(1, Math.round(rate * TL.D / (2 * Math.PI))) * t / TL.D + ph);
// apparition d'un élément construit entre a et b : 0 → 1 pendant [a,b], puis 1 jusqu'à la fin de la boucle
// (le repli dans le livre est géré par run() pour tout enfant de `world` : il n'y a rien à défaire à la main).
export const life = (t, a, b) => prog(t, a, b);
// déroulé de l'action pendant l'événement : images-clés [[t, valeur]] (nombre ou tableau), lissées,
// valeur tenue avant la première et après la dernière clé (la page qui se referme s'occupe de la remise à zéro)
export function track(keys, ease = smooth) {
  return t => {
    if (t <= keys[0][0]) return keys[0][1];
    let i = 0; while (i < keys.length - 1 && keys[i + 1][0] <= t) i++;
    if (i === keys.length - 1) return keys[i][1];
    const [ta, va] = keys[i], [tb, vb] = keys[i + 1], u = ease(prog(t, ta, tb));
    return Array.isArray(va) ? va.map((v, k) => lerp(v, vb[k], u)) : lerp(va, vb, u);
  };
}

// ================================================================ matière et lumière : retouches des shaders de three
// Faites sur les morceaux communs (ShaderChunk), donc valables pour TOUS les matériaux, ceux des scènes compris :
//  1. ambiance : l'environnement (scene.environment, une petite pièce d'atelier) donne la forme de la lumière indirecte,
//     la lumière hémisphérique (LOOK.hemi, LOOK.hemiI) donne sa teinte et sa force : une nuit violette reste violette ;
//  2. papier translucide : une carte mince éclairée par-derrière laisse passer une partie de la lumière, teintée ;
//  3. ombres (haute) : pénombre variable, nette au contact et douce au loin, et une seconde carte d'ombre recadrée sur
//     ce que voit la caméra (lumière « near ») : les ombres restent fines dans un gros plan au ras du papier ;
//  4. haute : l'alpha des pièces opaques porte la clarté du papier, dont la lumière rebondie a besoin (voir ScenePass).
function retoucher(nom, ...paires) {
  for (const [a, b] of paires) {
    if (!THREE.ShaderChunk[nom].includes(a)) throw new Error(`shader ${nom} : passage introuvable (three a changé de version ?)`);
    THREE.ShaderChunk[nom] = THREE.ShaderChunk[nom].replace(a, b);
  }
}
const HEMI_REF = .38;       // LOOK.hemiI par défaut : l'environnement y a sa force nominale
retoucher('lights_fragment_maps',
  ['iblIrradiance += getIBLIrradiance( geometryNormal );', 'iblIrradiance += getIBLIrradiance( geometryNormal ) * pwTeinte();'],
  ['radiance += iblRadiance;', 'radiance += iblRadiance * pwTeinte();'],
  ['clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );', 'clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness ) * pwTeinte();']);
THREE.ShaderChunk.lights_pars_begin += `
  vec3 pwTeinte() {
    #if NUM_HEMI_LIGHTS > 0
      return hemisphereLights[ 0 ].skyColor * ${(1 / HEMI_REF).toFixed(4)};
    #else
      return vec3( 1. );
    #endif
  }`;
// la lumière reçue au dos : le point est à l'ombre de sa propre carte, on compare donc l'ombre un peu plus haut vers la
// lumière (épaisseur de papier, 14 mm) ; derrière un livre ou un mur épais, il reste noir
const TRANSLUCIDE = .3;
retoucher('lights_fragment_begin', [`getDirectionalLightInfo( directionalLight, directLight );`, `getDirectionalLightInfo( directionalLight, directLight );
    pwDos = saturate( - dot( geometryNormal, directLight.direction ) ); pwMince = 0.;`],
  ['DirectionalLight directionalLight;', 'DirectionalLight directionalLight;\n\tfloat pwDos, pwMince;'],
  [`directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;`,
   LEGER ? `if ( receiveShadow ) directLight.color *= getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias - step( .001, pwDos ) * .00042, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] );
    pwMince = 1.;` : `#if UNROLLED_LOOP_INDEX == 0 && NUM_DIR_LIGHT_SHADOWS > 1
      if ( receiveShadow ) directLight.color *= pwOmbreJour( step( .001, pwDos ) * .00042 );
      pwMince = 1.;
    #endif`],
  // la boucle des lumières du jour est la seule qui appelle getDirectionalLightInfo : on complète son RE_Direct
);
{
  const C = THREE.ShaderChunk, k = C.lights_fragment_begin.indexOf('pwMince = 0.'), fin = 'geometryClearcoatNormal, material, reflectedLight );', e = C.lights_fragment_begin.indexOf(fin, k) + fin.length;
  C.lights_fragment_begin = C.lights_fragment_begin.slice(0, e) + `
    #ifdef STANDARD
      reflectedLight.directDiffuse += pwMince * pwDos * ${TRANSLUCIDE.toFixed(2)} * directLight.color * material.diffuseColor * ( .35 + .65 * material.diffuseColor ) * RECIPROCAL_PI;
    #endif` + C.lights_fragment_begin.slice(e);
}
if (!LEGER) {
  const [NB, NF] = CAPTURE ? [16, 32] : [8, 14];      // lectures : recherche des obstacles, puis filtre
  // shadow.radius porte ici le rayon de la source : pour le jour, demi-pénombre en UV par unité de profondeur ; négatif
  // (projecteur, profondeur non linéaire) : rayon fixe en UV
  const C = THREE.ShaderChunk, ombres = C.shadowmap_pars_fragment, k = ombres.lastIndexOf('float getShadow( sampler2D shadowMap'), corps = ombres.indexOf('{', k) + 1, fin = 'return mix( 1.0, shadow, shadowIntensity );';
  if (k < 0) throw new Error('shader des ombres : passage introuvable (three a changé de version ?)');
  C.shadowmap_pars_fragment = ombres.slice(0, k) + `
    float pwPhase = 0.;
    float pwBruit( vec2 p ) { return fract( 52.9829189 * fract( dot( p, vec2( .06711056, .00583715 ) ) ) ); }
    vec2 pwDisque( int i, float n, float phi ) { float r = sqrt( ( float( i ) + .5 ) / n ), a = float( i ) * 2.399963229728653 + phi; return vec2( cos( a ), sin( a ) ) * r; }
    float pwOmbre( sampler2D carte, vec3 c, vec3 dx, vec3 dy, float biais, float rayon ) {
      if ( c.x < 0. || c.x > 1. || c.y < 0. || c.y > 1. || c.z > 1. ) return 1.;
      float det = dx.x * dy.y - dx.y * dy.x;             // pente de la surface vue de la lumière : pas de fausse ombre sous un filtre large
      vec2 pente = abs( det ) > 1e-12 ? vec2( dy.y * dx.z - dx.y * dy.z, dx.x * dy.z - dy.x * dx.z ) / det : vec2( 0. );
      pente = clamp( pente, vec2( -1.2 ), vec2( 1.2 ) );
      float z = c.z + biais, phi = ( pwBruit( gl_FragCoord.xy ) + pwPhase ) * 6.2831853, r = - rayon;
      if ( rayon > 0. ) {
        float cherche = rayon * .055, somme = 0., n = 0.;
        for ( int i = 0; i < ${NB}; i ++ ) { vec2 o = pwDisque( i, ${NB}., phi ); o *= length( o ) * cherche; float d = textureLod( carte, c.xy + o, 0. ).r; if ( d < z + dot( o, pente ) ) { somme += d; n ++; } }
        if ( n < .5 ) return 1.;
        r = clamp( ( z - somme / n ) * rayon, rayon * .0004, cherche );
      }
      float s = 0.;
      for ( int i = 0; i < ${NF}; i ++ ) { vec2 o = pwDisque( i, ${NF}., phi ) * r; s += step( z + dot( o, pente ), textureLod( carte, c.xy + o, 0. ).r ); }
      return s / ${NF}.;
    }
    #if NUM_DIR_LIGHT_SHADOWS > 1
    float pwOmbreJour( float epaisseur ) {
      vec3 a = vDirectionalShadowCoord[ 0 ].xyz, b = vDirectionalShadowCoord[ 1 ].xyz;
      pwPhase = directionalLightShadows[ 1 ].shadowIntensity;      // prise de vue : le bruit tourne à chaque échantillon et s'annule
      vec3 ax = dFdx( a ), ay = dFdy( a ), bx = dFdx( b ), by = dFdy( b );
      vec2 e = min( b.xy, 1. - b.xy ); float pres = smoothstep( .0, .04, min( e.x, e.y ) ), s = 1.;
      if ( pres < 1. ) s = pwOmbre( directionalShadowMap[ 0 ], a, ax, ay, directionalLightShadows[ 0 ].shadowBias - epaisseur, directionalLightShadows[ 0 ].shadowRadius );
      if ( pres > 0. ) s = mix( s, pwOmbre( directionalShadowMap[ 1 ], b, bx, by, directionalLightShadows[ 1 ].shadowBias - epaisseur, directionalLightShadows[ 1 ].shadowRadius ), pres );
      return s;
    }
    #endif
` + ombres.slice(k, corps) + `
      shadowCoord.xyz /= shadowCoord.w;
      float shadow = pwOmbre( shadowMap, shadowCoord.xyz, dFdx( shadowCoord.xyz ), dFdy( shadowCoord.xyz ), shadowBias, shadowRadius );
      ` + ombres.slice(ombres.indexOf(fin, k));
  retoucher('opaque_fragment', ['diffuseColor.a = 1.0;', 'diffuseColor.a = clamp( max( diffuseColor.r, max( diffuseColor.g, diffuseColor.b ) ), .02, 1. );']);
}

// ================================================================ rendu
// léger : pas de post-production, donc l'anticrénelage natif (MSAA du tampon d'affichage, presque gratuit sur un GPU de
// téléphone) ; le tampon n'est conservé que pour la capture (toDataURL), le garder coûte une copie par image
export const renderer = new THREE.WebGLRenderer({ antialias: LEGER, preserveDrawingBuffer: !LEGER || CAPTURE, powerPreference: 'high-performance' });
renderer.setPixelRatio(CAPTURE ? 1 : Math.min(devicePixelRatio, LEGER ? 1 : 1.5));
renderer.setSize(W, H, !CAPTURE);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = LEGER ? THREE.PCFShadowMap : THREE.BasicShadowMap;   // haute : profondeur brute, filtrée par pwOmbre
if (LEGER && !CAPTURE) renderer.shadowMap.autoUpdate = false;     // léger : ombres recalculées seulement quand le temps avance (voir renderAt)
renderer.toneMapping = THREE.NeutralToneMapping;
document.body.appendChild(renderer.domElement);

export const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000000);
export const camera = new THREE.PerspectiveCamera(34, W / H, 0.07, 60);   // near assez loin : précision de profondeur pour les pièces fines superposées
export let world = new THREE.Group(); scene.add(world);
// ---- doubles pages : chaque page a son monde, ses couches de sol, ses obstacles et son ciel. page(n) les rend courants
// pendant la construction ; chaque animation (onUpdate) se rejoue ensuite dans le contexte de la page qui l'a créée.
export const PAGES = [{ world, hill: null, block: null, skyMat: null, y: 0 }];
let curPage = 0;

// ================================================================ l'atelier autour du livre
// Environnement (lumière indirecte et reflets) : une grande boîte à lumière du côté du soleil, un mur clair en face, un
// plafond doux, un sol sombre et chaud. Neutre : c'est la lumière hémisphérique qui la teinte (pwTeinte).
{
  const S = new THREE.Scene(), pano = (w, h, k, p, col = 0xffffff) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); S.add(m); };
  const dome = new THREE.Mesh(new THREE.SphereGeometry(20, 32, 24), new THREE.ShaderMaterial({ side: THREE.BackSide,
    vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec3 d; void main(){ float h=normalize(d).y; vec3 c=mix(vec3(.20,.17,.14),vec3(.30,.32,.35),smoothstep(-.1,.5,h)); c=mix(c,vec3(.10,.075,.055),smoothstep(.05,-.5,h)); gl_FragColor=vec4(c,1.); }' }));
  S.add(dome);
  pano(9, 6, 3.2, [-9, 9, 8]); pano(5, 9, .8, [12, 4, 3], 0xdfe8ff); pano(12, 2, 1.1, [2, 7, -12], 0xe8efff); pano(1.2, 5, 4, [6, 7, 9]);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(S, .02).texture; scene.environmentIntensity = .8; pm.dispose();
}
// Fond : la pénombre d'un atelier, floue, à la teinte de LOOK.bg : un mur qu'une lampe éclaire doucement à gauche, des
// étagères à peine devinées, quelques lueurs hors foyer. Éteint quand le livre est fermé, il monte avec le jour.
const FOND_GLSL = `
  uniform vec3 fond; uniform float lueur;
  vec3 atelier( vec3 d ) {
    float a = atan( d.x, - d.z ), h = d.y;
    float lampe = exp( - 1.6 * ( ( a + .75 ) * ( a + .75 ) + ( h - .28 ) * ( h - .28 ) * 3. ) ), droite = exp( - 2.2 * ( ( a - 1.15 ) * ( a - 1.15 ) + ( h - .2 ) * ( h - .2 ) * 4. ) );
    vec3 c = vec3( .016, .0105, .0075 ) + fond * ( 2.2 + 4. * smoothstep( .75, -.05, h ) );
    float et = smoothstep( .02, .05, abs( fract( h * 5.5 + .2 ) - .5 ) ) ;                                      // tablettes
    c *= mix( 1., .82 + .18 * et, smoothstep( .02, .12, h ) * smoothstep( .75, .4, h ) );
    // lampes et bibelots de l'atelier, hors du plan de netteté : des disques de lumière
    for ( int i = 0; i < 26; i ++ ) { float k = float( i ), u = fract( k * .618 + .13 ), v = fract( k * .7549 + .4 ), f = fract( k * .5698 );
      vec2 q = vec2( ( a - mix( -1.5, 1.5, u ) ) * cos( h ), h - mix( -.02, .36, v ) ); float r = length( q ) / mix( .012, .034, f );
      c += mix( vec3( .34, .16, .05 ), vec3( .10, .14, .2 ), step( .72, fract( k * .382 ) ) ) * mix( .15, 1., f * f ) * smoothstep( 1., .84, r ) * ( .5 + .5 * smoothstep( .3, .95, r ) ); }
    c += ( fond * 4. + vec3( .03, .016, .007 ) ) * lampe + ( fond * 3. + vec3( .012, .017, .026 ) ) * droite;
    return c * lueur;
  }`;
const FOND = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { fond: { value: new THREE.Color(0x14100d) }, lueur: { value: 0 } },
  vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1. ); }',
  fragmentShader: `varying vec3 d; ${FOND_GLSL}
    float grain( vec2 p ) { return fract( sin( dot( p, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ); }
    void main() { gl_FragColor = vec4( atelier( normalize( d ) ) + ( grain( gl_FragCoord.xy ) - .5 ) * .0025, 1. );${LEGER ? '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>' : ''} }` });
{ const m = new THREE.Mesh(new THREE.SphereGeometry(45, 48, 32), FOND); m.userData.noShadow = true; m.userData.noContact = true; m.userData.noZCheck = true; m.renderOrder = -10; m.name = 'fond'; scene.add(m); }
// ================================================================ textures de papier procédurales
// léger : 512 px au lieu de 1024 (quatre fois moins de mémoire et de calcul au démarrage), fibres à la même taille sur
// le papier : deux fois plus courtes en pixels, quatre fois moins nombreuses
function makePaperTextures(S = LEGER ? 512 : 1024) {
  const rnd = mulberry32(99), k = S / 1024;
  const h = new Float32Array(S * S);
  for (const [cells, amp] of [[6, .45], [24, .25], [96, .14], [384, .08]]) {
    const g = new Float32Array(cells * cells).map(() => rnd());
    for (let y = 0; y < S; y++) {
      const fy = y / S * cells, iy = Math.floor(fy), ty = smooth(fy - iy);
      for (let x = 0; x < S; x++) {
        const fx = x / S * cells, ix = Math.floor(fx), tx = smooth(fx - ix);
        const a = g[(iy % cells) * cells + ix % cells], b = g[(iy % cells) * cells + (ix + 1) % cells];
        const c = g[((iy + 1) % cells) * cells + ix % cells], d = g[((iy + 1) % cells) * cells + (ix + 1) % cells];
        h[y * S + x] += amp * lerp(lerp(a, b, tx), lerp(c, d, tx), ty);
      }
    }
  }
  // fibres tracées sur un canvas, tuilées sans couture
  const fc = document.createElement('canvas'); fc.width = fc.height = S;
  const cx = fc.getContext('2d', { willReadFrequently: true });
  cx.fillStyle = '#808080'; cx.fillRect(0, 0, S, S); cx.lineCap = 'round';
  for (let i = 0, nf = Math.round(9000 * k * k); i < nf; i++) {
    const x0 = rnd() * S, y0 = rnd() * S, ang = rnd() * Math.PI * 2, len = (8 + rnd() * 55) * k;
    const bend = (rnd() - .5) * len * .8, x1 = x0 + Math.cos(ang) * len, y1 = y0 + Math.sin(ang) * len;
    const mx = (x0 + x1) / 2 - Math.sin(ang) * bend, my = (y0 + y1) / 2 + Math.cos(ang) * bend;
    cx.strokeStyle = rnd() < .55 ? `rgba(255,255,255,${.05 + rnd() * .12})` : `rgba(0,0,0,${.04 + rnd() * .09})`;
    cx.lineWidth = Math.max(.5, (.5 + rnd() * 1.3) * k);
    const bx0 = Math.min(x0, x1, mx) - 2, bx1 = Math.max(x0, x1, mx) + 2, by0 = Math.min(y0, y1, my) - 2, by1 = Math.max(y0, y1, my) + 2;
    for (let ox = -S; ox <= S; ox += S) for (let oy = -S; oy <= S; oy += S) { if (bx1 + ox < 0 || bx0 + ox > S || by1 + oy < 0 || by0 + oy > S) continue; cx.beginPath(); cx.moveTo(x0 + ox, y0 + oy); cx.quadraticCurveTo(mx + ox, my + oy, x1 + ox, y1 + oy); cx.stroke(); }
  }
  const fd = cx.getImageData(0, 0, S, S).data;
  for (let i = 0; i < S * S; i++) h[i] += (fd[i * 4] - 128) / 128 * .55 + (rnd() - .5) * .05;
  let mn = 1e9, mx = -1e9; for (const v of h) { mn = Math.min(mn, v); mx = Math.max(mx, v); }
  for (let i = 0; i < S * S; i++) h[i] = (h[i] - mn) / (mx - mn);
  // fibres de couleur prises dans la feuille (alpha de la carte de relief ; 128 : rien)
  cx.fillStyle = '#808080'; cx.fillRect(0, 0, S, S);
  for (let i = 0; i < 520 * k; i++) {
    const x = rnd() * S, y = rnd() * S, a = rnd() * 6.283, l = (6 + rnd() * 26) * k, b = a + (rnd() - .5) * 1.8, sombre = rnd() < .55, c = sombre ? 0 : 255;
    cx.strokeStyle = `rgba(${c},${c},${c},${.25 + rnd() * .5})`; cx.lineWidth = (.6 + rnd() * .9) * Math.max(k, .8);
    for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { if (x + ox < -40 || x + ox > S + 40 || y + oy < -40 || y + oy > S + 40) continue; cx.beginPath(); cx.moveTo(x + ox, y + oy); cx.quadraticCurveTo(x + ox + Math.cos(a) * l * .5, y + oy + Math.sin(a) * l * .5, x + ox + Math.cos(b) * l, y + oy + Math.sin(b) * l); cx.stroke(); }
  }
  const fil = cx.getImageData(0, 0, S, S).data;
  const nData = new Uint8Array(S * S * 4), aData = new Uint8Array(S * S * 4), str = 3.2 * (k < 1 ? .7 : 1);   // pixels deux fois plus grands : pente adoucie
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = y * S + x;
    const l = h[y * S + (x + S - 1) % S], r = h[y * S + (x + 1) % S], u = h[((y + S - 1) % S) * S + x], d = h[((y + 1) % S) * S + x];
    const nx = (l - r) * str, ny = (u - d) * str, n = Math.hypot(nx, ny, 1);
    nData[i * 4] = (nx / n * .5 + .5) * 255; nData[i * 4 + 1] = (ny / n * .5 + .5) * 255; nData[i * 4 + 2] = (1 / n * .5 + .5) * 255; nData[i * 4 + 3] = fil[i * 4];
    let a = .86 + .14 * h[i]; if (rnd() < .0006) a *= .75;           // petites inclusions
    const v = clamp(a) * 255; aData[i * 4] = v; aData[i * 4 + 1] = v * .995; aData[i * 4 + 2] = v * .985; aData[i * 4 + 3] = 255;
  }
  const mk = (data, srgb) => {
    const t = new THREE.DataTexture(data, S, S, THREE.RGBAFormat);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(.9, .9);
    t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true;
    t.anisotropy = ANISO; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t;
  };
  const ac = document.createElement('canvas'); ac.width = ac.height = S;
  ac.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(aData.buffer), S, S), 0, 0);
  return { albedo: mk(aData, true), normal: mk(nData, false), albedoCanvas: ac };
}
const ANISO = LEGER ? 2 : 8;
export const TEX = makePaperTextures();

const matCache = new Map();
// papier mat à fibres ; o = propriétés MeshPhysicalMaterial (emissive, flatShading…)
export function paperMat(color, o = {}) {
  const key = color + JSON.stringify(o);
  if (matCache.has(key)) return matCache.get(key);
  const m = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(color), map: TEX.albedo, normalMap: TEX.normal, normalScale: new THREE.Vector2(.8, .8),
    roughness: .9, metalness: 0, sheen: .35, sheenRoughness: .7, sheenColor: new THREE.Color(0xfff6e8),
    side: THREE.DoubleSide, ...o,
  });
  paperDetail(m); m.userData.paper = !o.flatShading && !o.emissive && !o.vertexColors;
  matCache.set(key, m); return m;
}
// grain du papier à deux échelles : la texture de base (fibres longues, ondulations) + une seconde lecture 5,3× plus fine
// (dent du papier, fibres courtes) qui garde du détail en très gros plan, et une marbrure basse fréquence de la teinte
// léger : deux lectures au lieu de quatre (la dent fine de la teinte, les ondulations du relief)
export function paperDetail(m) {
  m.customProgramCacheKey = () => LEGER ? 'paper-detail-l' : 'paper-detail';
  m.onBeforeCompile = LEGER ? sh => {
    sh.fragmentShader = sh.fragmentShader
      .replace('vec4 sampledDiffuseColor = texture2D( map, vMapUv );',
        `vec4 sampledDiffuseColor = texture2D( map, vMapUv );
        sampledDiffuseColor.rgb *= .62 + .4 * texture2D( map, vMapUv * 5.3 + vec2( .37, .11 ) ).r;`)
      .replace('vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;',
        `vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
        vec3 mapM = texture2D( normalMap, vNormalMapUv * .23 + vec2( .13, .51 ) ).xyz * 2.0 - 1.0;
        mapN = vec3( mapN.xy + mapM.xy * 1.6, mapN.z );`);
  } : sh => {
    sh.fragmentShader = sh.fragmentShader
      .replace('vec4 sampledDiffuseColor = texture2D( map, vMapUv );',
        `vec4 sampledDiffuseColor = texture2D( map, vMapUv );
        float pdBrosse = texture2D( map, mat2( .86, .5, -.5, .86 ) * vMapUv * vec2( .85, .075 ) ).r, pdNuage = texture2D( map, vMapUv * .043 + vec2( .21, .64 ) ).r, pdFil = texture2D( normalMap, vMapUv * 1.31 ).a;
        float pdFine = texture2D( map, vMapUv * 5.3 + vec2( .37, .11 ) ).r;
        float pdMacro = texture2D( map, vMapUv * .21 + vec2( .7, .3 ) ).r;
        sampledDiffuseColor.rgb *= ( .62 + .4 * pdFine ) * ( .9 + .12 * pdMacro );
        // gouache passée à la brosse sur la feuille : traînées, réserves plus chaudes ou plus froides, fibres prises dans la pâte
        sampledDiffuseColor.rgb *= ( 1. + ( pdBrosse - .85 ) * 2. + ( pdNuage - .85 ) * 3.2 ) * mix( vec3( 1.035, 1., .955 ), vec3( .97, 1.002, 1.04 ), smoothstep( .79, .89, pdNuage ) ) * ( 1. + ( pdFil - .5 ) * .5 );`)
      .replace('vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;',
        `vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
        vec3 mapD = texture2D( normalMap, vNormalMapUv * 5.3 + vec2( .37, .11 ) ).xyz * 2.0 - 1.0;
        vec3 mapM = texture2D( normalMap, vNormalMapUv * .23 + vec2( .13, .51 ) ).xyz * 2.0 - 1.0;
        mapN = vec3( mapN.xy + mapD.xy * .85 + mapM.xy * 1.6, mapN.z );`);
  };
  return m;
}
// ---- cuisson : fusionne les pièces de papier STATIQUES d'un assemblage en un seul objet (couleur de chaque pièce
// et de sa tranche gardée par sommet). Même rendu, un seul appel de dessin au lieu de dizaines : indispensable dès
// qu'une maquette compte des centaines de pièces. skip = sous-groupes animés à laisser tels quels (bras, charnières…).
let BAKED = null;
export function bake(root, { skip = [], metal = 0, force = false } = {}) {
  if (!force) {      // une scène qui soude un morceau de pantin : finirPantin s'en chargera, une fois les pièces mises en volume
    for (let q = root; q; q = q.parent) if (q.userData.pantin) { if (!q.userData.pantin.fini) { if (skip.length) root.userData.garde = skip; return null; } break; }
    root.traverse(q => { if (q.userData.pantin && !q.userData.pantin.fini) finirPantin(q.userData.pantin); });
  }
  if (ORIGINE) return null;
  BAKED = BAKED || paperMat('#ffffff', { vertexColors: true });
  const bakedMat = metal ? foilMat('#ffffff', { vertexColors: true, metal }) : BAKED;
  root.updateMatrixWorld(true);
  const inv = root.matrixWorld.clone().invert(), geos = [], drop = [], skipSet = new Set(skip), rel = new THREE.Matrix4();
  const walk = o => {
    for (const c of o.children) {
      if (skipSet.has(c) || c.userData.outil && !root.userData.outil) continue;      // un outil tenu coulisse dans la main : jamais soudé au bras
      if (c.isMesh && c.visible) {
        const mats = Array.isArray(c.material) ? c.material : [c.material];
        if (mats.every(m => m.userData.paper || (metal && m.userData.foil))) {
          const g = c.geometry.index ? c.geometry.toNonIndexed() : c.geometry.clone(), n = g.attributes.position.count, col = new Float32Array(n * 3);
          const grs = g.groups.length ? g.groups : [{ start: 0, count: n, materialIndex: 0 }];
          for (const gr of grs) { const cc = (mats[gr.materialIndex || 0] || mats[0]).color; for (let i = gr.start; i < Math.min(n, gr.start + gr.count); i++) { col[i * 3] = cc.r; col[i * 3 + 1] = cc.g; col[i * 3 + 2] = cc.b; } }
          for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
          if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(n * 2), 2));
          g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.clearGroups();
          g.applyMatrix4(rel.multiplyMatrices(inv, c.matrixWorld)); geos.push(g); drop.push(c);
          continue;
        }
      }
      walk(c);
    }
  };
  walk(root);
  if (geos.length < 2) return null;
  // retrait groupé par parent (remove() un par un recherche et décale le tableau des enfants à chaque fois)
  const parents = new Map(); for (const o of drop) { const p = o.parent; (parents.get(p) || parents.set(p, new Set()).get(p)).add(o); }
  for (const [p, out] of parents) { const keep = p.children.filter(c => !out.has(c)); p.children.length = 0; for (const c of keep) p.children.push(c); for (const o of out) { o.parent = null; o.dispatchEvent({ type: 'removed' }); p.dispatchEvent({ type: 'childremoved', child: o }); } }
  const m = new THREE.Mesh(souder(mergeGeometries(geos)), bakedMat); m.castShadow = m.receiveShadow = true; m.userData.soude = true; root.add(m);
  return m;
}
// soudure exacte : les sommets identiques au bit près (position, normale, uv, couleur) n'en font plus qu'un, et la
// géométrie devient indexée. Les triangles, leur ordre et chaque valeur restent les mêmes : rendu identique, mais deux
// à trois fois moins de mémoire et de sommets à transformer (les faces d'une pièce partagent leurs sommets).
function souder(g) {
  if (g.index) return g;
  const noms = Object.keys(g.attributes), A = noms.map(k => g.attributes[k]);
  if (A.some(a => a.isInterleavedBufferAttribute || !(a.array instanceof Float32Array))) return g;
  const V = A.map(a => new Uint32Array(a.array.buffer, a.array.byteOffset, a.array.length)), S = A.map(a => a.itemSize);
  const n = g.attributes.position.count; let cap = 1; while (cap < n * 2) cap <<= 1;
  const table = new Int32Array(cap).fill(-1), remap = new Uint32Array(n), first = new Uint32Array(n); let u = 0;
  for (let i = 0; i < n; i++) {
    let h = 2166136261;
    for (let a = 0; a < V.length; a++) { const v = V[a], s = S[a], o = i * s; for (let k = 0; k < s; k++) h = Math.imul(h ^ v[o + k], 16777619); }
    for (let slot = (h ^ h >>> 15) & (cap - 1); ; slot = (slot + 1) & (cap - 1)) {
      const j = table[slot];
      if (j < 0) { table[slot] = i; remap[i] = u; first[u++] = i; break; }
      let same = true;
      for (let a = 0; a < V.length && same; a++) { const v = V[a], s = S[a], oi = i * s, oj = j * s; for (let k = 0; k < s; k++) if (v[oi + k] !== v[oj + k]) { same = false; break; } }
      if (same) { remap[i] = remap[j]; break; }
    }
  }
  if (u > n * .85) return g;
  const out = new THREE.BufferGeometry();
  A.forEach((a, ai) => {
    const s = S[ai], src = a.array, dst = new Float32Array(u * s);
    for (let k = 0; k < u; k++) { const o = first[k] * s, d = k * s; for (let c = 0; c < s; c++) dst[d + c] = src[o + c]; }
    out.setAttribute(noms[ai], new THREE.BufferAttribute(dst, s, a.normalized));
  });
  out.setIndex(new THREE.BufferAttribute(u < 65536 ? Uint16Array.from(remap) : remap, 1));
  for (const gr of g.groups) out.addGroup(gr.start, gr.count, gr.materialIndex);
  return out;
}
// tranche du carton : plus claire (âme blanche)
export function edgeMat(color) { return paperMat('#' + new THREE.Color(color).lerp(new THREE.Color('#fffaf0'), .35).getHexString(), { normalScale: new THREE.Vector2(.2, .2) }); }
export const shade = (hex, k) => '#' + new THREE.Color(hex).multiplyScalar(k).getHexString();
export const jitter = (hex, amt = .05) => '#' + new THREE.Color(hex).offsetHSL(R(-amt, amt) * .2, R(-amt, amt), R(-amt, amt)).getHexString();
export const bradMat = new THREE.MeshStandardMaterial({ color: 0xd4ad55, metalness: .85, roughness: .3 });
// papier métallisé (feuille d'or, d'argent, papier aluminium froissé) : reflète une petite pièce d'atelier
let ENV = null;
export function foilMat(color, { metal = .6, rough = .38, vertexColors = false } = {}) {
  const key = 'foil' + color + metal + rough + vertexColors;
  if (matCache.has(key)) return matCache.get(key);
  if (!ENV) { const pm = new THREE.PMREMGenerator(renderer); ENV = pm.fromScene(new RoomEnvironment(), .04).texture; }
  const m = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(color), map: TEX.albedo, normalMap: TEX.normal, normalScale: new THREE.Vector2(.45, .45),
    roughness: rough, metalness: metal, envMap: ENV, envMapIntensity: .55, side: THREE.DoubleSide, vertexColors });
  paperDetail(m); m.userData.foil = !vertexColors;
  matCache.set(key, m); return m;
}
export const glowMats = [];      // matériaux émissifs (fenêtres, lanternes) : allumés via LOOK.glow
export const glowMat = (color = 0xffa850) => { const m = new THREE.MeshStandardMaterial({ color: 0x2b2633, emissive: new THREE.Color(color), emissiveIntensity: 0, roughness: .9 }); glowMats.push(m); return m; };

// ================================================================ pièces de papier
export const G = .024;           // niveau du sol : dessus de la pièce de sol collée sur la page (la page est en y = 0)
// ---- découpe à la main : chaque contour est rééchantillonné (pas de longs segments droits parfaits) et légèrement
// ondulé, comme un tracé au scalpel ; CUT.amp règle l'irrégularité (0 = découpe laser), CUT.torn = bord déchiré.
export const CUT = { amp: 1 };
function resample(pts, step) {
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length], L = a.distanceTo(b), n = Math.max(1, Math.ceil(L / step));
    for (let k = 0; k < n; k++) out.push(new THREE.Vector2(lerp(a.x, b.x, k / n), lerp(a.y, b.y, k / n)));
  }
  return out;
}
// décale chaque point le long de la normale du contour : amp × bruit (basse fréquence + grain), en préservant les angles vifs
function wobble(pts, amp, { torn = false } = {}) {
  if (amp <= 0 || pts.length < 3) return pts;
  const n = pts.length, ph1 = R(0, 99), ph2 = R(0, 99), out = []; let sLen = 0;
  for (let i = 0; i < n; i++) {
    const p = pts[i], a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n];
    const t1 = p.clone().sub(a).normalize(), t2 = b.clone().sub(p).normalize();
    if (i) sLen += p.distanceTo(a);
    if (t1.dot(t2) < .55) { out.push(p.clone()); continue; }                      // angle vif : on ne l'arrondit pas
    const tg = t1.add(t2).normalize(), nrm = new THREE.Vector2(tg.y, -tg.x);
    const lo = Math.sin(sLen * 23 + ph1) * .5 + Math.sin(sLen * 61 + ph2) * .3;
    const hi = torn ? (Math.sin(sLen * 410 + ph2) * .45 + (R() - .5) * .9) : (R() - .5) * .35;
    out.push(p.clone().addScaledVector(nrm, amp * (lo + hi)));
  }
  return out;
}
const bbDiag = pts => { const b = new THREE.Box2().setFromPoints(pts); return b.max.distanceTo(b.min); };
export function handCut(shape, { amp = CUT.amp, torn = false, segs = 18 } = {}) {
  if (shape.userData?.exact) return shape;
  const ex = shape.extractPoints(segs), size = bbDiag(ex.shape);
  const a = amp * (torn ? Math.min(.0035, size * .012) : Math.min(.0009, size * .0055)), step = torn ? Math.min(.006, Math.max(.0025, size / 60)) : Math.max(.004, Math.min(.03, size / 14));
  const aa = torn ? Math.min(a, step * .3) : a;           // jamais plus que le pas : un contour qui se recoupe se triangule mal
  const fix = pts => { const rs = resample(pts, step), w = wobble(rs, aa, { torn }); return LEGER && !torn ? clairsemer(rs, w) : w; };
  const sh = new THREE.Shape(fix(ex.shape));
  ex.holes.forEach(h => sh.holes.push(new THREE.Path(fix(h))));
  return sh;
}
// léger : un point sur deux du contour découpé (les angles vifs sont gardés). Le tracé est d'abord calculé en entier,
// pour consommer le même hasard qu'en qualité haute : la suite de la scène reste identique.
function clairsemer(rs, w) {
  const n = rs.length; if (n < 12 || w.length !== n) return w;
  const out = [], t1 = new THREE.Vector2(), t2 = new THREE.Vector2();
  for (let i = 0; i < n; i++) {
    if (i % 2 === 0) { out.push(w[i]); continue; }
    t1.subVectors(rs[i], rs[(i - 1 + n) % n]).normalize(); t2.subVectors(rs[(i + 1) % n], rs[i]).normalize();
    if (t1.dot(t2) < .97) out.push(w[i]);
  }
  return out;
}
// normales de la tranche lissées entre facettes voisines (< 50°) : une courbe découpée reste une courbe, pas un polygone
const _sides = new Map();
// (chemin chaud : appelée pour chaque pièce. Sommets repérés au 1/100 000 près par une clé entière, calculée une fois)
const _q = v => { const r = Math.round(v * 1e5); return r === 0 ? 0 : r; };
function smoothSides(g) {
  const pos = g.attributes.position, nor = g.attributes.normal, P = pos.array, n = pos.count, side = new Uint8Array(n);
  for (const gr of g.groups) if (gr.materialIndex === 1) side.fill(1, gr.start, Math.min(n, gr.start + gr.count));
  const fn = new Array(n), keys = new Array(n); _sides.clear();
  for (let i = 0; i < n; i += 3) {
    if (!side[i]) continue;
    const a = 3 * i, ux = P[a + 3] - P[a], uy = P[a + 4] - P[a + 1], uz = P[a + 5] - P[a + 2], wx = P[a + 6] - P[a], wy = P[a + 7] - P[a + 1], wz = P[a + 8] - P[a + 2];
    const f = new THREE.Vector3(uy * wz - uz * wy, uz * wx - ux * wz, ux * wy - uy * wx); if (f.lengthSq() < 1e-14) continue; f.normalize();
    for (let k = 0; k < 3; k++) {
      const j = i + k, b = 3 * j, k1 = (_q(P[b]) + 8388608) * 16777216 + _q(P[b + 1]) + 8388608, k2 = _q(P[b + 2]); fn[j] = f;
      let m = _sides.get(k1); if (!m) _sides.set(k1, m = new Map());
      let l = m.get(k2); if (!l) m.set(k2, l = []); l.push(f); keys[j] = l;
    }
  }
  const N = nor.array;
  for (let i = 0; i < n; i++) {
    const f = fn[i]; if (!f) continue; let x = 0, y = 0, z = 0;
    for (const o of keys[i]) if (o.x * f.x + o.y * f.y + o.z * f.z > .64) { x += o.x; y += o.y; z += o.z; }
    const L = Math.hypot(x, y, z) || 1; N[3 * i] = x / L; N[3 * i + 1] = y / L; N[3 * i + 2] = z / L;
  }
  nor.needsUpdate = true;
}
// géométrie de pièce : découpe à la main + léger biseau (la tranche accroche la lumière comme un vrai bord de carton)
function pieceGeo(shape, thick, segs, { cut = true, torn = false } = {}) {
  const sh = cut ? handCut(shape, { torn, segs }) : shape;
  const bev = thick >= .004 && !torn && !LEGER ? Math.min(thick * .22, .0011) : 0;   // léger : pas de biseau (5 fois moins de tranche)
  const g = new THREE.ExtrudeGeometry(sh, bev ? { depth: thick - 2 * bev, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelOffset: -bev, bevelSegments: 2, curveSegments: segs }
    : { depth: thick, bevelEnabled: false, curveSegments: LEGER ? Math.max(6, segs >> 1) : segs });
  if (bev) g.translate(0, 0, bev);
  smoothSides(g); g.userData.sh = sh;
  return g;
}
// pièce découpée posée à plat : forme dans le plan XY → couchée sur le sol (y devient -z), épaisseur vers le haut
export function flatPiece(shape, color, thick = .012, faceMat, opt) {
  const g = pieceGeo(shape, thick, 20, opt);
  if (UV_SCALE !== 1) { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * UV_SCALE, uv.getY(i) * UV_SCALE); }
  g.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(g, [faceMat || paperMat(color), edgeMat(color)]); m.castShadow = m.receiveShadow = true; return m;
}
// carte debout : forme dans le plan XY (verticale), épaisseur centrée en z
let UV_SCALE = 1;   // petites pièces : texture plus dense pour garder des fibres à la bonne taille
export const uvScale = s => { UV_SCALE = s; };
export function cardPiece(shape, color, thick = .008, faceMat, opt) {
  const g = pieceGeo(shape, thick, 16, opt);
  if (UV_SCALE !== 1) { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * UV_SCALE, uv.getY(i) * UV_SCALE); }
  g.translate(0, 0, -thick / 2); { const sh = g.userData.sh; Object.defineProperty(g.userData, 'forme', { enumerable: false, configurable: true, get: () => ({ pts: sh.getPoints(8), ep: thick }) }); }
  const m = new THREE.Mesh(g, [faceMat || paperMat(color), edgeMat(color)]); m.castShadow = m.receiveShadow = true; return m;
}
// tourillon / baguette / fil tendu entre deux points (mâts, haubans, rambardes, gréement, rayons de roue)
const rodMats = new Map();
export function rod(parent, a, b, r = .003, color = '#b58c5c', { metal = false, segs = 8 } = {}) {
  const A = Array.isArray(a) ? V3(...a) : a, B = Array.isArray(b) ? V3(...b) : b, L = A.distanceTo(B);
  const key = color + metal;
  if (!rodMats.has(key)) rodMats.set(key, metal ? new THREE.MeshStandardMaterial({ color: new THREE.Color(color), metalness: .7, roughness: .35 }) : paperMat(color));
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, segs, 1), rodMats.get(key));
  m.position.copy(A).add(B).multiplyScalar(.5); m.quaternion.setFromUnitVectors(V3(0, 1, 0), B.clone().sub(A).normalize());
  m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
}
// carte cintrée : une bande de papier (largeur w selon x, longueur L selon z) courbée selon un profil y(u), u ∈ [0, 1] le long de x
// (ailes cambrées, voiles, toits en tuile, coques) ; épaisseur réelle, tranche plus claire
export function curvedCard(w, L, profile, color, { thick = .003, nx = 24, nz = 2, outline = null } = {}) {
  const g = new THREE.BoxGeometry(w, thick, L, nx, 1, nz), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = clamp(p.getX(i) / w + .5), v = clamp(p.getZ(i) / L + .5);
    let x = p.getX(i), z = p.getZ(i);
    if (outline) { const k = outline(u, v); x *= k[0]; z = z * k[1]; }
    p.setXYZ(i, x, p.getY(i) + profile(u, v), z);
  }
  g.computeVertexNormals();
  const mats = [edgeMat(color), edgeMat(color), paperMat(color), paperMat(color), edgeMat(color), edgeMat(color)];
  const m = new THREE.Mesh(g, mats); m.castShadow = m.receiveShadow = true; return m;
}
// papier déchiré posé à plat (pts dans le plan x, z) : bord fibreux irrégulier + liseré blanc de l'âme du papier,
// visible là où la couche colorée s'est arrachée. Renvoie un groupe.
export function tornPiece(pts, color, thick = .008, { fringe = '#f7f0e0', w = .0035 } = {}) {
  const g = new THREE.Group();
  const top = flatPiece(shapeXZ(pts), color, thick, null, { torn: true }); g.add(top);
  const n = pts.length, cx = pts.reduce((a, p) => a + p[0], 0) / n, cz = pts.reduce((a, p) => a + p[1], 0) / n;
  const out = pts.map(([x, z], i) => { const [ax, az] = pts[(i - 1 + n) % n], [bx, bz] = pts[(i + 1) % n]; let nx = bz - az, nz = -(bx - ax); const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l; if (nx * (x - cx) + nz * (z - cz) < 0) { nx = -nx; nz = -nz; } return [x + nx * w, z + nz * w]; });
  const core = flatPiece(shapeXZ(out), fringe, thick * .55, null, { torn: true }); core.position.y = -.0002; g.add(core);
  bake(g); return g;
}
export const shapeOf = pts => new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1])));
export const shapeXZ = pts => shapeOf(pts.map(p => [p[0], -p[1]]));      // points du plan au sol (x, z)
export const rect = (x0, y0, x1, y1) => shapeOf([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
export const circle = (r, x = 0, y = 0) => { const s = new THREE.Shape(); s.absarc(x, y, r, 0, Math.PI * 2); return s; };
// contour organique fermé (collines, étangs, places)
export function blob(cx, cz, rx, rz, n = 72, amt = 1, sd = R(0, 100)) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, k = 1 + amt * (.1 * Math.sin(3 * a + sd) + .06 * Math.sin(5 * a + sd * 1.7) + .03 * Math.sin(11 * a + sd * 2.3));
    pts.push([cx + Math.cos(a) * rx * k, cz + Math.sin(a) * rz * k]);
  }
  return pts;
}
// contour symétrique par rapport à l'axe x : découpé puis retourné autour de x, il retombe dans son propre trou
export function symBlob(rx, rz, n = 120, k = [.09, .05, .025, .04]) {
  const pts = [];
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, s = 1 + .55 * (k[0] * Math.cos(3 * a) + k[1] * Math.cos(5 * a) + k[2] * Math.cos(11 * a) + k[3] * Math.cos(2 * a)); pts.push([Math.cos(a) * rx * s, Math.sin(a) * rz * s]); }
  return pts;
}
// bord découpé aux ciseaux cranteurs
export function zigzag(x0, x1, y, amp, n) {
  const pts = []; for (let i = 0; i <= n; i++) pts.push([lerp(x0, x1, i / n), y + (i % 2 ? amp * (1 + R(-.3, .3)) : 0)]); return pts;
}
// charnière : groupe dont le repère local a la charnière le long de x ; le contenu à plat s'étend vers -z ; plier = rotation.x
export function makeHinge(parent, x, y, z, outX, outZ) {
  const hinge = new THREE.Group(); hinge.position.set(x, y, z); hinge.rotation.y = Math.atan2(-outX, -outZ); parent.add(hinge);
  const fold = new THREE.Group(); hinge.add(fold); return fold;
}
export const group = (parent = world) => { const g = new THREE.Group(); parent.add(g); return g; };

// ================================================================ animation
const updaters = [];
// une animation créée pendant une animation se rejouerait en double, puis en triple… à chaque image : le livre ralentit
// jusqu'à geler. C'est une faute (actor, piedsPoses, outil, liveRope… s'appellent à la construction, jamais dans onUpdate).
let enJeu = false, prevenu = false;
export const onUpdate = f => {
  if (enJeu) { const m = 'onUpdate (ou actor, piedsPoses, outil…) appelé dans une animation : à sortir de onUpdate, sinon le livre gèle'; if (CAPTURE) throw new Error(m); if (!prevenu) { prevenu = true; console.warn('⚠ ' + m); } return; }
  f.pg = curPage; updaters.push(f);
};
export let blockers = [];      // cercles {x, z, r} évités par les éléments éparpillés (arbres, herbes)
export const isFree = (x, z, pad = 0) => !blockers.some(b => Math.hypot(x - b.x, z - b.z) < b.r + pad);

// chute d'une feuille de papier : l'objet descend en se balançant 
// L'inclinaison est bornée par la taille de l'objet : son bord le plus bas ne descend jamais sous sa position finale
// (sinon une grande pièce qui se balance traverse le sol en atterrissant).
export function dropIn(obj, t0, dur = .9, height = 1.2, sway = .25) {
  const base = obj.position.clone(), rot = obj.rotation.clone(), sx = R(-1, 1), sz = R(-1, 1);
  const size = new THREE.Box3().setFromObject(obj).getSize(new THREE.Vector3());
  const r = Math.max(.02, Math.hypot(size.x, size.z) / 2), tilt = Math.min(.25, .6 * height / r);
  onUpdate(t => {
    const p = life(t, t0, t0 + dur), e = easeOut(p);
    obj.visible = p > 0;
    obj.position.y = base.y + height * (1 - e);
    obj.position.x = base.x + sway * sx * (1 - e) * Math.sin(p * 5);
    obj.position.z = base.z + sway * sz * (1 - e) * Math.cos(p * 4);
    obj.rotation.x = rot.x + tilt * sz * (1 - e) * Math.sin(p * 6);
    obj.rotation.z = rot.z + tilt * sx * (1 - e) * Math.cos(p * 5);
  });
}
// carte qui se redresse depuis le sol (pop-up) : obj a sa base à y = 0, la carte est dans le plan XY
export function popUp(obj, t0, dur = .7) {
  const holder = new THREE.Group(); (obj.parent || world).add(holder); holder.position.copy(obj.position); holder.rotation.y = obj.rotation.y;
  obj.position.set(0, 0, 0); obj.rotation.y = 0; holder.add(obj);
  onUpdate(t => { const p = life(t, t0, t0 + dur); holder.visible = p > 0; obj.rotation.x = -Math.PI / 2 * (1 - spring(p, 4.5, 11)); });
  return holder;
}

// ================================================================ le livre animé (pop-up)
// Le diorama est un livre animé posé sur une table dans le noir. Toutes les couches tournent autour d'un même axe de
// reliure (la gouttière, parallèle à x, en y = 0, z = BOOK.Zg) ; chaque couche est à une distance d fixe de cet axe,
// ce qui garantit qu'aucune couche n'en traverse une autre tant que leurs angles restent ordonnés :
//   couverture ≥ page de garde ≥ page du ciel ≥ page du sol ≥ 0.
// Ouverture : la couverture bascule en arrière, la page de titre tourne, la double page s'ouvre à 90° (page du ciel
// debout, page du sol à plat) et le monde se lève du pli. Fin : la page du sol se relève contre le ciel en pressant
// le décor (chaque pièce se couche au moment où la page la touche), l'épilogue apparaît, puis la couverture revient
// d'un seul geste en ramassant toutes les pages : livre fermé = image de t = 0.
export const BOOK = {
  W: 12.4, L: 9, Zg: -4.6,
  Tu: .168, Tl: .163, leaf: .012, fly: .004, board: .05, over: .12,
  paper: '#efe6d3', cloth: '#2b3a4e', gold: '#d6b05a', ink: '#2a211b', ground: '#d6bf8e',
  title: '', subtitle: '', intro: '', epilogue: null, built: false,
};
const HALF_PI = Math.PI / 2;
// angles des couches (rad) : 0 = couchée vers +z (livre fermé), π/2 = debout, π = couchée derrière la reliure
export function bookAngles(t) {
  const e = easeInOut, P = pagesTL(), n = P.length;
  const turn = k => k < n - 1 && P[k].turn ? HALF_PI * e(prog(t, ...P[k].turn)) : 0;      // la double page lue bascule derrière la reliure
  let skies = P.map((p, k) => HALF_PI * e(prog(t, ...p.open)) + turn(k));
  let leaves = P.map((p, k) => HALF_PI * e(prog(t, ...p.press)) + turn(k));
  let cover = Math.PI * e(prog(t, ...TL.cover)), fly = Math.PI * e(prog(t, ...TL.flyleaf));
  if (t >= TL.close[0]) {                                  // la couverture revient et ramasse toutes les pages d'un geste
    const c = Math.PI * (1 - e(prog(t, ...TL.close)));
    cover = c; fly = Math.min(Math.PI, c); skies = skies.map(v => Math.min(v, c)); leaves = leaves.map(v => Math.min(v, c));
  }
  return { cover, fly, sky: skies[0], leaf: leaves[0], skies, leaves };
}
// ---- impressions : canevas papier (encre multipliée par la fibre du papier)
const PX = 2048;
const IMPRESSIONS = [];                    // canevas imprimés par le moteur : vidés une fois envoyés au GPU (voir run)
function sheetCanvas(w, h, bg) {
  const cv = document.createElement('canvas'); cv.width = PX; cv.height = Math.round(PX * h / w); IMPRESSIONS.push(cv);
  const c = cv.getContext('2d'); c.fillStyle = bg; c.fillRect(0, 0, cv.width, cv.height);
  return { cv, c, w: cv.width, h: cv.height };
}
function paperGrain(P, tiles = 9) {
  const { c, w, h } = P, s = w / tiles;
  c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = .55;
  for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s) c.drawImage(TEX.albedoCanvas, x, y, s, s);
  c.restore();
}
// léger : une impression se dessine en 2048 px (mêmes lavis, mêmes traits, même texte qu'en haute), puis est réduite à
// 1024 px dès qu'elle est finie : quatre fois moins de mémoire, et un seul grand canevas vivant à la fois
function demi(P) {
  if (!LEGER || P.cv.width <= 1024) return P;
  const cv = document.createElement('canvas'); cv.width = P.cv.width >> 1; cv.height = Math.round(P.cv.height / 2);
  const c = cv.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(P.cv, 0, 0, cv.width, cv.height);
  P.cv.width = P.cv.height = 1; IMPRESSIONS.push(cv);
  return Object.assign(P, { cv, c, w: cv.width, h: cv.height });
}
function canvasTex(cv) { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO; return t; }
function grainNormal(rx, ry) { const n = TEX.normal.clone(); n.repeat.set(rx, ry); n.needsUpdate = true; return n; }
function printMat(P, { w = BOOK.W, h = BOOK.L, ns = .45, rough = .86, extra = {} } = {}) {
  paperGrain(P); demi(P);
  const m = new THREE.MeshPhysicalMaterial({ map: canvasTex(P.cv), normalMap: grainNormal(w * .9, h * .9), normalScale: new THREE.Vector2(ns, ns),
    roughness: rough, sheen: .3, sheenRoughness: .7, sheenColor: new THREE.Color(0xfff6e8), ...extra });
  m.userData.print = P; return m;
}
const font = (px, { italic = false, weight = 400, fam = 'Georgia, "Times New Roman", serif' } = {}) => `${italic ? 'italic ' : ''}${weight} ${Math.round(px)}px ${fam}`;
function spaced(c, text, x, y, px, track = .12) {               // capitales espacées, centrées sur x
  const chars = [...text], ws = chars.map(ch => c.measureText(ch).width), tot = ws.reduce((a, b) => a + b, 0) + track * px * (chars.length - 1);
  let cx = x - tot / 2; c.textAlign = 'left';
  chars.forEach((ch, i) => { c.fillText(ch, cx, y); cx += ws[i] + track * px; });
  c.textAlign = 'center';
}
// césure aux espaces ordinaires : l'espace insécable lie les guillemets et la ponctuation au mot voisin
function wrapLines(c, text, maxW) {
  const out = [];
  for (const para of String(text).split(/\n/)) {
    let line = '';
    for (const word of para.split(/[ \t]+/).filter(Boolean)) { const tr = line ? line + ' ' + word : word; if (c.measureText(tr).width > maxW && line) { out.push(line); line = word; } else line = tr; }
    out.push(line);
  }
  return out;
}
// filets et fleurons d'imprimeur
export function rule(c, x, y, w, col, { orn = true } = {}) {
  c.save(); c.strokeStyle = c.fillStyle = col; c.lineWidth = Math.max(1.5, w * .004);
  c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x - w * .06, y); c.moveTo(x + w * .06, y); c.lineTo(x + w / 2, y); c.stroke();
  if (orn) { const r = w * .022; c.beginPath(); c.moveTo(x - r * 1.6, y); c.lineTo(x, y - r); c.lineTo(x + r * 1.6, y); c.lineTo(x, y + r); c.closePath(); c.fill();
    for (const s of [-1, 1]) { c.beginPath(); c.arc(x + s * w * .045, y, r * .35, 0, Math.PI * 2); c.fill(); } }
  c.restore();
}
// gravure par défaut : rose des vents hachurée (convient à tout lieu, toute époque)
export function compassRose(c, cx, cy, r, col) {
  c.save(); c.strokeStyle = c.fillStyle = col; c.lineWidth = Math.max(1, r * .012);
  for (const k of [1, .92, .55]) { c.beginPath(); c.arc(cx, cy, r * k, 0, Math.PI * 2); c.stroke(); }
  for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2, l = i % 6 ? .96 : .9; c.beginPath(); c.moveTo(cx + Math.cos(a) * r * l, cy + Math.sin(a) * r * l); c.lineTo(cx + Math.cos(a) * r * .92, cy + Math.sin(a) * r * .92); c.stroke(); }
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2 - Math.PI / 2, L = i % 2 ? r * .55 : r * .88, wd = i % 2 ? r * .08 : r * .12;
    const tip = [cx + Math.cos(a) * L, cy + Math.sin(a) * L], l = [cx + Math.cos(a - HALF_PI) * wd, cy + Math.sin(a - HALF_PI) * wd], rr = [cx + Math.cos(a + HALF_PI) * wd, cy + Math.sin(a + HALF_PI) * wd];
    c.beginPath(); c.moveTo(cx, cy); c.lineTo(...l); c.lineTo(...tip); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(cx, cy); c.lineTo(...rr); c.lineTo(...tip); c.closePath(); c.stroke();
    for (let k = 1; k < 9; k++) { const u = k / 9; c.beginPath(); c.moveTo(cx + (rr[0] - cx) * (1 - u) + (tip[0] - cx) * u, cy + (rr[1] - cy) * (1 - u) + (tip[1] - cy) * u); c.lineTo(cx + (tip[0] - cx) * u, cy + (tip[1] - cy) * u); c.stroke(); }
  }
  c.font = font(r * .16, { weight: 700 }); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('N', cx, cy - r * 1.1);
  c.restore();
}
// ---- couverture toilée : un seul dessin, rendu en couleur, en masque d'or (métal/rugosité) et en relief
function coverDesign(c, w, h, mode) {
  const B = BOOK, gold = mode === 'color' ? B.gold : mode === 'orm' ? 'rgb(255,125,255)' : '#000';
  c.save(); c.strokeStyle = c.fillStyle = gold; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  const m = w * .055;
  c.lineWidth = w * .004; c.strokeRect(m, m, w - 2 * m, h - 2 * m);
  c.lineWidth = w * .0016; c.strokeRect(m + w * .012, m + w * .012, w - 2 * m - w * .024, h - 2 * m - w * .024);
  for (const [x, y] of [[m, m], [w - m, m], [m, h - m], [w - m, h - m]]) { const r = w * .016; c.beginPath(); c.moveTo(x - r, y); c.lineTo(x, y - r); c.lineTo(x + r, y); c.lineTo(x, y + r); c.closePath(); c.fill(); }
  let px = w * .062; c.font = font(px, { weight: 700 });
  const lines = wrapLines(c, B.title.toUpperCase(), w * .7).slice(0, 3);
  while (lines.some(l => c.measureText(l).width > w * .78) && px > 20) { px *= .92; c.font = font(px, { weight: 700 }); }
  lines.forEach((l, i) => spaced(c, l, w / 2, h * .2 + i * px * 1.25, px, .1));
  const yr = h * .2 + lines.length * px * 1.25 - px * .3;
  rule(c, w / 2, yr, w * .36, gold);
  const r = Math.min(w, h) * .17, cy = h * .56;
  if (B.emblem) B.emblem(c, w / 2, cy, r, gold); else compassRose(c, w / 2, cy, r, gold);
  c.font = font(w * .026, { italic: true });
  wrapLines(c, B.subtitle, w * .7).slice(0, 2).forEach((l, i) => c.fillText(l, w / 2, h * .83 + i * w * .034));
  c.restore();
}
function clothCanvas(col, w, h) {
  const P = sheetCanvas(w, h, col), { c } = P, rnd = mulberry32(7);
  const base = new THREE.Color(col);
  for (let y = 0; y < P.h; y += 3) { c.fillStyle = `rgba(${rnd() < .5 ? '255,255,255' : '0,0,0'},${.025 + rnd() * .03})`; c.fillRect(0, y, P.w, 1.5); }
  for (let x = 0; x < P.w; x += 3) { c.fillStyle = `rgba(${rnd() < .5 ? '255,255,255' : '0,0,0'},${.02 + rnd() * .03})`; c.fillRect(x, 0, 1.5, P.h); }
  for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(0,0,0,${.03 + rnd() * .05})`; c.beginPath(); c.ellipse(rnd() * P.w, rnd() * P.h, 20 + rnd() * 140, 10 + rnd() * 80, rnd() * 3, 0, Math.PI * 2); c.fill(); }   // usure, taches
  const g = c.createRadialGradient(P.w / 2, P.h / 2, P.w * .2, P.w / 2, P.h / 2, P.w * .75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.28)'); c.fillStyle = g; c.fillRect(0, 0, P.w, P.h);
  base.getHex();
  return P;
}
function clothMat(design) {
  const W = BOOK.W + 2 * BOOK.over, L = BOOK.L + BOOK.over;
  const col = clothCanvas(BOOK.cloth, W, L);
  if (!design) { demi(col);   // toile nue (plat inférieur, dos, chants) : masque et relief seraient uniformes → mêmes valeurs, sans texture
    const map = canvasTex(col.cv); map.anisotropy = LEGER ? ANISO : 16;
    return new THREE.MeshPhysicalMaterial({ map, roughness: 235 / 255, metalness: 0, sheen: .6, sheenRoughness: .6, sheenColor: new THREE.Color(BOOK.cloth).lerp(new THREE.Color(0xffffff), .5) });
  }
  const orm = sheetCanvas(W, L, 'rgb(255,235,0)'), bump = sheetCanvas(W, L, '#fff');
  // anti-crénelage du lettrage : le masque d'or et le relief sont adoucis (un bord net au pixel près scintille en
  // reflet métallique dès que la couverture est vue de loin ou en biais), l'or reste satiné plutôt que miroir
  orm.c.filter = 'blur(1.6px)'; bump.c.filter = 'blur(3px)';
  coverDesign(col.c, col.w, col.h, 'color'); coverDesign(orm.c, orm.w, orm.h, 'orm'); coverDesign(bump.c, bump.w, bump.h, 'bump');
  if (CAPTURE) BOOK.coverCanvases = { couleur: col.cv, or: orm.cv, relief: bump.cv };   // exportés pour l'étagère (window.exportCover, en capture)
  if (!CAPTURE) { demi(col); demi(orm); demi(bump); }
  const an = LEGER ? ANISO : 16;
  const tex = cv => { const t = new THREE.CanvasTexture(cv); t.anisotropy = an; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; return t; };
  const map = canvasTex(col.cv); map.anisotropy = an;
  return new THREE.MeshPhysicalMaterial({ map, roughnessMap: tex(orm.cv), metalnessMap: tex(orm.cv), roughness: 1, metalness: 1, bumpMap: tex(bump.cv), bumpScale: 1.2,
    sheen: .6, sheenRoughness: .6, sheenColor: new THREE.Color(BOOK.cloth).lerp(new THREE.Color(0xffffff), .5) });
}
function edgesMat(col = BOOK.paper) {                      // tranche des pages : feuillets serrés
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 512; const c = cv.getContext('2d'), rnd = mulberry32(11);
  c.fillStyle = col; c.fillRect(0, 0, 64, 512);
  for (let y = 0; y < 512; y += 2 + rnd() * 2) { c.fillStyle = `rgba(80,60,40,${.08 + rnd() * .18})`; c.fillRect(0, y, 64, .8); }
  const t = canvasTex(cv); t.wrapS = THREE.RepeatWrapping; t.repeat.set(30, 1);
  return new THREE.MeshPhysicalMaterial({ map: t, roughness: .95, sheen: .2 });
}
function marbled() {                                        // papier de garde imprimé : semis de fleurons sur treillis, à l'encre sépia
  const P = sheetCanvas(BOOK.W + 2 * BOOK.over, BOOK.L + BOOK.over, '#e4d6b8'), { c, w, h } = P, st = w / 26;
  c.strokeStyle = c.fillStyle = 'rgba(110,62,44,.75)'; c.lineWidth = 2;
  for (let k = -h; k < w + h; k += st) { c.beginPath(); c.moveTo(k, 0); c.lineTo(k + h, h); c.moveTo(k, h); c.lineTo(k + h, 0); c.stroke(); }
  for (let y = 0; y <= h + st; y += st) for (let x = ((y / st) % 2) * st / 2; x <= w + st; x += st) {
    const cx = x, cy = y + st / 2;
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; c.beginPath(); c.ellipse(cx + Math.cos(a) * st * .13, cy + Math.sin(a) * st * .13, st * .11, st * .045, a, 0, Math.PI * 2); c.fill(); }
    c.beginPath(); c.arc(cx, cy, st * .04, 0, Math.PI * 2); c.fillStyle = '#e4d6b8'; c.fill(); c.fillStyle = 'rgba(110,62,44,.75)';
  }
  return printMat(P, { w: BOOK.W, h: BOOK.L });
}
// ---- pages imprimées
function groundPrint({ ground = BOOK.ground, caption = BOOK.subtitle, num = 7, sd = 21 } = {}) {
  const B = BOOK, P = sheetCanvas(B.W, B.L, ground), { c, w, h } = P, rnd = mulberry32(sd), base = new THREE.Color(ground);
  for (let i = 0; i < 900; i++) {                         // lavis d'aquarelle
    const col = base.clone().offsetHSL((rnd() - .5) * .03, (rnd() - .5) * .12, (rnd() - .5) * .12), r = 30 + rnd() * 200, x = rnd() * w, y = rnd() * h;
    const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `#${col.getHexString()}55`); g.addColorStop(1, `#${col.getHexString()}00`); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  c.strokeStyle = `#${base.clone().multiplyScalar(.82).getHexString()}`; c.globalAlpha = .25; c.lineWidth = 2;
  for (let i = 0; i < 260; i++) { const x = rnd() * w, y = rnd() * h, l = 20 + rnd() * 70; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y - 6, x + l, y + rnd() * 4); c.stroke(); }
  c.globalAlpha = 1;
  const v = c.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(0,0,0,.12)'); v.addColorStop(.25, 'rgba(0,0,0,0)'); v.addColorStop(.92, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.1)'); c.fillStyle = v; c.fillRect(0, 0, w, h);
  { // l'illustration se fond dans la marge de papier, comme une aquarelle imprimée à fond perdu adouci
    const pc = new THREE.Color(B.paper), pr = `${Math.round(pc.r * 255)},${Math.round(pc.g * 255)},${Math.round(pc.b * 255)}`;
    for (const [x0, y0, x1, y1] of [[0, 0, w * .1, 0], [w, 0, w * .9, 0], [0, h, 0, h * .9]]) {
      const gg = c.createLinearGradient(x0, y0, x1, y1); gg.addColorStop(0, `rgba(${pr},.85)`); gg.addColorStop(1, `rgba(${pr},0)`); c.fillStyle = gg; c.fillRect(0, 0, w, h);
    }
  }
  c.fillStyle = B.ink; c.globalAlpha = .75; c.textAlign = 'center'; c.font = font(w * .014, { italic: true });
  c.fillText(caption, w / 2, h * .975); c.font = font(w * .011); c.fillText(`— ${num} —`, w * .93, h * .975); c.globalAlpha = 1;
  return printMat(P);
}
function skyPrint(cols, { stars = 0, washes = true } = {}) {
  const B = BOOK, P = sheetCanvas(B.W, B.L, cols[0]), { c, w, h } = P, rnd = mulberry32(33);
  const g = c.createLinearGradient(0, 0, 0, h); cols.forEach((col, i) => g.addColorStop(Math.pow(i / (cols.length - 1), .8), col)); c.fillStyle = g; c.fillRect(0, 0, w, h);
  for (let i = 0; i < stars; i++) {                      // étoiles imprimées : points d'encre blanche, quelques croix
    const x = rnd() * w, y = rnd() * h * .82, r = rnd() < .9 ? .8 + rnd() * 1.6 : 2.5 + rnd() * 2.5;
    c.fillStyle = `rgba(255,${240 + rnd() * 15 | 0},${215 + rnd() * 40 | 0},${.45 + rnd() * .5})`; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
    if (r > 2.5) { c.strokeStyle = c.fillStyle; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x - r * 3, y); c.lineTo(x + r * 3, y); c.moveTo(x, y - r * 3); c.lineTo(x, y + r * 3); c.stroke(); }
  }
  if (washes) for (let i = 0; i < 70; i++) {                         // nuages lavés à l'aquarelle, imprimés au fond
    const x = rnd() * w, y = h * (.1 + rnd() * .55), r = 60 + rnd() * 220; const gg = c.createRadialGradient(x, y, 0, x, y, r);
    gg.addColorStop(0, 'rgba(255,255,255,.22)'); gg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gg; c.beginPath(); c.ellipse(x, y, r * 1.8, r * .5, 0, 0, Math.PI * 2); c.fill();
  }
  c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 1.5;
  for (let y = 0; y < h * .7; y += 7) { c.beginPath(); c.moveTo(0, y + Math.sin(y) * 2); c.lineTo(w, y + Math.cos(y) * 2); c.stroke(); }   // trame de gravure
  return P;
}
function titlePrint() {
  const B = BOOK, P = sheetCanvas(B.W, B.L, B.paper), { c, w, h } = P;
  c.fillStyle = c.strokeStyle = B.ink; c.textAlign = 'center';
  c.lineWidth = 2; c.strokeRect(w * .08, h * .07, w * .84, h * .86); c.lineWidth = 1; c.strokeRect(w * .09, h * .083, w * .82, h * .834);
  c.font = font(w * .016); spaced(c, 'LIVRE ANIMÉ', w / 2, h * .16, w * .016, .4);
  let px = w * .05; c.font = font(px, { weight: 700 });
  const lines = wrapLines(c, B.title, w * .7).slice(0, 3); lines.forEach((l, i) => c.fillText(l, w / 2, h * .26 + i * px * 1.2));
  const yr = h * .26 + lines.length * px * 1.2 - px * .2; rule(c, w / 2, yr, w * .3, B.ink);
  const box = [w * .3, yr + h * .05, w * .4, h * .4];
  if (B.frontispiece) B.frontispiece(c, ...box, B.ink); else compassRose(c, w / 2, box[1] + box[3] / 2, box[3] * .42, B.ink);
  c.font = font(w * .02, { italic: true }); wrapLines(c, B.subtitle, w * .6).slice(0, 2).forEach((l, i) => c.fillText(l, w / 2, h * .86 + i * w * .026));
  return printMat(P);
}
// page lue juste avant que la double page ne se dresse : la scène qu'on va voir, en une ou deux phrases (B.intro) ;
// sans intro, le faux-titre classique (le titre seul)
function halfTitlePrint() {
  const B = BOOK, P = sheetCanvas(B.W, B.L, B.paper), { c, w, h } = P;
  c.fillStyle = B.ink; c.textAlign = 'center';
  if (!B.intro) {
    c.font = font(w * .022, { italic: true }); c.fillText(B.title, w / 2, h * .42);
    rule(c, w / 2, h * .46, w * .16, B.ink);
    return printMat(P);
  }
  c.font = font(w * .015); spaced(c, B.title.toUpperCase(), w / 2, h * .2, w * .015, .3);
  rule(c, w / 2, h * .25, w * .14, B.ink);
  let px = w * .032, lines;                                 // gros caractères : la page est lue de loin, en 3 s
  for (;;) { c.font = font(px, { italic: true }); lines = wrapLines(c, String(B.intro).replace(/\s+/g, ' ').trim(), w * .64); if (lines.length <= 4 || px < w * .022) break; px *= .93; }
  lines = lines.slice(0, 5);
  const lh = px * 1.45, y0 = h * .52 - (lines.length - 1) * lh / 2;
  lines.forEach((l, i) => c.fillText(l, w / 2, y0 + i * lh));
  rule(c, w / 2, y0 + (lines.length - 1) * lh + px * 1.5, w * .08, B.ink, { orn: false });
  return printMat(P);
}
function epilogueTextPrint(num = 8) {
  const B = BOOK, E = B.epilogue || {}, P = sheetCanvas(B.W, B.L, B.paper), { c, w, h } = P;
  c.fillStyle = B.ink; c.textAlign = 'center';
  c.font = font(w * .034, { weight: 700 }); spaced(c, (E.title || 'Épilogue').toUpperCase(), w / 2, h * .16, w * .034, .18);
  rule(c, w / 2, h * .2, w * .22, B.ink);
  const px = w * .02, colW = w * .62, x0 = (w - colW) / 2; c.font = font(px); c.textAlign = 'left';
  let y = h * .28; const paras = String(E.text || B.subtitle).split(/\n\s*\n/);
  paras.forEach((para, pi) => {
    const ls = wrapLines(c, para.replace(/[ \t\n\r]+/g, ' '), colW);
    ls.forEach((l, i) => {                                  // justifié, sauf la dernière ligne du paragraphe
      const words = l.split(' '), last = i === ls.length - 1;
      if (last || words.length < 2) c.fillText(l, x0 + (i === 0 ? px * 1.5 : 0), y);
      else { const tw = words.reduce((a, wd) => a + c.measureText(wd).width, 0), gap = (colW - tw) / (words.length - 1); let x = x0; words.forEach(wd => { c.fillText(wd, x, y); x += c.measureText(wd).width + gap; }); }
      y += px * 1.5;
    });
    y += px * (pi < paras.length - 1 ? .7 : 0);
  });
  c.textAlign = 'center'; c.font = font(w * .011); c.fillText(`— ${num} —`, w / 2, h * .95);
  return printMat(P);
}
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
// page de chapitre (dessus de la page du ciel k ≥ 2) : lue à plat pendant que la page précédente se presse
function chapterPrint({ num = 2, title = '', text = '', illustration = null, pageNo = 9 } = {}) {
  const B = BOOK, P = sheetCanvas(B.W, B.L, B.paper), { c, w, h } = P;
  c.fillStyle = c.strokeStyle = B.ink; c.textAlign = 'center';
  c.font = font(w * .018); spaced(c, `— ${ROMAN[num - 1] || num} —`, w / 2, h * .13, w * .018, .3);
  let px = w * .036; c.font = font(px, { weight: 700 });
  const lines = wrapLines(c, title, w * .66).slice(0, 2); lines.forEach((l, i) => c.fillText(l, w / 2, h * .22 + i * px * 1.2));
  const yr = h * .22 + lines.length * px * 1.2 - px * .3; rule(c, w / 2, yr, w * .24, B.ink);
  const box = [w * .3, yr + h * .05, w * .4, h * .42];
  c.lineWidth = 2; c.strokeRect(box[0] - 10, box[1] - 10, box[2] + 20, box[3] + 20);
  if (illustration) illustration(c, ...box, B.ink); else compassRose(c, w / 2, box[1] + box[3] / 2, box[3] * .4, B.ink);
  c.font = font(w * .017, { italic: true }); wrapLines(c, text, w * .55).slice(0, 3).forEach((l, i) => c.fillText(l, w / 2, box[1] + box[3] + h * .08 + i * w * .023));
  c.font = font(w * .011); c.fillText(`— ${pageNo} —`, w / 2, h * .95);
  return printMat(P);
}
// verso d'une page du sol qui n'est pas la dernière : lu debout quand elle s'est pressée (transition vers la suite)
function interludePrint({ title = '', text = '', pageNo = 8 } = {}) {
  const B = BOOK, P = sheetCanvas(B.W, B.L, B.paper), { c, w, h } = P;
  c.fillStyle = B.ink; c.textAlign = 'center';
  if (title) { c.font = font(w * .026, { weight: 700 }); spaced(c, title.toUpperCase(), w / 2, h * .3, w * .026, .16); rule(c, w / 2, h * .34, w * .18, B.ink); }
  c.font = font(w * .021, { italic: true });
  wrapLines(c, text, w * .56).slice(0, 8).forEach((l, i) => c.fillText(l, w / 2, h * (title ? .43 : .38) + i * w * .032));
  if (!title && !text) rule(c, w / 2, h * .5, w * .16, B.ink);
  c.font = font(w * .011); c.fillText(`— ${pageNo} —`, w / 2, h * .95);
  return printMat(P);
}
function epilogueArtPrint() {
  const B = BOOK, E = B.epilogue || {}, P = sheetCanvas(B.W, B.L, B.paper), { c, w, h } = P;
  c.fillStyle = c.strokeStyle = B.ink; c.textAlign = 'center';
  const box = [w * .22, h * .1, w * .56, h * .56];
  c.lineWidth = 2; c.strokeRect(box[0] - 12, box[1] - 12, box[2] + 24, box[3] + 24);
  if (E.illustration) E.illustration(c, ...box, B.ink); else compassRose(c, w / 2, box[1] + box[3] / 2, box[3] * .4, B.ink);
  c.font = font(w * .018, { italic: true }); wrapLines(c, E.caption || '', w * .55).slice(0, 3).forEach((l, i) => c.fillText(l, w / 2, h * .74 + i * w * .024));
  rule(c, w / 2, h * .84, w * .14, B.ink);
  c.font = font(w * .02, { weight: 700 }); spaced(c, 'FIN', w / 2, h * .9, w * .02, .5);
  return printMat(P);
}
// ---- une couche du livre : boîte entre d0 et d1 (distance à l'axe de reliure), de s = 0 (reliure) à s = len
// faces = { top, bottom, side } ; topUp / bottomUp : sens de lecture des impressions (vrai = le haut de l'image est au bout s = len)
function bookLayer(d0, d1, { top, bottom, side, sideX = side, wide = 0, len = BOOK.L, topUp = false, bottomUp = true }) {
  const W2 = BOOK.W / 2 + wide, g = new THREE.BoxGeometry(2 * W2, d1 - d0, len, 2, 1, 2);
  g.translate(0, (d0 + d1) / 2, len / 2);
  const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), d = p.getY(i), s = p.getZ(i), u = (x + W2) / (2 * W2), q = (d - d0) / (d1 - d0);
    if (n.getY(i) > .5) uv.setXY(i, u, topUp ? s / len : 1 - s / len);
    else if (n.getY(i) < -.5) uv.setXY(i, u, bottomUp ? s / len : 1 - s / len);
    else if (Math.abs(n.getX(i)) > .5) uv.setXY(i, s / len, q);
    else uv.setXY(i, u, q);
  }
  const pivot = new THREE.Group(); pivot.position.set(0, 0, BOOK.Zg); scene.add(pivot);
  const m = new THREE.Mesh(g, [sideX, sideX, top, bottom, side, side]); m.castShadow = m.receiveShadow = true; pivot.add(m);
  return pivot;
}
// popupBook({ title, subtitle, intro, cloth, gold, paper, ground, ink, w, l, gutter,
//             emblem(c, cx, cy, r, col), frontispiece(c, x, y, w, h, ink),
//             fin (ou epilogue): { title, text, caption, illustration(c, x, y, w, h, ink) } })
// À appeler en tête de scene.js, avant toute pièce : fixe la taille des pages (le monde doit tenir dans
// x ∈ [-W/2, W/2], z ∈ [gutter, gutter + L]) et imprime toutes les pages. intro : une ou deux phrases qui décrivent
// la scène, imprimées sur la page lue juste avant l'ouverture (sans intro : le titre seul).
// noyer ciré : quatre lames larges, veinage étiré, joints fins ; dessiné une fois, répété en miroir
function tableMat() {
  const S = LEGER ? 512 : 2048, cv = document.createElement('canvas'), rl = document.createElement('canvas'); cv.width = cv.height = rl.width = rl.height = S;
  const c = cv.getContext('2d'), r = rl.getContext('2d'), rnd = mulberry32(77), n = 4, hL = S / n, k = S / 2048;
  r.fillStyle = '#808080'; r.fillRect(0, 0, S, S);
  for (let i = 0; i < n; i++) {
    const y0 = i * hL, l = 17 + rnd() * 7; c.save(); r.save(); for (const g of [c, r]) { g.beginPath(); g.rect(0, y0, S, hL); g.clip(); }
    c.fillStyle = `hsl(${22 + rnd() * 6} ${34 + rnd() * 8}% ${l}%)`; c.fillRect(0, y0, S, hL);
    const nx = rnd() * S, ny = y0 + hL * (.2 + rnd() * .6), ph = rnd() * 6;       // un nœud : le veinage le contourne
    for (let j = 0; j < 230; j++) {
      const y = y0 + (j / 230) * hL + (rnd() - .5) * 6 * k, dk = rnd(); c.strokeStyle = dk < .62 ? `rgba(18,9,4,${.05 + rnd() * .2})` : `rgba(190,130,80,${.02 + rnd() * .07})`; c.lineWidth = (.6 + rnd() * 2.6) * k;
      r.strokeStyle = `rgba(${dk < .62 ? '255,255,255' : '0,0,0'},${.03 + rnd() * .1})`; r.lineWidth = c.lineWidth;
      c.beginPath(); r.beginPath();
      for (let q = 0; q <= 64; q++) { const x = q / 64 * S, d = (x - nx) / (130 * k), e = (y - ny) / (60 * k), yy = y + (3 * Math.sin(x / S * 6.283 * 2 + ph) + 5 * Math.sin(x / S * 6.283 + ph * 2)) * k + Math.sign(e || 1) * 34 * k * Math.exp(-d * d - e * e * .5); q ? (c.lineTo(x, yy), r.lineTo(x, yy)) : (c.moveTo(x, yy), r.moveTo(x, yy)); }
      c.stroke(); r.stroke();
    }
    c.fillStyle = 'rgba(8,4,2,.75)'; c.fillRect(0, y0, S, 3 * k); c.fillStyle = 'rgba(210,150,100,.12)'; c.fillRect(0, y0 + 3 * k, S, 2 * k);
    c.restore(); r.restore();
  }
  const tx = (q, srgb) => { const t = new THREE.CanvasTexture(q); t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.repeat.set(60 / 15, 60 / 15); t.anisotropy = LEGER ? 4 : 16; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  const m = new THREE.MeshStandardMaterial({ map: tx(cv, true), roughnessMap: tx(rl), bumpMap: tx(rl), bumpScale: .4, roughness: 1.05, color: 0xffffff, envMapIntensity: 1.1 });
  m.customProgramCacheKey = () => 'table';
  m.onBeforeCompile = sh => {
    sh.uniforms.fond = FOND.uniforms.fond; sh.uniforms.lueur = FOND.uniforms.lueur;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vTable;').replace('#include <project_vertex>', '#include <project_vertex>\nvTable = ( modelMatrix * vec4( transformed, 1. ) ).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTable;' + FOND_GLSL)
      .replace('#include <opaque_fragment>', 'outgoingLight = mix( outgoingLight, atelier( normalize( vec3( vTable.x, 0., vTable.z ) ) ), smoothstep( 9., 25., length( vTable.xz ) ) );\n#include <opaque_fragment>');
  };
  return m;
}
export function popupBook(o = {}) {
  const B = Object.assign(BOOK, { W: o.w ?? BOOK.W, L: o.l ?? BOOK.L, Zg: o.gutter ?? BOOK.Zg }, o);
  if (o.fin) B.epilogue = o.fin;      // « fin » : la page de fin, quel que soit le sujet (alias d'epilogue)
  const { Tu, Tl, leaf, fly, board, over } = B, edge = edgesMat(), plain = printMat(sheetCanvas(B.W, B.L, B.paper)), cloth = clothMat(false);
  // en bas, fixes : plat inférieur, bloc de pages (sa page du dessus = illustration de l'épilogue)
  const back = bookLayer(-Tl - leaf - board, -Tl - leaf, { top: cloth, bottom: cloth, side: cloth, wide: over, len: B.L + over });
  const lower = bookLayer(-Tl - leaf, -leaf - (pagesTL().length - 1) * (leaf + .012), { top: epilogueArtPrint(), bottom: plain, side: edge });
  // la page du sol (carton épais) : recto = paysage imprimé sous le décor, verso = texte de l'épilogue
  const NP = pagesTL().length, sT = .012, dP = leaf + sT;         // pages 2…N : minces cartons glissés sous la première
  const leafL = bookLayer(-leaf, 0, { top: groundPrint(), bottom: NP > 1 ? interludePrint() : epilogueTextPrint(8 + 4 * (NP - 1)), side: edge, bottomUp: true });
  // en haut, mobiles : bloc du ciel (son dessous = ciel imprimé), page de titre, couverture
  B.skyMat = printMat(skyPrint(['#6f9cc4', '#a9c6da', '#e6dcc6']), { extra: { emissive: new THREE.Color(0xffffff), emissiveIntensity: 0 } });
  B.skyMat.emissiveMap = B.skyMat.map;
  const upper = bookLayer(0, Tu, { top: halfTitlePrint(), bottom: B.skyMat, side: edge, bottomUp: true });
  const flyL = bookLayer(Tu, Tu + fly, { top: titlePrint(), bottom: plain, side: plain });
  const cover = bookLayer(Tu + .003, Tu + .003 + board, { top: clothMat(true), bottom: marbled(), side: cloth, wide: over, len: B.L + over });
  // dos toilé : ruban courbe tendu entre l'arête du plat inférieur et celle de la couverture
  const N = 24, W2 = B.W / 2 + over, spG = new THREE.BufferGeometry(), sp = new Float32Array((N + 1) * 2 * 3), suv = [], sidx = [];
  for (let i = 0; i <= N; i++) { suv.push(0, i / N, 1, i / N); if (i < N) { const k = i * 2; sidx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
  spG.setAttribute('position', new THREE.BufferAttribute(sp, 3)); spG.setAttribute('uv', new THREE.Float32BufferAttribute(suv, 2)); spG.setIndex(sidx);
  const spine = new THREE.Mesh(spG, new THREE.MeshPhysicalMaterial({ map: cloth.map, color: 0xbbbbbb, roughness: .9, sheen: .6, sheenColor: cloth.sheenColor, side: THREE.DoubleSide }));
  spine.castShadow = true; scene.add(spine);
  const dOut = Tu + .003 + board, dBack = Tl + leaf + board;
  // table d'atelier en noyer sous le livre ; au loin, elle se fond dans la pénombre du fond
  const table = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), tableMat());
  table.rotation.x = -HALF_PI; table.position.y = -dBack - .0015; table.receiveShadow = true; scene.add(table);
  B.layers = { back, lower, leaf: leafL, upper, fly: flyL, cover, skies: [upper], leaves: [leafL] };
  PAGES[0].skyMat = B.skyMat; PAGES[0].layers = { sky: upper, leaf: leafL };
  for (let k = 1; k < NP; k++) {            // page k + 1 : son ciel (dessus = page de chapitre) et son sol, sous la page précédente
    const y = -k * dP, skyMat = printMat(skyPrint(['#6f9cc4', '#a9c6da', '#e6dcc6']), { extra: { emissive: new THREE.Color(0xffffff), emissiveIntensity: 0 } });
    skyMat.emissiveMap = skyMat.map;
    const sky = bookLayer(y, y + sT, { top: chapterPrint({ num: k + 1, pageNo: 5 + 4 * k }), bottom: skyMat, side: edge, bottomUp: true });
    const lf = bookLayer(y - leaf, y, { top: groundPrint({ num: 7 + 4 * k, caption: '', sd: 21 + k }), bottom: k < NP - 1 ? interludePrint({ pageNo: 8 + 4 * k }) : epilogueTextPrint(8 + 4 * k), side: edge, bottomUp: true });
    const pw = new THREE.Group(); scene.add(pw);
    PAGES.push({ world: pw, hill: [], block: [], skyMat, y, layers: { sky, leaf: lf } });
    B.layers.skies.push(sky); B.layers.leaves.push(lf);
  }
  B.built = true;
  onUpdate(t => {
    const a = bookAngles(t);
    cover.rotation.x = -a.cover; flyL.rotation.x = -a.fly;
    for (let k = 0; k < NP; k++) { B.layers.skies[k].rotation.x = -a.skies[k]; B.layers.leaves[k].rotation.x = -a.leaves[k]; }
    // le dos : courbe de Bézier dans le plan (y, z), extrudée en x
    const Pb = [-dBack, B.Zg], Pf = [dOut * Math.cos(a.cover), B.Zg - dOut * Math.sin(a.cover)];
    const C1 = [Pb[0], Pb[1] - .16], C2 = [Pf[0] - Math.sin(a.cover) * .16, Pf[1] - Math.cos(a.cover) * .16];
    for (let i = 0; i <= N; i++) {
      const u = i / N, v = 1 - u, b0 = v * v * v, b1 = 3 * v * v * u, b2 = 3 * v * u * u, b3 = u * u * u;
      const y = b0 * Pb[0] + b1 * C1[0] + b2 * C2[0] + b3 * Pf[0], z = b0 * Pb[1] + b1 * C1[1] + b2 * C2[1] + b3 * Pf[1];
      sp.set([-W2, y, z, W2, y, z], i * 6);
    }
    spG.attributes.position.needsUpdate = true; spG.computeVertexNormals(); spG.computeBoundingSphere();
  });
  return B;
}
// page(n, { ground, caption, title, text, illustration, end: { title, text } }) : passe à la double page n (1 = la première).
// Tout ce qui est construit ensuite appartient à cette page (son monde, son ciel, ses collines) ; TL.spread / build / press
// prennent ses dates. Réimprime au besoin : ground / caption (page du sol et sa légende), title / text / illustration
// (page de chapitre, lue à plat avant l'ouverture, n ≥ 2), end (verso de la page du sol, lu quand elle se presse, n < N).
// Renvoie les fenêtres de la page { open, build, press, turn }.
export function page(n, o = {}) {
  const k = n - 1, P = PAGES[k], N = PAGES.length;
  if (!P) throw new Error(`page(${n}) : le livre n'a que ${N} double(s) page(s) — timeline({ pages: [...] }) avant popupBook`);
  setPageCtx(k);
  const mesh = L => L.children[0];
  if (o.ground || o.caption !== undefined) mesh(P.layers.leaf).material[2] = groundPrint({ ground: o.ground ?? BOOK.ground, caption: o.caption ?? (k ? '' : BOOK.subtitle), num: 7 + 4 * k, sd: 21 + k });
  if (k > 0 && (o.title || o.text || o.illustration)) mesh(P.layers.sky).material[2] = chapterPrint({ num: n, title: o.title, text: o.text, illustration: o.illustration, pageNo: 5 + 4 * k });
  if (k < N - 1 && o.end) mesh(P.layers.leaf).material[3] = interludePrint({ ...o.end, pageNo: 8 + 4 * k });
  return pagesTL()[k];
}
// la page du ciel se réimprime aux couleurs de la scène (appelé par skyTheatre)
function repaintSky(cols, o) {
  if (!BOOK.built) return;
  const P = skyPrint(cols, o); paperGrain(P); demi(P);
  BOOK.skyMat.map.image = P.cv; BOOK.skyMat.map.needsUpdate = true;
}
// le sol de la scène : pièce collée sur la page (visible dès l'ouverture), et une seconde couche déchirée qui se pose
export function groundPiece({ pts, color = '#8fa85a', second = null, t0 = TL.build[0] }) {
  const g = group(); g.position.y = .002;
  g.add(flatPiece(shapeXZ(pts), color, .014));
  if (second) { const m2 = tornPiece(second.pts, second.color, .008); m2.position.y = .014; g.add(m2); dropIn(m2, t0, .9, 1.0, .3); }
  // pour groundAt : la seconde couche est à G, la pièce collée seule à G − 0,008, la page nue à 0,002
  hillLayers.sol = { base: { pts }, second: second ? { pts: second.pts } : null };
  return g;
}
// ---- repli du monde dans le livre : appelé par run() une fois la scène construite.
// Chaque enfant de `world` est enveloppé dans un groupe à matrice manuelle qui (1) le porte avec la page du sol quand
// elle se relève, (2) le couche puis l'aplatit dès que la page opposée l'atteindrait : sa hauteur ne dépasse jamais
// s·tan(angle libre), s = distance à la reliure. Les pièces accrochées à la page du ciel (userData.onPanel : soleil,
// nuages) rentrent dans la page de la même façon. Aucune pièce ne peut traverser une page, quel que soit le diorama.
// ================================================================ plantes bien plantées
// Arbres et touffes sont semés avant que la scène soit complète : un tronc peut tomber à cheval sur une marche, un
// feuillage dans un mur ou sous un toit. Au moment où le monde est complet, chaque plante cherche, au plus près de sa
// place, un endroit où tout son pied porte et où rien ne la traverse ; faute de place, elle est taillée en fuseau.
// Une plante faite dans une scène s'inscrit avec plante(groupe) ; userData.plante = false : on n'y touche pas.
const PLANTES = [];
export const DEGAGEES = [];      // relevé, pour les outils : { x, z, dx, dz, k, reste }
export function plante(g, { pied = .014 } = {}) { PLANTES.push({ g, pied, page: curPage }); return g; }
function degagerPlantes(pk, monde) {
  const L = PLANTES.filter(p => p.page === pk && p.g.parent && p.g.visible && p.g.userData.plante !== false);
  // les pantins debout qui restent sur place se dégagent de la même façon (de quelques centimètres ; jamais quelqu'un d'assis : il quitterait son siège) ; les plantes évitent les trajets
  const A = ACTEURS.filter(p => p.page === pk && p.trajet), PT = pagesTL()[pk], pas = [];
  for (const p of A) { if (p.trajet.mobile) { let der = null; for (let i = 0; i <= 600; i++) { const q = p.trajet.at(lerp(PT.build[1], PT.press[0], i / 600)); if (!der || Math.hypot(q.x - der[0], q.z - der[1]) > .012) pas.push(der = [q.x, q.z]); } } else if (p.kind === 'person' && !p.assise && p.g.visible && p.g.parent === monde && p.g.userData.plante !== false) L.push({ g: p.g, pied: .009, page: pk, acteur: p }); }
  for (const p of A) if (!p.trajet.mobile && p.g.visible && p.g.parent === monde) pas.push([p.g.position.x, p.g.position.z]);      // ni sous les pieds de quelqu'un qui ne bouge pas
  if (!L.length) return;
  const surTrajet = (p, x, z) => { let d = Infinity; for (const q of pas) d = Math.min(d, Math.hypot(q[0] - x, q[1] - z)); return d < .016 + Math.min(p.r, .035) ? 3 : 0; };
  const V = new THREE.Vector3(), CEL = .012, PORTEE = .16, siennes = new Set(L.map(p => p.g));
  for (const p of L) {
    const P = []; p.g.traverse(m => { if (!m.isMesh) return; const a = m.geometry.attributes.position; for (let i = 0; i < a.count; i++) { V.fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld); P.push([V.x, V.y, V.z]); } });
    p.x = p.g.position.x; p.z = p.g.position.z; V.setFromMatrixPosition(p.g.matrixWorld); p.wx = V.x; p.wy = V.y; p.wz = V.z;
    const r = P.reduce((q, v) => Math.max(q, Math.hypot(v[0] - p.wx, v[2] - p.wz)), 0), haut = P.filter(v => v[1] > p.wy + .012), pas = Math.max(1, Math.floor(haut.length / 60));
    p.r = r; p.s = haut.filter((_, i) => i % pas === 0).map(v => [v[0] - p.wx, v[1] - p.wy, v[2] - p.wz]); p.R = r + PORTEE + .01; p.n = Math.ceil(2 * p.R / CEL); p.cases = new Map(); p.T = [];
    p.pied = Math.min(p.pied, r * .8);
  }
  // triangles du décor autour de chaque plante, rangés en cases
  const B = new THREE.Box3(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  const visite = o => {
    if (!o.visible || siennes.has(o) || o.userData.pantin || o.userData.noContact || o.userData.onPanel || o.userData.gazon) return;
    if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && ![].concat(o.material).every(m => m.transparent && m.opacity < .5 || m.depthWrite === false)) {
      B.setFromObject(o); const Q = L.filter(p => B.min.x < p.wx + p.R && B.max.x > p.wx - p.R && B.min.z < p.wz + p.R && B.max.z > p.wz - p.R && B.max.y > p.wy - .02);
      if (Q.length) { const g = o.geometry, P = g.attributes.position, I = g.index, n = I ? I.count : P.count;
        for (let i = 0; i < n; i += 3) { a.fromBufferAttribute(P, I ? I.getX(i) : i).applyMatrix4(o.matrixWorld); b.fromBufferAttribute(P, I ? I.getX(i + 1) : i + 1).applyMatrix4(o.matrixWorld); c.fromBufferAttribute(P, I ? I.getX(i + 2) : i + 2).applyMatrix4(o.matrixWorld);
          const x0 = Math.min(a.x, b.x, c.x), x1 = Math.max(a.x, b.x, c.x), z0 = Math.min(a.z, b.z, c.z), z1 = Math.max(a.z, b.z, c.z), D = (b.x - a.x) * (c.z - a.z) - (c.x - a.x) * (b.z - a.z); if (Math.abs(D) < 1e-12) continue;
          for (const p of Q) { if (x0 > p.wx + p.R || x1 < p.wx - p.R || z0 > p.wz + p.R || z1 < p.wz - p.R) continue; const k = p.T.push([a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z, D]) - 1, X = v => clamp(Math.floor((v - p.wx + p.R) / CEL), 0, p.n), Z = v => clamp(Math.floor((v - p.wz + p.R) / CEL), 0, p.n);
            for (let i = X(x0); i <= X(x1); i++) for (let j = Z(z0); j <= Z(z1); j++) { const q = i * 4096 + j; const l = p.cases.get(q); l ? l.push(k) : p.cases.set(q, [k]); } } } }
    }
    for (const q of o.children) visite(q);
  };
  visite(monde);
  // hauteurs traversées par la verticale en (x, z) : [y, sens]
  const coupe = (p, x, z) => { const l = p.cases.get(clamp(Math.floor((x - p.wx + p.R) / CEL), 0, p.n) * 4096 + clamp(Math.floor((z - p.wz + p.R) / CEL), 0, p.n)), out = []; if (l) for (const k of l) { const [ax, ay, az, bx, by, bz, cx, cy, cz, D] = p.T[k], u = ((x - ax) * (cz - az) - (cx - ax) * (z - az)) / D, v = ((bx - ax) * (z - az) - (x - ax) * (bz - az)) / D; if (u >= 0 && v >= 0 && u + v <= 1) out.push([ay + u * (by - ay) + v * (cy - ay), D < 0 ? 1 : -1]); } return out; };
  const base = (p, x, z) => { if (p.acteur) return p.wy; let top = -Infinity; for (const [y] of coupe(p, x, z)) if (y < p.wy + .012) top = Math.max(top, y); return Math.abs(top - p.wy) < .012 ? top : p.wy; };      // une plante déplacée se repose sur le sol qu'elle trouve
  const faute = (q, dx, dz, k = 1) => {
    let n = 0; const x = q.wx + dx, z = q.wz + dz, p = q.acteur ? q : { ...q, wy: base(q, x, z) };
    for (let i = 0; i < 9; i++) { const t = i / 8 * Math.PI * 2, r = i === 8 ? 0 : p.pied * k, H = coupe(p, x + Math.cos(t) * r, z + Math.sin(t) * r); let top = -Infinity; for (const [y] of H) if (y < p.wy + .012) top = Math.max(top, y); if (Math.abs(top - p.wy) > .007) n += 2; }      // tout le pied porte
    for (const [a, h, b] of p.s) { const y = p.wy + h; let up = 0, dn = 0, du = Infinity, dd = Infinity; for (const [q, s] of coupe(p, x + a * k, z + b * k)) if (q > y) { up += s; du = Math.min(du, q - y); } else { dn -= s; dd = Math.min(dd, y - q); } if (up > 0 && dn > 0 && du > (p.acteur ? .004 : .003) && dd > (p.acteur ? .004 : .003)) n++; }      // rien ne traverse
    return n + (p.acteur ? 0 : surTrajet(p, x, z));
  };
  for (const p of L) {
    if (!p.acteur) { const H = []; for (let i = 0; i < 9; i++) { const t = i / 8 * Math.PI * 2, r = i === 8 ? 0 : p.pied; let top = -Infinity; for (const [y] of coupe(p, p.wx + Math.cos(t) * r, p.wz + Math.sin(t) * r)) if (y < p.wy + .02) top = Math.max(top, y); H.push(top); }
      const lo = Math.min(...H), hi = Math.max(...H), d = hi - p.wy; if (hi - lo < .003 && Math.abs(d) > .002 && Math.abs(d) < .02) { p.g.position.y += d; p.wy = hi; p.g.updateMatrixWorld(true); } }      // sol plat, mais plus haut ou plus bas qu'annoncé : reposée dessus
    if (p.acteur) {      // un personnage : seulement ce qui le traverse, un petit pas de côté, et le sol sous ses pieds
      const dedans = (dx, dz) => { const s = p.pied; p.pied = 1e-4; const f = faute(p, dx, dz); p.pied = s; return f; }, f = dedans(0, 0), sol = faute({ ...p, s: [] }, 0, 0); if (!f || f === sol || sol && f > 30) continue;
      sortie: for (let r = .004; r < .06; r += .004) for (let i = 0; i < 20; i++) { const t = i / 20 * Math.PI * 2, dx = r * Math.cos(t), dz = r * Math.sin(t); if (dedans(dx, dz)) continue; p.acteur.ecart = [dx, dz]; p.g.position.x += dx; p.g.position.z += dz; p.g.updateMatrixWorld(true); DEGAGEES.push({ acteur: true, x: +p.x.toFixed(3), z: +p.z.toFixed(3), dx: +dx.toFixed(3), dz: +dz.toFixed(3), k: 1, f0: f, reste: 0 }); break sortie; }
      continue;
    }
    const f0 = faute(p, 0, 0); if (!f0) continue;
    const loin = (dx, dz) => L.every(q => q === p || q.acteur || Math.hypot(p.wx + dx - q.wx, p.wz + dz - q.wz) >= Math.min(.55 * (p.r + q.r), Math.hypot(p.wx - q.wx, p.wz - q.wz)) - 1e-6);
    let best = [f0, 0, 0, 1]; for (const k of [1, .8, .62]) { for (let r = k === 1 ? .006 : 0; r < PORTEE && best[0]; r += .008) for (let i = 0, m = r ? 20 : 1; i < m; i++) { const t = i / m * Math.PI * 2, dx = r * Math.cos(t), dz = r * Math.sin(t); if (!loin(dx, dz)) continue; const f = faute(p, dx, dz, k); if (f < best[0] && (!f || f < f0 * .4)) { best = [f, dx, dz, k]; if (!f) break; } } if (!best[0]) break; }
    const [f, dx, dz, k] = best, y1 = base(p, p.wx + dx, p.wz + dz); p.g.position.y += y1 - p.wy; p.wy = y1; p.g.position.x += dx; p.g.position.z += dz; p.wx += dx; p.wz += dz; if (k !== 1) p.g.scale.set(p.g.scale.x * k, p.g.scale.y, p.g.scale.z * k);      // taillée en fuseau
    p.g.updateMatrixWorld(true);
    DEGAGEES.push({ x: +p.x.toFixed(3), z: +p.z.toFixed(3), dx: +dx.toFixed(3), dz: +dz.toFixed(3), k, f0, reste: f });
  }
}
export function foldWorldIntoBook() {
  const B = BOOK, Zg = B.Zg, wraps = [], PT = pagesTL(), multi = PAGES.length > 1;
  PAGES.forEach((P, pk) => {
    runUpdaters(PT[pk].press[0] - .01);              // le monde de cette page, tel qu'il est juste avant d'être pressé
    scene.updateMatrixWorld(true); degagerPlantes(pk, P.world);
    for (const c of [...P.world.children]) {
      if (c.userData.noFold) continue;
      const box = new THREE.Box3().setFromObject(c); if (box.isEmpty()) continue;
      const wrap = new THREE.Group(); wrap.matrixAutoUpdate = false; P.world.add(wrap); wrap.add(c);
      const panel = !!c.userData.onPanel, sz = box.getSize(new THREE.Vector3());
      wraps.push({
        wrap, panel, pk, y: P.y,
        s0: Math.max(.05, box.min.z - Zg), H: Math.max(.002, box.max.y),     // côté sol
        y0: Math.max(.05, box.min.y), Pz: Math.max(.002, box.max.z - Zg),    // côté ciel
        zF: box.max.z, dz: sz.z, tall: box.max.y > .1 && box.max.y > .5 * Math.min(sz.x, sz.z),
      });
    }
  });
  const M = new THREE.Matrix4(), T = new THREE.Matrix4();
  // budget angulaire de chaque côté : tout l'angle quand le livre est grand ouvert, puis ~55 % côté sol et ~40 % côté ciel
  const share = (g, lo) => g * (lo + (1 - lo) * smooth(Math.pow(clamp(g / HALF_PI), 6)));
  return t => {
    const a = bookAngles(t), N = PAGES.length;
    if (multi) PAGES.forEach((P, k) => {             // une page n'est affichée que de son ouverture à la fin de sa bascule
      const w = PT[k]; P.world.visible = t >= w.open[0] - .05 && (k === N - 1 || t <= w.turn[1]);
    });
    const tws = [], tps = [];
    for (let k = 0; k < N; k++) { const gap = Math.max(0, a.skies[k] - a.leaves[k]);
      tws[k] = gap; tps[k] = [Math.tan(Math.min(1.5707, share(gap, .56))) * .94, Math.tan(Math.min(1.5707, share(gap, .4))) * .94]; }
    for (const w of wraps) {
      const gap = tws[w.pk], [tw, tp] = tps[w.pk];
      w.wrap.visible = gap > .004;
      if (!w.wrap.visible) continue;
      if (w.panel) {                                  // accroché au ciel : suit la page, rentre vers elle
        const k = clamp(w.y0 * tp / w.Pz, .004, 1);
        M.makeTranslation(0, 0, Zg).multiply(T.makeRotationX(-(a.skies[w.pk] - HALF_PI)));
        if (w.y) M.multiply(T.makeTranslation(0, 0, -w.y));       // la page du ciel n est à |y| devant la reliure
        M.multiply(T.makeScale(1, 1, k)).multiply(T.makeTranslation(0, 0, -Zg));
      } else {                                        // posé sur le sol : porté par la page, couché puis aplati au contact
        const allow = w.s0 * tw, ratio = clamp(allow / w.H), fa = w.tall ? (1 - ratio) * 1.25 : 0;
        const H2 = w.H * Math.cos(fa) + w.dz * Math.sin(fa), k = clamp(allow / H2, .004, 1);
        M.makeTranslation(0, 0, Zg).multiply(T.makeRotationX(-a.leaves[w.pk])).multiply(T.makeTranslation(0, 0, -Zg));
        if (w.y) M.multiply(T.makeTranslation(0, w.y, 0));         // la page du sol n est à |y| sous la première
        M.multiply(T.makeTranslation(0, 0, w.zF)).multiply(T.makeScale(1, k, 1)).multiply(T.makeRotationX(fa)).multiply(T.makeTranslation(0, 0, -w.zF));
      }
      w.wrap.matrix.copy(M); w.wrap.matrixWorldNeedsUpdate = true;
    }
  };
}

// ================================================================ bâtisseurs de papier
// collines en courbes de niveau (couches de carton empilées)
export let hillLayers = [];
PAGES[0].hill = hillLayers; PAGES[0].block = blockers;
function setPageCtx(k) {
  if (k === curPage && world === PAGES[k].world) return;
  const P = PAGES[k], w = pagesTL()[k]; curPage = k;
  world = P.world; hillLayers = P.hill; blockers = P.block; if (P.skyMat) BOOK.skyMat = P.skyMat;
  if (TL.pages) { TL.spread = w.open; TL.build = w.build; TL.press = w.press; }
}
// rejoue toutes les animations à l'instant t, chacune dans le contexte de sa page
function runUpdaters(t) {
  enJeu = true;
  try {
    if (PAGES.length === 1) for (const f of updaters) f(t);
    else for (const f of updaters) { if (f.pg !== curPage) setPageCtx(f.pg); f(t); }
  } finally { enJeu = false; }
  jupes();
}
export function contourHill(cx, cz, R0, L, cols, t0, { step = .046, stretch = 1.3, torn = false } = {}) {
  blockers.push({ x: cx, z: cz, r: R0 * 1.25 });
  const sd = R(0, 100);
  for (let i = 0; i < L; i++) {
    const f = Math.pow(1 - i / L, .8), pts = blob(cx + i * .035, cz - i * .02, R0 * stretch * f, R0 * f, 180, 1.1, sd + i * .4);
    // la première couche descend jusqu'à la page : une colline qui déborde de la pièce de sol ne flotte pas 2 cm au-dessus
    const pied = i ? 0 : G - .002, ep = step - .001 + pied;
    const m = torn ? tornPiece(pts, cols[i % cols.length], ep) : flatPiece(shapeXZ(pts), cols[i % cols.length], ep); m.position.y = G + i * step - pied; world.add(m);
    hillLayers.push({ pts, top: G + (i + 1) * step - .001 });
    dropIn(m, t0 + i * .13, .55, .7, .05);
  }
}
function insidePoly(x, z, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, zi] = pts[i], [xj, zj] = pts[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) inside = !inside; }
  return inside;
}
// la même réponse, pour le rendu : les côtés du contour sont rangés par tranche de z, et on ne lit que ceux de la tranche du
// point. Un bord déchiré compte des centaines de côtés, et des milliers de points de semelle l'interrogent à chaque image.
const TRANCHES = new WeakMap();
function dansContour(x, z, pts) {
  let T = TRANCHES.get(pts);
  if (!T || T.n !== pts.length) {
    let z0 = Infinity, z1 = -Infinity; for (const [, b] of pts) { if (b < z0) z0 = b; if (b > z1) z1 = b; }
    const n = pts.length, N = Math.max(1, Math.min(1024, n)), inv = z1 > z0 ? N / (z1 - z0) : 0, L = Array.from({ length: N }, () => []);
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const [xi, zi] = pts[i], [xj, zj] = pts[j]; if (zi === zj) continue;
      const a = Math.max(0, Math.floor((Math.min(zi, zj) - z0) * inv) - 1), b = Math.min(N - 1, Math.floor((Math.max(zi, zj) - z0) * inv) + 1);
      for (let k = a; k <= b; k++) L[k].push(xi, zi, xj, zj);
    }
    T = { n, z0, z1, inv, N, L: L.map(l => new Float64Array(l)) }; TRANCHES.set(pts, T);
  }
  if (!(z >= T.z0 && z <= T.z1)) return false;
  const e = T.L[Math.min(T.N - 1, Math.floor((z - T.z0) * T.inv))]; let inside = false;
  for (let k = 0; k < e.length; k += 4) { const zi = e[k + 1], zj = e[k + 3]; if ((zi > z) !== (zj > z) && x < (e[k + 2] - e[k]) * (z - zi) / (zj - zi) + e[k]) inside = !inside; }
  return inside;
}
// hauteur du sol en (x, z) : sommet de la couche de colline la plus haute
// hauteur du plus haut papier sous toute une empreinte (rectangle w × d tourné de rot, ou disque si d est omis) :
// une pièce posée à cheval sur une tache ou une colline se pose dessus au lieu d'affleurer dans le même plan (z-fighting)
export function groundUnder(x, z, w, d = null, rot = 0) {
  let y = groundAt(x, z); const c = Math.cos(rot), s = Math.sin(rot);
  for (let i = 0; i <= 6; i++) for (let j = 0; j <= 6; j++) {
    let a = (i / 6 - .5) * w, b = (j / 6 - .5) * (d ?? w);
    if (d === null && a * a + b * b > w * w / 4) continue;
    y = Math.max(y, groundAt(x + a * c + b * s, z - a * s + b * c));
  }
  return y;
}
// boîte englobante de chaque couche, recalculée si son contour change : on ne teste le polygone que si (x, z) y tombe
function inBox(h, x, z) {
  let b = h._bb;
  if (!b || b.pts !== h.pts || b.n !== h.pts.length) {
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (const [px, pz] of h.pts) { if (px < x0) x0 = px; if (px > x1) x1 = px; if (pz < z0) z0 = pz; if (pz > z1) z1 = pz; }
    b = h._bb = { pts: h.pts, n: h.pts.length, x0, x1, z0, z1 };
  }
  return x >= b.x0 && x <= b.x1 && z >= b.z0 && z <= b.z1;
}
// hauteur du dessus de ce qui est sous (x, z) : colline, seconde couche du sol (G), pièce de sol seule (G − 0,008, la
// bande du bord autour de la seconde couche), page nue hors du sol (0,002). Sans groundPiece, G partout.
// pendant le rendu, le sol ne change plus : les couches sont rangées par case de 10 cm, de la plus haute à la plus basse
// (même résultat, sans interroger tout le relief pour chaque pied). Pendant la construction, on parcourt tout.
const CASE = .1;
let enRendu = false;
function casesDuSol() {
  let c = hillLayers.cases;
  if (!c || c.n !== hillLayers.length) c = hillLayers.cases = { n: hillLayers.length, m: new Map() };
  return c.m;
}
function groundCase(x, z, sous = -1) {
  const m = casesDuSol(), i = Math.floor(x / CASE), j = Math.floor(z / CASE), k = i * 4096 + j;
  let l = m.get(k);
  if (!l) {
    const x0 = i * CASE - 1e-6, z0 = j * CASE - 1e-6, x1 = x0 + CASE + 2e-6, z1 = z0 + CASE + 2e-6;
    l = hillLayers.filter(h => { inBox(h, 0, 0); const b = h._bb; return b.x1 >= x0 && b.x0 <= x1 && b.z1 >= z0 && b.z0 <= z1; }).sort((a, b) => b.top - a.top);
    // une couche dont aucun bord ne passe dans la case la couvre toute ou pas du tout : décidé une fois pour toutes, sans polygone à tester
    const bord = pts => { for (let q = 0, n = pts.length; q < n; q++) { const [ax, az] = pts[q], [bx, bz] = pts[(q + 1) % n]; if (Math.min(ax, bx) <= x1 && Math.max(ax, bx) >= x0 && Math.min(az, bz) <= z1 && Math.max(az, bz) >= z0) return true; } return false; }, xm = (x0 + x1) / 2, zm = (z0 + z1) / 2, L = [];
    for (const h of l) { if (bord(h.pts) || h.hole && bord(h.hole)) { L.push({ h, top: h.top, plein: false }); continue; } if (!dansContour(xm, zm, h.pts) || h.hole && dansContour(xm, zm, h.hole)) continue; L.push({ h, top: h.top, plein: true }); if (h.top >= G) break; }
    l = L; m.set(k, l);
  }
  for (const { h, top, plein } of l) if (top <= sous) break; else if (plein || inBox(h, x, z) && dansContour(x, z, h.pts) && !(h.hole && dansContour(x, z, h.hole))) { if (h.top >= G) return h.top; return Math.max(h.top, solSeul(x, z)); }
  return G <= sous ? -1 : solSeul(x, z);
}
// comme groundAt, mais répond −1 dès que rien ici ne dépasse la hauteur sous : pour un point du corps déjà au-dessus de tout
export const solSous = (x, z, sous) => enRendu ? groundCase(x, z, sous) : groundAt(x, z);
const dansCouche = (q, x, z) => inBox(q, x, z) && (enRendu ? dansContour : insidePoly)(x, z, q.pts);
const solSeul = (x, z) => { const s = hillLayers.sol; return !s || (s.second && dansCouche(s.second, x, z)) ? G : dansCouche(s.base, x, z) ? G - .008 : .002; };
export function groundAt(x, z) {
  if (enRendu) return groundCase(x, z);
  let y = solSeul(x, z);
  for (const h of hillLayers) if (h.top > y && inBox(h, x, z) && insidePoly(x, z, h.pts) && !(h.hole && insidePoly(x, z, h.hole))) y = h.top;
  return y;
}
// montagne / pyramide / tente : patron en étoile qui tombe comme une fleur de papier et se referme en atterrissant
let peakCount = 0;
export function foldedPeak(cx, cz, r, h, n, palette, t0, { skirt = '#5b7a52', band = '#6d7b8f', snow = h > 1.3, y = G } = {}) {
  const g = group(); g.position.set(cx, y + (peakCount++) * .0025, cz);
  blockers.push({ x: cx, z: cz, r: r * 1.05 });
  const rot0 = R(0, 6.28), ap = r * Math.cos(Math.PI / n), he = r * Math.sin(Math.PI / n);
  const s = Math.hypot(ap, h), final = Math.PI - Math.atan2(h, ap), folds = [];
  const net = group(g);
  for (let i = 0; i < n; i++) {
    const th = rot0 + (i + .5) * 2 * Math.PI / n, nx = Math.cos(th), nz = Math.sin(th);
    const fold = makeHinge(net, nx * ap, 0, nz * ap, nx, nz);
    fold.add(flatPiece(shapeOf([[-he, 0], [he, 0], [0, s]]), palette[i % palette.length], .014));
    if (skirt) { const f1 = R(.2, .3); const sk = flatPiece(shapeOf([[-he, 0], [he, 0], ...zigzag(he * (1 - f1), -he * (1 - f1), s * f1, s * .05, 9)]), skirt, .006); sk.position.y = -.0075; fold.add(sk); }
    if (band) { const f2 = R(.32, .5), f3 = f2 + .05; const bd = flatPiece(shapeOf([[-he * (1 - f2), s * f2], [he * (1 - f2), s * f2], [he * (1 - f3), s * f3], [-he * (1 - f3), s * f3]]), band, .004); bd.position.y = -.0065; fold.add(bd); }
    if (snow) { const k = R(.32, .42) * Math.min(1, h / 2); const sn = flatPiece(shapeOf([...zigzag(-he * k, he * k, s * (1 - k), -s * .045, 7), [0, s]].reverse()), '#f6f1e7', .007); sn.position.y = -.0085; fold.add(sn); }
    folds.push(fold);
  }
  const fall = 1.7;
  dropIn(net, t0, fall, 2.6 + h * .4, .12);
  onUpdate(t => folds.forEach((f, i) => { f.rotation.x = final * easeInOut(life(t, t0 + .05 + i * .05, t0 + fall - .2 + i * .04)); }));
  return g;
}
// maison / hangar / chapelle : patron à charnières (pignons, longs pans, toit à écailles) dont les fenêtres s'allument
export function foldHouse({ x, z, w = .34, d = .29, h = .22, rh = .13, wall = '#efe1c9', roof = '#b85a3f', rot = 0, t0, door = '#6b4632', round = true, chimney = true, shingles = true, glow = 0xffa850, planks = false }) {
  const g = group(); g.position.set(x, groundUnder(x, z, w, d, rot), z); g.rotation.y = rot;
  blockers.push({ x, z, r: Math.max(w, d) * .9 });
  const thick = .011, gm = glowMat(glow);
  g.add(flatPiece(rect(-w / 2, -d / 2, w / 2, d / 2), '#c9b79a', .004));
  const walls = [], roofs = [], roofHolders = [];
  const deco = (fold, shp, col, off = 0, m) => { const p = flatPiece(shp, col, .003, m); p.position.y = -.004 - off; fold.add(p); return p; };
  const plankLines = (fold, x0, x1, y0, y1) => { if (!planks) return; for (let px = x0 + .03; px < x1 - .01; px += .03) deco(fold, rect(px - .0015, y0, px + .0015, y1), shade(wall, .8), .0005); };
  for (const sgn of [1, -1]) {
    const f = makeHinge(g, 0, 0, sgn * d / 2, 0, sgn);
    const m = .0006;   // en retrait aux angles : les tranches des murs n'affleurent pas les faces voisines
    f.add(flatPiece(shapeOf([[-w / 2 + m, 0], [w / 2 - m, 0], [w / 2 - m, h], [0, h + rh], [-w / 2 + m, h]]), wall, thick));
    plankLines(f, -w / 2, w / 2, 0, h);
    if (sgn > 0) {
      const dw = Math.min(.03, w * .1), dh = Math.min(.09, h * .45);
      deco(f, rect(-dw, 0, dw, dh), door, .001); deco(f, rect(-dw - .002, dh - .002, dw + .002, dh + .007), shade(door, .75), .0015);
      if (round) deco(f, circle(Math.min(.025, rh * .2), 0, h + rh * .45), '#000', .001, gm);
    } else deco(f, rect(-w * .3, h * .45, -w * .3 + .055, h * .45 + .055), '#000', .001, gm);
    walls.push(f);
  }
  const Lr = Math.hypot(w / 2, rh) + .025, beta = Math.atan2(rh, w / 2);
  for (const sgn of [1, -1]) {
    const f = makeHinge(g, sgn * w / 2, 0, 0, sgn, 0);
    f.add(flatPiece(rect(-d / 2 + .0006, 0, d / 2 - .0006, h), wall, thick));   // en retrait : sa tranche ne doit pas affleurer la face du pignon
    plankLines(f, -d / 2, d / 2, 0, h);
    const nWin = Math.max(1, Math.round(d / .15));
    for (let k = 0; k < nWin; k++) { const wx = -d / 2 + (k + .5) * d / nWin; deco(f, rect(wx - .025, h * .4, wx + .025, h * .4 + .06), '#000', .001, gm); }
    deco(f, rect(-d / 2, h * .92, d / 2, h), shade(wall, .85), .001);
    walls.push(f);
    const rh_ = new THREE.Group(); rh_.position.set(0, 0, -h); f.add(rh_); roofHolders.push(rh_);
    const rf = new THREE.Group(); rh_.add(rf);
    const rw = d + .09;
    rf.add(flatPiece(rect(-rw / 2, -.03, rw / 2, Lr), roof, .012));
    if (shingles) {
      const dark = shade(roof, .68), rows = 4;
      for (let j = 0; j < rows; j++) {
        const y0 = -.03 + j * (Lr / rows), y1 = y0 + Lr / rows + .012, nS = Math.max(4, Math.round(rw / .055)), sw = rw / nS;
        const pts = [[-rw / 2, y1], [-rw / 2, y0 + .01]];
        for (let s2 = 0; s2 < nS; s2++) { const xa = -rw / 2 + s2 * sw; for (let q = 0; q <= 6; q++) { const an = Math.PI + q / 6 * Math.PI; pts.push([xa + sw / 2 + Math.cos(an) * sw / 2, y0 + .01 + Math.sin(an) * .02]); } }
        pts.push([rw / 2, y0 + .01], [rw / 2, y1]);
        const m = flatPiece(shapeOf(pts), j % 2 ? roof : dark, .0025); m.position.y = -.004 - (rows - j) * .0012; rf.add(m);
      }
    }
    roofs.push(rf);
  }
  roofs.forEach(f => bake(f)); walls.forEach(f => bake(f, { skip: roofHolders }));
  let chim = null;
  if (chimney) { chim = new THREE.Mesh(new THREE.BoxGeometry(.035, .09, .035), paperMat('#b9a58a')); chim.position.set(w * .22, h + rh * .7, -d * .2); g.add(chim); }
  dropIn(g, t0 - .7, .6, .8, .1);
  onUpdate(t => {
    walls.forEach((f, i) => f.rotation.x = Math.PI / 2 * spring(life(t, t0 + i * .12, t0 + .8 + i * .12), 6, 9));
    roofs.forEach((f, i) => f.rotation.x = (Math.PI / 2 - beta) * easeInOut(life(t, t0 + .95 + i * .15, t0 + 1.6 + i * .15)));
    if (chim) { const cp = life(t, t0 + 1.7, t0 + 2.1); chim.visible = cp > 0; chim.scale.y = Math.max(.001, spring(cp)); chim.position.y = h + rh * .55 + .045 * chim.scale.y; }
  });
  // sommet de cheminée en coordonnées monde (pour brancher une fumée)
  const chimneyTop = () => { const v = V3(w * .22, h + rh * .55 + .09, -d * .2); v.applyAxisAngle(V3(0, 1, 0), rot); return v.add(V3(x, groundAt(x, z), z)); };
  return { g, chimneyTop, w, d, h, rh };
}
// arbre pop-up : une carte et deux demi-cartes encastrées à 90° qui s'ouvrent. kind : 'pine' | 'round' | 'palm' | 'cypress'
export function popTree(x, z, kind, t0, { h, colors } = {}) {
  const g = group(); g.position.set(x, groundAt(x, z), z); g.rotation.y = R(0, Math.PI); plante(g);
  const stand = group(g);
  h = h || (kind === 'pine' ? R(.32, .6) : kind === 'palm' ? R(.35, .5) : kind === 'cypress' ? R(.4, .6) : R(.25, .38));
  const wdt = kind === 'pine' ? h * R(.5, .62) : kind === 'cypress' ? h * .28 : h * .75;
  const greens = colors || (kind === 'pine' || kind === 'cypress' ? ['#3f6b4c', '#4a7752', '#365f45', '#527d55'] : R() < .2 ? ['#d08a3e', '#c9773a'] : ['#7fa04f', '#8fae58', '#6e9247']);
  const c0 = pick(greens), c1 = pick(greens);
  let right;
  if (kind === 'pine') {
    const tw = wdt * .1, tb = h * .14; right = [[tw, 0], [tw, tb]];
    for (let j = 0; j < 3; j++) { const y0 = tb + j * (h - tb) * .27, ww = wdt * (1 - j * .26) / 2; right.push([ww, y0], [ww * .42, y0 + (h - tb) * .27 * 1.15]); }
    right.push([0, h]);
  } else if (kind === 'palm') {
    right = [[.008, 0], [.006, h * .72]]; for (let i = 0; i <= 8; i++) { const a = -.3 + i / 8 * 1.4; right.push([Math.cos(a) * h * .3 * (i % 2 ? .6 : 1), h * .72 + Math.sin(a) * h * .18 * (i % 2 ? .5 : 1)]); }
    right.push([0, h * .95]);
  } else if (kind === 'cypress') {
    right = [[.008, 0], [.008, h * .08]]; for (let i = 0; i <= 10; i++) { const a = i / 10; right.push([wdt / 2 * Math.sin(Math.PI * Math.pow(a, .7)) * (1 + .08 * (i % 2)), h * (.08 + .92 * a)]); }
  } else { right = [[.012, 0], [.012, h * .4]]; for (let i = 0; i <= 14; i++) { const a = -Math.PI / 2 + i / 14 * Math.PI; right.push([Math.cos(a) * wdt / 2 * (1 + .06 * Math.sin(i * 3)), h * .62 + Math.sin(a) * h * .36]); } }
  const full = [...right, ...right.slice().reverse().map(p => [-p[0], p[1]])];
  stand.add(cardPiece(shapeOf(full), c0, .006));
  if (kind === 'round' || kind === 'pine') { const tr = cardPiece(shapeOf([[-.012, 0], [.012, 0], [.01, h * .3], [-.01, h * .3]]), '#7a5236', .004); tr.position.z = .005; stand.add(tr); }
  const halves = [];
  for (const s of [1, -1]) {
    const hg = group(stand), hp = [[0, 0], ...right.map(p => [p[0] * .93 * s, p[1] * .97]), [0, h * .97]];
    const m = cardPiece(shapeOf(hp), c1, .006); m.position.z = s * .0065; hg.add(m); halves.push(hg);
  }
  const ph = R(0, 6);
  onUpdate(t => {
    const p = life(t, t0, t0 + .75), p2 = life(t, t0 + .3, t0 + .95);
    g.visible = p > 0;
    stand.rotation.x = -Math.PI / 2 * (1 - spring(p, 4.5, 11));
    halves.forEach(hg => hg.rotation.y = -Math.PI / 2 * spring(p2, 5, 10));
    stand.rotation.z = .02 * osc(step12(t), 1.3, ph) * p;          // brise, en stop-motion
  });
  return g;
}
// touffe d'herbe / roseaux / oyats : petite carte crantée qui se dresse
function bladeCard(w, h, n, col) {
  // brins effilés et arqués, reliés par une bande à la base (découpés d'un seul tenant au scalpel)
  const pts = [[-w / 2, 0]];
  for (let i = 0; i < n; i++) {
    const xa = -w / 2 + i * w / n, xb = xa + w / n, hh = h * R(.5, 1.15), bend = R(-.35, .35) * hh, bw = (xb - xa) * .42;
    const xm = (xa + xb) / 2;
    for (let k = 0; k <= 4; k++) { const u = k / 4; pts.push([xm - bw * (1 - u) + bend * u * u, h * .12 + (hh - h * .12) * u]); }
    for (let k = 3; k >= 0; k--) { const u = k / 4; pts.push([xm + bw * (1 - u) + bend * u * u + .0004, h * .12 + (hh - h * .12) * u]); }
  }
  pts.push([w / 2, 0]);
  const sh = shapeOf(pts); return cardPiece(sh, col, .0022, null, { cut: false });
}
export function grassTuft(x, z, t0, { color = '#8f9a52', h = .06, w = .07 } = {}) {
  uvScale(6);
  const g = group(); g.position.set(x, groundAt(x, z), z); g.rotation.y = R(0, Math.PI); plante(g, { pied: w * .4 });
  const cards = [];
  for (let l = 0; l < 3; l++) {
    const c = bladeCard(w * [1, .8, .7][l], h * [1, .85, .75][l], 9 + Math.floor(R(0, 5)), jitter(shade(color, [1, .82, 1.12][l]), .06));
    const hold = new THREE.Group(); hold.rotation.y = [0, 1.05, -1.1][l]; hold.position.set(R(-.006, .006), 0, R(-.006, .006)); hold.add(c); g.add(hold); cards.push(c);
  }
  uvScale(1);
  const inner = new THREE.Group(); g.add(inner); [...g.children].filter(c => c !== inner).forEach(c => inner.add(c)); bake(inner);
  const ph = R(0, 6);
  onUpdate(t => { const p = life(t, t0, t0 + .5); g.visible = p > 0; inner.scale.y = Math.max(.01, spring(p)); inner.rotation.x = .07 * osc(step12(t), 2.2, ph) * p; inner.rotation.z = .05 * osc(step12(t), 1.7, ph + 1) * p; });
  return g;
}
// petits éclats de décor posés à plat : galets, coquillages, brindilles, copeaux — papier déchiré, posés en cascade
export function litter(n, [x0, x1, z0, z1], t0, { colors = ['#bfb4a0', '#9d927f', '#d8cdb8'], size = [.008, .022], accept = () => true, span = 1.5 } = {}) {
  scatter(n, [x0, x1, z0, z1], (x, z, i) => {
    const r = R(...size), pts = blob(0, 0, r * R(1, 1.7), r, 24, 1.6);
    const m = tornPiece(pts, pick(colors), R(.0025, .005), { w: .0012 }); const a = R(0, 6), c = Math.cos(a), s = Math.sin(a); m.rotation.y = a; world.add(m);
    // posé sur ce qui est vraiment sous son contour : un rebord voisin ne le soulève plus
    let y = groundAt(x, z); for (const [px, pz] of pts) { const u = px * 1.12, v = pz * 1.12; y = Math.max(y, groundAt(x + u * c + v * s, z - u * s + v * c)); }
    m.position.set(x, y, z);
    dropIn(m, t0 + (i / n) * span + R(0, .15), .35, .25, .02);
  }, { minDist: size[1] * 1.6, accept });
}
// collage du sol : pièces de papier déchiré de teintes voisines, très fines, qui cassent les grands aplats
// Les pièces ne se chevauchent jamais entre elles (deux papiers à la même hauteur = z-fighting) ; chacune devient
// une couche du sol (groundAt) : tout ce qui est posé ensuite (traces, rides, galets, herbe, pantins) repose dessus.
export function patches(n, [x0, x1, z0, z1], colors, t0, { size = [.15, .45], accept = () => true, span = 1.2 } = {}) {
  const placed = []; let tries = 0;
  while (placed.length < n && tries++ < n * 80) {
    const x = R(x0, x1), z = R(z0, z1), r = R(...size), ex = r * R(1, 1.8), ext = ex * 1.25 + .02;
    if (!accept(x, z) || !isFree(x, z, ext) || placed.some(p => Math.hypot(x - p.x, z - p.z) < ext + p.ext)) continue;
    const g0 = groundAt(x, z); if ([0, 1, 2, 3, 4, 5, 6, 7].some(k => groundAt(x + Math.cos(k * .785) * ext, z + Math.sin(k * .785) * ext) !== g0)) continue;   // à cheval sur une colline : non
    const rot = R(0, 6), local = blob(0, 0, ex, r, 90, 1.8), c = Math.cos(rot), sn = Math.sin(rot);
    const y = g0 + .0002, m = tornPiece(local, pick(colors), .0022, { w: .0025 });
    m.position.set(x, y, z); m.rotation.y = rot; world.add(m);
    // contour en coordonnées monde (rotation.y : x' = x cos + z sin, z' = -x sin + z cos)
    m.updateMatrixWorld(true);   // hauteur réelle (biseau, liseré compris), pas l'épaisseur nominale
    const k = 1 + .006 / r;   // contour élargi au liseré blanc : un caillou posé sur le liseré monte sur la tache
    hillLayers.push({ pts: local.map(([a, b]) => [x + k * (a * c + b * sn), z + k * (-a * sn + b * c)]), top: new THREE.Box3().setFromObject(m).max.y });
    placed.push({ x, z, ext, m });
  }
  placed.forEach((p, j) => dropIn(p.m, t0 + (j / placed.length) * span, .45, .5, .08));
}
// traces de pas (ou de sabots) : petites empreintes découpées le long d'un chemin [[x, z], ...]
export function footprints(path, t0, { color = '#c29a62', stride = .045, w = .009, l = .016, span = 1 } = {}) {
  const curve = new THREE.CatmullRomCurve3(path.map(p => V3(p[0], 0, p[1]))), L = curve.getLength(), n = Math.floor(L / stride);
  const fp = group();
  for (let i = 0; i < n; i++) {
    const u = i / n, p = curve.getPointAt(u), tg = curve.getTangentAt(u), side = i % 2 ? 1 : -1;
    const x = p.x - tg.z * side * .012, z = p.z + tg.x * side * .012;
    const m = flatPiece(shapeOf(blob(0, 0, l / 2, w / 2, 16, .6).map(([a, b]) => [a, b])), color, .0012, null, { cut: false });
    m.position.set(x, groundAt(x, z) + .0003, z); m.rotation.y = -Math.atan2(tg.z, tg.x); fp.add(m);
  }
  const per = fp.children[0].geometry.attributes.position.count, baked = bake(fp);
  onUpdate(t => { const k = Math.round(n * prog(t, t0, t0 + span)); fp.visible = k > 0; if (baked) baked.geometry.setDrawRange(0, k * per); });
}
// rides de sable / sillons : fines bandes de papier ondulées collées à plat
export function ripples(x, z, len, count, t0, { color = '#d9b77c', gap = .045, rot = 0, w = .006 } = {}) {
  // chaque ride reste sur UNE couche : si elle chevaucherait une marche de colline ou une pièce de collage, on la raccourcit
  const g = group(); g.position.set(x, 0, z); g.rotation.y = rot;
  const c = Math.cos(rot), sn = Math.sin(rot), W = (a, b) => [x + a * c + b * sn, z - a * sn + b * c];
  for (let i = 0; i < count; i++) {
    const L = len * R(.55, 1), off = R(-.1, .1), ph = R(0, 6);
    const at = u => { const xx = -L / 2 + L * u + off, zz = (i - count / 2) * gap + .012 * Math.sin(u * 7 + ph); return [xx, zz]; };
    const y0 = groundAt(...W(...at(.5)));
    let u0 = .5, u1 = .5;
    while (u0 > 0 && groundAt(...W(...at(u0 - .02))) === y0) u0 -= .02;
    while (u1 < 1 && groundAt(...W(...at(u1 + .02))) === y0) u1 += .02;
    if (u1 - u0 < .2) continue;
    const top = [], bot = [];
    for (let k = 0; k <= 40; k++) { const u = lerp(u0 + .02, u1 - .02, k / 40), [xx, zz] = at(u), ww = w * Math.sin(Math.PI * k / 40) ** .5; top.push([xx, zz - ww / 2]); bot.unshift([xx, zz + ww / 2]); }
    const m = flatPiece(shapeXZ([...top, ...bot]), jitter(color, .04), .0018, null, { cut: false }); m.position.y = y0 + .0004; g.add(m);
  }
  bake(g); dropIn(g, t0, .5, .2, .01);
  return g;
}
// éparpiller : appelle fn(x, z, i) sur des points libres d'un rectangle, avec densité optionnelle
export function scatter(n, [x0, x1, z0, z1], fn, { minDist = .15, accept = () => true, density = () => 1, pad = 0 } = {}) {
  const placed = []; let tries = 0;
  while (placed.length < n && tries++ < n * 60) {
    const x = R(x0, x1), z = R(z0, z1);
    if (!accept(x, z) || !isFree(x, z, pad) || placed.some(p => Math.hypot(x - p[0], z - p[1]) < minDist) || R() > density(x, z)) continue;
    placed.push([x, z]);
  }
  placed.sort((a, b) => a[0] - b[0]);
  return placed.map(([x, z], i) => fn(x, z, i));
}
// ruban de papier qui se déroule (rivière, mer, route, rail, chemin) avec le rouleau visible à son extrémité
// waves : copeaux de papier qui glissent dessus (cycles entiers par boucle)
export function ribbon(points, { width = () => .2, color = '#5f93b4', t0, t1, waves = 0, waveCols = ['#a9d0e4', '#e9f3f6'], flow = 2, y = G, thick = .01, waveSide = .7 } = {}) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => V3(p[0], 0, p[1])), false, 'centripetal');
  const N = 320, pts = [];
  for (let i = 0; i <= N; i++) { const u = i / N, p = curve.getPointAt(u), tg = curve.getTangentAt(u); pts.push({ u, x: p.x, z: p.z, tx: tg.x, tz: tg.z, nx: -tg.z, nz: tg.x, w: width(u) }); }
  const top = y + thick * .6, bot = y - thick * .4, P = [], UV = [], I = [];
  pts.forEach(p => {
    const lx = p.x + p.nx * p.w, lz = p.z + p.nz * p.w, rx = p.x - p.nx * p.w, rz = p.z - p.nz * p.w;
    P.push(lx, top, lz, rx, top, rz, lx, bot, lz, rx, bot, rz);
    UV.push(lx * .5, lz * .5, rx * .5, rz * .5, lx * .5, lz * .5 + .01, rx * .5, rz * .5 + .01);
  });
  for (let i = 0; i < N; i++) { const a = i * 4, b = a + 4; I.push(a, b, a + 1, a + 1, b, b + 1, a, a + 2, b, b, a + 2, b + 2, a + 1, b + 1, a + 3, a + 3, b + 1, b + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setIndex(I); g.computeVertexNormals();
  const mesh = new THREE.Mesh(g, paperMat(color, { roughness: .7, sheen: .3 })); world.add(mesh);
  const roll = group(), light = shade(color, 1.35);
  const rollMesh = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 40, 1), [paperMat(color), paperMat(light), paperMat(light)]);
  rollMesh.rotation.z = Math.PI / 2; roll.add(rollMesh);
  const ws = [];
  for (let i = 0; i < waves; i++) {
    const len = R(.07, .16), wd = R(.008, .016);
    const m = flatPiece(shapeOf([[-len / 2, 0], [-len / 4, wd], [len / 4, wd * 1.1], [len / 2, 0], [len / 4, wd * .4], [-len / 4, wd * .3]]), waveCols[i % waveCols.length], .003);
    m.userData.noShadow = true; world.add(m); ws.push({ m, u0: R(0, 1), off: R(-waveSide, waveSide), n: flow * (1 + (i % 3)), dy: (i % 12) * .0004 });   // chaque vague sur sa couche : elles se croisent sans scintiller
  }
  const dist = (x, z) => { let d = 1e9; for (const p of pts) d = Math.min(d, Math.hypot(x - p.x, z - p.z) - p.w); return d; };
  onUpdate(t => {
    const p = easeInOut(life(t, t0, t1)), k = Math.floor(p * N);
    mesh.visible = p > 0; g.setDrawRange(0, k * 18);
    const rp = pts[Math.min(k, N)], r = .012 + .055 * Math.sqrt(1 - p);
    roll.visible = p > 0 && p < 1;
    roll.position.set(rp.x, top + r, rp.z); roll.rotation.y = Math.atan2(rp.nx, rp.nz) + Math.PI / 2;
    rollMesh.scale.set(r, rp.w * 2.04, r); rollMesh.rotation.x = -p * 30;
    const ts = step12(t);
    for (const w of ws) {
      const u = mod(w.u0 + cyc(ts, w.n), 1), q = pts[Math.floor(u * N)];
      w.m.visible = u < p - .01;
      w.m.position.set(q.x + q.nx * q.w * w.off, top + .0005 + w.dy, q.z + q.nz * q.w * w.off);
      w.m.rotation.y = Math.atan2(-q.tz, q.tx);
    }
  });
  return { curve, pts, dist, top };
}
// champ labouré avec rangs qui poussent
export function field(x, z, w, d, rot, col, rowCol, t0) {
  const g = group(); g.position.set(x, G, z); g.rotation.y = rot;
  blockers.push({ x, z, r: Math.max(w, d) * .62 });
  g.add(flatPiece(rect(-w / 2, -d / 2, w / 2, d / 2), col, .006));
  const rows = [], n = Math.floor(d / .07);
  for (let i = 0; i < n; i++) {
    const rz = -d / 2 + (i + .5) * d / n, pts = [[-w / 2 + .03, 0]];
    for (let k = 0; k <= 24; k++) pts.push([lerp(-w / 2 + .03, w / 2 - .03, k / 24), .012 + (k % 2) * .012 * R(.6, 1.2)]);
    pts.push([w / 2 - .03, 0]);
    const c = cardPiece(shapeOf(pts), rowCol, .004); c.position.z = -rz; g.add(c); rows.push(c);
  }
  dropIn(g, t0 - .5, .5, .6, .05);
  onUpdate(t => rows.forEach((r, i) => { const p = spring(life(t, t0 + i * .07, t0 + .6 + i * .07), 5, 12); r.visible = p > 0; r.scale.y = Math.max(.01, p); }));
  return g;
}
// théâtre du ciel : toile de fond peinte, chaînes lointaines en cartes, soleil (ou lune) et nuages suspendus à des fils
// le ciel : imprimé sur la page debout du livre ; devant lui, des lointains en cartes qui se dressent sur la page du sol,
// un soleil qui monte dans une fente et des nuages montés sur des languettes qui sortent de la page en s'ouvrant.
export function skyTheatre({ t0 = 9, skyGlow = .35, sky = ['#7fa6c4', '#b9d0dc', '#ead9bf', '#f2dcb8'], ranges = ['#b4c3d0', '#a2b4c4', '#8fa3b6'], rangeH = [.7, 1.9], sun = { color: '#f4b23f', rays: '#e98a37', pos: [2.2, 3.3] }, clouds = 4, cloudCol = ['#ece8e0', '#ffffff'], backZ = null, stars = 0, washes = true } = {}) {
  const Zg = BOOK.Zg, W2 = BOOK.W / 2 - .06;
  backZ = Math.max(backZ ?? Zg + .2, Zg + .15);
  repaintSky(sky, { stars, washes });
  const skyMat = BOOK.skyMat, spread1 = TL.spread[1];
  onUpdate(t => { if (skyMat) skyMat.emissiveIntensity = skyGlow * dayAmount(t); });
  const tabMat = paperMat('#efe6d3');
  // languette de papier pliée qui relie une pièce à la page du ciel (le mécanisme qui la fait sortir quand on ouvre)
  const tab = (g, z, w = .06, h = .05) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, Math.max(.01, z - Zg)), tabMat); m.position.set(0, 0, -(z - Zg) / 2 - .01); m.userData.noShadow = true; g.add(m); };
  ranges.forEach((col, k) => {
    const pts = [[-W2, 0]]; let x = -W2, yv = R(...rangeH); while (x < W2) { x += R(.08, .22); yv = clamp(yv + R(-.12, .12), rangeH[0], rangeH[1]); pts.push([Math.min(x, W2), Math.max(.05, yv - k * .3)]); } pts.push([W2, 0]);   // jamais sous la page (y < 0)
    const crete = shapeOf(pts); handCut(crete, { segs: 16 });          // (tirages d'autrefois)
    const m = cardPiece(adoucir(crete, .09), col, .02, null, { cut: false }); m.position.set(0, .001, backZ + k * .32); world.add(m);
    // chaque chaîne est un feuilletage : deux contreforts plus sombres collés devant la crête
    aPart(() => { for (let j = 1; j <= 2; j++) { const w = [R(0, 9), R(0, 9)]; const q = [[-W2, 0], ...Array.from({ length: 61 }, (_, i) => { const x = -W2 + 2 * W2 * i / 60; let n = 1; while (n < pts.length - 2 && pts[n + 1][0] < x) n++; const [a, b] = [pts[n], pts[n + 1]], y = lerp(a[1], b[1], clamp((x - a[0]) / Math.max(1e-6, b[0] - a[0]))); return [x, Math.max(.03, Math.min(y - .05, y * (1 - .2 * j) - .05 + .07 * Math.sin(x * 2.3 + w[0]) + .035 * Math.sin(x * 5.9 + w[1])))]; }), [W2, 0]];
      const c = cardPiece(shapeOf(q), shade(col, 1 - .07 * j), .006, null, { cut: false }); c.position.z = .0085 + .0075 * j; m.add(c); } }, 910 + k);
    const tk = t0 + .7 + k * .25;
    onUpdate(t => { const p = life(t, tk, tk + .9); m.visible = p > 0; m.rotation.x = -Math.PI / 2 * (1 - spring(p, 5, 9)); });
  });
  const popOut = (g, z, ph = 0) => onUpdate(t => {             // la pièce sort de la page avec un léger rebond quand la double page s'ouvre
    const p = spring(prog(t, spread1 - .5 + ph, spread1 + .5 + ph), 4, 10);
    g.visible = t >= spread1 - .5 + ph; g.position.z = Zg + (z - Zg) * Math.max(.02, p);
  });
  let sunG = null;
  if (sun) {
    sunG = group(world); sunG.userData.onPanel = true;
    const sunMat = paperMat(sun.color, { emissive: new THREE.Color(sun.color), emissiveIntensity: .25 });
    const disc = cardPiece(circle(.42), sun.color, .02, sunMat); sunG.add(disc);
    const rays = []; for (let i = 0; i < 32; i++) { const a = i / 32 * Math.PI * 2, r = i % 2 ? .52 : .66; rays.push([Math.cos(a) * r, Math.sin(a) * r]); }
    const rayM = sun.rays ? cardPiece(shapeOf(rays), sun.rays, .015) : null; if (rayM) { rayM.position.z = -.03; sunG.add(rayM); }
    const z = Zg + .45; tab(sunG, z, .1, .1);
    popOut(sunG, z);
    onUpdate(t => {
      const p = easeInOut(life(t, t0 + 1, t0 + 4.5));
      sunG.position.x = lerp(sun.pos[0] - 1.2, sun.pos[0], p); sunG.position.y = lerp(.9, sun.pos[1], p);
      sunG.visible = sunG.visible && p > 0;
      if (rayM) rayM.rotation.z = cyc(step12(t), 1) * Math.PI * 2 / 8;
    });
  }
  for (let i = 0; i < clouds; i++) {
    const x = lerp(-3.2, 3.6, i / Math.max(1, clouds - 1)) + R(-.4, .4), y = R(2.6, 3.8), z = Zg + R(.6, 1.3);
    const g = group(world); g.userData.onPanel = true; g.position.set(x, y, z);
    const inner = group(g);
    for (let l = 0; l < 2; l++) {
      const n = 5 + Math.floor(R(0, 3)), w = R(.5, .8) * (1 - l * .25), s = new THREE.Shape(); s.moveTo(-w, 0);
      for (let k = 0; k < n; k++) { const x0 = -w + k * 2 * w / n, x1 = x0 + 2 * w / n; s.absarc((x0 + x1) / 2, 0, (x1 - x0) / 2 * R(1, 1.6), Math.PI, 0, true); }
      s.lineTo(-w, 0);
      const m = cardPiece(s, cloudCol[l % cloudCol.length], .012); m.position.set(l * .08, -l * .03, -l * .06); inner.add(m);
    }
    tab(g, z, .08, .06);
    popOut(g, z, i * .12);
    const ph = R(0, 6);
    onUpdate(t => { const ts = step12(t); inner.position.set(.04 * osc(ts, .4, ph), .025 * osc(ts, .9, ph), 0); inner.rotation.z = .03 * osc(ts, .5, ph); });
  }
  return { sun: sunG };
}
// pièce suspendue à la page du ciel (astre, étoile, vaisseau) : languette de papier pliée qui la relie à la page,
// et sortie avec un rebond quand la double page s'ouvre. g doit être dans world ; z = profondeur finale.
export function hangOnSky(g, z, { ph = 0, w = .06, h = .05, color = '#efe6d3' } = {}) {
  const Zg = BOOK.Zg; g.userData.onPanel = true;
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, Math.max(.01, z - Zg)), paperMat(color)); m.position.set(0, 0, -(z - Zg) / 2 - .01); m.userData.noShadow = true; g.add(m);
  const spread1 = TL.spread[1];
  onUpdate(t => {
    const p = spring(prog(t, spread1 - .5 + ph, spread1 + .5 + ph), 4, 10);
    g.visible = t >= spread1 - .5 + ph; g.position.z = Zg + (z - Zg) * Math.max(.02, p);
  });
  return m;
}
// cratère : remblai en anneaux de carton empilés (l'anneau se resserre en montant, comme une courbe de niveau creusée),
// fond en papier déchiré plus sombre au niveau du sol, éjectas en éclats autour. Alimente groundAt (le fond reste bas).
export function crater(cx, cz, r, t0, { cols = ['#8d8981', '#9a958c', '#a7a297'], floor = '#5f5b55', layers = 3, step = .02, rim = .38, ejecta = 0, ejCols = ['#b5b0a6', '#7b776f', '#9c978d'] } = {}) {
  blockers.push({ x: cx, z: cz, r: r * (1 + rim * .9) });
  const sd = R(0, 100), sq = R(.85, .97);
  // posé sur le plus haut de ce qu'il recouvre (une colline sous une partie du rebord ne doit pas affleurer dans le même plan)
  let y0 = groundUnder(cx, cz, 2 * r * (1 + rim)); if (y0 > G) y0 += .0004;
  const fl = tornPiece(blob(cx, cz, r * 1.0, r * sq, 90, .9, sd), floor, .002, { fringe: '#d8d2c6', w: .002 }); fl.position.y = y0 + .0002; world.add(fl);
  dropIn(fl, t0, .4, .3, .02);
  const rings = [];
  for (let i = 0; i < layers; i++) {
    const f = i / layers, ro = 1 + rim * Math.pow(1 - f, 1.2), ri = .97 + .07 * f;
    const outer = blob(cx, cz, r * ro, r * ro * sq, 120, .9, sd + i * .2), inner = blob(cx, cz, r * ri, r * ri * sq, 120, .9, sd);
    const sh = shapeXZ(outer); sh.holes.push(new THREE.Path(inner.map(([x, z]) => new THREE.Vector2(x, -z))));
    const m = flatPiece(sh, cols[i % cols.length], step - .001); m.position.y = y0 + i * step; world.add(m);
    hillLayers.push({ pts: outer, hole: inner, top: y0 + (i + 1) * step - .001 });
    dropIn(m, t0 + .15 + i * .12, .5, .5, .04); rings.push(m);
  }
  if (ejecta) litter(ejecta, [cx - r * 2.2, cx + r * 2.2, cz - r * 2.2, cz + r * 2.2], t0 + .5, { colors: ejCols, size: [r * .02 + .004, r * .05 + .006], accept: (x, z) => { const d = Math.hypot(x - cx, (z - cz) / sq) / r; return d > 1 + rim && d < 2.1 && R() < 1.6 - d * .6; } });
  return { rings, floor: fl, r, y0 };
}
// globe en fuseaux de papier imprimé (Terre, planète) : draw(c, w, h) peint une carte équirectangulaire ;
// les fuseaux (gores) restent visibles par leurs facettes et leurs coutures
export function paperGlobe(r, draw, { gores = 16, rows = 18 } = {}) {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const c = cv.getContext('2d');
  draw(c, 1024, 512);
  c.strokeStyle = 'rgba(255,250,235,.55)'; c.lineWidth = 2; for (let i = 0; i < gores; i++) { const x = i / gores * 1024; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 512); c.stroke(); }
  c.globalCompositeOperation = 'multiply'; c.drawImage(TEX.albedoCanvas, 0, 0, 1024, 512); c.globalCompositeOperation = 'source-over';
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, gores, rows), new THREE.MeshPhysicalMaterial({ map: tx, normalMap: TEX.normal, roughness: .85, sheen: .3, flatShading: true, emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: .08 }));
  m.castShadow = true; return m;
}
// fumée / vapeur / poussière de papier : disques découpés qui montent en boucle depuis getPos(t)
// boulette de papier de soie froissé : sphère à facettes cabossée (chaque facette = un pli)
const crumpleCache = [];
export function crumpleGeo(v = 0) {
  if (crumpleCache[v]) return crumpleCache[v];
  const g = new THREE.IcosahedronGeometry(1, 3), p = g.attributes.position, rnd = mulberry32(17 + v * 31), k = [rnd() * 9, rnd() * 9, rnd() * 9];
  const memo = new Map();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), id = `${x.toFixed(4)},${y.toFixed(4)},${z.toFixed(4)}`;
    if (!memo.has(id)) memo.set(id, .78 + .16 * Math.sin(x * 3.1 + k[0]) * Math.sin(y * 2.7 + k[1]) + .1 * Math.sin(z * 5.3 + k[2] + x * 2) + rnd() * .14);
    const r = memo.get(id); p.setXYZ(i, x * r, y * r * .86, z * r);
  }
  const uv = []; for (let i = 0; i < p.count; i++) uv.push(p.getX(i) * .08 + p.getZ(i) * .05, p.getY(i) * .08);
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
  return (crumpleCache[v] = g);
}
// bouffée : boule de coton de papier de soie, faite de bosses rondes serrées les unes contre les autres (fumée, nuages)
const boufees = [];
export function nuageGeo(v = 0) {
  if (boufees[v]) return boufees[v];
  const g = new THREE.IcosahedronGeometry(1, LEGER ? 3 : 11), p = g.attributes.position, rnd = mulberry32(101 + v * 57), B = [];
  for (let i = 0; i < 26; i++) { const y = 1 - 2 * (i + .5) / 26, a = i * 2.399963 + rnd() * .7, s = Math.sqrt(1 - y * y), r = .27 + .17 * rnd(), c = .5 + .12 * rnd(); B.push([Math.cos(a) * s * c, y * c, Math.sin(a) * s * c, r * r - c * c]); }
  const rayon = (x, y, z) => { let m = .55; for (const [a, b, c, k] of B) { const q = a * x + b * y + c * z, d = q * q + k; if (q > 0 && d > 0) { const r = q + Math.sqrt(d), h = Math.max(0, .05 - Math.abs(r - m)) / .05; m = Math.max(m, r) + h * h * .0125; } } return m; };
  const N = [], n = new THREE.Vector3(), u = new THREE.Vector3(), w = new THREE.Vector3(), e = .02, pt = (x, y, z) => { const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l; const r = rayon(x, y, z); return new THREE.Vector3(x * r, y * r * .9, z * r); }, uv = [];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), o = pt(x, y, z);
    n.set(x, y, z); u.set(Math.abs(y) < .9 ? 0 : 1, Math.abs(y) < .9 ? 1 : 0, 0).cross(n).normalize(); w.crossVectors(n, u);
    const a = pt(x + u.x * e, y + u.y * e, z + u.z * e).sub(o), b = pt(x + w.x * e, y + w.y * e, z + w.z * e).sub(o); a.cross(b).normalize();
    N.push(a.x, a.y, a.z); p.setXYZ(i, o.x, o.y, o.z); uv.push(o.x * .3 + o.z * .2, o.y * .3 + o.z * .1);
  }
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  return (boufees[v] = g);
}
export function paperSmoke(getPos, { t0, count = 6, rise = .45, size = .03, color = '#e9e4da', cycles = 8, drift = [.15, 0], on = () => 1 } = {}) {
  const puffs = [];
  for (let i = 0; i < count; i++) {
    const g = new THREE.Group(); world.add(g);
    for (let k = 0; k < 3; k++) {          // grappe de 3 boulettes de tailles différentes
      const m = new THREE.Mesh(nuageGeo((i + k) % 4), paperMat(k === 1 ? shade(color, .96) : color, { roughness: .95, emissive: new THREE.Color(color), emissiveIntensity: .18 }));
      m.scale.setScalar(size * [1, .72, .58][k] * R(.85, 1.15)); m.position.set(k ? R(-.9, .9) * size : 0, k ? R(-.3, .5) * size : 0, k ? R(-.9, .9) * size : 0);
      m.rotation.set(R(0, 6), R(0, 6), R(0, 6)); m.castShadow = true; g.add(m);
    }
    puffs.push({ m: g, ph: i / count, s: R(-1, 1) });
  }
  onUpdate(t => {
    const k = life(t, t0, t0 + .5) * on(t), p0 = getPos(t), ts = step12(t);
    for (const q of puffs) {
      const u = mod(cyc(ts, cycles) + q.ph, 1);
      q.m.visible = k > 0 && u > .03;
      q.m.position.set(p0.x + drift[0] * u + q.s * .02 * u, p0.y + rise * u, p0.z + drift[1] * u);
      q.m.scale.setScalar(Math.max(.01, k * (.4 + 1.4 * u) * Math.min(1, (1 - u) * 6)));
      q.m.rotation.set(q.s * u * 2, q.s + u * 3, u * 1.3);
    }
  });
}
// fanion / drapeau en papier qui ondule (n cycles entiers par boucle) ; dir = orientation (rad) du côté flottant
export function paperFlag(x, z, t0, { colors = ['#1f3a8a', '#f2efe6', '#c0272d'], vertical = true, w = .16, h = .1, pole = .4, cycles = 30, dir = 0 } = {}) {
  const g = group(); g.position.set(x, groundAt(x, z), z); g.rotation.y = dir;
  const poleM = new THREE.Mesh(new THREE.CylinderGeometry(.004, .005, pole, 6), paperMat('#8a5d3c')); poleM.position.y = pole / 2; g.add(poleM);
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 160; const cx = cv.getContext('2d');
  colors.forEach((c, i) => { cx.fillStyle = c; vertical ? cx.fillRect(i * 256 / colors.length, 0, 256 / colors.length + 1, 160) : cx.fillRect(0, i * 160 / colors.length, 256, 160 / colors.length + 1); });
  cx.globalCompositeOperation = 'multiply'; cx.drawImage(TEX.albedoCanvas, 0, 0, 256, 160);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  const geo = new THREE.PlaneGeometry(w, h, 16, 4); geo.translate(w / 2, 0, 0);
  const base = geo.attributes.position.array.slice();
  const cloth = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ map: tx, normalMap: TEX.normal, roughness: .9, sheen: .3, side: THREE.DoubleSide }));
  cloth.position.y = pole - h / 2; g.add(cloth);
  onUpdate(t => {
    const p = life(t, t0, t0 + .8); g.visible = p > 0; g.scale.y = Math.max(.01, spring(p)); cloth.scale.x = Math.max(.01, easeOut(life(t, t0 + .5, t0 + 1.1)));
    const pos = geo.attributes.position.array, c = cyc(step12(t), cycles) * Math.PI * 2;
    for (let i = 0; i < pos.length; i += 3) { const k = base[i] / w; pos[i + 2] = Math.sin(k * 6 - c) * .012 * k; }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
  });
  return g;
}
// grue en origami (oiseaux, mouettes) : renvoie { g, flap(t, ph, rate) } — l'avant est +x
export function origamiBird(col = '#f3ede2', scale = 1) {
  const P = [], tri = (a, b, c) => P.push(...a, ...b, ...c);
  const F = [.05, 0, 0], Bk = [-.05, 0, 0], Kl = [0, -.03, .012], Kr = [0, -.03, -.012];
  tri(F, Bk, Kl); tri(Bk, F, Kr);
  tri([.03, 0, .003], [.05, 0, 0], [.12, .085, 0]); tri([.03, 0, -.003], [.12, .085, 0], [.05, 0, 0]);
  tri([.12, .085, 0], [.108, .085, .002], [.14, .066, 0]);
  tri([-.03, 0, .003], [-.13, .075, 0], [-.05, 0, 0]); tri([-.03, 0, -.003], [-.05, 0, 0], [-.13, .075, 0]);
  const body = new THREE.BufferGeometry(); body.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); body.computeVertexNormals();
  const m = paperMat(col, { flatShading: true }), g = new THREE.Group(); g.add(new THREE.Mesh(body, m)); g.scale.setScalar(scale);
  const wings = [];
  for (const s of [1, -1]) {
    const wg = new THREE.Group(); g.add(wg);
    const wp = [[-.035, 0, 0], [.035, 0, 0], [-.01, .012, s * .075], [.035, 0, 0], [-.01, .012, s * .075], [-.04, 0, s * .16]];
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(wp.flat(), 3)); geo.computeVertexNormals();
    wg.add(new THREE.Mesh(geo, m)); wings.push({ wg, s });
  }
  return { g, flap: (t, ph = 0, rate = 9) => { const f = osc(step12(t), rate, ph); wings.forEach(w => w.wg.rotation.x = w.s * (.15 + .75 * f)); } };
}
// bateau plié en papier (avant = +x)
export function paperBoat(col = '#f7f2e8', s = .8) {
  const P = [], tri = (a, b, c) => P.push(...a, ...b, ...c);
  const k0 = [-.07, 0, 0], k1 = [.07, 0, 0], tl0 = [-.11, .045, .032], tl1 = [.11, .045, .032], tr0 = [-.11, .045, -.032], tr1 = [.11, .045, -.032];
  tri(k0, k1, tl1); tri(k0, tl1, tl0); tri(k0, tr1, k1); tri(k0, tr0, tr1); tri(k0, tl0, tr0); tri(k1, tr1, tl1);
  tri([-.075, .045, .004], [.075, .045, .004], [0, .135, .001]); tri([-.075, .045, -.004], [.075, .045, -.004], [0, .135, -.001]); tri([-.075, .045, .004], [0, .135, .001], [-.075, .045, -.004]);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P.map(v => v * s), 3));
  const uv = []; for (let i = 0; i < P.length / 3; i++) uv.push(P[i * 3] * 4, P[i * 3 + 1] * 4 + P[i * 3 + 2] * 4); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, paperMat(col, { flatShading: true }));
}

// ================================================================ pantins de papier (attaches parisiennes)
// o : { body, body2 (manches), legs, hair, skin, dress, belt, beard, cockade,
//       hat: 'cap'|'top'|'tricorne'|'bicorne'|'kepi'|'bonnet'|'helmet'|'turban', hatColor, scale }
// kind : 'person' | 'dog' | 'horse'. Le pantin vit dans le plan XY, son avant est +x. Taille d'une personne ≈ .15.
// articulation (genou, coude) : un groupe qui pivote en (0, y) et dont le contenu garde les coordonnées du membre entier.
// membre(parent, y, haut, bas) y découpe les deux moitiés ; elles se recouvrent, arrondies, comme deux cartes sur leur attache.
function articulation(membre, y) {
  const a = new THREE.Group(), bas = new THREE.Group(); a.position.y = y; bas.position.y = -y; a.add(bas); membre.add(a);
  membre.userData.pli = a; membre.userData.bas = bas; return bas;
}
function moities(lg, entier, y, r, mat, T) {
  handCut(entier, { segs: 16 });                       // consomme le hasard de la pièce d'un seul tenant d'autrefois
  const pts = entier.getPoints(), w = Y => { const xs = []; pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length]; if ((a.y - Y) * (b.y - Y) <= 0 && a.y !== b.y) xs.push(a.x + (b.x - a.x) * (Y - a.y) / (b.y - a.y)); }); return [Math.min(...xs), Math.max(...xs)]; };
  const [x0, x1] = w(y), c = (x0 + x1) / 2, R1 = (x1 - x0) / 2, arc = (sg) => Array.from({ length: 9 }, (_, i) => { const a = i / 8 * Math.PI; return [c - sg * Math.cos(a) * R1, y - sg * Math.sin(a) * R1 * r]; });
  const haut = pts.filter(p => p.y > y).map(p => [p.x, p.y]), bas = pts.filter(p => p.y < y).map(p => [p.x, p.y]);
  const tri = (P, sg) => { const all = [...P, ...arc(sg)], mx = all.reduce((q, p) => q + p[0], 0) / all.length, my = all.reduce((q, p) => q + p[1], 0) / all.length; return shapeOf(all.sort((a, b) => Math.atan2(a[1] - my, a[0] - mx) - Math.atan2(b[1] - my, b[0] - mx))); };
  return aPart(() => { lg.add(cardPiece(tri(haut, 1), mat, T)); const inner = articulation(lg, y), m = cardPiece(tri(bas, -1), mat, T * .82); inner.add(m); return inner; });
}
// une pièce de pantin est découpée aux ciseaux : ses angles s'arrondissent (jamais vers l'extérieur) ; mêmes tirages au sort
function adoucir(shape, rayon = .0085) {
  if (shape.curves.some(c => !c.isLineCurve) || shape.curves.length < 3) return shape;
  const P = shape.getPoints().filter((p, i, t) => !i || p.distanceTo(t[i - 1]) > 1e-7); if (P[0].distanceTo(P.at(-1)) < 1e-7) P.pop();
  const n = P.length, droit = n === 4 && P.every((p, i) => { const q = P[(i + 1) % 4]; return Math.abs(p.x - q.x) < 1e-7 || Math.abs(p.y - q.y) < 1e-7; }), out = [];
  for (let i = 0; i < n; i++) {
    const p = P[i], a = P[(i + n - 1) % n], b = P[(i + 1) % n], la = p.distanceTo(a), lb = p.distanceTo(b), d = Math.min(droit ? .0006 : rayon, .46 * Math.min(la, lb) + .12 * Math.max(0, Math.min(.45 * Math.max(la, lb), .006) - Math.min(la, lb)));
    const da = Math.min(d, la * .49), db = Math.min(d, lb * .49), A = p.clone().lerp(a, da / la), B = p.clone().lerp(b, db / lb), m = LEGER ? 3 : 6;
    for (let k = 0; k <= m; k++) { const u = k / m, v = 1 - u; out.push(new THREE.Vector2(v * v * A.x + 2 * u * v * p.x + u * u * B.x, v * v * A.y + 2 * u * v * p.y + u * u * B.y)); }
  }
  return new THREE.Shape(out);
}
function carteSouple(shape, color, thick, mat, opt) {
  if (opt?.cut === false) return cardPiece(adoucir(shape), color, thick, mat, opt);
  if (shape.curves.some(c => !c.isLineCurve)) return cardPiece(shape, color, thick, mat, opt);
  handCut(shape, { segs: 16 });
  return cardPiece(adoucir(shape), color, thick, mat, { ...opt, cut: false });
}
// ================================================================ volumes de papier formé
// Un personnage n'est pas une carte : la caméra tourne, et de face une carte n'est qu'une tranche. Un volume est une
// pile de sections le long d'un axe : { s, a, b, d } = position, bords avant et arrière, demi-profondeur ; chaque
// section est une ellipse un peu carrée (e). surface(x, y) et devant(y, z) disent où est le papier : on y colle le reste.
class Volume {
  constructor(rows, { e = 2.25, angle = 0, nominal = .00225 } = {}) { this.rows = rows; this.e = e; this.c = Math.cos(angle); this.q = Math.sin(angle); this.nominal = nominal; }
  section(s) {
    const r = this.rows, n = r.length; if (s < r[0].s || s > r[n - 1].s) return null;
    let i = 0; while (i < n - 2 && r[i + 1].s < s) i++;
    const A = r[i], B = r[i + 1], k = B.s > A.s ? (s - A.s) / (B.s - A.s) : 0; return { a: lerp(A.a, B.a, k), b: lerp(A.b, B.b, k), d: lerp(A.d, B.d, k) };
  }
  surface(x, y) {                                       // demi-épaisseur au point (x, y) du profil ; 0 en dehors
    const s = -x * this.q + y * this.c, t = x * this.c + y * this.q, S = this.section(s); if (!S) return 0;
    const h = (S.b - S.a) / 2, u = h > 1e-6 ? Math.abs(t - (S.a + S.b) / 2) / h : 2; return u >= 1 ? 0 : S.d * Math.pow(1 - Math.pow(u, this.e), 1 / this.e);
  }
  devant(y, z) { const S = this.section(y); if (!S || Math.abs(z) >= S.d) return null; return (S.a + S.b) / 2 + (S.b - S.a) / 2 * Math.pow(1 - Math.pow(Math.abs(z) / S.d, this.e), 1 / this.e); }
  point(s, th, dehors = 0) {                            // point de la peau à l'angle th (0 devant, π/2 côté +z, π derrière)
    const S = this.section(clamp(s, this.rows[0].s, this.rows.at(-1).s)), c = Math.cos(th), z = Math.sin(th), p = 2 / this.e, h = (S.b - S.a) / 2 + dehors, d = S.d + dehors;
    const t = (S.a + S.b) / 2 + h * Math.sign(c) * Math.pow(Math.abs(c), p), w = d * Math.sign(z) * Math.pow(Math.abs(z), p); return [t * this.c - s * this.q, t * this.q + s * this.c, w];
  }
}
const TOURS = LEGER ? 8 : 18;
const poser = (geo, color, mat) => { const m = new THREE.Mesh(geo, mat || paperMat(color)); m.castShadow = m.receiveShadow = true; m.userData.volume = true; return m; };
function geoDe(pos, uv) {
  let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return toCreasedNormals(g, .95);
}
// grille fermée autour de l'axe → géométrie (bouts bouchés)
function peau(V, { de = -Infinity, a = Infinity, dehors = 0, n = TOURS, bouts = true } = {}) {
  const S = V.rows.map(r => r.s).filter(s => s > de + 1e-6 && s < a - 1e-6); if (de > V.rows[0].s) S.unshift(de); else S.unshift(V.rows[0].s); if (a < V.rows.at(-1).s) S.push(a); else S.push(V.rows.at(-1).s);
  const L = S.filter((s, i) => !i || s - S[i - 1] > 1e-7), P = L.map(s => Array.from({ length: n }, (_, k) => V.point(s, k / n * Math.PI * 2, dehors))), pos = [], uv = [];
  const tour = P.map(R => { let q = 0; return R.map((p, k) => { if (k) q += Math.hypot(p[0] - R[k - 1][0], p[2] - R[k - 1][2]); return q; }).concat(q + .004); });
  const T = (...pts) => pts.forEach(([p, u, v]) => { pos.push(...p); uv.push(u * UV_SCALE, v * UV_SCALE); });
  for (let i = 0; i < L.length - 1; i++) for (let k = 0; k < n; k++) { const l = (k + 1) % n, A = [P[i][k], tour[i][k], L[i]], B = [P[i][l], tour[i][k + 1], L[i]], C = [P[i + 1][l], tour[i + 1][k + 1], L[i + 1]], D = [P[i + 1][k], tour[i + 1][k], L[i + 1]]; T(A, C, B); T(A, D, C); }
  if (bouts) for (const [i, sg] of [[0, 1], [L.length - 1, -1]]) { const R = P[i], m = R.reduce((q, p) => [q[0] + p[0] / n, q[1] + p[1] / n, q[2] + p[2] / n], [0, 0, 0]); for (let k = 0; k < n; k++) { const A = [R[k], R[k][0], R[k][2]], B = [R[(k + 1) % n], R[(k + 1) % n][0], R[(k + 1) % n][2]], C = [m, m[0], m[2]]; sg > 0 ? T(C, A, B) : T(C, B, A); } }
  return geoDe(pos, uv);
}
const lignes = (rows, k = 1, kd = 1, x = 0) => rows.map(([s, a, b, d]) => ({ s, a: x + (a - x) * k, b: x + (b - x) * k, d: d * kd }));
// adoucit une pile de sections (Catmull-Rom monotone simple) : m sections entre deux
function lisser(rows, m = LEGER ? 1 : 2) {
  const out = []; for (let i = 0; i < rows.length - 1; i++) { const p = [rows[Math.max(0, i - 1)], rows[i], rows[i + 1], rows[Math.min(rows.length - 1, i + 2)]]; for (let k = 0; k < m; k++) { const t = k / m, r = { s: lerp(p[1].s, p[2].s, t) }; for (const c of ['a', 'b', 'd']) { const [a, b, q, d] = p.map(v => v[c]), v = .5 * (2 * b + (q - a) * t + (2 * a - 5 * b + 4 * q - d) * t * t + (3 * b - a - 3 * q + d) * t * t * t); r[c] = clamp(v, Math.min(b, q) - Math.abs(b - q) * .15, Math.max(b, q) + Math.abs(b - q) * .15); } r.d = Math.max(.0002, r.d); out.push(r); } }
  return out.push(rows.at(-1)), out;
}
// silhouette dessinée de profil → volume. ratio : profondeur / largeur ; axe : 'y', 'x' ou 'auto' (sa plus grande longueur)
function volumeDe(shape, { ratio = .8, axe = 'y', nominal, max = Infinity } = {}) {
  const P = shape.getPoints(8).map(p => [p.x, p.y]); if (P.length < 3) return null;
  let angle = 0;
  if (axe === 'auto') {
    let mx = 0, my = 0; const Q = []; P.forEach((p, i) => { const q = P[(i + 1) % P.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.ceil(L / .002)); for (let k = 0; k < n; k++) Q.push([lerp(p[0], q[0], k / n), lerp(p[1], q[1], k / n)]); });
    for (const [x, y] of Q) { mx += x / Q.length; my += y / Q.length; } let xx = 0, yy = 0, xy = 0; for (const [x, y] of Q) { xx += (x - mx) ** 2; yy += (y - my) ** 2; xy += (x - mx) * (y - my); }
    const g = Math.atan2(2 * xy, xx - yy) / 2, l = (xx + yy) / 2 + Math.hypot((xx - yy) / 2, xy), k = xx + yy - l; angle = l > 1.7 * k ? g - Math.PI / 2 : 0;   // l'axe s suit la grande longueur
  } else if (axe === 'x') angle = -Math.PI / 2;
  const c = Math.cos(angle), q = Math.sin(angle), W = P.map(([x, y]) => [x * c + y * q, -x * q + y * c]), S0 = Math.min(...W.map(p => p[1])), S1 = Math.max(...W.map(p => p[1])), H = S1 - S0; if (H < 1e-5) return null;
  const coupe = s => { let a = Infinity, b = -Infinity; W.forEach((p, i) => { const r = W[(i + 1) % W.length]; if ((p[1] - s) * (r[1] - s) <= 0 && p[1] !== r[1]) { const x = p[0] + (r[0] - p[0]) * (s - p[1]) / (r[1] - p[1]); a = Math.min(a, x); b = Math.max(b, x); } }); return a < b ? [a, b] : null; };
  const pas = Math.max(H / (LEGER ? 5 : 14), .0006), niveaux = [...new Set([S0, S1, ...W.map(p => p[1])])].sort((x, y) => x - y), S = [], eps = Math.min(H * .004, .00004); let der = -Infinity;
  for (const v of niveaux) { if (v - der < pas * .55 && v !== S1) continue; if (der > -Infinity) { const n = Math.floor((v - der) / pas); for (let k = 1; k <= n; k++) { const s = der + (v - der) * k / (n + 1); S.push(s); } } if (v > S0) S.push(v - eps); if (v < S1) S.push(v + eps); der = v; }
  const rows = []; for (const s of S) { const r = coupe(s); if (r) rows.push({ s, a: r[0], b: r[1], d: Math.max(.0003, Math.min(max, (r[1] - r[0]) / 2 * ratio)) }); }
  return rows.length > 1 ? new Volume(rows, { angle, nominal: nominal ?? .00225 }) : null;
}
// morceau de papier collé sur une surface : la forme (profil x, y, ou de face z, y) est découpée fin puis épouse f
function colle(shape, f, th, sg = 1, face = false, tour = null) {
  const g = new THREE.ShapeGeometry(shape, 8), p = g.attributes.position, I = [...g.index.array], V = []; for (let i = 0; i < p.count; i++) V.push([p.getX(i), p.getY(i)]);
  // un motif qui déborde de la silhouette est ramené au bord : il passe sur la crête au lieu de dépasser en aileron
  const serre = tour ? null : ([u, v]) => { if (f(u, v) > 0) return [u, v]; for (let q = .0003; q < .009; q += .0003) for (const [a, b] of [[0, -q], [0, q], [-q, 0], [q, 0]]) if (f(u + a, v + b) > 0) return [u + a, v + b]; return [u, v]; };
  let tris = []; for (let i = 0; i < I.length; i += 3) tris.push([I[i], I[i + 1], I[i + 2]]);
  const max = LEGER ? .006 : .0032, mil = new Map(), M = (a, b) => { const k = a < b ? a + '_' + b : b + '_' + a; if (!mil.has(k)) { mil.set(k, V.length); V.push([(V[a][0] + V[b][0]) / 2, (V[a][1] + V[b][1]) / 2]); } return mil.get(k); };
  for (let n = 0; n < 5; n++) { const out = []; let fait = false; for (const t of tris) { const L = [0, 1, 2].map(i => Math.hypot(V[t[i]][0] - V[t[(i + 1) % 3]][0], V[t[i]][1] - V[t[(i + 1) % 3]][1])), c = L.map(l => l > max); if (!c.some(Boolean)) { out.push(t); continue; } fait = true; const m = c.map((x, i) => x ? M(t[i], t[(i + 1) % 3]) : -1), n = c.filter(Boolean).length;
    if (n === 3) out.push([t[0], m[0], m[2]], [m[0], t[1], m[1]], [m[2], m[1], t[2]], [m[0], m[1], m[2]]);
    else if (n === 1) { const i = c.indexOf(true); out.push([t[i], m[i], t[(i + 2) % 3]], [m[i], t[(i + 1) % 3], t[(i + 2) % 3]]); }
    else { const i = c.indexOf(false), a = t[i], b = t[(i + 1) % 3], d = t[(i + 2) % 3], mb = m[(i + 1) % 3], md = m[(i + 2) % 3]; out.push([a, b, mb], [a, mb, md], [md, mb, d]); } } tris = out; if (!fait) break; }
  const h = .0004, P3 = V.map(q => { const [u, v] = serre ? serre(q) : q; const w = f(u, v), n = new THREE.Vector3(-(f(u + h, v) - f(u - h, v)) / (2 * h), -(f(u, v + h) - f(u, v - h)) / (2 * h), 1); n.x = clamp(n.x, -2, 2); n.y = clamp(n.y, -2, 2); n.normalize(); return [u, v, w, n]; });
  const pt = (i, o) => { if (tour) return tour(V[i][0], V[i][1], o); const [u, v, w, n] = P3[i], a = u + n.x * o, b = v + n.y * o, c = w + n.z * o; return face ? [c, b, -a * 1] : [a, b, sg * c]; }, pos = [], uv = [], T = (...L) => L.forEach(([i, o]) => { pos.push(...pt(i, o)); uv.push(V[i][0] * UV_SCALE, (V[i][1] + o) * UV_SCALE); });
  const bord = new Map(); for (const t of tris) for (let i = 0; i < 3; i++) { const a = t[i], b = t[(i + 1) % 3], k = b + '_' + a; if (bord.has(k)) bord.delete(k); else bord.set(a + '_' + b, [a, b]); }
  const dir = face ? 1 : sg; for (const [a, b, c] of tris) dir > 0 ? T([a, th], [b, th], [c, th]) : T([a, th], [c, th], [b, th]);
  for (const [a, b] of bord.values()) { const q = -.0012; dir > 0 ? (T([a, th], [a, q], [b, th]), T([b, th], [a, q], [b, q])) : (T([a, th], [b, th], [a, q]), T([b, th], [b, q], [a, q])); }
  return geoDe(pos, uv);
}
// pastille (œil, joue, bouton, narine) : petit galet posé sur la peau au point p, tourné selon la normale n
function pastille(parent, p, n, rx, ry, rz, color, mat, seg = LEGER ? 6 : 10) {
  const g = new THREE.SphereGeometry(1, seg, Math.max(4, seg - 4)); g.scale(rx, ry, rz); const m = poser(g, color, mat);
  const N = new THREE.Vector3(...n).normalize(), Y = new THREE.Vector3(0, 1, 0), X = new THREE.Vector3().crossVectors(Y, N).normalize(), Y2 = new THREE.Vector3().crossVectors(N, X); m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y2, N)); m.position.set(...p); parent.add(m); return m;
}
// point et normale de la surface côté sg au point (x, y) du profil
const surPeau = (V, x, y, sg) => { const h = .0004, z = V.surface(x, y), dx = (V.surface(x + h, y) - V.surface(x - h, y)) / (2 * h), dy = (V.surface(x, y + h) - V.surface(x, y - h)) / (2 * h); return [[x, y, sg * z], [-dx, -dy, sg]]; };
// trait de papier qui suit une courbe de points (sourcil, bouche, couture)
function trait(parent, pts, r, color) { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))); parent.add(poser(new THREE.TubeGeometry(c, LEGER ? 4 : 8, r, LEGER ? 4 : 6, false), color)); }
// bord de chapeau : couronne dont le rayon r(th) et le relevé h(th) varient autour de la tête
function bordChapeau(V, y0, r, h, color, { de = 0, a = Math.PI * 2, th = .0011, n = LEGER ? 18 : 36 } = {}) {
  const pos = [], uv = [], ferme = a - de > 6.28, m = 4, G = (i, j, o) => { const t = de + (a - de) * i / n, k = j / m, p = V.point(clamp(y0, V.rows[0].s, V.rows.at(-1).s), t, -.001), R = r(t), q = [Math.cos(t) * R[0], Math.sin(t) * R[1]]; return [lerp(p[0], q[0], k), y0 + h(t) * k * k + o, lerp(p[2], q[1], k)]; };
  const T = (...L) => L.forEach(p => { pos.push(...p); uv.push(p[0] * UV_SCALE, p[2] * UV_SCALE); });
  for (let i = 0; i < n; i++) { for (let j = 0; j < m; j++) { const A = G(i, j, th / 2), B = G(i + 1, j, th / 2), C = G(i + 1, j + 1, th / 2), D = G(i, j + 1, th / 2), a = G(i, j, -th / 2), b = G(i + 1, j, -th / 2), c = G(i + 1, j + 1, -th / 2), d = G(i, j + 1, -th / 2); T(A, B, C); T(A, C, D); T(a, c, b); T(a, d, c); if (j === m - 1) { T(D, C, c); T(D, c, d); } }
    if (!ferme && (i === 0 || i === n - 1)) { const e = i ? n : 0; for (let j = 0; j < m; j++) { const A = G(e, j, th / 2), D = G(e, j + 1, th / 2), a = G(e, j, -th / 2), d = G(e, j + 1, -th / 2); i ? (T(A, a, D), T(D, a, d)) : (T(A, D, a), T(D, d, a)); } } }
  return poser(geoDe(pos, uv), color);
}
// ================================================================ personnages
// Chaque personne reçoit sa morphologie, son nez, son expression et sa coiffure (tirés à part : la scène garde ses
// propres tirages), sauf ce que la scène impose : corpulence, nez, expression, coiffure, jupe.
export const PANTINS = [], FIGURES = [], ACTEURS = [];
let rangPantin = 0;
const VISAGE = [[-.0188, .0005, .0095, .0046], [-.0165, -.0055, .0142, .0086], [-.0125, -.0115, .0158, .0116], [-.0065, -.0165, .0162, .0138], [0, -.0188, .0160, .0149], [.007, -.0190, .0170, .0151], [.0125, -.0170, .0156, .0135], [.0160, -.0138, .0124, .0111], [.0182, -.0092, .0080, .0074], [.0194, -.0040, .0030, .0031], [.0197, -.0008, .0000, .0005]];
const TORSE = [[.0445, -.0148, .0152, .0112], [.0475, -.0152, .0157, .0117], [.057, -.0142, .0148, .0108], [.066, -.0136, .0144, .0104], [.076, -.0142, .0156, .0112], [.088, -.0150, .0164, .0126], [.097, -.0142, .0150, .0138], [.1022, -.0116, .0122, .0136], [.1060, -.0084, .0090, .0096], [.1095, -.0062, .0070, .0058]];
const BUSTE = [[.0445, -.0150, .0148, .0118], [.050, -.0148, .0148, .0116], [.058, -.0118, .0122, .0094], [.0645, -.0106, .0114, .0085], [.074, -.0122, .0148, .0098], [.084, -.0134, .0166, .0110], [.093, -.0132, .0146, .0120], [.1010, -.0110, .0114, .0120], [.1055, -.0076, .0082, .0084], [.1095, -.0052, .0060, .0050]];
const HATS = {
  cap: [[-.0185, .0065], [.0185, .0065], [.0195, .012], [.016, .0225], [.006, .0265], [-.010, .0265], [-.0195, .021], [-.0205, .012]],
  top: [[-.0185, .008], [.0185, .008], [.0175, .028], [.0185, .05], [-.0185, .05], [-.0175, .028]],
  tricorne: [[-.0185, .006], [.0185, .006], [.0165, .017], [.009, .0245], [-.009, .0245], [-.0165, .017]],
  bicorne: [[-.0185, .007], [.0185, .007], [.0165, .018], [.009, .025], [-.009, .025], [-.0165, .018]],
  kepi: [[-.0188, .0065], [.0188, .0065], [.0172, .029], [.0145, .0305], [-.0165, .033], [-.0185, .0315]],
  bonnet: [[-.0200, .0084], [.0200, .0084], [.0207, .0125], [.018, .02], [.006, .031], [-.010, .033], [-.0215, .024], [-.0215, .0125]],
  helmet: [[-.0205, .002], [.0205, .002], [.0205, .009], [.016, .0215], [.006, .0275], [-.006, .0275], [-.016, .0215], [-.0205, .009]],
  turban: [[-.0205, .003], [.0205, .003], [.0235, .012], [.0205, .023], [.009, .0305], [-.009, .0305], [-.0215, .023], [-.0240, .012]],
  melon: [[-.0188, .0065], [.0188, .0065], [.0188, .017], [.0145, .0265], [.006, .0305], [-.006, .0305], [-.0145, .0265], [-.0188, .017]],
  canotier: [[-.0186, .008], [.0186, .008], [.0186, .022], [-.0186, .022]],
  feutre: [[-.0188, .0065], [.0188, .0065], [.0172, .021], [.0125, .0295], [.003, .0272], [-.0125, .030], [-.0175, .021]],
  paille: [[-.0186, .0065], [.0186, .0065], [.0165, .019], [.008, .0255], [-.008, .0255], [-.0165, .019]],
  foulard: [[-.0205, -.013], [-.004, -.013], [.012, .0065], [.0195, .0085], [.0165, .0175], [.006, .0225], [-.008, .0222], [-.0185, .015], [-.0225, .002]],
};
const AUTRES_NOMS = { boater: 'canotier', lady: 'paille', straw: 'paille', bowler: 'melon', fedora: 'feutre', scarf: 'foulard', beanie: 'bonnet' };
const RUBANS = new Set(['top', 'melon', 'canotier', 'feutre', 'paille', 'kepi', 'cap', 'bicorne', 'tricorne']);
const COIFFURES_F = ['chignon', 'long', 'carre', 'chignon', 'tresse', 'boucle'], COIFFURES_H = ['court', 'court', 'raie', 'boucle', 'court', 'raie'];
const EXPRESSIONS = ['content', 'content', 'calme', 'calme', 'ravi', 'attentif'];
// nombre de tirages que consommait le pantin plat d'avant la 2.2.0 : les scènes déjà écrites gardent leur hasard
const TIRAGES = o => 274 + (o.dress ? 1 : 0) + (o.pouf ? 38 : 0) + ({ cap: 31, top: 39, tricorne: 32, bicorne: 31, kepi: 34, bonnet: 34, helmet: 34, turban: 34 }[o.hat] || 0);
const multi = L => (x, y) => { let z = 0; for (const V of L) z = Math.max(z, V.surface(x, y)); return z; };
const multiDevant = L => (z, y) => { let x = -Infinity; for (const V of L) { const q = V.devant(y, z); if (q != null) x = Math.max(x, q); } return x === -Infinity ? 0 : x; };
// bande en écharpe : de l'épaule droite à la hanche gauche, devant comme dans le dos
function baudrier(parent, V, color, { y = .080, amp = .0215, l = .0052, dehors = .0011 } = {}) {
  const n = LEGER ? 16 : 40, pos = [], uv = [], G = (i, j, o) => { const th = i / n * Math.PI * 2, s = y + amp * Math.sin(th) * (1 - .12 * Math.abs(Math.sin(th))) + (j - .5) * l; return [...V.point(s, th, o), i / n * .09, j * l]; }, T = (...L) => L.forEach(q => { pos.push(q[0], q[1], q[2]); uv.push(q[3] * UV_SCALE, q[4] * UV_SCALE); });
  for (let i = 0; i < n; i++) { const A = G(i, 0, dehors), B = G(i + 1, 0, dehors), C = G(i + 1, 1, dehors), D = G(i, 1, dehors), a = G(i, 0, -.0004), b = G(i + 1, 0, -.0004), c = G(i + 1, 1, -.0004), d = G(i, 1, -.0004); T(A, C, B); T(A, D, C); T(D, d, C); T(C, d, c); T(A, B, a); T(B, b, a); }
  parent.add(poser(geoDe(pos, uv), color));
}
// visage : crâne, nez, yeux, sourcils, joues, oreilles, bouche, et au besoin moustache, barbe, lunettes. Se lit de face comme de profil
function visage(head, o, un, choix, skin) {
  const mach = un(-.0010, .0012), F = new Volume(lisser(lignes(VISAGE, 1, un(.97, 1.05)).map((r, i) => (i < 4 ? { ...r, b: r.b + mach * (1 - i / 4), d: r.d * (1 + mach * 60) } : r)), LEGER ? 1 : 3), { e: 2.12 }); head.add(poser(peau(F, { n: LEGER ? 12 : 24 }), skin)); 
  const nez = o.nez ?? un(.75, 1.25), pointe = un(-.0008, .0010), rose = '#' + new THREE.Color(skin).lerp(new THREE.Color('#d8674e'), .34).getHexString();
  const NZ = new Volume(lisser([{ s: -.0066, a: .0118, b: .0166, d: .0014 }, { s: -.0053 + pointe, a: .0118, b: .0166 + .0036 * nez, d: .0025 }, { s: -.0032 + pointe, a: .0118, b: .0166 + .0049 * nez, d: .0026 }, { s: .0008, a: .0125, b: .0168 + .0020 * nez, d: .0014 }, { s: .0042, a: .0130, b: .0168, d: .0008 }]), { e: 2 }); head.add(poser(peau(NZ, { n: LEGER ? 8 : 14 }), '#' + new THREE.Color(skin).lerp(new THREE.Color('#d8674e'), .10).getHexString()));
  const expr = o.expression ?? choix(EXPRESSIONS), poil = o.hair || '#4a3022', enfant = o.age === 'enfant' || (o.scale || 1) < .75 && (o.scale || 1) > .5, oy = .0036, ox = .0140, ry = (expr === 'attentif' || expr === 'surpris' ? .0036 : .0031) * (enfant ? 1.15 : 1);
  for (const sg of [1, -1]) {
    const [p, nn] = surPeau(F, ox, oy, sg); nn[0] += .45;
    pastille(head, p, nn, .0025, ry, .0009, '#fbf6ea'); const q = p.map((v, i) => v + nn[i] / Math.hypot(...nn) * .00058); q[0] += .0004; pastille(head, q, nn, .00168, Math.min(ry * .78, .0025), .0007, o.yeux || '#1d1512');
    pastille(head, [q[0] + .0006, q[1] + .0009, q[2] + sg * .0002].map((v, i) => v + nn[i] / Math.hypot(...nn) * .00055), nn, .00048, .00048, .0003, '#ffffff');                  // éclat
    const haus = { ravi: .0016, attentif: .0010, surpris: .0024, content: .0006, calme: 0, severe: -.0010, triste: .0004 }[expr] ?? 0, pente = expr === 'severe' ? .0016 : expr === 'triste' ? -.0014 : .0002;
    trait(head, [[.0112, oy + .0050 + haus], [.0137, oy + .0060 + haus * 1.1], [.0157, oy + .0053 + haus - pente]].map(([x, y]) => { const [a, m] = surPeau(F, x, y, sg), L = Math.hypot(...m); return a.map((v, i) => v + m[i] / L * .0003); }), .00062, o.sourcils || shade(poil, .85));
    { const [a, m] = surPeau(F, .0108, -.0050, sg); pastille(head, a, m, .0032, .0026, .0004, rose); }                                                        // joue
    { const z = F.surface(-.002, -.0008); const or = new THREE.Group(); or.position.set(-.002, -.0008, sg * (z - .0004)); or.rotation.y = -sg * .35; head.add(or); pastille(or, [0, 0, 0], [0, 0, sg], .0030, .0044, .0016, skin); pastille(or, [.0002, .0002, sg * .0010], [0, 0, sg], .0017, .0028, .0010, shade(skin, .82)); }   // oreille
  }
  { const c = { ravi: .0026, content: .0017, calme: .0005, attentif: .0010, surpris: 0, severe: -.0009, triste: -.0015 }[expr] ?? .001, by = -.0108, l = expr === 'ravi' ? .0068 : .0056, Z = [-1, -.6, -.2, .2, .6, 1];
    if (expr === 'surpris') pastille(head, [F.devant(by, 0) + .0001, by, 0], [1, -.1, 0], .0016, .0021, .0006, '#7a2f2a');
    else { trait(head, Z.map(z => { const y = by + c * (z * z - .4); return [(F.devant(y, z * l) ?? .014) + .0002, y, z * l]; }), .00058, '#9c4a3f'); if (expr === 'ravi') { const f = multiDevant([F]); head.add(poser(colle(shapeOf([[-.0044, by + .0002], [.0044, by + .0002], [.0026, by - .0017], [-.0026, by - .0017]]), f, .0003, 1, true), '#fbf3e4')); } } }
  if (o.mustache) for (const sg of [1, -1]) trait(head, [[.0006, -.0076], [.0036, -.0081], [.0068, -.0072]].map(([z, y]) => [(F.devant(y, z) ?? .013) + .0009, y, sg * z]), .00125, o.mustache);
  if (o.beard) { const B = new Volume(lisser(lignes([[-.0275, .003, .0095, .0040], [-.0235, -.002, .0148, .0080], [-.018, -.0065, .0168, .0112], [-.0125, -.0085, .0172, .0132], [-.0118, -.0085, .0150, .0132], [-.006, -.0075, .0060, .0146], [.0005, -.0055, .0005, .0153]])), { e: 2.1 }); head.add(poser(peau(B), o.beard)); }
  if (o.lunettes) for (const sg of [1, -1]) { const [p, m] = surPeau(F, ox + .0006, oy, sg), a = new THREE.Mesh(new THREE.TorusGeometry(.0036, .00036, 5, LEGER ? 10 : 18), foilMat('#c9a74e')); a.position.set(p[0] + .0018, p[1], p[2] + sg * .0012); a.lookAt(a.position.x + m[0], a.position.y, a.position.z + m[2]); head.add(a); }
  return F;
}
function personne(o, g, body, legs, arms) {
  const n = rangPantin++, h = mulberry32(o.graine ?? 7919 * (n + 1)), un = (a, b) => a + (b - a) * h(), choix = L => L[Math.floor(h() * L.length)];
  const robe = !!o.dress, femme = robe && !o.homme && !o.beard && !o.mustache, k = o.corpulence ?? un(.94, 1.09), kd = o.corpulence ?? un(.95, 1.12), age = o.age ?? 'adulte';
  const skin = o.skin || '#e9c6a4', legC = o.legs || '#3c3a48', shoe = o.shoes || '#2a211c', bodyC = o.body || '#c4443a', shirt = o.shirt || '#efe9dc', col = o.body2 || bodyC;
  const vol = { body: [], head: [], legs: [[], []], arms: [[], []] };
  const colleSur = (parent, shp, L, th, color, mat) => { const f = multi(L); for (const sg of [1, -1]) parent.add(poser(colle(shp, f, th, sg), color, mat)); };
  const colleDevant = (parent, shp, L, th, color, mat) => { const f = multiDevant(L); parent.add(poser(colle(shp, f, th, 1, true), color, mat)); };
  const bande = (parent, V, y0, y1, dehors, color, mat) => parent.add(poser(peau(V, { de: y0, a: y1, dehors }), color, mat));
  // ---- jambes : hanche en (0, .052), genou à −.0225, semelle à −.0525
  [-1, 1].forEach((side, i) => {
    const lg = new THREE.Group(); lg.position.set(0, .052, side * .0056 * Math.min(1.08, kd)); body.add(lg); const lc = side < 0 ? shade(legC, .9) : legC, nu = legC === skin;
    const haut = new Volume(lisser(lignes([[-.0255, -.0036, .0036, .0034], [-.0225, -.0050, .0052, .0047], [-.012, -.0058, .0060, .0053], [-.002, -.0066, .0066, .0056], [.0035, -.0050, .0050, .0045]], nu ? .88 : 1)), { e: 2.1 }); lg.add(poser(peau(haut), lc));
    const bas = articulation(lg, -.0225), jambe_ = new Volume(lisser(lignes([[-.0482, -.0046, .0046, .0042], [-.0465, -.0047, .0047, .0043], [-.036, nu ? -.0056 : -.0052, .0048, .0045], [-.026, -.0050, .0051, .0047], [-.0215, -.0044, .0045, .0042], [-.0195, -.0026, .0028, .0026]], nu ? .84 : 1)), { e: 2.1 }); bas.add(poser(peau(jambe_), lc));
    if (!nu) bande(bas, jambe_, -.0482, -.0466, .0005, shade(lc, .78));                                      // ourlet
    // chaussure : du talon à la pointe, semelle plate et débordante
    const sh = new Volume(lisser([{ s: -.0066, a: -.0516, b: -.0470, d: .0026 }, { s: -.0052, a: -.0517, b: -.0440, d: .0040 }, { s: .0, a: -.0517, b: -.0428, d: .0043 }, { s: .0048, a: -.0517, b: -.0452, d: .0042 }, { s: .0100, a: -.0517, b: -.0470, d: .0043 }, { s: .0140, a: -.0516, b: -.0480, d: .0036 }, { s: .0156, a: -.0514, b: -.0494, d: .0020 }]).map(r => ({ s: -r.s, a: r.a, b: r.b, d: r.d })).reverse(), { e: 3, angle: Math.PI / 2 }); bas.add(poser(peau(sh), shoe));
    const sem = new THREE.Shape([[-.0068, -.0030], [-.0055, -.0043], [.0, -.0044], [.005, -.0041], [.0105, -.0045], [.0145, -.0036], [.0158, 0], [.0145, .0036], [.0105, .0045], [.005, .0041], [0, .0044], [-.0055, .0043], [-.0068, .0030]].map(p => new THREE.Vector2(...p)));
    const sg_ = new THREE.ExtrudeGeometry(sem, { depth: .0013, bevelEnabled: false }); sg_.rotateX(-Math.PI / 2); sg_.translate(0, -.0525, 0); bas.add(poser(sg_, shade(shoe, .62)));
    vol.legs[i].push(haut, jambe_, sh); legs.push(lg);
  });
  // ---- torse
  const T = new Volume(lisser(lignes(femme ? BUSTE : TORSE, k, kd)), { nominal: .00225 }); body.add(poser(peau(T), bodyC)); vol.body.push(T);
  const cou = new Volume(lignes([[.104, -.0048, .0062, .0052], [.1105, -.0046, .0060, .0049], [.1165, -.0046, .0062, .0048]]), { e: 2 }); body.add(poser(peau(cou), shade(skin, .93)));
  const nue = bodyC === skin;
  if (!nue) {
    colleDevant(body, shapeOf([[-.0058, .1088], [.0058, .1088], [.0012, .084], [-.0012, .084]]), [T], .0004, shirt);                                     // plastron
    for (const z of [1, -1]) colleDevant(body, shapeOf([[z * .0056, .1092], [z * .0086, .105], [z * .0074, .0955], [z * .0010, .0815], [z * .0008, .085]]), [T], .0011, shade(bodyC, .8));   // revers
    const colV = new Volume(lignes([[.1068, -.0066, .0080, .0066], [.1115, -.0058, .0072, .0060]]), { e: 2 }); body.add(poser(peau(colV, { bouts: false }), shirt)); body.add(poser(peau(colV, { dehors: -.0006 }), shade(skin, .8)));   // col droit
    if (!femme) for (let q = 0; q < 3; q++) { const y = .0755 - q * .0105, x = T.devant(y, .0011); pastille(body, [x + .0002, y, .0011], [1, 0, .1], .00135, .00135, .0007, o.buttons || '#d9c27a'); }
    trait(body, [.082, .072, .06, .0475].map(y => [T.devant(y, -.0012) + .0001, y, -.0012]), .00028, shade(bodyC, .62));                                    // bord croisé du devant
    bande(body, T, .0445, .0468, .0005, shade(bodyC, .78));                                                                                               // ourlet
    if (!femme) for (const y of [.0565]) colleSur(body, shapeOf([[-.0015, y], [.0085, y], [.0085, y + .0022], [-.0015, y + .0022]]), [T], .0007, shade(bodyC, .82));   // rabat de poche
    trait(body, [.100, .085, .068, .05].map(y => { const S = T.section(y); return [S.a - .0001, y, 0]; }), .00026, shade(bodyC, .66));                       // couture du dos
  } else { trait(body, [.098, .085, .07].map(y => [T.devant(y, 0), y, 0]), .0002, shade(skin, .84)); }
  if (o.tie) { colleDevant(body, shapeOf([[-.0016, .1062], [.0016, .1062], [.0024, .088], [0, .0852], [-.0024, .088]]), [T], .0012, o.tie); const y = .1072; pastille(body, [T.devant(y, 0) + .0012, y, 0], [1, .2, 0], .0021, .0017, .0014, shade(o.tie, .88)); }
  if (o.belt) { const e = robe && o.jupe !== false ? .0030 : .0009; bande(body, T, .0565, .0630, e, o.belt); pastille(body, [T.devant(.0597, 0) + e, .0597, 0], [1, 0, 0], .0021, .0025, .0007, '#d4ad55', bradMat); }
  if (o.sash) baudrier(body, T, o.sash);
  if (o.lace) for (let q = 0; q < 4; q++) pastille(body, [T.devant(.1035 - q * .0042, 0) + .0010, .1035 - q * .0042, 0], [1, .3, 0], .0042 - q * .0005, .0030, .0014, q % 2 ? shade(o.lace, .93) : o.lace);
  if (o.tablier) { colleDevant(body, shapeOf([[-.0090, .0445], [.0090, .0445], [.0084, .062], [.0055, .092], [-.0055, .092], [-.0084, .062]]), [T], .0010, o.tablier); bande(body, T, .0615, .0642, .0012, shade(o.tablier, .85)); }
  if (o.echarpe) { const E = new Volume(lisser(lignes([[.1035, -.0092, .0110, .0092], [.1065, -.0098, .0118, .0098], [.111, -.0084, .0104, .0084]])), { e: 2 }); body.add(poser(peau(E), o.echarpe)); colleDevant(body, rect(.0012, .078, .0062, .106), [T], .0024, shade(o.echarpe, .9)); }
  // ---- jupe : un cône de papier plissé, articulé à la taille (il suit les cuisses quand on s'assoit)
  let jupe = null;
  if (robe && o.jupe !== false) {
    const y1 = typeof o.jupe === 'number' ? o.jupe : .0125, H = .062 - y1, large = Math.min(.0235, .0152 + H * .17);
    jupe = new THREE.Group(); jupe.position.y = .058; body.add(jupe);
    const J = new Volume(lisser([{ s: y1 - .058, a: -large, b: large * .98, d: large * .86 }, { s: y1 - .058 + H * .3, a: -large * .93, b: large * .90, d: large * .80 }, { s: y1 - .058 + H * .68, a: -.0170, b: .0164, d: .0142 }, { s: .0005, a: -.0128 * k, b: .0132 * k, d: .0104 * kd }, { s: .0045, a: -.0118 * k, b: .0122 * k, d: .0095 * kd }]), { e: 2.05 }); jupe.add(poser(peau(J), bodyC));
    const N = LEGER ? 8 : 14; for (let q = 0; q < N; q++) { const th = (q + .5) / N * Math.PI * 2, R_ = [.001, .012, .026, 1].map((d, i) => J.point(i === 3 ? y1 - .058 + .0006 : -.004 - d * (H / .05), th, .00005)); trait(jupe, R_, .00034, shade(bodyC, .74)); }   // plis
    bande(jupe, J, y1 - .058, y1 - .058 + .0034, .0005, o.ourlet || shade(bodyC, .7)); vol.jupe = J;
  }
  // ---- tête
  const head = new THREE.Group(); head.position.set(.003, .128, 0); body.add(head);
  const F = visage(head, o, un, choix, skin), poil = o.hair || '#4a3022', enfant = o.age === 'enfant'; vol.head.push(F);
  // ---- bras : épaule en (0, .1), coude à −.021, poignet à −.042, main jusqu'à −.0535
  const zb = Math.max(...[.09, .095, .1].map(y => T.section(y).d)) + .0006;
  [-1, 1].forEach((side, i) => {
    const am = new THREE.Group(); am.position.set(0, .1, side * zb); body.add(am); const ac = side < 0 ? shade(col, .9) : col, nu = col === skin, w = nu ? .86 : 1;
    const haut = new Volume(lisser(lignes([[-.0245, -.0030, .0030, .0028], [-.0215, -.0044, .0044, .0040], [-.010, -.0050, .0052, .0045], [-.002, -.0056, .0056, .0047], [.0014, -.0047, .0047, .0039], [.0034, -.0024, .0024, .0020]], w)), { e: 2.05 }); am.add(poser(peau(haut), ac));
    const bas = articulation(am, -.021), av = new Volume(lisser(lignes([[-.0418, -.0040, .0040, .0036], [-.040, -.0043, .0043, .0039], [-.030, -.0043, .0043, .0039], [-.0225, -.0043, .0043, .0039], [-.0185, -.0026, .0026, .0024]], w)), { e: 2.05 }); bas.add(poser(peau(av), ac));
    if (!nu) { bande(bas, av, -.0418, -.0388, .0006, o.revers || shade(ac, .78)); const P = new Volume(lignes([[-.0432, -.0036, .0036, .0032], [-.0412, -.0037, .0037, .0033]]), { e: 2 }); bas.add(poser(peau(P), shirt)); }
    const libre = new THREE.Group(), poing = new THREE.Group(); bas.add(libre, poing); const sk = o.gants || skin;
    const paume = new Volume(lisser(lignes([[-.0494, -.0036, .0040, .0020], [-.0465, -.0042, .0044, .0023], [-.0435, -.0034, .0034, .0024], [-.0412, -.0026, .0026, .0022]])), { e: 2.2 }); bas.add(poser(peau(paume, { n: LEGER ? 8 : 12 }), sk));
    const doigt = (gr, pts, r) => gr.add(poser(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), LEGER ? 2 : 5, r, LEGER ? 4 : 7, false), sk)), bout = (gr, p, r) => pastille(gr, p, [0, 0, 1], r, r, r, sk, null, LEGER ? 5 : 7);
    for (let d = 0; d < 4; d++) { const x = -.0028 + d * .00205, L = [.0040, .0050, .0052, .0044][d], r = .00108; doigt(libre, [[x, -.0480, 0], [x + .0002, -.0480 - L * .6, side * -.0003], [x + .0004, -.0480 - L, side * -.0010]], r); bout(libre, [x + .0004, -.0480 - L, side * -.0010], r);
      doigt(poing, [[x, -.0482, side * .0012], [x, -.0506, side * .0004], [x, -.0500, side * -.0026], [x, -.0474, side * -.0028]], r * 1.05); bout(poing, [x, -.0474, side * -.0028], r); }
    doigt(libre, [[.0034, -.0446, side * -.0006], [.0058, -.0468, side * -.0012], [.0064, -.0496, side * -.0016]], .00112); bout(libre, [.0064, -.0496, side * -.0016], .00112);
    doigt(poing, [[.0034, -.0448, side * -.0010], [.0048, -.0470, side * -.0026], [.0032, -.0488, side * -.0034]], .00115); bout(poing, [.0032, -.0488, side * -.0034], .00115);
    am.userData.mains = { libre, poing }; vol.arms[i].push(haut, av); arms.push(am);
    const b = new THREE.Mesh(new THREE.SphereGeometry(.0022, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2.2), bradMat); b.scale.y = .5; b.rotation.x = side * Math.PI / 2; b.position.set(0, -.0005, side * (haut.surface(0, -.0005) - .0001)); b.castShadow = true; b.userData.volume = true; am.add(b);   // l'attache parisienne reste la signature
  });
  g.userData.head = head; if (o.age === 'enfant') head.scale.setScalar(1.22);      // un enfant : la tête compte pour un tiers de la taille
  return { vol, head, F, jupe, h, choix, un, poil, skin, femme, enfant };
}
// coiffure : une coque posée sur le crâne, limitée en bas par la ligne des cheveux et en haut par le chapeau
function coiffer(C, o, plafond) {
  const { F, head, choix, poil, femme, skin } = C, tire = choix(femme ? COIFFURES_F : COIFFURES_H), a = new THREE.Color(poil), b = new THREE.Color(skin), rase = Math.hypot(a.r - b.r, a.g - b.g, a.b - b.b) < .42 && Math.abs(a.getHSL({}).h - b.getHSL({}).h) < .03 && a.getHSL({}).l > .3 * b.getHSL({}).l;
  const style = o.coiffure ?? (rase ? 'chauve' : o.age === 'vieux' && !femme ? 'degarni' : tire);      // cheveux couleur de peau : crâne rasé
  if (style === 'chauve' || o.pouf) return;
  const long = style === 'long' || style === 'carre', bas = th => { const u = Math.abs(((th + Math.PI) % (2 * Math.PI)) - Math.PI) / Math.PI;     // 0 devant, 1 derrière
    const front = style === 'raie' ? .0098 + .0022 * Math.sin(th * 1.0) : style === 'degarni' ? .0150 : .0104, K = long ? [[0, front], [.24, .0085], [.34, .0015], [.46, style === 'long' ? -.0150 : -.0125], [1, style === 'long' ? -.0160 : -.0130]] : [[0, front], [.24, .0088], [.36, .0030], [.47, .0040], [.62, -.0060], [1, -.0090]];
    let i = 0; while (i < K.length - 2 && K[i + 1][0] < u) i++; return lerp(K[i][1], K[i + 1][1], smooth(clamp((u - K[i][0]) / (K[i + 1][0] - K[i][0])))); };
  const n = LEGER ? 16 : 32, m = LEGER ? 5 : 9, haut = Math.min(.0191, plafond), ep = style === 'boucle' ? .0026 : .0018, chauve = style === 'degarni' ? .0148 : Infinity, pos = [], uv = [];
  const G = (i, j) => { const th = i / n * Math.PI * 2, b = Math.min(bas(th), haut - .0004), v = j / m, y = lerp(b, haut, 1 - (1 - v) ** 1.5), e = j === 0 ? -.0004 : ep * (.72 + .28 * smooth(Math.min(1, j / 2))) + (style === 'boucle' ? .0009 * Math.sin(th * 9 + j * 2.1) * Math.sin(j * 1.9 + th * 3) : .00022 * Math.sin(th * 13 + j * .4)); const p = F.point(Math.min(y, .0190), th, e); if (y > .0165) p[1] += e * (y - .0165) / .0026; return p; };
  const fini = Math.min(m, m), T = (...L) => L.forEach(p => { pos.push(...p); uv.push((Math.atan2(p[2], p[0]) * .016) * UV_SCALE, p[1] * UV_SCALE); });
  for (let i = 0; i < n; i++) for (let j = 0; j < fini; j++) { const A = G(i, j), B = G(i + 1, j), D = G(i, j + 1), E = G(i + 1, j + 1); if ((A[1] + D[1]) / 2 > chauve) continue; T(A, D, E); T(A, E, B); }
  if (plafond > .0191 && chauve === Infinity) for (let i = 0; i < n; i++) { const A = G(i, m), B = G(i + 1, m); T(A, [-.0005, .0191 + ep * 1.05, 0], B); }
  head.add(poser(geoDe(pos, uv), poil));
  const boule = (x, y, z, r, q = 1, c = poil) => pastille(head, [x, y, z], [0, 0, 1], r, r * q, r, c, null, LEGER ? 7 : 12);
  if (style === 'chignon') { const y = plafond < .015 ? -.006 : .0085; boule(-.0225, y, 0, .0068); const a = new THREE.Mesh(new THREE.TorusGeometry(.0048, .0009, 5, 14), paperMat(o.ruban || shade(poil, 1.7))); a.position.set(-.0186, y, 0); a.rotation.y = Math.PI / 2; a.userData.volume = true; head.add(a); }
  if (style === 'long') { const L = new Volume(lisser([{ s: -.036, a: -.0185, b: -.0095, d: .0078 }, { s: -.030, a: -.0205, b: -.0080, d: .0112 }, { s: -.020, a: -.0212, b: -.0070, d: .0140 }, { s: -.010, a: -.0208, b: -.0060, d: .0156 }, { s: .002, a: -.0206, b: -.0050, d: .0164 }]), { e: 2.2 }); head.add(poser(peau(L), poil)); }
  if (style === 'carre') { const L = new Volume(lisser([{ s: -.0195, a: -.0200, b: -.0010, d: .0158 }, { s: -.0185, a: -.0212, b: .0010, d: .0170 }, { s: -.008, a: -.0208, b: .0010, d: .0168 }, { s: .003, a: -.0205, b: .0000, d: .0164 }]), { e: 2.3 }); head.add(poser(peau(L), poil)); }
  if (style === 'tresse') for (let q = 0; q < 7; q++) boule(-.0195 - .0012 * Math.sin(q * .6), -.0085 - q * .0047, 0, .0037 - q * .00024, 1.05, q % 2 ? shade(poil, .86) : poil), q === 6 && boule(-.0195, -.0085 - q * .0047 - .003, 0, .0026, .8, o.ruban || '#b8443a');
  if (style === 'boucle' && !LEGER) for (let q = 0; q < (femme ? 22 : 12); q++) { const v = (q % 11) / 10, th = lerp(.52, 1.48, femme ? v : q / 11) * Math.PI, p = F.point((femme ? -.0085 + .0062 * Math.floor(q / 11) : -.0045) + .0012 * Math.sin(q * 2.3), th, .0012); if (p[1] < plafond - .003) boule(...p, femme ? .0038 : .0030); }
}
function chapeau(C, o) {
  if (AUTRES_NOMS[o.hat]) o = { ...o, hat: AUTRES_NOMS[o.hat] }; const { head, F } = C, P = HATS[o.hat]; if (!P) return Infinity;
  const hc = o.hatColor || '#2b2a2e', V = volumeDe(shapeOf(P), { ratio: o.hat === 'foulard' ? .86 : .90, axe: 'y', nominal: .00325 }), y0 = V.rows[0].s; V.e = 2.05;
  for (const r of V.rows) { const S = F.section(clamp(r.s, F.rows[0].s, .0189)); if (r.s < .0150 && o.hat !== 'foulard') { r.a = Math.min(r.a, S.a - .0021); r.b = Math.max(r.b, S.b + .0016); } if (r.s < .0165) r.d = Math.max(r.d, S.d + .0020); }
  head.add(poser(peau(V, { n: LEGER ? 12 : 28 }), hc)); C.vol.head.push(V);
  const bord = (r, h, opt, y = y0 + .0008) => head.add(bordChapeau(V, y, r, h, hc, opt)), rond = (a, b = a) => () => [a, b];
  if (o.hat === 'top') bord(rond(.0275, .0245), t => .0022 * Math.sin(t) ** 2);
  if (o.hat === 'melon') bord(rond(.0255, .0232), t => .0030 * Math.sin(t) ** 2);
  if (o.hat === 'canotier') bord(rond(.0295, .0275), () => 0);
  if (o.hat === 'feutre') bord(rond(.0290, .0262), t => .0030 * Math.sin(t) ** 2 - .0016 * Math.max(0, Math.cos(t)));
  if (o.hat === 'paille') bord(t => { const q = 1 + .02 * Math.sin(t * 5); return [.0390 * q, .0365 * q]; }, () => -.0042);
  if (o.hat === 'cap') bord(rond(.0300, .0190), () => -.0012, { de: -.95, a: .95 });
  if (o.hat === 'kepi') bord(rond(.0280, .0190), () => -.0026, { de: -.95, a: .95 });
  if (o.hat === 'helmet') bord(rond(.0235, .0205), () => -.0010);
  if (o.hat === 'tricorne') { const c = t => Math.pow((1 + Math.cos(3 * t)) / 2, 1.3); bord(t => { const q = .0205 + .0135 * c(t); return [q, q * .96]; }, t => .0118 * (1 - c(t)) + .0014); }
  if (o.hat === 'bicorne') { const c = t => Math.cos(t) ** 4; bord(t => { const q = .0205 + .0150 * c(t); return [q, q * .92]; }, t => .0225 * (1 - c(t)) ** 1.2 + .0008); }
  if (o.hat === 'turban' && !LEGER) for (let q = 0; q < 4; q++) trait(head, Array.from({ length: 9 }, (_, i) => V.point(.006 + q * .0055 + .0035 * Math.sin(i / 8 * Math.PI * 2 + q), i / 8 * Math.PI * 2, .0001)), .0005, shade(hc, .8));
  if (RUBANS.has(o.hat)) head.add(poser(peau(V, { de: y0 + .0022, a: y0 + .0056, dehors: .0005 }), o.hatBand || shade(hc, .6)));
  if (o.hat === 'bonnet') head.add(poser(peau(V, { de: y0, a: y0 + .0050, dehors: .0010 }), o.hatBand || shade(hc, .82)));
  if (o.cockade) for (const [r, c] of [[.0042, o.cockade], [.0026, '#f4efe2'], [.0013, '#2f4f8f']]) { const [p, m] = surPeau(V, .006, o.hat === 'bicorne' || o.hat === 'tricorne' ? .0185 : .016, 1); p[2] += o.hat === 'bicorne' || o.hat === 'tricorne' ? .0062 : 0; pastille(head, p, m, r, r, .0010 + (.0042 - r) * .3, c); }
  if (o.plume) trait(head, [[-.004, .020, .012], [-.012, .034, .013], [-.022, .042, .010], [-.032, .040, .006]], .0018, o.plume);
  return o.hat === 'foulard' ? -.02 : y0 + .0024;
}
const deForme = (parent, L, pts, color, opt) => { const V = volumeDe(shapeOf(pts), opt); parent.add(poser(peau(V, { n: opt?.n ?? TOURS }), color, opt?.mat)); L?.push(V); return V; };
function casque(head, o) {      // coque ouverte devant, bourrelet du joint ; dedans, un vrai visage, ou la visière dorée baissée
  const h = mulberry32(o.graine ?? 7919 * ++rangPantin), un = (a, b) => a + (b - a) * h(), r = .0245, al = .98, seg = LEGER ? 14 : 28, axe = g => g.rotateZ(-Math.PI / 2);
  head.add(poser(peau(new Volume(lignes([[-.0275, -.0150, .0150, .0138], [-.0262, -.0165, .0165, .0152], [-.0222, -.0165, .0165, .0152], [-.0205, -.0150, .0150, .0138]]), { e: 2 })), '#b7bbc2'));
  head.add(poser(axe(new THREE.SphereGeometry(r, seg, seg, 0, Math.PI * 2, al, Math.PI - al)), '#f3f1ec'));
  const dans = new THREE.SphereGeometry(r * .955, seg, seg, 0, Math.PI * 2, al, Math.PI - al); axe(dans); { const I = dans.index.array; for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]]; const N = dans.attributes.normal; for (let i = 0; i < N.count; i++) N.setXYZ(i, -N.getX(i), -N.getY(i), -N.getZ(i)); } head.add(poser(dans, '#38424e'));
  const j = new THREE.TorusGeometry(r * Math.sin(al), .0013, 8, seg * 2); j.rotateY(Math.PI / 2); j.translate(r * Math.cos(al), 0, 0); head.add(poser(j, '#cfccc4'));
  const or = foilMat('#d9a53a', { metal: .7, rough: .28 });
  if (o.visor === 'down') head.add(poser(axe(new THREE.SphereGeometry(r * .99, seg, seg >> 1, 0, Math.PI * 2, 0, al + .03)), null, or));
  else { const t = new THREE.Group(); t.scale.setScalar(.80); t.position.set(.0045, -.0008, 0); head.add(t); const oo = { ...o, hair: o.hair || '#6b4a32' }, F = visage(t, oo, un, L => L[Math.floor(h() * L.length)], o.skin || '#e9c6a4'); coiffer({ F, head: t, choix: () => 'court', poil: oo.hair, skin: o.skin }, { coiffure: 'court' }, Infinity);
    const v = new THREE.SphereGeometry(r * 1.045, seg, 8, 0, Math.PI * 2, .02, .5); v.rotateZ(.32); head.add(poser(v, null, or)); }
}
function cheval(o, body, legs) {
  const c = o.body || '#7a5236', l = o.legs || '#2b211c', L = [], cr = o.mane || l;
  deForme(body, L, [[-.076, .090], [-.072, .100], [-.058, .1065], [-.03, .1035], [.015, .1025], [.044, .109], [.060, .104], [.064, .092], [.056, .078], [.040, .070], [.008, .0675], [-.03, .071], [-.056, .075], [-.070, .081]], c, { axe: 'x', ratio: .86, max: .0190, n: LEGER ? 12 : 22 });
  deForme(body, L, [[.030, .104], [.036, .118], [.050, .139], [.062, .147], [.078, .141], [.079, .131], [.071, .116], [.066, .098], [.058, .084]], c, { axe: 'auto', ratio: .56 });
  const t = new THREE.Group(); body.add(t); const V = deForme(t, L, [[.054, .144], [.062, .1505], [.073, .1485], [.088, .137], [.1005, .1255], [.1045, .1175], [.101, .1125], [.093, .1125], [.080, .1205], [.066, .1265], [.056, .134]], c, { axe: 'auto', ratio: .66 });
  deForme(t, null, [[.0935, .1275], [.1005, .1255], [.1046, .1175], [.1012, .1122], [.0940, .1122], [.0905, .118]], shade(c, .72), { axe: 'auto', ratio: .74 });
  for (const sg of [1, -1]) { const [p, n] = surPeau(V, .0735, .1405, sg); pastille(t, p, n, .0026, .0029, .0012, '#1a1310'); pastille(t, p.map((v, i) => v + [.0006, .0009, sg * .0011][i]), n, .0007, .0007, .0004, '#fff'); const [q, m] = surPeau(V, .1000, .1195, sg); pastille(t, q, m, .0013, .0010, .0005, '#1a1310');
    const e = new THREE.ConeGeometry(.0032, .0125, LEGER ? 5 : 9); e.scale(1, 1, .6); const E_ = poser(e, c); E_.position.set(.0605, .1545, sg * .0045); E_.rotation.set(sg * .22, 0, .12); t.add(E_); }
  const n = LEGER ? 7 : 13; for (let i = 0; i < n; i++) { const k = i / (n - 1), x = lerp(.0315, .0630, k ** .85), y = lerp(.1090, .1505, k); for (const sg of [1, -1]) { const m = pastille(body, [x - .0010, y - .0020, sg * .0021], [0, 0, 1], .0044, .0078, .0022, (i + (sg > 0)) % 2 ? cr : shade(cr, 1.25)); m.rotation.set(0, 0, -.55 - .5 * k); } }      // crinière en mèches
  { const p = [[-.073, .098, 0], [-.086, .092, 0], [-.094, .074, .001], [-.096, .052, 0]]; trait(body, p, .0040, cr); trait(body, p.map(([x, y, z]) => [x + .0025, y - .004, z + .0024]), .0032, shade(cr, 1.2)); trait(body, p.map(([x, y, z]) => [x + .0018, y - .006, z - .0024]), .0030, cr); }
  for (const [x, side] of [[-.055, -1], [-.055, 1], [.04, -1], [.04, 1]]) {
    const lg = new THREE.Group(), ar = x < 0; lg.position.set(x, .075, side * .0098); body.add(lg); const cc = side < 0 ? shade(c, .93) : c;
    deForme(lg, null, ar ? [[-.0125, .014], [.0105, .014], [.0085, -.004], [.0045, -.022], [.0018, -.036], [.0030, -.044], [.0032, -.064], [-.0036, -.064], [-.0034, -.044], [-.0062, -.034], [-.0052, -.020], [-.0110, -.004]] : [[-.0085, .012], [.0090, .012], [.0070, -.006], [.0046, -.028], [.0052, -.036], [.0034, -.044], [.0034, -.064], [-.0034, -.064], [-.0032, -.044], [-.0044, -.036], [-.0044, -.026], [-.0070, -.006]], cc, { axe: 'y', ratio: .72, max: .0072 });
    deForme(lg, null, [[-.0042, -.0625], [.0042, -.0625], [.0056, -.068], [-.0046, -.068]], o.balzanes || cc, { axe: 'y', ratio: .86 }); deForme(lg, null, [[-.0048, -.0675], [.0056, -.0675], [.0080, -.075], [-.0058, -.075]], shade(l, .8), { axe: 'y', ratio: .80 }); legs.push(lg);
  }
  return L;
}
function chien(o, body, legs) {
  const c = o.body || '#d9a441', l = o.legs || '#5a3d2b', L = [];
  deForme(body, L, [[-.032, .036], [-.030, .045], [-.018, .0475], [.010, .0465], [.026, .0490], [.033, .043], [.031, .030], [.020, .0245], [-.004, .0275], [-.022, .0285]], c, { axe: 'x', ratio: .84, max: .0100 });
  deForme(body, L, [[.017, .040], [.022, .054], [.034, .058], [.040, .050], [.033, .036]], c, { axe: 'auto', ratio: .74 });
  const V = deForme(body, L, [[.0215, .058], [.0225, .067], [.0300, .0725], [.0385, .0705], [.0425, .0635], [.0410, .0545], [.0320, .0505], [.0240, .0525]], c, { axe: 'y', ratio: .88 });
  deForme(body, null, [[.0355, .0620], [.0460, .0600], [.0525, .0580], [.0525, .0530], [.0450, .0505], [.0355, .0515]], '#' + new THREE.Color(c).lerp(new THREE.Color('#fff4e0'), .35).getHexString(), { axe: 'x', ratio: .82 });
  pastille(body, [.0525, .0578, 0], [1, .3, 0], .0026, .0021, .0017, '#1b1512');
  for (const sg of [1, -1]) { const [p, n] = surPeau(V, .0382, .0640, sg); n[0] += .4; pastille(body, p, n, .0021, .0025, .0009, '#1a1310'); pastille(body, p.map((v, i) => v + [.0008, .0008, sg * .0008][i]), n, .0006, .0006, .0003, '#fff'); trait(body, [[.040, .0535, sg * .0062], [.046, .0523, sg * .0050], [.051, .0535, sg * .0022]], .00035, shade(l, .7));
    const e = pastille(body, [.0255, .0610, sg * .0098], [0, 0, 1], .0052, .0092, .0017, l); e.rotation.set(sg * .20, 0, .25); }
  trait(body, [[-.029, .043, 0], [-.040, .050, 0], [-.047, .061, 0], [-.044, .070, 0]], .0025, c); pastille(body, [-.044, .070, 0], [0, 0, 1], .0028, .0030, .0028, '#' + new THREE.Color(c).lerp(new THREE.Color('#fff4e0'), .5).getHexString());
  if (o.collar) body.add(poser(new THREE.TorusGeometry(.0088, .0013, 6, 16).rotateX(Math.PI / 2).rotateZ(-.45).translate(.0300, .0500, 0), o.collar));
  for (const [x, side] of [[-.02, -1], [-.02, 1], [.02, -1], [.02, 1]]) {
    const lg = new THREE.Group(); lg.position.set(x, .03, side * .0056); body.add(lg); const cc = side < 0 ? shade(c, .93) : c;
    deForme(lg, null, x < 0 ? [[-.0072, .007], [.0068, .007], [.0050, -.004], [.0016, -.015], [.0026, -.025], [-.0026, -.025], [-.0036, -.014], [-.0062, -.003]] : [[-.0050, .006], [.0054, .006], [.0038, -.006], [.0028, -.025], [-.0026, -.025], [-.0032, -.006]], cc, { axe: 'y', ratio: .74 }); deForme(lg, null, [[-.0030, -.0245], [.0034, -.0245], [.0062, -.0275], [.0062, -.030], [-.0032, -.030]], l, { axe: 'y', ratio: .72 }); legs.push(lg);
  }
  return L;
}
function postiches(C, o) {
  const { head } = C;
  if (o.pouf) {      // coiffure haute poudrée des années 1780 : nuage de cheveux, rouleaux, ruban, plume
    const V = new Volume(lisser([{ s: -.010, a: -.0205, b: -.0085, d: .0150 }, { s: .000, a: -.0225, b: -.0040, d: .0172 }, { s: .0075, a: -.0230, b: .0120, d: .0178 }, { s: .0110, a: -.0232, b: .0190, d: .0180 }, { s: .024, a: -.0225, b: .0190, d: .0182 }, { s: .038, a: -.0170, b: .0145, d: .0148 }, { s: .047, a: -.0095, b: .0080, d: .0082 }, { s: .0500, a: -.003, b: .002, d: .0020 }]), { e: 2.1 }); head.add(poser(peau(V, { n: LEGER ? 12 : 24 }), o.pouf)); C.vol.head.push(V);
    for (const sg of [1, -1]) for (let q = 0; q < 3; q++) { const [p] = surPeau(V, -.014 + q * .0012, -.004 + q * .0085, sg); const c = new THREE.CapsuleGeometry(.0033, .008, 3, LEGER ? 6 : 10); c.rotateZ(Math.PI / 2 - .25); const m = poser(c, shade(o.pouf, .94)); m.position.set(p[0], p[1], p[2] + sg * .0008); head.add(m); }
    head.add(poser(peau(V, { de: .0165, a: .0202, dehors: .0007 }), o.poufRibbon || '#7da0c8')); pastille(head, [V.devant(.0184, .008) + .0008, .0184, .008], [1, 0, .5], .0040, .0032, .0022, o.poufRibbon || '#7da0c8');
    if (o.plume) trait(head, [[-.002, .044, .004], [.002, .060, .005], [-.006, .074, .005], [-.018, .078, .004]], .0022, o.plume);
  }
  if (o.queue) { trait(head, [[-.0185, -.006, 0], [-.0232, -.0115, 0], [-.0225, -.022, 0]], .0024, o.hair || '#4a3022'); pastille(head, [-.0222, -.0098, 0], [0, 0, 1], .0028, .0024, .0056, o.queue); }
}
// ---------------------------------------------------------------- mise en volume
// Tout ce qu'une scène ajoute en carte plate sur un pantin (robe, cape, sac, collier, chapeau, motif) est repris ici :
// une silhouette au milieu devient un volume, une paire de grandes plaques aussi, un petit morceau épouse la surface,
// un objet rigide (sabre, sacoche) est écarté pour reposer dessus. Marche pour les personnes comme pour les bêtes.
function mettreEnVolume(racine, L, { bete = false, tete = null, crane = false, skip = [] } = {}) {
  const inv = new THREE.Matrix4(), M = new THREE.Matrix4(), sk = new Set(skip), faits = new Set(), liste = [], oreilles = []; let aire0 = 0; racine.updateWorldMatrix(true, true); inv.copy(racine.matrixWorld).invert();
  // une pièce collée sur une autre (la sangle d'une sacoche) est enroulée pour elle-même : sinon elle resterait dans le plan d'origine quand son support se déplace
  const detache = q => { for (const m of [...q.children]) { if (sk.has(m)) continue; if (m.isMesh && m.userData.volume !== true) { detache(m); for (const c of [...m.children]) if (c.isMesh) { m.updateMatrix(); c.updateMatrix(); c.matrix.premultiply(m.matrix).decompose(c.position, c.quaternion, c.scale); q.add(c); c.updateMatrixWorld(true); } } else detache(m); } }; detache(racine);
  const visite = q => { for (const c of [...q.children]) { if (sk.has(c) || c.userData.volume || c.userData.plat) continue; if (c.isMesh) liste.push(c); visite(c); } }; visite(racine);
  const surf = (x, y) => { let z = 0; for (const V of L) z = Math.max(z, V.surface(x, y)); return z; }, zNom = (x, y) => { let z = 0, nom = .00225; for (const V of L) { const q = V.surface(x, y); if (q > 0) nom = Math.max(nom, V.nominal); z = Math.max(z, q); } return nom; };
  const remplace = (m, geo, mat) => { const n = new THREE.Mesh(geo.applyMatrix4(M.clone().invert()), mat); n.castShadow = m.castShadow; n.receiveShadow = true; Object.assign(n.userData, m.userData, { volume: true }); n.position.copy(m.position); n.quaternion.copy(m.quaternion); n.scale.copy(m.scale); n.visible = m.visible; const par = m.parent, i = par.children.indexOf(m); n.parent = par; m.parent = null; par.children[i] = n; };
  const infos = liste.map(m => { M.multiplyMatrices(inv, m.matrixWorld); const e = M.elements, forme = m.geometry.userData.forme, plan = forme && Math.abs(e[10]) > .995 && e[10] > 0; return { m, plan, z: e[14], th: forme?.ep ?? 0, shape: plan ? new THREE.Shape(forme.pts.map(p => new THREE.Vector2(p.x * e[0] + p.y * e[4] + e[12], p.x * e[1] + p.y * e[5] + e[13]))) : null }; });
  for (const I of infos) {
    if (faits.has(I.m)) continue; const { m } = I; M.multiplyMatrices(inv, m.matrixWorld); const mat = Array.isArray(m.material) ? m.material[0] : m.material;
    if (!I.plan) { if (Math.abs(I.z) > .0019) { const b = new THREE.Box3().setFromObject(m).applyMatrix4(inv); const s = surf((b.min.x + b.max.x) / 2, (b.min.y + b.max.y) / 2), pousse = s - Math.min(Math.abs(b.min.z), Math.abs(b.max.z)); if (pousse > 0 && s > .003) { const v = new THREE.Vector3(0, 0, Math.sign(I.z) * (pousse + .0002)).transformDirection(new THREE.Matrix4().multiplyMatrices(inv, m.parent.matrixWorld).invert()); m.position.addScaledVector(v, pousse + .0002); } } m.userData.volume = true; continue; }
    const P = I.shape.getPoints(), X = P.map(p => p.x), Y = P.map(p => p.y), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y), aire = Math.abs(THREE.ShapeUtils.area(P)), az = Math.abs(I.z);
    let dehors = 0, tot = 0; for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) { const x = lerp(x0, x1, (i + .5) / 7), y = lerp(y0, y1, (j + .5) / 7); if (!dedans(P, x, y)) continue; tot++; if (surf(x, y) < .0012) dehors++; }
    const centre = az < I.th / 2 || az < .0021 && I.th > .0026, jumelle = !centre && infos.find(J => J !== I && J.plan && !faits.has(J.m) && Math.abs(J.z + I.z) < 1e-5 && Math.abs(J.th - I.th) < 1e-6 && Math.abs(Math.abs(THREE.ShapeUtils.area(J.shape.getPoints())) - aire) < aire * .02 && Math.abs(J.shape.getPoints()[0].x - P[0].x) < 3e-4);
    // tête de bête : une petite carte dressée au-dessus du crâne est une oreille ou une corne ; il en faut une de chaque côté
    if (crane && L.length && I.th > .0006) {
      const e = oreilles.find(e => I.th < .0016 && !centre && dedans(e.P, P.reduce((q, p) => q + p.x / P.length, 0), P.reduce((q, p) => q + p.y / P.length, 0)));
      if (e) { remplace(m, colle(I.shape, (x, y) => e.z + Math.max(e.V.surface(x, y), .0002), .0004, Math.sign(I.z) || 1), mat); continue; }
      const top = Math.max(...L[0].rows.map(r => L[0].point(r.s, 0)[1]), ...L[0].rows.map(r => L[0].point(r.s, Math.PI)[1]));
      if ((centre || jumelle) && dehors / Math.max(1, tot) > .3 && y1 > top + .002 && aire < .45 * aire0) {
        const suivante = centre && infos.slice(infos.indexOf(I) + 1).find(J => J.plan && Math.abs(J.z) < J.th / 2 && Math.abs(J.th - I.th) < 1e-6 && Math.abs(Math.abs(THREE.ShapeUtils.area(J.shape.getPoints())) - aire) < aire * .5); if (suivante) { m.removeFromParent(); continue; }      // les deux oreilles dessinées en décalé : on garde celle de devant
        const V = volumeDe(I.shape, { axe: 'auto', ratio: .42 }), xb = (x0 + x1) / 2, z = Math.max(.0012, .58 * Math.max(L[0].surface(xb, y0 + .001), L[0].surface(P.reduce((q, p) => (p.y < q.y ? p : q)).x, y0 + .001), .4 * Math.max(...L[0].rows.map(r => r.d))));
        if (V) { const g2 = peau(V, { n: 12 }).translate(0, 0, -z), par = m.parent; if (jumelle) { faits.add(jumelle.m); jumelle.m.removeFromParent(); } const n2 = new THREE.Mesh(g2.applyMatrix4(M.clone().invert()), mat); n2.castShadow = n2.receiveShadow = true; n2.userData.volume = true; n2.position.copy(m.position); n2.quaternion.copy(m.quaternion); n2.scale.copy(m.scale); remplace(m, peau(V, { n: 12 }).translate(0, 0, z), mat); par.add(n2); oreilles.push({ P, V, z }); continue; }
      }
      if (!L.length || aire > aire0) aire0 = aire;
    } else aire0 = Math.max(aire0, aire);
    if (centre || (jumelle && dehors / Math.max(1, tot) > .3 && aire > .00022)) {
      const chap = tete && !bete && x0 < -.012 && x1 > .012 && y1 > .012, ax = bete || (!tete && (x1 - x0) > 1.6 * (y1 - y0)) ? 'auto' : 'y', V = volumeDe(I.shape, { axe: ax, ratio: chap ? .9 : bete ? .72 : tete ? .8 : .78, nominal: az + I.th / 2, max: bete ? .034 : Infinity });
      if (V) {
        if (!bete) for (const r of V.rows) { let need = 0; for (const W of L) { const S = W.section(clamp(r.s, W.rows[0].s, W.rows.at(-1).s)); if (!S || r.s < W.rows[0].s - .004 || r.s > W.rows.at(-1).s + .003) continue; const cov = Math.min(r.b, S.b) - Math.max(r.a, S.a); if (cov > .55 * (S.b - S.a)) { need = Math.max(need, S.d); if (chap || !tete) { r.a = Math.min(r.a, S.a - .0008); r.b = Math.max(r.b, S.b + .0008); } } else if (cov > 0) need = Math.max(need, S.d * .9); } r.d = Math.max(r.d, need + .0012 + (chap ? .0012 : 0)); }
        if (tete && !bete && y0 < .0035) for (const r of V.rows) if (r.s < .0098) r.b = Math.min(r.b, Math.max(r.a + .002, .0045));      // perruque, capuche, voile : le visage reste dégagé
        remplace(m, peau(V, { n: bete ? TOURS : LEGER ? 12 : 24 }), mat); L.push(V); if (jumelle) { faits.add(jumelle.m); jumelle.m.removeFromParent(); } if (chap) V.chapeau = true; if (!tete && !bete && y0 < .034 && x1 - x0 > .024) V.jupe = true; continue;
      }
    }
    const sg = Math.sign(I.z) || 1;
    if (I.th >= .0028) { let s = 0; for (const p of P) s = Math.max(s, surf(p.x, p.y)); for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) s = Math.max(s, dedans(P, lerp(x0, x1, (i + .5) / 5), lerp(y0, y1, (j + .5) / 5)) ? surf(lerp(x0, x1, (i + .5) / 5), lerp(y0, y1, (j + .5) / 5)) : 0); const pousse = s + I.th / 2 - az; if (pousse > 0) m.position.z += sg * pousse; m.userData.volume = true; continue; }   // rigide
    // une bande ou un rang de motifs qui traverse toute la largeur (ceinture, galon, damier, bandeau) fait le tour : elle se rejoint devant et derrière
    let tour = null; if (!bete) { const ym = (y0 + y1) / 2, W = L.filter(V => V.c > .99 && ym >= V.rows[0].s && ym <= V.rows.at(-1).s).sort((a, b) => b.section(ym).d - a.section(ym).d)[0];
      if (W) { const S = W.section(ym), G = infos.filter(J => J.plan && !faits.has(J.m) && Math.abs(J.z - I.z) < 1e-5 && Math.abs(J.th - I.th) < 1e-6).flatMap(J => J.shape.getPoints()), a = Math.min(...G.map(p => p.x)), b = Math.max(...G.map(p => p.x)), l = S.b - S.a;
        if (b - a > .78 * l && b - a < 1.5 * l && a < S.a + .2 * l && b > S.b - .2 * l) tour = (u, v, o) => W.point(v, sg * Math.PI * (1 - clamp((u - a) / (b - a))), o); } }
    const nom = zNom((x0 + x1) / 2, (y0 + y1) / 2), th = Math.max(.0003, Math.min(I.th, .0009)) + clamp(az - I.th / 2 - nom, 0, .006) * .45 + (tete && !bete && y1 > .0095 && !L.some(V => V.chapeau) ? .0020 : 0); remplace(m, colle(I.shape, surf, th, sg, false, tour), mat);      // sur le crâne : par-dessus les cheveux
  }
}
function dedans(P, x, y) { let r = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i].y > y) !== (P[j].y > y) && x < (P[j].x - P[i].x) * (y - P[i].y) / (P[j].y - P[i].y) + P[i].x) r = !r; return r; }
// bête ou figure faite à la main dans une scène (cartes, pattes en groupes) : relief(p) lui donne du volume, à appeler
// juste avant de souder ses pièces. p : { body, legs, head?, neck? }
export function relief(p) {
  const membres = [...(p.legs || []).map(l => l.g || l), ...(p.arms || [])], tetes = [p.neck, p.head].filter(q => q && q !== p.body);
  const corps = []; mettreEnVolume(p.body, corps, { bete: true, skip: [...membres, ...tetes] });
  { let q = p.body; while (q.parent) q = q.parent; p.racine = q; FIGURES.push(p); } for (const q of tetes) mettreEnVolume(q, [], { bete: true, crane: q === p.head, skip: tetes.filter(r => r !== q) });
  for (const l of membres) { const V = []; mettreEnVolume(l, V, { bete: true, skip: [l.userData.pli] }); if (l.userData.bas) mettreEnVolume(l.userData.bas, V, { bete: true }); const e = Math.max(.002, ...V.map(v => Math.max(...v.rows.map(r => r.d)))), s = Math.sign(l.position.z) || 1; l.position.z = s * Math.max(Math.abs(l.position.z), (p.arms || []).includes(l) ? Math.max(0, ...corps.map(v => v.surface(l.position.x, l.position.y))) + e * .8 : e * 1.06); }
  return p;
}
// contrôle (./diorama qualite) : ce que tient une main la touche, ou touche ce qu'elle touche. Distance à l'axe de l'avant-bras et de la main
export const LACHES = [], LACHE = .0085;      // .005 : la main elle-même
function tenue(p, a, objets) {
  a.updateWorldMatrix(true, true); const inv = a.matrixWorld.clone().invert(), M = new THREE.Matrix4(), T = new THREE.Triangle(), P = [-.012, -.024, -.034, -.041, -.048, -.054].map(y => new THREE.Vector3(0, y, 0)), q = new THREE.Vector3();
  const L = objets.map(o => { let d = Infinity; const b = new THREE.Box3(); let coul = null; o.traverse(m => { if (!m.isMesh) return; coul ??= '#' + [].concat(m.material)[0].color?.getHexString(); M.multiplyMatrices(inv, m.matrixWorld); const g = m.geometry, A = g.attributes.position, I = g.index, n = I ? I.count : A.count;
    for (let i = 0; i < n; i += 3) { [T.a, T.b, T.c].forEach((v, k) => { v.fromBufferAttribute(A, I ? I.getX(i + k) : i + k).applyMatrix4(M); b.expandByPoint(v); }); for (const v of P) d = Math.min(d, T.closestPointToPoint(v, q).distanceTo(v)); } }); return { d, b, coul }; }).filter(o => !o.b.isEmpty());
  const ok = new Set(L.filter(o => o.d < LACHE)); for (let n = -1; n !== ok.size;) { n = ok.size; for (const o of L) if (!ok.has(o) && [...ok].some(k => k.b.clone().expandByScalar(.002).intersectsBox(o.b))) ok.add(o); }
  for (const o of L) LACHES.push({ ok: ok.has(o),  p, mm: +((o.d - .005) * 1000 * p.s).toFixed(1), coul: o.coul });
}
// termine un pantin (une seule fois) : ce que la scène a ajouté prend du volume, la coiffure se glisse sous le chapeau,
// la main se ferme sur ce qu'elle tient, puis tout est soudé
function finirPantin(p) {
  if (p.fini) return; p.fini = true; const { g, body, legs, arms, C, o } = p, head = g.userData.head, us = UV_SCALE; uvScale(6);
  aPart(() => {
    if (C) {
      const avant = C.vol.head.length; mettreEnVolume(body, C.vol.body, { skip: [...legs, ...arms, head, C.jupe] }); const aussi = C.vol.head.length;
      let plafond = C.plafond ?? Infinity; const ajouts = head.children.filter(c => c.isMesh && !c.userData.volume && c.geometry.userData.forme); mettreEnVolume(head, C.vol.head, { tete: true });
      for (const V of C.vol.head.slice(avant)) if (V.chapeau) plafond = Math.min(plafond, V.rows.reduce((q, r) => (r.b - r.a > .03 ? Math.min(q, r.s) : q), Infinity) + .0024);
      const memes = ajouts.some(m => (Array.isArray(m.material) ? m.material[0] : m.material).color.getHexString() === new THREE.Color(C.poil).getHexString());
      if (plafond > -.01) coiffer(C, memes && !o.coiffure ? { ...o, coiffure: 'court' } : o, plafond);
      if (C.jupe && C.vol.body.some(V => V.jupe)) { C.jupe.removeFromParent(); p.jupe = null; }
      arms.forEach((a, i) => { const nu = p.propres[i], plus = a.children.filter(c => !nu.has(c)), habit = plus.filter(c => c.isMesh && c.geometry.userData.forme && new THREE.Box3().setFromBufferAttribute(c.geometry.attributes.position).max.y + c.position.y > -.02); mettreEnVolume(a, C.vol.arms[i], { skip: [a.userData.pli, ...plus.filter(c => !habit.includes(c))] }); const tient = plus.length > habit.length; a.userData.tient = tient; if (CAPTURE && tient) tenue(p, a, plus.filter(c => !habit.includes(c))); const { libre, poing } = a.userData.mains; (tient ? libre : poing).removeFromParent(); });
      const dBras = Math.max(...arms.map((a, i) => Math.max(...C.vol.body.map(V => Math.max(0, ...[.07, .08, .09, .098].map(y => V.surface(0, y))))))) + .0020; for (const a of arms) a.position.z = Math.sign(a.position.z) * Math.max(Math.abs(a.position.z), Math.min(dBras, .0215));
    } else if (p.corps) mettreEnVolume(body, p.corps, { bete: true, skip: legs });
    else { relief({ body, legs, arms, head }); FIGURES.pop(); }
    // ce que la scène a mis dans la main (un groupe : ombrelle, drapeau, lanterne) reste une pièce à part, que la scène peut animer
    const tenus = arms.flatMap((a, i) => (p.propres?.[i] ? a.children.filter(c => c.type === 'Group' && !p.propres[i].has(c) && c !== a.userData.pli) : []));
    for (const q of tenus) if (!q.userData.outil) bake(q, { skip: q.userData.garde || [], force: true });
    [...legs, ...arms].forEach(l => { const { pli, bas } = l.userData; if (bas) bake(bas, { force: true }); bake(l, { skip: [pli, ...tenus].filter(Boolean), force: true }); }); if (head) bake(head, { force: true }); if (p.jupe) bake(p.jupe, { force: true });
    bake(body, { skip: [...legs, ...arms, head, p.jupe].filter(Boolean), force: true });
    arms.forEach((a, i) => { if (a.userData.tient && p.propres[i]) { const t = a.children.filter(c => c !== a.userData.pli && !c.userData.soude); a.children.sort((x, y) => t.includes(x) - t.includes(y)); } });
  }, 77);
  uvScale(us); if (p.assise) asseoir(p);
}
export const finirPantins = () => { for (const p of PANTINS) finirPantin(p); };
// la jupe suit les cuisses, quoi que la scène ait fait des jambes après posePuppet
export function jupes() { for (const p of PANTINS) if (p.jupe && p.g.visible) { const [a, b] = p.legs.map(l => l.rotation.z), k = clamp((Math.min(a, b) - .5) / .7), v = lerp((a + b) / 2 * .55, Math.min(a, b), k); p.jupe.rotation.z = v; p.jupe.scale.x = lerp(1, .5, k); } }
export function puppet(o = {}, kind = 'person') {
  uvScale(6);
  const s = o.scale || 1, T = .0045;
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body); g.scale.setScalar(s);
  const legs = [], arms = [];
  const bradGeo = new THREE.SphereGeometry(.0034, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2.4); bradGeo.scale(1, .45, 1);
  const brad = (x, y, z) => { for (const sg of [1, -1]) { const b = new THREE.Mesh(bradGeo, bradMat); b.rotation.x = sg * Math.PI / 2; b.position.set(x, y, sg * z); b.castShadow = true; body.add(b); } };
  const skin = o.skin || '#e9c6a4';
  // détail collé sur les deux faces d'une pièce (œil, bouton, revers…) : la pièce est vue des deux côtés
  const both = (parent, shp, col, z0, th = .0012, mat) => { for (const sg of [1, -1]) { const m = carteSouple(shp, col, th, mat, { cut: false }); m.position.z = sg * (z0 + th / 2); parent.add(m); } };
  let C = null, corps = null;
  if (kind === 'person') {
    for (let k = TIRAGES(o); k > 0; k--) R();
    aPart(() => { C = personne(o, g, body, legs, arms); C.plafond = chapeau(C, o); postiches(C, o); }, 31);
  } else if (kind === 'astronaut') {
    // scaphandre en papier : pantalon à soufflets, bottes à semelle bleue, sac dorsal (PLSS), boîtier de poitrine,
    // casque à bulle avec visière dorée (o.visor = 'down') ou relevée (visage visible), gants à bouts bleus, écusson
    const suit = o.body || '#efebe2', dark = shade(suit, .84), metal = '#b7bbc2', sole = o.sole || '#5f7187', glove = o.glove || '#3d5d96';
    for (const side of [-1, 1]) {
      const lg = new THREE.Group(); lg.position.set(0, .054, side * .005); body.add(lg);
      const lc = side < 0 ? dark : suit;
      const bas = moities(lg, shapeOf([[-.0092, .002], [.0088, .002], [.0085, -.022], [.0079, -.039], [-.0079, -.039], [-.0087, -.022]]), -.0215, .7, lc, T);
      for (let k = 0; k < 3; k++) both(lg, rect(-.0084, -.0175 - k * .0032, .0082, -.0162 - k * .0032), shade(lc, .78), T / 2, .0006);   // soufflets du genou
      both(bas, shapeOf([[-.0088, -.0365], [.0084, -.0365], [.0098, -.0435], [.0178, -.0465], [.0184, -.0505], [-.0094, -.0505]]), '#dedad2', T / 2);   // botte
      both(bas, rect(-.0094, -.0535, .0186, -.0503), sole, T / 2, .0012);                                                     // semelle bleue
      both(bas, rect(-.0088, -.0392, .0088, -.0372), metal, T / 2 + .0006, .0006);                                            // bord de botte
      legs.push(lg);
    }
    body.add(carteSouple(shapeOf([[-.02, .05], [.02, .05], [.022, .07], [.021, .099], [.015, .112], [-.015, .112], [-.021, .1], [-.022, .07]]), suit, T));
    const pack = carteSouple(shapeOf([[-.047, .062], [-.019, .064], [-.018, .118], [-.046, .12]]), '#e6e2d8', T * 1.6); body.add(pack);         // sac dorsal
    const ops = carteSouple(rect(-.045, .119, -.021, .131), '#d3cfc5', T * 1.4); body.add(ops);
    both(body, rect(-.043, .07, -.024, .074), '#8d9096', T * .8, .0007); both(body, rect(-.043, .1, -.024, .103), '#8d9096', T * .8, .0007);
    both(body, rect(-.038, .08, -.03, .092), '#c9c5bb', T * .8, .0007);
    const rcu = carteSouple(shapeOf([[.016, .077], [.029, .078], [.029, .096], [.016, .097]]), '#9da1a8', T * 1.8); body.add(rcu);              // boîtier de commande
    both(rcu, circle(.0016, .0225, .091), '#2b2b2e', T, .0006); both(rcu, rect(.019, .081, .026, .084), '#c43b30', T, .0006);
    both(body, circle(.0022, .011, .069), '#c43b30', T / 2, .0012); both(body, circle(.0022, .005, .061), '#2f5ea8', T / 2, .0012);          // raccords rouge et bleu
    both(body, rect(-.02, .049, .02, .053), shade(suit, .8), T / 2, .0007);
    if (o.camera) { const cam = carteSouple(rect(.024, .1, .034, .11), '#c7c8ca', .009); body.add(cam); both(cam, circle(.0028, .034, .105), '#1d1d1f', .0045, .001); }
    const head = new THREE.Group(); head.position.set(.002, .134, 0); body.add(head);
    handCut(rect(-.016, -.027, .016, -.02), { segs: 16 }); handCut(circle(.0245), { segs: 16 });      // (tirages d'autrefois)
    aPart(() => casque(head, o), 35);
    for (const side of [-1, 1]) {
      const am = new THREE.Group(); am.position.set(0, .103, side * .009); body.add(am);
      const ac = side < 0 ? dark : suit;
      am.add(carteSouple(shapeOf([[-.0078, .004], [.0078, .004], [.0071, -.022], [.0064, -.039], [-.0064, -.039], [-.0071, -.022]]), ac, T));
      for (let k = 0; k < 2; k++) both(am, rect(-.0068, -.019 - k * .003, .0068, -.018 - k * .003), shade(ac, .8), T / 2, .0005);
      both(am, rect(-.0066, -.0425, .0066, -.0385), metal, T / 2, .0009);                                                     // bague de poignet
      am.add(carteSouple(shapeOf([[-.006, -.042], [.006, -.042], [.0072, -.049], [.0052, -.0565], [-.002, -.0575], [-.0062, -.0515]]), '#e2ded6', T));
      both(am, shapeOf([[.0072, -.049], [.0052, -.0565], [-.002, -.0575], [-.0005, -.0535], [.004, -.052]]), glove, T / 2, .0007);   // bouts des doigts bleus
      if (side > 0) {                                                                                                         // écusson américain sur l'épaule
        both(am, rect(-.0052, -.012, .0052, -.0045), '#f2efe6', T / 2, .0007);
        for (let k = 0; k < 3; k++) both(am, rect(-.0052, -.012 + k * .0026, .0052, -.0108 + k * .0026), '#b83a33', T / 2 + .0007, .0004);
        both(am, rect(-.0052, -.0075, -.0008, -.0045), '#27447e', T / 2 + .0011, .0004);
      }
      arms.push(am);
    }
    brad(0, .103, .011); brad(0, .054, .01);
    g.userData.head = head;
  } else if (kind === 'dog' || kind === 'horse') {
    for (let k = kind === 'dog' ? 172 : 252; k > 0; k--) R();
    aPart(() => { corps = (kind === 'dog' ? chien : cheval)(o, body, legs); }, 33);
  }
  uvScale(1);
  const p = { g, body, legs, arms, kind: kind === 'astronaut' ? 'person' : kind, suit: kind === 'astronaut', robe: !!o.dress, s, C, corps, o, jupe: C?.jupe, propres: arms.map(a => new Set(a.children)) }; PANTINS.push(p); g.userData.pantin = p; return p;
}
// ---- démarche. Un cycle = deux pas. Pendant l'appui (fraction « appui » du cycle) le pied recule à vitesse constante
// sous le corps, donc il reste IMMOBILE sur le sol quand le corps avance ; puis il se lève, genou plié, et repasse devant.
// Le cycle suit la distance parcourue (p.parcours, posé par actor ou par la scène), pas l'horloge : aucun pied ne glisse.
const longueur = p => (p.kind === 'person' ? .0525 : membre(p).L) * p.s;
// géométrie du pied : posée une fois par pantin (les animaux des scènes ont des pattes de toute longueur)
function membre(p) {
  if (p._m) return p._m;
  if (p.kind === 'person') return p._m = p.suit ? { L: .0535, x0: -.0094, x1: .0186, y: -.0535 } : { L: .0525, x0: -.0068, x1: .0158, y: -.0525 };
  const b = new THREE.Box3(), v = new THREE.Vector3(), inv = new THREE.Matrix4(), m = new THREE.Matrix4(); let y = 0, x0 = 0, x1 = 0; const l = p.legs[0]; l.updateWorldMatrix(true, true); inv.copy(l.matrixWorld).invert();
  const P = []; l.traverse(o => { if (o.isMesh) { const a = o.geometry.attributes.position; m.multiplyMatrices(inv, o.matrixWorld); for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(m); P.push([v.x, v.y]); y = Math.min(y, v.y); } } });
  for (const [x, yy] of P) if (yy < y + .004) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
  return p._m = { L: Math.max(.01, -y), x0, x1, y: y || -.03 };
}
export function allure(p, v, pousse = false) {     // vitesse (unités par seconde de scène) → ouverture des jambes, part d'appui, longueur du cycle
  const course = v > .35 && !pousse, robe = p.robe ? .7 : 1, A = (course ? clamp(.56 + .4 * (v - .35), .56, .8) : clamp(.26 + 1.2 * v, .28, .62)) * robe, appui = course ? clamp(.42 - .26 * (v - .35), .2, .42) : .6;   // plus il court vite, plus il vole entre deux appuis
  return { A, appui, course, cycle: 2 * longueur(p) * Math.sin(A) / appui };
}
// une jambe à la phase u (0 = le talon se pose devant) → [angle de la cuisse, pli du genou, lever 0..1]
function jambe(u, A, appui, pli) {
  u = mod(u, 1);
  if (u < appui) { const k = u / appui; return [Math.asin(Math.sin(A) * (1 - 2 * k)), .06 * Math.sin(Math.PI * k), 0]; }
  const k = (u - appui) / (1 - appui), l = Math.sin(Math.PI * k); return [lerp(-A, A, smooth(k)) + .32 * pli * l, pli * Math.pow(l, .8), l];
}
// hauteur du corps qui pose sur le sol le point le plus bas des semelles, quels que soient les angles : rien ne flotte
function aplomb(p) {
  const M = membre(p), b = p.body.rotation.z; let bas = Infinity;
  for (const l of p.legs) {
    const c = Math.cos(l.rotation.z + b), s = Math.sin(l.rotation.z + b), pli = l.userData.pli, k = pli ? pli.rotation.z : 0, ky = pli ? pli.position.y : 0, ck = Math.cos(k), sk = Math.sin(k), e = l.scale.y;
    for (const x of [M.x0, M.x1]) { const y0 = M.y - ky, x2 = x * ck - y0 * sk, y2 = (x * sk + y0 * ck + ky) * e; bas = Math.min(bas, l.position.x * Math.sin(b) + l.position.y * Math.cos(b) + x2 * s + y2 * c); }
  }
  return -bas;
}
// les pieds sur ce qui les porte : une fois le pantin posé (jambes, roulis, révérence), on le relève si un de ses points
// bas passe sous yAt(x, z), le sol, la marche ou le mur qu'il survole. À appeler après actor(). descend : on le
// redescend aussi jusqu'à toucher ; yAt reçoit en troisième la hauteur en dessous de laquelle sa réponse ne sert à rien ; devant : regarde aussi à cette distance devant (en x), pour passer un rebord franc.
const _pied = new THREE.Vector3();
export function piedsPoses(p, yAt = solSous, { descend = false, devant = 0 } = {}) {
  let bas = null; const releve = () => {
  const seuil = .03 * (p.s || 1), y = p.g.position.y, sy = p.g.scale.y; p.g.scale.y = p.s || 1; p.g.updateMatrixWorld(true); bas = [];
  p.g.traverse(o => {
    if (!o.isMesh || o.userData.outil || new THREE.Box3().setFromObject(o).min.y >= y + seuil) return;
    // un point par petit cube de 2,5 mm, le plus bas : un soulier en compte des centaines, et chacun interroge le sol à chaque image
    const a = o.geometry.attributes.position, vus = new Map(), pts = [], q = v => Math.round(v / .0025);
    for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), k = q(x) + '|' + q(y) + '|' + q(z), v = vus.get(k); if (!v || y < v[1]) vus.set(k, [x, y, z]); }
    for (const v of vus.values()) pts.push(...v);
    bas.push({ o, pts });
  });
  p.g.scale.y = sy;
  };
  onUpdate(() => {
    if (!p.g.visible) return;
    if (!bas) releve();
    p.g.updateMatrixWorld(true);
    let lift = descend ? -1 : 0;
    for (const { o, pts } of bas) {
      if (!o.visible) continue;
      for (let i = 0; i < pts.length; i += 3) {
        _pied.set(pts[i], pts[i + 1], pts[i + 2]).applyMatrix4(o.matrixWorld);
        const sous = _pied.y + lift - .0008;
        let y = yAt(_pied.x, _pied.z, sous); if (devant) y = Math.max(y, yAt(_pied.x + devant * Math.cos(p.g.rotation.y), _pied.z - devant * Math.sin(p.g.rotation.y), sous));
        if (y + .0008 - _pied.y > lift) lift = y + .0008 - _pied.y;
      }
    }
    if (lift !== 0) p.g.position.y += lift;
  });
  return p;
}
// Un objet long tenu à la main (bâton, bourdon, canne, bêche, balai) : il coulisse dans la main pour que sa pointe s'arrête
// au sol au lieu de s'y enfoncer. outil(p, objet) après actor() ; objet : le groupe accroché au bras ; yAt(x, z, sous) : le sol.
const _out = new THREE.Vector3(), _axe = new THREE.Vector3();
export function outil(p, o, yAt = solSous) {
  let pts = null; const repos = o.position.clone(); o.traverse(q => { q.userData.outil = true; }); (p.outils ??= []).push(o);
  onUpdate(() => {
    if (!p.g.visible) return;
    if (!pts) { pts = []; o.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(o.matrixWorld).invert(), vus = new Set(), m = new THREE.Matrix4();
      o.traverse(q => { const a = q.isMesh && q.geometry.attributes.position; if (!a) return; m.multiplyMatrices(inv, q.matrixWorld); for (let i = 0; i < a.count; i++) { _out.fromBufferAttribute(a, i).applyMatrix4(m); const k = _out.toArray().map(v => v.toFixed(4)).join(); if (!vus.has(k)) { vus.add(k); pts.push(_out.clone()); } } });
      const b = new THREE.Box3().setFromPoints(pts), s = b.getSize(new THREE.Vector3()), long = pts.reduce((m, q) => (q.length() > m.length() ? q : m), pts[0]); o.userData.axe = s.y > .8 * Math.max(s.x, s.z) && Math.abs(long.x) < .2 * Math.abs(long.y) ? new THREE.Vector3(0, 1, 0) : long.clone().normalize(); }
    o.position.copy(repos); p.g.updateMatrixWorld(true);
    for (let passe = 0; passe < 3; passe++) {      // en coulissant, la pointe change de marche : on recommence
    let d = 0; for (const q of pts) { _out.copy(q).applyMatrix4(o.matrixWorld); d = Math.max(d, yAt(_out.x, _out.z, _out.y) + .0006 - _out.y); }
    if (d <= 0) return;
    d += .0004; _axe.copy(o.userData.axe).transformDirection(o.matrixWorld); if (_axe.y < 0) _axe.negate();
    const r = d / Math.max(.35, _axe.y) / (p.s || 1); _axe.copy(o.userData.axe); if (_out.copy(_axe).transformDirection(o.matrixWorld).y < 0) _axe.negate();
    o.position.add(_axe.applyQuaternion(o.quaternion).multiplyScalar(r)); o.updateMatrixWorld(true);
    }
  });
  return o;
}
// assis, le vêtement s'arrête au siège (le bas de la robe ou du manteau s'enfonçait de 2 à 3 cm dans le banc ou le sol)
const ASSISE = .0452;
function asseoir(p) {
  p.estAssis = p.assise; const hors = new Set([...p.legs, ...p.arms, p.g.userData.head, p.jupe]), L = [], va = (q, M) => { for (const c of q.children) { if (hors.has(c)) continue; c.updateMatrix(); const N = M.clone().multiply(c.matrix); if (c.isMesh) L.push([c, N]); va(c, N); } }; va(p.body, new THREE.Matrix4());
  for (const [m, M] of L) {
    if (!m.userData.debout) { const a = m.geometry.attributes.position, v = new THREE.Vector3(), inv = M.clone().invert(); let g = null;
      for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(M); if (v.y >= ASSISE) continue; g ??= m.geometry.clone(); v.y = ASSISE; v.applyMatrix4(inv); g.attributes.position.setXYZ(i, v.x, v.y, v.z); }
      m.userData.debout = m.geometry; m.userData.assis = g || m.geometry; }
    m.geometry = p.assise ? m.userData.assis : m.userData.debout; }
}
const plie = (l, a) => { const { pli, tient } = l.userData; if (pli) pli.rotation.z = tient ? 0 : a; };   // un bras qui tient quelque chose reste droit : l'objet reste dans la main
// pose d'un pantin. mode : walk · run · lope · hop · idle · cheer · push · point · wave · sit · salute · reach · climb · carry · photo
// Les gestes sont saccadés (12 poses par seconde) ; la marche est continue, calée sur la distance : p.parcours (unités
// de scène), que actor() tient à jour. Une scène qui déplace elle-même un pantin pose p.parcours (voir distance) avant
// d'appeler, et au besoin p.foulee, sa vitesse habituelle (une constante) : elle règle la longueur de ses pas.
export function posePuppet(p, t, mode = 'walk', ph = 0) {
  const ts = step12(t), rate = mode === 'run' ? 16 : mode === 'lope' ? 7 : mode === 'hop' ? 6 : 9, c = osc(ts, rate, ph), c2 = osc(ts, rate, ph + Math.PI / 2);
  const moving = mode === 'walk' || mode === 'run' || mode === 'push' || mode === 'lope', [back, front] = p.arms;
  p.legs.forEach(l => { l.scale.y = 1; plie(l, 0); }); p.arms.forEach(a => { plie(a, 0); if (a.userData.ouvert) { a.rotation.x = 0; a.userData.ouvert = false; } }); p.body.rotation.z = 0;
  if (moving) {
    const v = p.vitesse ?? p.foulee ?? (mode === 'run' ? .5 : mode === 'lope' ? .8 : p.parcours != null ? .3 : .15), al = allure(p, v, mode === 'push' && p.vitesse == null);
    const u = ph / (2 * Math.PI) + (p.phase ?? (p.parcours != null ? p.parcours / al.cycle : cyc(t, Math.max(1, Math.round(rate * TL.D / (2 * Math.PI))))));
    const w = p.vitesse != null ? smooth(clamp(v / .05)) : 1, bal = Math.cos(2 * Math.PI * u);      // w : les jambes se rejoignent à l'arrêt
    p.body.rotation.z = (mode === 'run' ? -.13 : mode === 'push' ? -.2 : mode === 'lope' ? -.08 : -.035) * w;
    p.legs.forEach((l, i) => {
      const deux = p.kind === 'person', [a, k, lever] = jambe(u + (deux ? i * .5 : i === 0 || i === 3 ? 0 : .5), al.A, al.appui, (al.course ? 1.35 : .85) * (p.robe ? .5 : 1));
      if (deux) { l.rotation.z = a * w - p.body.rotation.z; plie(l, -k * w); } else { l.rotation.z = a * w; l.scale.y = 1 - .16 * lever * w; }   // une patte sans genou se rétracte un peu
    });
    p.body.position.y = aplomb(p) + (al.course ? (.005 + .02 * (.42 - al.appui)) * Math.max(0, -Math.cos(4 * Math.PI * (u - al.appui / 2))) : mode === 'lope' ? .013 * Math.abs(bal) : 0) * w;
    if (back) { const amp = al.A * .95 * w; back.rotation.z = -bal * amp - p.body.rotation.z * .6; front.rotation.z = bal * amp - p.body.rotation.z * .6; for (const a of p.arms) plie(a, (al.course ? 1.25 : .28 + .12 * Math.abs(bal)) * w); }
  } else if (p.kind === 'person') {
    p.legs.forEach(l => l.rotation.z = 0); if (back) back.rotation.z = front.rotation.z = 0;
    if (mode === 'idle' || mode === 'wave' || mode === 'point' || mode === 'salute' || mode === 'photo' || mode === 'carry') {      // debout : le poids passe doucement d'un pied sur l'autre, pieds à plat
      p.body.rotation.z = .016 * osc(ts, .8, ph) + .006 * osc(ts, 2.1, ph + 2); p.legs.forEach(l => l.rotation.z = -p.body.rotation.z);
    }
    p.body.position.y = aplomb(p);
  } else { p.legs.forEach(l => l.rotation.z = 0); p.body.position.y = 0; }
  if (!p.arms.length) return;
  if (mode === 'idle') { back.rotation.z = .07 * osc(ts, 1.1, ph) - .03; front.rotation.z = -.07 * osc(ts, .9, ph + 1) + .03; plie(back, .14); plie(front, .16 + .05 * osc(ts, 1.3, ph)); }
  if (mode === 'cheer') {                                 // un saut : genoux qui plient, élan, réception
    const k = .5 + .5 * c2, creux = Math.max(0, -c2); back.rotation.z = 2.55 + .3 * k; front.rotation.z = 2.85 - .3 * k; plie(back, .15 * (1 - k)); plie(front, .15 * k); for (const a of p.arms) { a.rotation.x = Math.sign(a.position.z) * .5; a.userData.ouvert = true; }      // bras en V, écartés de la tête et du chapeau
    p.legs.forEach(l => { l.rotation.z = .42 * creux; plie(l, -.8 * creux); }); p.body.position.y = aplomb(p) + Math.max(0, c2) * .012;
  }
  if (mode === 'wave') { back.rotation.z = 0; front.rotation.z = 2.45 + .1 * osc(ts, 14, ph); plie(front, .25 + .4 * osc(ts, 14, ph)); if (front.userData.pli?.rotation.z === 0) front.rotation.z = 2.6 + .35 * osc(ts, 14, ph); }
  if (mode === 'push') { back.rotation.z = front.rotation.z = 1.4; p.arms.forEach(a => plie(a, .15)); }
  if (mode === 'point') { front.rotation.z = 1.55; back.rotation.z = 0; }
  p.assise = mode === 'sit' || !!p.siege; if (p.fini && p.assise !== !!p.estAssis) asseoir(p);
  if (p.assise) { p.legs.forEach(l => { plie(l, 0); l.rotation.set(0, 0, 1.5); l.scale.y = 1; }); p.body.rotation.z = 0; p.body.position.y = -.045; }
  if (mode === 'salute') { front.rotation.z = 2.35; back.rotation.z = 0; }
  if (mode === 'photo') { front.rotation.z = 1.25; back.rotation.z = 1.05; }
  if (mode === 'carry') { front.rotation.z = .95; back.rotation.z = .8; }
  if (mode === 'reach') { p.body.rotation.z = -.42; front.rotation.z = .35 + .1 * Math.max(0, c); back.rotation.z = -.2; p.legs[0].rotation.z = .42; p.legs[1].rotation.z = .1; p.body.position.y = aplomb(p); }
  if (mode === 'climb') { back.rotation.z = 2.5 + .25 * c; front.rotation.z = 2.5 - .25 * c; p.legs[0].rotation.z = .5 * Math.max(0, c); p.legs[1].rotation.z = .5 * Math.max(0, -c); plie(p.legs[0], -.8 * Math.max(0, c)); plie(p.legs[1], -.8 * Math.max(0, -c)); p.body.position.y = 0; }
  if (mode === 'hop') {                                   // bonds de kangourou : pieds joints, paraboles lentes
    const u = mod(cyc(ts, Math.max(1, Math.round(rate * TL.D / (2 * Math.PI)))) + ph / (2 * Math.PI), 1), sol = 1 - 4 * u * (1 - u);
    p.legs.forEach(l => { l.rotation.z = -.1 + .4 * sol; plie(l, -.5 * sol); }); p.body.rotation.z = -.1; p.body.position.y = aplomb(p) + .034 * (1 - sol);
    back.rotation.z = .5; front.rotation.z = .7;
  }
}
// trajet : images-clés [[t, [x, z]], ...] → { x, z, v, phase, cap, repos } à tout instant. Les départs, les arrêts et les
// virages sont adoucis (moyenne glissante de ± 0,14 s) ; le pantin tourne avant de partir au lieu de pivoter d'un coup.
function trajet(p, keys, yAt) {
  const pos = track(keys, x => x), n = Math.ceil(TL.D * 30) + 1, X = new Float32Array(n), Z = new Float32Array(n), Vt = new Float32Array(n), F = new Float32Array(n), C = new Float32Array(n), Q = new Float32Array(n), Y = yAt === groundAt ? new Float32Array(n) : null;
  for (let i = 0; i < n; i++) { let x = 0, z = 0; for (let k = -4; k <= 4; k++) { const q = pos(i / 30 + k * .035); x += q[0]; z += q[1]; } X[i] = x / 9; Z[i] = z / 9; }
  let f = 0; for (let i = 0; i < n; i++) { const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1); Vt[i] = Math.hypot(X[b] - X[a], Z[b] - Z[a]) / ((b - a) / 30); if (i) f += Math.hypot(X[i] - X[i - 1], Z[i] - Z[i - 1]) / allure(p, (Vt[i] + Vt[i - 1]) / 2).cycle; F[i] = f; }
  const bouge = i => Vt[i] > .02, base = p.g.rotation.y; let cap = null, i = 0, mobile = false;
  const proche = (a, ref) => ref == null ? a : ref + mod(a - ref + Math.PI, 2 * Math.PI) - Math.PI;
  while (i < n) {
    if (bouge(i)) { mobile = true; const a = Math.max(0, i - 4), b = Math.min(n - 1, i + 4), dx = X[b] - X[a], dz = Z[b] - Z[a]; if (Math.hypot(dx, dz) > .001) cap = proche(-Math.atan2(dz, dx), cap); C[i++] = cap ?? base; continue; }
    let j = i; while (j < n && !bouge(j)) j++;                    // à l'arrêt de i à j : garde son cap, puis se tourne vers la suite
    let suite = null; if (j < n) { const b = Math.min(n - 1, j + 5); suite = proche(-Math.atan2(Z[b] - Z[j], X[b] - X[j]), cap); }
    const d0 = cap ?? suite ?? base, d1 = suite ?? d0, lt = Math.min(12, j - i);
    for (let k = i; k < j; k++) { C[k] = lerp(d0, d1, smooth(clamp((k - (j - lt)) / Math.max(1, lt)))); Q[k] = smooth(Math.min(1, (i ? (k - i) / 10 : 1), (j < n ? (j - k) / 10 : 1))); }
    if (j < n) cap = d1; i = j;
  }
  const Cs = new Float32Array(n); for (let k = 0; k < n; k++) { let q = 0; for (let m = -4; m <= 4; m++) q += C[clamp(k + m, 0, n - 1)]; Cs[k] = q / 9; }
  if (Y) for (let k = 0; k < n; k++) Y[k] = groundAt(X[k], Z[k]);
  const lire = (T, u) => { const k = Math.min(n - 2, Math.floor(u)); return lerp(T[k], T[k + 1], Math.min(1, u - k)); };
  return { mobile, at: t => { const u = clamp(t * 30, 0, n - 1); return { x: lire(X, u), z: lire(Z, u), v: lire(Vt, u), phase: lire(F, u), cap: lire(Cs, u), repos: lire(Q, u) }; },
    // marche ou bord : le pied monte avant l'obstacle et redescend après lui, jamais à travers
    y: (t, x, z) => { let y = yAt(x, z), m = 0; for (let k = -3; k <= 3; k++) { const u = clamp(t * 30 + k * 1.5, 0, n - 1); m += Y ? Y[Math.round(u)] : k ? yAt(lire(X, u), lire(Z, u)) : y; } return Math.max(y, m / 7); } };
}
// distance parcourue à l'instant t par un point f(t) → [x, z] que la scène déplace elle-même : p.parcours = d(t) avant
// posePuppet, et les pieds du pantin (ou du cheval) restent posés sur le sol
export function distance(f) {
  let T = null; return t => {
    if (!T) { const n = Math.ceil(TL.D * 30) + 1; T = new Float32Array(n); let a = f(0); for (let i = 1; i < n; i++) { const b = f(i / 30); T[i] = T[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]); a = b; } }
    const u = clamp(t * 30, 0, T.length - 1.001), k = Math.floor(u); return lerp(T[k], T[k + 1], u - k); };
}

// ---- foule lointaine (moteur ≥ 2.2.0)
// nuque et visage d'une tête en carton : cheveux d'un côté, deux yeux de l'autre. avant : +1 si la figure regarde vers son +z, −1 sinon ;
// (x, y) centre de la tête, r rayon, z plan de la carte (épaisseur ep), haut : là où commence le chapeau
export function teteDeCarte(parent, x, y, r, { z = 0, ep = .004, avant = 1, cheveux = '#4a3022', haut = Infinity } = {}) {
  aPart(() => {      // sans toucher au tirage au hasard de la scène
  const N = LEGER ? 10 : 16, P = []; for (let k = 0; k < N; k++) { const a = k / N * Math.PI * 2; P.push([x + Math.cos(a) * r * 1.05, Math.min(haut, y + Math.sin(a) * r * 1.05 + r * .06)]); }
  const h = cardPiece(shapeOf(P), cheveux, .0016); h.position.z = z - avant * (ep / 2 + .0008); parent.add(h);
  if (!LEGER) for (const s of [-1, 1]) { const o = cardPiece(circle(r * .11, x + s * r * .36, y + r * .05), '#1d1816', .0006, null, { cut: false }); o.position.z = z + avant * (ep / 2 + .0003); parent.add(o); }
  }, 31);
}
// un rang de spectateurs découpés, de (x0, z0) à (x1, z1), tournés vers regarde [x, z]. À garder loin de la caméra : devant, ce sont des `puppet`
export function foule(x0, z0, x1, z1, { n = null, t0 = TL.build[1] - 1, regarde = [0, 0], taille = 1, habits = ['#7a3b2e', '#2f4a6b', '#5b6b3a', '#8a6a3a', '#6b3b5b', '#3b5a5a', '#4a4040', '#d9b8a0', '#e2d2b0'], peaux = ['#f0cda8', '#e2b48e', '#c98f63', '#8a5a3a'], cheveux = ['#2a1c14', '#4a3022', '#7a5636', '#b98f55', '#d8d2c4'], chapeaux = ['#2b2622', '#5a4a3a', '#8a7a5a'], partChapeau = .4, partRobe = .4, graine = 9091 } = {}) {
  return aPart(() => {
    const g = group(), L = Math.hypot(x1 - x0, z1 - z0), c = new THREE.Group(), ry = -Math.atan2(z1 - z0, x1 - x0), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, avant = (regarde[0] - mx) * Math.sin(ry) + (regarde[1] - mz) * Math.cos(ry) >= 0 ? 1 : -1, N = n ?? Math.max(2, Math.round(L / .058)), us = UV_SCALE;
    g.position.set(mx, groundAt(mx, mz), mz); g.rotation.y = ry; g.add(c); uvScale(5);
    for (let i = 0; i < N; i++) {
      const x = -L / 2 + (i + .5) * L / N + R(-.01, .01), s = R(.88, 1.1) * taille, z = (i % 3) * .0055, robe = R() < partRobe, y = groundAt(mx + x * Math.cos(ry), mz - x * Math.sin(ry)) - g.position.y;
      const corps = robe ? [[-.026, 0], [.026, 0], [.014, .07], [.0145, .099], [.008, .105], [-.008, .105], [-.0145, .099], [-.014, .07]] : [[-.013, 0], [-.003, 0], [-.0018, .045], [.0018, .045], [.003, 0], [.013, 0], [.0165, .097], [.009, .105], [-.009, .105], [-.0165, .097]];
      const m = cardPiece(shapeOf(corps.map(([a, b]) => [x + a * s, y + b * s])), pick(habits), .004); m.position.z = z; c.add(m);
      const t = cardPiece(circle(.0155 * s, x, y + .118 * s), pick(peaux), .004); t.position.z = z; c.add(t);
      const ch = R() < partChapeau; teteDeCarte(c, x, y + .118 * s, .0155 * s, { z, avant, cheveux: pick(cheveux), haut: ch ? y + .1255 * s : Infinity });
      if (ch) { const k = cardPiece(shapeOf([[-.023, .126], [.023, .126], [.022, .129], [.014, .130], [.012, .142], [-.012, .142], [-.014, .130], [-.022, .129]].map(([a, b]) => [x + a * s, y + b * s])), pick(chapeaux), .0088); k.position.z = z; c.add(k); }
    }
    uvScale(us); bake(c); onUpdate(t => { const p = life(t, t0, t0 + .7); g.visible = p > 0; c.rotation.x = -Math.PI / 2 * (1 - spring(p, 4.5, 10)); }); return g;
  }, graine + Math.round((x0 + 7) * 1000 + (z0 + 7) * 77));
}

// ---- mer, embruns, pluie (moteur ≥ 2.2.0)
const mersMat = new Map(), matMer = c => mersMat.get(c) || (mersMat.set(c, paperMat(c)), mersMat.get(c)); let ecumeM = null; const matEcume = () => ecumeM ??= paperMat('#e6eef0', { side: THREE.DoubleSide });
// un rang de mer : longue carte debout dont la crête ondule, liseré d'écume devant. haut(x, z, ts) → [hauteur de crête, part d'écume 0..1, dx]
export function rangDeMer(x0, x1, z, color, t0, haut) {
  const n = Math.max(4, Math.round((x1 - x0) / (LEGER ? .07 : .04))), ep = LEGER ? .009 : .011, y0 = G - .012, P = [], N = [], UV = [], I = [], FP = [], FN = [], FU = [], FI = [];
  for (let i = 0; i <= n; i++) {
    const x = lerp(x0, x1, i / n);
    P.push(x, y0, ep / 2, x, .1, ep / 2, x, .1, ep / 2, x, .1, -ep / 2, x, .1, -ep / 2, x, y0, -ep / 2);
    N.push(0, .25, .97, 0, .25, .97, 0, 1, 0, 0, 1, 0, 0, .25, -.97, 0, .25, -.97); for (let k = 0; k < 6; k++) UV.push(x * .5, (k % 2) * .1 + z);
    FP.push(x, .1, ep / 2 + .003, x, .1, ep / 2 + .003); FN.push(0, .4, .9, 0, .4, .9); FU.push(x, 0, x, .05);
    if (i < n) { const a = i * 6, b = a + 6; for (const k of [0, 2, 4]) I.push(a + k, b + k, a + k + 1, a + k + 1, b + k, b + k + 1); const c = i * 2; FI.push(c, c + 2, c + 1, c + 1, c + 2, c + 3); }
  }
  // bouts fermés : la tranche de la carte
  I.push(0, 1, 5, 5, 1, 4); { const a = n * 6; I.push(a, a + 5, a + 1, a + 5, a + 4, a + 1); }
  const geo = (p, q, uv, i) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(q, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(i); return g; };
  const g = group(); g.position.z = z; g.userData.liquide = true;
  const corps = new THREE.Mesh(geo(P, N, UV, I), matMer(color)), ecume = new THREE.Mesh(geo(FP, FN, FU, FI), matEcume());
  corps.castShadow = corps.receiveShadow = ecume.receiveShadow = true; for (const m of [corps, ecume]) { m.userData.liquide = true; m.frustumCulled = false; g.add(m); }
  const A = corps.geometry.attributes.position, F = ecume.geometry.attributes.position; let vu = null;
  onUpdate(t => {
    const p = life(t, t0, t0 + .9); g.visible = p > 0; if (!g.visible) return;
    const k = Math.max(.02, spring(p, 5, 9)), ts = step12(t), cle = ts + '|' + k; if (cle === vu) return; vu = cle;
    for (let i = 0; i <= n; i++) {
      const x = lerp(x0, x1, i / n), [h, e, dx] = haut(x, z, ts), y = y0 + (h - y0) * k, b = i && i < n ? dx : 0;
      for (const q of [1, 2, 3, 4]) { A.setY(i * 6 + q, y); A.setX(i * 6 + q, x + b); }
      F.setXYZ(i * 2, x + b, y - (.004 + .034 * e) * k, ep / 2 + .003); F.setXYZ(i * 2 + 1, x + b, y + .0015, ep / 2 + .003);
    }
    A.needsUpdate = F.needsUpdate = true; corps.geometry.computeBoundingSphere(); corps.geometry.computeBoundingBox(); ecume.geometry.computeBoundingSphere(); ecume.geometry.computeBoundingBox();
  });
  return g;
}
// la mer en rangs de cartes découpées, du fond vers l'avant. zone : [x0, x1, z0, z1] ; houle : hauteur des vagues (.03 calme, .08 vent, .15 tempête) ;
// force(t) la fait varier. Elle s'arrête seule aux rochers, quais et îles déjà posés (libre). Rend { hauteur(x, z, t), flotte(objet, trajet, options) }.
export function mer({ zone = [-5.3, 5.3, -3.7, 3.1], t0 = TL.build[0], houle = .08, force = () => 1, pas = .205, base = G + .03, couleurs = ['#1d3c5a', '#22486a', '#1f5268', '#2b6079', '#25566f', '#336f84'], libre = (x, z) => groundAt(x, z) < G + .01 } = {}) {
  const [x0, x1, z0, z1] = zone, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, rx = (x1 - x0) / 2, rz = (z1 - z0) / 2 + .12, coques = [], P2 = Math.PI * 2;
  const vague = (x, z, ts) => { const A = houle * force(ts), a = P2 * (x / 1.15 + cyc(ts, 24)) + z * 2.3 + .7 * Math.sin(z * 5.1), b = P2 * (x / .52 - cyc(ts, 15)) + z * 4.7, c = Math.pow(.5 + .5 * Math.cos(a), 1.7), d = .5 + .5 * Math.sin(b); return [base + A * (c + .3 * d), clamp(c * 1.25 - .28) * (.6 + .4 * d) * (.35 + .65 * Math.min(1, A / .16)), -.045 * c * c * Math.min(1, A / .16)]; };
  const etat = (K, t) => { const ts = step12(t); if (K.ts === ts) return K.e; const { L, tirant, trajet: f } = K, [x, z] = f(ts), a = f(Math.max(0, ts - .25)), b = f(ts + .25), v = Math.hypot(b[0] - a[0], b[1] - a[1]); let cap = K.cap(ts, v > .004 ? -Math.atan2(b[1] - a[1], b[0] - a[0]) : null);
    const c = Math.cos(cap), s = Math.sin(cap), H = d => vague(x + c * d * L, z - s * d * L, ts)[0], av = (H(.36) + H(.2)) / 2, ar = (H(-.36) + H(-.2)) / 2, tang = clamp(Math.atan((av - ar) / (.56 * L)) * .7, -.17, .17), roulis = clamp(houle * force(ts) * .9, 0, .12) * osc(ts, 3);
    K.ts = ts; return K.e = { x, z, cap, tang, roulis, y: Math.max((av + ar + H(0)) / 3 - tirant, G + .004 + .4 * L * Math.abs(Math.sin(tang))) }; };
  const haut = (x, z, ts) => { const h = vague(x, z, ts); for (const K of coques) { if (ts < K.t0) continue; const e = etat(K, ts), dx = x - e.x, dz = z - e.z, c = Math.cos(e.cap), s = Math.sin(e.cap), lx = dx * c - dz * s, lz = dx * s + dz * c, u = Math.abs(lx) / (K.L / 2 + .03); if (u >= 1.05) continue;      // la mer s'ouvre autour de la coque : aucune carte ne passe par-dessus le pont
      const w = K.l / 2 * Math.sqrt(Math.max(0, 1 - Math.max(0, u - .4) ** 2 / .42)) + .03, k = 1 - smooth(clamp((Math.abs(lz) - w) / .05)); if (k > 0) { h[0] = lerp(h[0], Math.min(h[0], e.y + K.tirant * .9 + lx * Math.sin(e.tang)), k); h[1] = lerp(h[1], .3, k); h[2] *= 1 - k; } } return h; };
  aPart(() => { const zs = []; for (let z = z0; z < z1; z += pas) zs.push(z + R(-.02, .02)); zs.forEach((z, i) => {
    const q = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(z - cz) / rz, 3.2)), 1 / 3.2) * rx, f = i / zs.length, col = shade(couleurs[(i * 5) % couleurs.length], .82 + .42 * f), seg = [-.045, 0, .045]; let a = null;
    for (let x = cx - q; x <= cx + q + .041; x += .04) { const l = x + .04 <= cx + q && seg.every(e => libre(x, z + e)); if (l) a ??= x; else if (a !== null) { if (x - a > .3) rangDeMer(a + .012, x - .052, z, col, t0 + f * 2 + R(0, .12), haut); a = null; } } }); }, 4711);
  return { hauteur: (x, z, t) => vague(x, z, step12(t))[0],
    // objet : la coque, avant vers +x, origine sous la quille ; trajet(t) → [x, z]. longueur, largeur, tirant (enfoncement) ; cap(t, auto) la tourne à quai
    flotte(objet, trajet, { longueur = .9, largeur = .3, tirant = .04, t0: tb = t0, cap = (t, auto) => auto } = {}) {
      const K = { L: longueur, l: largeur, tirant, trajet, t0: tb, ts: -1, cap: null }; let T = null;
      K.cap = (t, auto) => { T ??= (() => { const n = Math.ceil(TL.D * 12) + 2, C = new Float32Array(n); let c = null, i0 = 0; for (let i = 0; i < n; i++) { const a = trajet(Math.max(0, i / 12 - .25)), b = trajet(i / 12 + .25), v = Math.hypot(b[0] - a[0], b[1] - a[1]); if (v > .004) { const k = -Math.atan2(b[1] - a[1], b[0] - a[0]); if (c === null) for (let j = i0; j < i; j++) C[j] = k; c = c === null ? k : c + mod(k - c + Math.PI, P2) - Math.PI; } C[i] = c ?? 0; } return C; })(); let s = 0; for (let k = -3; k <= 3; k++) s += T[clamp(Math.round(t * 12) + k, 0, T.length - 1)]; return cap(t, s / 7) ?? s / 7; };
      coques.push(K); const A = new THREE.Euler(0, 0, 0, 'YXZ'); onUpdate(t => { const e = etat(K, t); objet.position.set(e.x, e.y, e.z); objet.quaternion.setFromEuler(A.set(e.roulis, e.cap, e.tang)); }); return t => etat(K, t); } };
}
// gerbe d'embruns au pied d'un rocher, n fois par boucle ; h hauteur, l largeur, nb gouttes
export function gerbe(x, y, z, { n = 14, ph = 0, h = .3, l = .2, nb = 16, t0 = TL.build[1], force = () => 1 } = {}) {
  const g = group(); g.position.set(x, y, z); g.userData.noContact = true; const L = [];
  const s = new THREE.Shape(); s.moveTo(0, .02); s.quadraticCurveTo(.012, 0, .007, -.009); s.quadraticCurveTo(0, -.015, -.007, -.009); s.quadraticCurveTo(-.012, 0, 0, .02);
  const geo = new THREE.ExtrudeGeometry(s, { depth: .002, bevelEnabled: false, curveSegments: 6 }); const M = [paperMat('#f4f8f8'), paperMat('#c9dfe6')];
  for (let i = 0; i < nb; i++) { const m = new THREE.Mesh(geo, M[i % 2]); m.castShadow = true; g.add(m); L.push({ m, a: R(-1, 1), b: R(-.5, 1), v: R(.45, 1), s: R(.7, 1.7), r: R(-.1, .1) }); }
  onUpdate(t => {
    const u0 = (cyc(step12(t), n) + ph) % 1, on = life(t, t0, t0 + .1) * force(t); g.visible = on > 0; if (!g.visible) return;
    for (const q of L) { const u = u0 / .5 + q.r; q.m.visible = u > 0 && u < 1; if (!q.m.visible) continue;
      q.m.position.set(q.a * l * u, h * on * q.v * 4 * u * (1 - u), q.b * l * u); q.m.rotation.set(0, q.a, -q.a * 1.4 * (u - .2) + (u > .5 ? Math.PI * .8 : 0)); q.m.scale.setScalar(q.s * (1 - .5 * u)); }
  });
  return g;
}
// pluie : minces lamelles de papier calque en biais, de t0 à t1, sur zone [x0, x1, z0, z1]
export function pluie(n, t0, t1, zone = [-5, 5, -3.6, 3], force = () => 1) {
  const m = new THREE.InstancedMesh(new THREE.BoxGeometry(.0022, .085, .0012), paperMat('#b9d2e4', { emissive: new THREE.Color('#8fb4d0'), emissiveIntensity: .35 }), n), L = [];
  m.frustumCulled = false; Object.assign(m.userData, { noContact: true, noZCheck: true, noShadow: true, noAudit: true }); world.add(m);
  for (let i = 0; i < n; i++) L.push([R(zone[0], zone[1]), R(zone[2], zone[3]), R(0, 1), 26 + Math.floor(R(0, 9)), i / n]);
  const M = new THREE.Matrix4(), q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -.32), p = new THREE.Vector3(), s = new THREE.Vector3();
  onUpdate(t => {
    const k = prog(t, t0, t0 + 1.2) * (1 - prog(t, t1, t1 + 1)) * force(t); m.visible = k > 0; if (!m.visible) return; const ts = step12(t);
    L.forEach(([x, z, ph, c, r], i) => { const u = (cyc(ts, c) + ph) % 1, y = 3.0 * (1 - u) + .22; p.set(x - (1 - u) * -.95 * -1 - .4, y, z); s.setScalar(r < k ? 1 : .0001); m.setMatrixAt(i, M.compose(p, q, s)); });
    m.instanceMatrix.needsUpdate = true;
  });
  return m;
}

// acteur : pantin qui se dresse à t0 puis suit des images-clés [[t, [x, z]], ...].
// La pose se déduit de la vitesse (idle / walk / run) ; pose(t, auto) peut la forcer ; face(t) → [x, z] point regardé à l'arrêt.
export function actor(p, keys, t0, { pose, face, ph = R(0, 6), yAt = groundAt, parent = world } = {}) {
  parent.add(p.g); ACTEURS.push(p); p.page = curPage;
  let T = null, hy = null; if (keys[0][1].length === 3) { const h = track(keys.map(([t, q]) => [t, q[1]]), x => x); hy = t => { let s = 0; for (let k = -4; k <= 4; k++) s += h(t + k * .035); return s / 9; }; keys = keys.map(([t, [x, , z]]) => [t, [x, z]]); }      // [x, y, z] : la hauteur est donnée (escalier tournant, passerelle au-dessus d'un passage)
  onUpdate(t => {
    p.trajet = T ??= trajet(p, keys, yAt);
    const a = life(t, t0, t0 + .6), q = T.at(t); p.g.visible = a > 0; if (!p.g.visible) return;
    p.g.position.set(q.x, hy ? hy(t) : T.mobile ? T.y(t, q.x, q.z) : yAt(q.x, q.z), q.z); if (p.ecart) { p.g.position.x += p.ecart[0]; p.g.position.z += p.ecart[1]; }
    p.g.scale.y = Math.max(.01, spring(a, 5, 12)) * p.s;
    let m = q.v > .35 ? 'run' : q.v > .004 ? 'walk' : 'idle';
    if (pose) m = pose(t, m) || m;
    let cap = q.cap;
    if (face && q.repos > 0) { const [fx, fz] = face(t), b = -Math.atan2(fz - q.z, fx - q.x); cap += (mod(b - cap + Math.PI, 2 * Math.PI) - Math.PI) * q.repos; }
    if (T.mobile || face) p.g.rotation.y = cap;
    p.phase = q.phase; p.vitesse = q.v;
    posePuppet(p, t, m, ph);
  });
  return p;
}

// ================================================================ lumières
export const lights = {
  hemi: new THREE.HemisphereLight(0xdbe6ff, 0x3b2a1e, 0),
  key: new THREE.DirectionalLight(0xfff0db, 0),
  rim: new THREE.DirectionalLight(0xbcd4ff, 0),
  spot: new THREE.SpotLight(0xffeedd, 0, 0, .40, .85, 0),
};
// haute : jumelle sans intensité de la lumière du jour, dont la carte d'ombre suit la caméra (voir cadrerOmbre, pwOmbreJour)
const near = LEGER ? null : new THREE.DirectionalLight(0xffffff, 0);
const PENOMBRE = .055;          // diamètre apparent de la lumière du jour : largeur de pénombre par unité de distance à l'obstacle
{
  const { key, spot, rim } = lights;
  key.position.set(-5, 8.5, 6.5); key.castShadow = true; key.shadow.mapSize.setScalar(2048);
  Object.assign(key.shadow.camera, { left: -7.6, right: 7.6, top: 7.6, bottom: -7.6, near: .5, far: 34 });
  key.shadow.bias = -0.0002; key.shadow.normalBias = 0.006; key.shadow.radius = LEGER ? 2.5 : PENOMBRE * 33.5 / 15.2;
  rim.position.set(4, 5, -7);
  spot.position.set(4.5, 8.5, 4.5); spot.castShadow = !LEGER; spot.shadow.mapSize.set(2048, 2048); spot.shadow.bias = -0.0004; spot.shadow.normalBias = .01; spot.shadow.radius = LEGER ? 4 : -.004;   // léger : une seule ombre portée (celle du jour)
  if (near) { near.castShadow = true; near.shadow.mapSize.setScalar(4096); near.shadow.bias = -.00006; near.shadow.normalBias = .0015; Object.assign(near.shadow.camera, { near: .5, far: 34 }); }
  [lights.hemi, key, near, rim, spot].forEach(l => l && scene.add(l)); scene.add(spot.target); if (near) scene.add(near.target);   // near juste après key : l'ordre compte (pwOmbreJour)
}
// ambiance : un projecteur dans le noir tant que le livre est fermé, la lumière du jour une fois le monde construit.
// LOOK se règle dans scene.js ; run({ look: t => ({...}) }) peut surcharger à chaque instant (orage, crépuscule, nuit).
export const LOOK = { key: '#fff0db', keyDir: [-5, 8.5, 6.5], hemi: '#dbe6ff', rim: '#bcd4ff', bg: '#14100d', keyI: 4.2, hemiI: .38, rimI: .9, glow: 0, spotI: 5.2 };
// jour : se lève avec la double page, baisse quand la page presse le décor (lumière de lecture pour l'épilogue), s'éteint à la fermeture
const pageAt = t => { const P = pagesTL(); let k = 0; for (let i = 1; i < P.length; i++) if (t >= P[i].open[0]) k = i; return k; };
export const dayAmount = t => {
  const P = pagesTL(), k = pageAt(t), p = P[k], base = k ? .4 : 0;   // d'une page à l'autre, la lumière de lecture (0,4) remonte au jour
  return (base + (1 - base) * smooth(prog(t, p.open[0] + .3, p.open[1] + .6))) * (1 - .6 * smooth(prog(t, p.press[0] + 1.6, p.press[1] + .3)))
    - (k === P.length - 1 ? .4 * smooth(prog(t, TL.close[0], TL.close[0] + 1.6)) : 0);
};
// le projecteur suit ce qu'on lit : le livre fermé, la double page qui s'ouvre, puis l'épilogue
const spotAim = t => {
  const P = pagesTL(), k = pageAt(t), p = P[k], last = k === P.length - 1;
  const a = smooth(prog(t, p.open[0], p.open[1])), b = smooth(prog(t, p.press[0] + 1, p.press[1])), c = last ? smooth(prog(t, TL.close[0] + .4, TL.close[1])) : smooth(prog(t, p.turn[0], p.turn[1]));
  const e = Math.max(0, b - c), o = Math.max(0, a - Math.max(b, c));
  return [0, .2 + 1.0 * o + 3.0 * e, -.4 - 1.2 * o - 3.4 * e];
};
const TEINTE = new THREE.Color();
function updateLook(t, extra) {
  const L = { ...LOOK, ...(extra || {}) }, { key, spot, rim, hemi } = lights, day = dayAmount(t);
  const monde = clamp(day * 2.5);          // livre fermé, l'heure de la scène ne compte pas : même lumière à t = 0 et à la fin
  spot.intensity = 1.15 * lerp(LOOK.spotI, L.spotI, monde) * (1 - .85 * day);
  spot.target.position.set(...spotAim(t)); spot.angle = .66;
  key.intensity = L.keyI * day * 1.03; key.color.set(L.key); key.position.set(...L.keyDir);
  rim.intensity = L.rimI * day; rim.color.set(L.rim);
  hemi.intensity = .15 * (1 - day) + L.hemiI * day * .84; hemi.color.set(LOOK.hemi).lerp(TEINTE.set(L.hemi), monde);
  scene.background.set(0x000000); FOND.uniforms.fond.value.set(LOOK.bg).lerp(TEINTE.set(L.bg), monde); FOND.uniforms.lueur.value = .3 + .3 * day;
  glowMats.forEach(m => m.emissiveIntensity = L.glow * day);
}

// ================================================================ poussière de papier dans la lumière du jour
// quelques grains qui dérivent dans le faisceau (cycles entiers par boucle) ; aucun objet, rien que de la lumière
const poussiere = LEGER ? null : (() => {
  const n = 260, rnd = mulberry32(77), p = new Float32Array(n * 3), q = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { p.set([(rnd() - .5) * 11, .15 + rnd() * 3.6, (rnd() - .5) * 8], i * 3); q.set([rnd() * 6.283, 1 + Math.floor(rnd() * 3), .4 + rnd() * rnd() * 1.4, rnd()], i * 4); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('q', new THREE.BufferAttribute(q, 4));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    uniforms: { phase: { value: 0 }, teinte: { value: new THREE.Color() }, ech: { value: 1 } },
    vertexShader: `attribute vec4 q; uniform float phase, ech; varying float f; void main(){ float a=phase*q.y+q.x; vec3 p=position+vec3(sin(a)*.22,sin(a*2.+q.w*6.)*.09,cos(a+q.w*9.)*.18);
      vec4 v=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*v; float z=-v.z, d=.0042*q.z*ech/z; gl_PointSize=clamp(d,1.6,9.);
      f=min(1.,d*d/2.6)*smoothstep(.35,.9,z)*(.45+.55*sin(a*3.+q.w*20.))*smoothstep(1.,.25,abs(p.x*.55+p.y*.5-p.z*.2+.3)*.32); }`,
    fragmentShader: 'uniform vec3 teinte; varying float f; void main(){ float r=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(teinte*max(f,0.)*smoothstep(1.,.2,r),0.); }' });
  const o = new THREE.Points(g, m); o.frustumCulled = false; o.renderOrder = 50; Object.assign(o.userData, { noShadow: true, noContact: true, noZCheck: true }); scene.add(o); return o;
})();

// ================================================================ post-production
// léger : aucune passe ; la scène est rendue directement à l'écran (tons et sRGB appliqués par le renderer), le vignetage
// est un dégradé CSS posé sur le canevas (même assombrissement, sans coût GPU). bloom / bokeh / finish restent exportés
// avec les mêmes champs, pour qu'une scène qui les règle fonctionne dans les deux profils.
const LUMIERE = { jour: 0 };
const PLEIN = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';
// profondeur → distance le long de l'axe de la caméra ; position en repère caméra
const GLSL_PROF = `uniform sampler2D tProf; uniform vec2 plans; uniform vec2 tan2;
  float distance_( vec2 uv ){ float d=textureLod(tProf,uv,0.).r; return plans.x*plans.y/(plans.y-d*(plans.y-plans.x)); }
  vec3 pos( vec2 uv, float z ){ return vec3((uv*2.-1.)*tan2*z,-z); }
  float bruit( vec2 p ){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }`;
const passe = (uniforms, fragmentShader) => new THREE.ShaderMaterial({ uniforms: { tProf: { value: null }, plans: { value: new THREE.Vector2() }, tan2: { value: new THREE.Vector2() }, ...uniforms },
  vertexShader: PLEIN, fragmentShader: 'varying vec2 vUv;\n' + GLSL_PROF + fragmentShader, depthTest: false, depthWrite: false, blending: THREE.NoBlending });
const camUniforms = m => { const u = m.uniforms, th = Math.tan(camera.fov * Math.PI / 360); u.plans.value.set(camera.near, camera.far); u.tan2.value.set(th * camera.aspect, th); };
// ---- la scène, puis sa lumière rebondie. À partir de l'image et de sa profondeur : pour chaque point, on explore
// l'hémisphère au-dessus de lui par tranches (masque de visibilité à 32 secteurs) ; un secteur bouché assombrit la
// lumière ambiante (occlusion, sur 30 cm), et renvoie la lumière du papier qui le bouche (jusqu'à REBOND) : le rouge
// d'un toit teinte le mur voisin, une fenêtre ou un réverbère allumé éclaire vraiment le sol. L'épaisseur supposée est
// mince : c'est du papier. Calcul en demi-définition, lissé en suivant les surfaces, recomposé en pleine définition.
// n : échantillons par image (0 : temps réel) ; lot : combien à ce rendu ; fait : déjà accumulés ; rayon de la lentille ; distance du point
const cine = { n: 0, lot: 0, fait: 0, rayon: 0, point: 5 };
const REBOND = 1.1, OCCLUSION = .3, FORCE_REBOND = 1;
class ScenePass extends Pass {
  constructor() {
    super(); this.needsSwap = true; this.q = new FullScreenQuad();
    const N = CAPTURE ? [4, 12] : [2, 8];
    this.gi = passe({ graine: { value: 0 }, tCouleur: { value: null }, pas: { value: new THREE.Vector2() } }, `
      uniform sampler2D tCouleur; uniform vec2 pas; uniform float graine;
      const float PI_=3.14159265;
      vec3 normale( vec2 uv, vec3 p ){
        vec3 r=pos(uv+vec2(pas.x,0.),distance_(uv+vec2(pas.x,0.))), l=pos(uv-vec2(pas.x,0.),distance_(uv-vec2(pas.x,0.)));
        vec3 u=pos(uv+vec2(0.,pas.y),distance_(uv+vec2(0.,pas.y))), d=pos(uv-vec2(0.,pas.y),distance_(uv-vec2(0.,pas.y)));
        vec3 dx=abs(r.z-p.z)<abs(l.z-p.z)?r-p:p-l, dy=abs(u.z-p.z)<abs(d.z-p.z)?u-p:p-d;
        return normalize(cross(dx,dy)); }
      uint secteurs( float a, float b ){ uint i=uint(clamp(floor(a*32.),0.,31.)), n=uint(clamp(ceil((b-a)*32.),0.,32.)); uint m=n>=32u?0xffffffffu:((1u<<n)-1u); return m<<i; }
      float compte( uint v ){ v=v-((v>>1)&0x55555555u); v=(v&0x33333333u)+((v>>2)&0x33333333u); return float(((v+(v>>4)&0xF0F0F0Fu)*0x1010101u)>>24); }
      void main(){
        float z=distance_(vUv); if(z>plans.y*.6){ gl_FragColor=vec4(0.,0.,0.,1.); return; }
        vec3 p=pos(vUv,z), n=normale(vUv,p), v=normalize(-p); p+=n*z*.0008;
        float rPx=min(${REBOND.toFixed(2)}/(z*tan2.y*2.),.6), g=fract(bruit(gl_FragCoord.xy)+graine*.61803399), g2=fract(bruit(gl_FragCoord.yx+vec2(37.,17.))+graine*.75487767);
        vec3 lum=vec3(0.); float occ=0.;
        for(int s=0;s<${N[0]};s++){
          float phi=(float(s)+g)*PI_/${N[0]}.; vec2 dir=vec2(cos(phi),sin(phi));
          vec3 dv=vec3(dir,0.), od=dv-dot(dv,v)*v, ax=normalize(cross(dv,v)), pn=n-ax*dot(n,ax); float lpn=length(pn)+1e-5;
          float gam=sign(dot(od,pn))*acos(clamp(dot(pn,v)/lpn,-1.,1.));
          uint mTot=0u, mPres=0u;
          for(int c=0;c<2;c++){ float sg=c==0?1.:-1.;
            for(int k=0;k<${N[1]};k++){
              float e=(float(k)+g2)/${N[1]}.; e=e*e*e+.0015; vec2 uv=vUv+sg*dir*vec2(tan2.y/tan2.x,1.)*rPx*e;
              if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.) break;
              float zs=distance_(uv); if(zs>plans.y*.6) continue;
              vec3 d=pos(uv,zs)-p; float dist=length(d); if(dist<1e-5||dist>${REBOND.toFixed(2)}*1.3) continue;
              vec3 dn=d/dist, db=normalize(d-v*(.03+.12*dist));
              float a=acos(clamp(dot(dn,v),-1.,1.)), b=acos(clamp(dot(db,v),-1.,1.));
              vec2 h=(sg*vec2(a,b)-gam+PI_*.5)/PI_; h=clamp(vec2(min(h.x,h.y),max(h.x,h.y)),0.,1.);
              uint m=secteurs(h.x,h.y), neuf=m&~mTot;
              if(neuf!=0u){ float ndl=max(dot(n,dn),0.);
                vec4 t=textureLod(tCouleur,uv,clamp(log2(e*rPx/(pas.y*3.)),0.,4.)); vec3 c=t.rgb; float mx=max(c.r,max(c.g,c.b)); c*=min(1.,6./max(mx,1e-4))*(1.+5.*smoothstep(1.6,3.5,mx/max(t.a,.02)));   // plus lumineux que son papier : une lampe, elle éclaire franchement
               
                lum+=c*ndl*compte(neuf)/32.*lpn*(1.-smoothstep(${(REBOND * .7).toFixed(2)},${(REBOND * 1.3).toFixed(2)},dist)); }
              mTot|=m; if(dist<${OCCLUSION.toFixed(2)}) mPres|=m;
            } }
          occ+=compte(mPres)/32.*lpn;
        }
        gl_FragColor=vec4(lum*2./${N[0]}.,1.-clamp(occ/${N[0]}.,0.,1.)); }`);
    // lissage : filtre à trous (pas 1, 2, 4), qui ne franchit ni une marche ni un bord de papier
    this.lisse = passe({ tGI: { value: null }, pas: { value: new THREE.Vector2() }, ecart: { value: 1 } }, `
      uniform sampler2D tGI; uniform vec2 pas; uniform float ecart;
      void main(){ float z=distance_(vUv), gx=distance_(vUv+vec2(pas.x,0.))-distance_(vUv-vec2(pas.x,0.)), gy=distance_(vUv+vec2(0.,pas.y))-distance_(vUv-vec2(0.,pas.y));
        vec2 pente=vec2(abs(gx)<z*.05?gx*.5:0.,abs(gy)<z*.05?gy*.5:0.); vec4 s=vec4(0.); float w=0.;
        for(int i=-2;i<=2;i++) for(int j=-2;j<=2;j++){ vec2 o=vec2(i,j)*ecart; vec2 uv=vUv+o*pas; float zs=distance_(uv);
          float k=exp(-.35*float(i*i+j*j))*exp(-abs(zs-z-dot(o,pente))/(z*.006)); s+=textureLod(tGI,uv,0.)*k; w+=k; }
        gl_FragColor=s/max(w,1e-5); }`);
    this.compose = passe({ tCouleur: { value: null }, tGI: { value: null }, pasGI: { value: new THREE.Vector2() }, force: { value: FORCE_REBOND } }, `
      uniform sampler2D tCouleur, tGI; uniform vec2 pasGI; uniform float force;
      void main(){ vec4 c=texture2D(tCouleur,vUv); if(any(isnan(c))||any(isinf(c))) c=vec4(0.,0.,0.,1.); c.rgb=clamp(c.rgb,0.,40.);
        float z=distance_(vUv);
        if(z<plans.y*.6){
          vec2 b=vUv/pasGI-.5, f=fract(b), o=(floor(b)+.5)*pasGI; vec4 g=vec4(0.); float w=0.;
          for(int i=0;i<4;i++){ vec2 q=vec2(i&1,i>>1), uv=o+q*pasGI; float k=mix(1.-f.x,f.x,q.x)*mix(1.-f.y,f.y,q.y)+.001; k*=1./(1e-3+abs(distance_(uv)-z)/z); g+=textureLod(tGI,uv,0.)*k; w+=k; }
          g/=w; float mx=max(c.r,max(c.g,c.b)); vec3 alb=min(vec3(1.),c.rgb/max(mx,1e-4)*clamp(c.a,0.,1.));
          float a=g.a; vec3 ao=max(vec3(a),((a*(2.0404*alb-.3324)-(4.7951*alb-.6417))*a+(2.7552*alb+.6903))*a);     // rebonds multiples : un papier clair ne devient pas gris
          c.rgb=c.rgb*mix(vec3(1.),ao,.9)+alb*g.rgb*force;
        }
        gl_FragColor=vec4(c.rgb,1.); }`);
    if (params.has('nogtao')) this.sansGI = true;
    this.setSize(W, H);
  }
  setSize(w, h) {
    this.w = w; this.h = h; const w2 = Math.max(1, w >> 1), h2 = Math.max(1, h >> 1);
    if (!this.rt) {
      this.rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4 }); this.rt.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType);
      this.demi = new THREE.WebGLRenderTarget(w2, h2, { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
      this.a = new THREE.WebGLRenderTarget(w2, h2, { type: THREE.HalfFloatType, depthBuffer: false }); this.b = this.a.clone();
      this.copie = passe({ tCouleur: { value: null } }, 'uniform sampler2D tCouleur; void main(){ vec4 c=texture2D(tCouleur,vUv); if(any(isnan(c))||any(isinf(c))) c=vec4(0.); gl_FragColor=clamp(c,0.,20.); }');
    } else { this.somme?.forEach(s => s.dispose()); this.vue?.dispose(); this.somme = this.vue = null; this.rt.setSize(w, h); [this.demi, this.a, this.b].forEach(r => r.setSize(w2, h2)); }
    [this.gi, this.lisse].forEach(m => m.uniforms.pas.value.set(1 / w2, 1 / h2)); this.compose.uniforms.pasGI.value.set(1 / w2, 1 / h2);
  }
  trace(m, cible, r) { m.uniforms.tProf.value = this.rt.depthTexture; camUniforms(m); this.q.material = m; r.setRenderTarget(cible); this.q.render(r); }
  // prise de vue : la moyenne de n images, chacune vue d'un autre point de la lentille (le plan du sujet reste fixe) et
  // décalée d'une fraction de pixel. Flou d'objectif exact, bords parfaits, ombres et lumière rebondie sans grain.
  render(r, ecrit) {
    if (!cine.n) return this.une(r, ecrit);
    const type = { type: THREE.FloatType, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter };
    if (!this.somme) { this.somme = [0, 1].map(() => new THREE.WebGLRenderTarget(this.w, this.h, type)); this.vue = new THREE.WebGLRenderTarget(this.w, this.h, { ...type, type: THREE.HalfFloatType });
      this.moyenne = passe({ tA: { value: null }, tB: { value: null }, k: { value: 1 } }, 'uniform sampler2D tA, tB; uniform float k; void main(){ vec4 b=texture2D(tB,vUv); gl_FragColor=k>=1.?b:mix(texture2D(tA,vUv),b,k); }'); }
    const P = camera.position.clone(), M = camera.projectionMatrix.clone(), I = camera.projectionMatrixInverse.clone(), E = M.elements, auto = renderer.shadowMap.autoUpdate;
    camera.updateMatrixWorld(); const X = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0), Y = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
    for (let j = 0; j < cine.lot; j++) {
      const i = cine.fait++, a = i * .7548776662 * 2 * Math.PI, q = (i * .6180339887 + .5) % 1, ray = cine.rayon * Math.sqrt((i * .5698402910 + .5) % 1), lx = Math.cos(a) * ray, ly = Math.sin(a) * ray, F = cine.point;
      camera.position.copy(P).addScaledVector(X, lx).addScaledVector(Y, ly);
      camera.projectionMatrix.copy(M); const e = camera.projectionMatrix.elements;
      e[8] -= E[0] * lx / F + (q - .5) * 2.2 / this.w; e[9] -= E[5] * ly / F + ((i * .4142135624 + .5) % 1 - .5) * 2.2 / this.h;
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
      near.shadow.intensity = (i * .7548776662) % 1; this.gi.uniforms.graine.value = i;
      this.une(r, this.vue); renderer.shadowMap.autoUpdate = false;
      const [A, B] = this.somme; this.moyenne.uniforms.tA.value = A.texture; this.moyenne.uniforms.tB.value = this.vue.texture; this.moyenne.uniforms.k.value = 1 / (i + 1);
      this.q.material = this.moyenne; r.setRenderTarget(B); this.q.render(r); this.somme.reverse();
    }
    renderer.shadowMap.autoUpdate = auto; near.shadow.intensity = 1; this.gi.uniforms.graine.value = 0;
    camera.position.copy(P); camera.projectionMatrix.copy(M); camera.projectionMatrixInverse.copy(I); camera.updateMatrixWorld();
    this.moyenne.uniforms.tB.value = this.somme[0].texture; this.moyenne.uniforms.k.value = 1; this.q.material = this.moyenne; r.setRenderTarget(ecrit); this.q.render(r);
  }
  une(r, ecrit) {
    r.setRenderTarget(this.rt); r.clear(); r.render(scene, camera);
    this.compose.uniforms.tCouleur.value = this.rt.texture;
    if (!this.sansGI) {
      this.copie.uniforms.tCouleur.value = this.rt.texture; this.trace(this.copie, this.demi, r);
      this.gi.uniforms.tCouleur.value = this.demi.texture; this.trace(this.gi, this.a, r);
      let [x, y] = [this.a, this.b];
      for (const e of [1, 2, 4]) { this.lisse.uniforms.tGI.value = x.texture; this.lisse.uniforms.ecart.value = e; this.trace(this.lisse, y, r); [x, y] = [y, x]; }
      this.compose.uniforms.tGI.value = x.texture;
    }
    this.trace(this.compose, ecrit, r);
  }
}
// ---- flou d'objectif : cercle de confusion d'une vraie lentille (|z − f| / z), filtré sur un disque en demi-définition,
// le premier plan déborde sur ce qui est derrière lui, jamais l'inverse ; ce qui est au point reste en pleine définition.
class FlouPass extends Pass {
  constructor(o) {
    super(); this.q = new FullScreenQuad(); const n = CAPTURE ? 96 : 44;
    this.uniforms = { focus: { value: o.focus }, aperture: { value: o.aperture }, maxblur: { value: o.maxblur } };
    const COC = `uniform float focus, aperture, maxblur; float coc( float z ){ float d=z-focus; d=sign(d)*max(0.,abs(d)-.12*focus); return clamp(d/z*aperture*1.15,-maxblur,maxblur); }`;
    this.prep = passe({ ...this.uniforms, tCouleur: { value: null } }, COC + 'uniform sampler2D tCouleur; void main(){ gl_FragColor=vec4(min(texture2D(tCouleur,vUv).rgb,vec3(12.)),coc(distance_(vUv))); }');
    this.flou = passe({ tPrep: { value: null } }, `uniform sampler2D tPrep;
      void main(){ vec4 c=texture2D(tPrep,vUv); float asp=tan2.x/tan2.y, phi=bruit(gl_FragCoord.xy)*6.2831853, R=0.;
        for(int i=0;i<8;i++){ float a=float(i)*.7854; R=max(R,-textureLod(tPrep,vUv+vec2(cos(a),sin(a)*asp)*.006,0.).a); }
        R=max(R,abs(c.a)); vec3 s=c.rgb; float w=1., av=0.;
        if(R>.0004) for(int i=0;i<${n};i++){ float r=sqrt((float(i)+.5)/${n}.)*R, a=float(i)*2.3999632+phi*.35; vec4 e=textureLod(tPrep,vUv+vec2(cos(a),sin(a)*asp)*r,0.);
          float k=e.a<0.?-e.a:min(e.a,abs(c.a)+.0002); k=smoothstep(r-.0008,r+.0004,k)/(.0006+k*k*900.+.0004); s+=e.rgb*k; w+=k; if(e.a<0.) av+=smoothstep(r-.0008,r+.0004,-e.a); }
        gl_FragColor=vec4(s/w,max(smoothstep(.0003,.0014,abs(c.a)),clamp(av/${n}.*2.5,0.,1.))); }`);
    this.compose = passe({ tCouleur: { value: null }, tFlou: { value: null } }, 'uniform sampler2D tCouleur, tFlou; void main(){ vec4 c=texture2D(tCouleur,vUv), f=texture2D(tFlou,vUv); gl_FragColor=vec4(mix(c.rgb,f.rgb,f.a),1.); }');
    this.setSize(W, H);
  }
  setSize(w, h) { const w2 = Math.max(1, w >> 1), h2 = Math.max(1, h >> 1);
    if (!this.a) { this.a = new THREE.WebGLRenderTarget(w2, h2, { type: THREE.HalfFloatType, depthBuffer: false }); this.b = this.a.clone(); } else { this.a.setSize(w2, h2); this.b.setSize(w2, h2); } }
  render(r, ecrit, lit) {
    const tr = (m, c) => { m.uniforms.tProf.value = scenePass.rt.depthTexture; camUniforms(m); this.q.material = m; r.setRenderTarget(c); this.q.render(r); };
    this.prep.uniforms.tCouleur.value = lit.texture; tr(this.prep, this.a);
    this.flou.uniforms.tPrep.value = this.a.texture; tr(this.flou, this.b);
    this.compose.uniforms.tCouleur.value = lit.texture; this.compose.uniforms.tFlou.value = this.b.texture; tr(this.compose, ecrit);
  }
}
const composer = LEGER ? null : new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, depthBuffer: false }));
const scenePass = LEGER ? null : new ScenePass();
composer?.addPass(scenePass);
const factice = u => ({ enabled: false, uniforms: Object.fromEntries(Object.entries(u).map(([k, v]) => [k, { value: v }])) });
export const bokeh = LEGER ? factice({ focus: 5, aperture: .0035, maxblur: .009 }) : new FlouPass({ focus: 5, aperture: .0035, maxblur: .006 });
if (composer && !params.has('nobokeh')) composer.addPass(bokeh);
export const bloom = LEGER ? { ...factice({}), strength: .3, radius: .45, threshold: 1.6 } : new UnrealBloomPass(new THREE.Vector2(W, H), .3, .55, 1.4);
if (composer && !params.has('nobloom')) composer.addPass(bloom);
composer?.addPass(new OutputPass());
export const finish = LEGER ? factice({ time: 0, res: new THREE.Vector2(W, H) }) : new ShaderPass({
  uniforms: { tDiffuse: { value: null }, time: { value: 0 }, res: { value: new THREE.Vector2(W, H) } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  // étalonnage : contraste doux en S, ombres un rien froides et lumières un rien chaudes, vignetage, grain fin de pellicule
  fragmentShader: `uniform sampler2D tDiffuse; uniform float time; uniform vec2 res; varying vec2 vUv;
    float hash(vec2 p){ p=fract(p*vec2(443.897,441.423)); p+=dot(p,p.yx+19.19); return fract((p.x+p.y)*p.x); }
    void main(){ vec3 c=texture2D(tDiffuse,vUv).rgb; vec2 d=vUv-.5; d.x*=res.x/res.y;
      c=max(vec3(0.),c-.016)/.984; c=mix(c,c*c*(3.-2.*c),.5); float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(l),c,1.1);
      c*=mix(vec3(.985,1.,1.03),vec3(1.012,1.,.985),smoothstep(.1,.7,l));
      c*=mix(.62,1.,smoothstep(1.2,.35,length(d)));
      vec2 q=floor(vUv*res); float g=hash(q+fract(time*7.13)*vec2(91.7,37.3))+hash(q+fract(time*3.71)*vec2(17.3,71.9)+5.)-1.;
      gl_FragColor=vec4(c+g*.011*(1.-.6*l),1.); }`,
});
composer?.addPass(finish);
const fxaa = LEGER ? null : new ShaderPass(FXAAShader);
if (composer && !params.has('nofxaa')) composer.addPass(fxaa);
// ---- la seconde carte d'ombre du jour, recadrée à chaque image sur la partie du livre que voit la caméra (jusqu'à deux fois
// et demie la distance au sujet) : un gros plan a des ombres dix fois plus fines. Taille par paliers et centre calé sur
// les pixels de la carte, pour que l'ombre ne tremble pas quand la caméra glisse.
const _ombre = { ray: new THREE.Vector3(), o: new THREE.Vector3(), x: new THREE.Vector3(), y: new THREE.Vector3(), d: new THREE.Vector3(), c: new THREE.Vector3() };
function cadrerOmbre(dist) {
  const { ray, o, x, y, d, c } = _ombre, W2 = BOOK.W / 2 + .3, z0 = BOOK.Zg - .4, z1 = BOOK.Zg + BOOK.L + .4, bas = -.3, haut = 5;
  d.copy(lights.key.position).normalize(); x.set(0, 1, 0).cross(d).normalize(); y.crossVectors(d, x);
  camera.updateMatrixWorld(); o.setFromMatrixPosition(camera.matrixWorld);
  let ax = Infinity, bx = -Infinity, ay = Infinity, by = -Infinity, ad = Infinity, bd = -Infinity; const loin = dist * 2.5 + .5;
  for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) {
    ray.set(i / 4 - 1, j / 4 - 1, .5).unproject(camera).sub(o).normalize();
    let a = 0, b = loin;                                  // segment du rayon dans la boîte du livre
    for (const [p, q, m, n] of [[o.x, ray.x, -W2, W2], [o.y, ray.y, bas, haut], [o.z, ray.z, z0, z1]]) {
      if (Math.abs(q) < 1e-6) { if (p < m || p > n) b = -1; continue; }
      const u = (m - p) / q, v = (n - p) / q; a = Math.max(a, Math.min(u, v)); b = Math.min(b, Math.max(u, v));
    }
    if (b <= a) continue;
    for (const s of [a, b]) { c.copy(o).addScaledVector(ray, s); const p = c.dot(x), q = c.dot(y), r = c.dot(d); ax = Math.min(ax, p); bx = Math.max(bx, p); ay = Math.min(ay, q); by = Math.max(by, q); ad = Math.min(ad, r); bd = Math.max(bd, r); }
  }
  if (!(bx > ax)) { ax = ay = -7.6; bx = by = 7.6; ad = bd = 0; }
  const s = Math.pow(1.12, Math.ceil(Math.log(Math.min(15.2, Math.max(.8, bx - ax, by - ay) * 1.1)) / Math.log(1.12))), texel = s / 4096, cale = v => Math.round(v / texel) * texel;
  c.copy(x).multiplyScalar(cale((ax + bx) / 2)).addScaledVector(y, cale((ay + by) / 2));
  near.target.position.copy(c); near.position.copy(c).addScaledVector(d, 15); near.target.updateMatrixWorld();
  const k = near.shadow.camera; if (k.right !== s / 2) { k.left = k.bottom = -s / 2; k.right = k.top = s / 2; k.updateProjectionMatrix(); near.shadow.radius = PENOMBRE * 33.5 / s; }
}

// ================================================================ caméra : boucle fermée d'images-clés [t, [x,y,z], [tx,ty,tz]]
export function cameraLoop(keys) {
  const D = TL.D, n = keys.length;
  const get = i => { const k = mod(i, n), w = Math.floor(i / n), e = keys[k]; return { t: e[0] + w * D, p: e[1], q: e[2] }; };
  return t => {
    t = mod(t, D);
    let i = -1; for (let j = 0; j < n; j++) if (keys[j][0] <= t) i = j;
    const a = get(i - 1), b = get(i), c = get(i + 1), d = get(i + 2);
    const dt = c.t - b.t, u = clamp((t - b.t) / dt), u2 = u * u, u3 = u2 * u;
    const h = f => [0, 1, 2].map(j => {
      const m0 = (c[f][j] - a[f][j]) / (c.t - a.t) * dt * .8, m1 = (d[f][j] - b[f][j]) / (d.t - b.t) * dt * .8;
      return (2 * u3 - 3 * u2 + 1) * b[f][j] + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * c[f][j] + (u3 - u2) * m1;
    });
    return { p: h('p'), q: h('q') };
  };
}

// écran en portrait (téléphone tenu droit) : à 34° de champ vertical, on ne verrait qu'une tranche du livre. Le champ
// s'ouvre pour garder la largeur qu'aurait un écran de rapport 1,25. Rien ne change à partir de ce rapport.
const FOV = 34, LARGEUR_MIN = 1.25;
function cadrer() {
  const a = camera.aspect; camera.fov = a >= LARGEUR_MIN ? FOV : 2 * Math.atan(Math.tan(FOV * Math.PI / 360) * LARGEUR_MIN / a) * 180 / Math.PI;
}
function resize() {
  if (CAPTURE) return;
  renderer.setSize(innerWidth, innerHeight); composer?.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight; cadrer(); camera.updateProjectionMatrix(); finish.uniforms.res.value.set(innerWidth, innerHeight);
}

// ================================================================ lecteur + caméra libre
// run({ title, subtitle, camera: [[t, [pos], [cible]], ...], look: t => ({ ...surcharges de LOOK }), aperture })
// caméra en plans : [{ t: [a, b], from: [pos, cible], to: [pos, cible], ease }] ; entre deux plans, une coupe franche
// (ou un enchaînement si `from` reprend le `to` précédent). Chaque plan est un mouvement simple et lent : travelling,
// panoramique, grue. Le dernier plan doit finir là où le premier commence (boucle).
export function shotCamera(shots) {
  return t => {
    t = mod(t, TL.D);
    let s = shots[0]; for (const sh of shots) if (sh.t[0] <= t) s = sh;
    const u = (s.ease || smooth)(prog(t, s.t[0], s.t[1]));
    return { p: s.from[0].map((v, k) => lerp(v, s.to[0][k], u)), q: s.from[1].map((v, k) => lerp(v, s.to[1][k], u)) };
  };
}
// ---- plans du livre, cadrés d'après la taille des pages et la chronologie (à appeler après timeline et popupBook).
// bookShots() → { opening, ending, closed } : opening va de t = 0 à la double page dressée (livre fermé, la couverture
// s'ouvre, la page de titre tourne, on lit l'introduction, la double page se dresse) ; ending va de TL.read[0] à TL.D
// (le texte de la page de fin, debout et de face ; coupe sur sa gravure, à plat ; recul pendant que le livre se ferme,
// jusqu'au cadre de t = 0). Entre les deux, les plans de la scène : le premier peut reprendre opening.at(-1).to.
//   run({ shots: [...livre.opening, ...mes plans (de livre.opening.at(-1).t[1] à TL.read[0]), ...livre.ending] })
export function bookShots() {
  const B = BOOK, { W, L, Zg } = B, sc = Math.max(W / 12.4, L / 9), tv = Math.tan(FOV * Math.PI / 360);
  const asp = Math.max(LARGEUR_MIN, camera.aspect || LARGEUR_MIN);
  const fit = (a, b) => Math.max(b / tv, a / (tv * asp));                  // distance où un rectangle (demi-largeur a, demi-hauteur b) remplit l'image
  const pose = (q, elev, d, az = 0) => { const e = elev * Math.PI / 180, z = az * Math.PI / 180;
    return [[q[0] + d * Math.cos(e) * Math.sin(z), q[1] + d * Math.sin(e), q[2] + d * Math.cos(e) * Math.cos(z)], q]; };
  const r3 = P => P.map(v => v.map(x => +x.toFixed(3)));
  const zc = Zg + L / 2, PT = pagesTL(), sp = PT[0].open;
  // livre fermé (t = 0 et fin de boucle) : de trois quarts haut, le titre doré
  const kC = Math.max(1, fit(W / 2 + B.over, L * .36) * 1.3 / (14.2 * sc));          // le livre fermé entre en entier, même de près
  const closed = r3([[.6 * sc * kC, 10.6 * sc * kC, zc + 9.5 * sc * kC], [0, 0, zc - .1 * sc]]);
  // lecture à plat de la page de droite (page de titre puis introduction) : vue plongeante, la page remplit l'image
  const eRead = 56, dRead = fit(W * .5, L * .5 * Math.sin(eRead * Math.PI / 180) + .6) * 1.06, qRead = [0, 0, zc];
  const read0 = r3(pose(qRead, eRead, dRead, 2)), read1 = r3(pose(qRead, eRead, dRead * .9, 1.5));
  // la double page se dresse : de face, un peu au-dessus
  const qSp = [0, .256 * L, Zg + .322 * L];
  const spread0 = r3([[.3 * sc, qSp[1] + 2.9 * sc, qSp[2] + 15.2 * sc], qSp]), spread1 = r3([[.4 * sc, qSp[1] + 2.5 * sc, qSp[2] + 13.7 * sc], qSp]);
  const tSp = sp[0] + .5, tIntro = Math.min(TL.flyleaf[1] + .1, tSp - 1.6);   // la lecture dure au moins 1,6 s de scène
  const opening = [
    { t: [0, TL.cover[0]], from: closed, to: closed, ease: x => x },                         // livre fermé
    { t: [TL.cover[0], tIntro], from: closed, to: read0 },                                    // la couverture s'ouvre, la page de titre tourne
    { t: [tIntro, tSp], from: read0, to: read1, ease: x => x },                               // on lit l'introduction
    { t: [tSp, sp[1] + .5], from: spread0, to: spread1 },                                     // coupe : la double page se dresse
  ];
  // page de fin, debout, de face : cadrée sur le bloc de texte (du titre au folio)
  const yT = L * .535, dText = fit(W * .36, L * .45), qT = [0, yT, Zg];
  const text0 = r3([[.15 * sc, yT + dText * .1, Zg + dText * 1.04], qT]), text1 = r3([[.1 * sc, yT + dText * .09, Zg + dText * .97], [0, yT - .05 * sc, Zg]]);
  // sa gravure, à plat en dessous : vue plongeante, la gravure et sa légende remplissent l'image
  const ePl = 58, qPl = [0, 0, Zg + L * .51], dPl = fit(W * .42, L * .47 * Math.sin(ePl * Math.PI / 180) + .5);   // de la gravure au mot FIN
  const plate0 = r3(pose(qPl, ePl, dPl * 1.04, -1.5)), plate1 = r3(pose(qPl, ePl, dPl * .96, -1));
  const ending = [
    { t: [TL.read[0], TL.read[1]], from: text0, to: text1, ease: x => x },                    // on lit la page de fin
    { t: [TL.plate[0], TL.plate[1]], from: plate0, to: plate1, ease: x => x },                // coupe : la gravure
    { t: [TL.plate[1], TL.D], from: plate1, to: closed },                                     // recul : la couverture revient
  ];
  return { opening, ending, closed };
}
// ---- profil léger, une fois la scène construite : aussi pour les matériaux et images créés par scene.js.
// Le papier garde son reflet satiné ; le vernis et la transparence physique (une passe de rendu en moins) disparaissent ; toute image
// de plus de 1024 px est réduite. Les objets restent les mêmes (une scène peut continuer à les animer).
function alleger() {
  const vus = new Set(), MAXT = 1024;
  const reduire = t => {
    if (!t || vus.has(t)) return; vus.add(t); t.anisotropy = Math.min(t.anisotropy, ANISO);
    const im = t.image, ok = typeof HTMLCanvasElement !== 'undefined' && (im instanceof HTMLCanvasElement || im instanceof HTMLImageElement || (typeof ImageBitmap !== 'undefined' && im instanceof ImageBitmap));
    if (!ok || Math.max(im.width, im.height) <= MAXT) return;
    const k = MAXT / Math.max(im.width, im.height), cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.round(im.width * k)); cv.height = Math.max(1, Math.round(im.height * k));
    cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); t.image = cv; t.needsUpdate = true;
  };
  scene.traverse(o => {
    for (const m of [].concat(o.material || [])) {
      if (!m || vus.has(m)) continue; vus.add(m);
      if (m.isMeshPhysicalMaterial) { m.clearcoat = 0; m.transmission = 0; m.iridescence = 0; m.anisotropy = 0; m.dispersion = 0; }
      for (const k of ['map', 'emissiveMap', 'roughnessMap', 'metalnessMap', 'bumpMap', 'normalMap', 'alphaMap', 'aoMap']) reduire(m[k]);
    }
  });
}
// ---- les impressions du moteur (pages, toile, gardes) n'ont plus besoin de leur canevas une fois envoyées au GPU : on
// les envoie toutes (même celles des pages pas encore visibles), puis on vide les canevas. Même image, ~10 Mo de
// mémoire en moins par impression (4 en léger). Gardés en capture, qui les relit (couverture exportée).
function viderImpressions() {
  if (CAPTURE) return;
  const imp = new Set(IMPRESSIONS);
  scene.traverse(o => { for (const m of [].concat(o.material || [])) for (const v of Object.values(m || {})) if (v?.isTexture && imp.has(v.image)) renderer.initTexture(v); });
  for (const cv of imp) { cv.width = cv.height = 1; }
  IMPRESSIONS.length = 0;
}
// ================================================================ gazon de papier
// Le sol vert et libre se couvre de brins découpés : on photographie chaque page d'en haut (teinte et hauteur) à cinq
// moments de l'histoire, et on sème là où le dessus est toujours le sol lui-même, vert, sans rien ni personne dessus.
// Il pousse à la fin de la construction et rentre quand la page se presse. run({ gazon: false }) l'enlève, ou une densité.
function semerGazon(PT, maj, D, densite = 1) {
  const PAS = .01, w = 1160, h = 860, cx = 0, cz = BOOK.Zg + BOOK.L / 2, cam = new THREE.OrthographicCamera(-w * PAS / 2, w * PAS / 2, h * PAS / 2, -h * PAS / 2, .1, 20);
  cam.position.set(cx, 10, cz); cam.up.set(0, 0, -1); cam.lookAt(cx, 0, cz); cam.updateMatrixWorld();
  const rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), px = new Float32Array(w * h * 4), mats = new Map();
  const plan = m => { const k = (m.color ? m.color.getHexString() : '0') + (m.vertexColors ? 'v' : ''); if (!mats.has(k)) mats.set(k, new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexColors: !!m.vertexColors, uniforms: { c: { value: m.color ? m.color.clone() : new THREE.Color(0) } },
    vertexShader: 'varying float y; varying vec3 k; void main(){ vec4 p=vec4(position,1.); k=vec3(1.);\n#ifdef USE_COLOR\nk=color;\n#endif\n#ifdef USE_INSTANCING\np=instanceMatrix*p;\n#endif\np=modelMatrix*p; y=p.y; gl_Position=projectionMatrix*viewMatrix*p; }',
    fragmentShader: 'uniform vec3 c; varying float y; varying vec3 k; void main(){ gl_FragColor=vec4(c*k,y+10.); }' })); return mats.get(k); };
  const rnd = mulberry32(2024), brins = [], N = Math.round((LEGER ? 3000 : 26000) * densite), hsl = {}, col = new THREE.Color(), clair = renderer.getClearColor(new THREE.Color()), alpha = renderer.getClearAlpha();
  // une touffe : six brins courbes, recto verso, normales vers le ciel (elle prend la lumière du sol)
  const pos = [], nor = [], NB = LEGER ? 3 : 7;
  for (let b = 0; b < NB; b++) { const a = b * 2.4 + .3, H = .55 + .45 * ((b * .618) % 1), l = .07, bx = Math.cos(a), bz = Math.sin(a), ec = .15 + .75 * ((b * .755) % 1), ox = Math.cos(b * 3.9) * ec, oz = Math.sin(b * 3.9) * ec, P = (v, sg) => { const e = v * v * .42, q = l * (1 - v) * sg; return [ox + bx * e - bz * q, v * H, oz + bz * e + bx * q]; };
    const A = [[P(0, -1), P(0, 1), P(.55, 1)], [P(0, -1), P(.55, 1), P(.55, -1)], [P(.55, -1), P(.55, 1), P(1, 0)]];
    for (const T of A) for (const o of [[0, 1, 2], [0, 2, 1]]) for (const q of o) { pos.push(...T[q]); const n = new THREE.Vector3(bx * .35, 1, bz * .35).normalize(); nor.push(n.x, n.y, n.z); } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2));
  PAGES.forEach((P, k) => {
    setPageCtx(k); if (!hillLayers.length && !hillLayers.sol) return;
    const t0 = PT[k].build[1], t1 = PT[k].press[0] - .05, vert = new Uint8Array(w * h).fill(1), teinte = new Float32Array(w * h * 3), haut = new Float32Array(w * h), visible = P.world.visible;
    for (let e = 0; e < 5; e++) {
      maj(lerp(t0, t1, e / 4)); P.world.visible = true; P.world.updateMatrixWorld(true); const garde = [];
      P.world.traverse(o => { if ((o.isMesh || o.isPoints || o.isLine) && !o.isPoints && !o.isLine) { garde.push([o, o.material]); o.material = Array.isArray(o.material) ? o.material.map(plan) : plan(o.material); } });
      renderer.setRenderTarget(rt); renderer.setClearColor(0x000000, 0); renderer.clear(); const ombres = renderer.shadowMap.enabled, ton = renderer.toneMapping; renderer.shadowMap.enabled = false; renderer.toneMapping = THREE.NoToneMapping;
      renderer.render(P.world, cam); renderer.readRenderTargetPixels(rt, 0, 0, w, h, px); renderer.shadowMap.enabled = ombres; renderer.toneMapping = ton;
      garde.forEach(([o, m]) => { o.material = m; }); P.world.visible = visible;
      for (let i = 0; i < w * h; i++) { if (!vert[i]) continue; const y = px[i * 4 + 3] - 10;
        if (e === 0) { col.setRGB(px[i * 4], px[i * 4 + 1], px[i * 4 + 2]).getHSL(hsl); if (hsl.h < .16 || hsl.h > .46 || hsl.s < .12 || hsl.l < .015) { vert[i] = 0; continue; } teinte[i * 3] = col.r; teinte[i * 3 + 1] = col.g; teinte[i * 3 + 2] = col.b; haut[i] = y; }
        else if (Math.abs(y - haut[i]) > .0015) vert[i] = 0; }
    }
    renderer.setRenderTarget(null); renderer.setClearColor(clair, alpha);
    const libre = (i, j) => { for (const [a, b] of [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2]]) { const q = (j + b) * w + i + a; if (!vert[q] || Math.abs(haut[q] - haut[j * w + i]) > .0015) return false; } return true; };
    const M = [], C = [], m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0); let surface = 0; for (const v of vert) surface += v;
    const essais = Math.round(Math.min(1, surface * PAS * PAS / 14) * N * 2.6);
    for (let n = 0; n < essais && M.length < N; n++) {
      const i = 3 + Math.floor(rnd() * (w - 6)), j = 3 + Math.floor(rnd() * (h - 6)), r1 = rnd(), r2 = rnd(), r3 = rnd(); if (!libre(i, j)) continue;
      const x = cx + (i + .5 - w / 2) * PAS, z = cz - (j + .5 - h / 2) * PAS, y = haut[j * w + i];
      if (Math.abs(y - groundAt(x, z)) > .004) continue;                                         // un toit, un arbre, un tapis : pas de gazon
      const dense = .5 + .5 * Math.sin(x * 3.1 + 1.3 * Math.sin(z * 2.3)) * Math.cos(z * 2.7 + Math.sin(x * 1.7)); if (r1 > .18 + .82 * dense * dense) continue;
      const H = (.0085 + .011 * r2) * (.65 + .6 * dense);
      M.push(m4.compose(new THREE.Vector3(x, y - .0006, z), q4.setFromAxisAngle(Y, r3 * 6.283), new THREE.Vector3(H * 1.15, H, H * 1.15)).clone());
      const c = new THREE.Color(teinte[(j * w + i) * 3], teinte[(j * w + i) * 3 + 1], teinte[(j * w + i) * 3 + 2]); c.offsetHSL((r3 - .55) * .035, .03 * (r2 - .3), 0).multiplyScalar(.82 + .5 * r2);
      C.push(c);
    }
    if (M.length < 20) return;
    const u = { pousse: { value: 0 }, vent: { value: 0 } }, mat = paperMat('#ffffff', { side: THREE.FrontSide, normalScale: new THREE.Vector2(0, 0), sheen: .2 }).clone(); paperDetail(mat); const suite = mat.onBeforeCompile;
    mat.onBeforeCompile = sh => { suite(sh); Object.assign(sh.uniforms, u); sh.vertexShader = 'uniform float pousse, vent;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed*=pousse; transformed.x+=.16*transformed.y*transformed.y*sin(vent+instanceMatrix[3].x*2.6+instanceMatrix[3].z*1.7);'); };
    mat.customProgramCacheKey = () => 'gazon' + LEGER;
    const g = new THREE.InstancedMesh(geo, mat, M.length); M.forEach((m, i) => { g.setMatrixAt(i, m); g.setColorAt(i, C[i]); });
    g.frustumCulled = false; g.receiveShadow = true; Object.assign(g.userData, { noContact: true, noZCheck: true, gazon: true }); P.world.add(g);
    const a = Math.max(PT[k].build[0], t0 - 1.6), p0 = PT[k].press[0];
    onUpdate(t => { const p = easeOut(prog(t, a, t0)) * (1 - easeInOut(prog(t, p0, p0 + .7))); g.visible = p > 0; u.pousse.value = p; u.vent.value = cyc(step12(t), Math.round(D / 3)) * Math.PI * 2; });
  });
  setPageCtx(0); rt.dispose(); mats.forEach(m => m.dispose());
}

export function run(cfg) {
  const SLOW = TL.slow || 1, D = TL.D * SLOW, camFn = cfg.shots ? shotCamera(cfg.shots) : cameraLoop(cfg.camera);
  scene.traverse(o => { if (o.isMesh && !o.userData.noShadow) { o.castShadow = true; o.receiveShadow = true; } else if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
  if (LEGER) alleger();
  viderImpressions();
  // ---- repli du monde dans le livre (voir foldWorldIntoBook)
  finirPantins();
  const updateFold = BOOK.built ? foldWorldIntoBook() : () => {};
  setPageCtx(0);
  const multi = PAGES.length > 1, pageSet = new Set(PAGES.map(P => P.world));
  const free = { on: false, controls: null, keys: new Set() };
  function updateCamera(t) {
    if (free.on) return camera.position.distanceTo(free.controls.target);
    const { p, q } = camFn(t);
    camera.position.set(p[0] + .006 * osc(t, .9), p[1] + .005 * osc(t, 1.3, 1), p[2]);     // respiration de caméra tenue
    camera.lookAt(...q);
    const ov = params.get('cam');
    if (ov) { const c = ov.split(',').map(Number); camera.position.set(c[0], c[1], c[2]); camera.lookAt(c[3], c[4], c[5]); return Math.hypot(c[0] - c[3], c[1] - c[4], c[2] - c[5]); }
    return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
  }
  // renderAt(t) : temps réel. renderAt(t, n) : prise de vue de n échantillons (haute). suite : ajoute au lieu de repartir de zéro
  function renderAt(tReal, n = 0, { lot = n, suite = false } = {}) {
    if (LEGER) n = 0;
    tReal = mod(tReal, D); const t = tReal / SLOW;          // temps de la scène
    enRendu = true; try { runUpdaters(t); } finally { enRendu = false; }
    updateFold(t);
    updateLook(t, cfg.look?.(t)); LUMIERE.jour = dayAmount(t);
    if (poussiere) { const u = poussiere.material.uniforms, L = lights.key; u.phase.value = tReal / D * 2 * Math.PI; u.teinte.value.copy(L.color).multiplyScalar(.2 * L.intensity); u.ech.value = renderer.domElement.height / (2 * Math.tan(camera.fov * Math.PI / 360)); poussiere.visible = L.intensity > .01; }
    const dist = updateCamera(t);
    bokeh.uniforms.focus.value = dist;
    bokeh.uniforms.aperture.value = cfg.aperture ?? .0035;
    if (near) cadrerOmbre(dist);
    finish.uniforms.time.value = tReal;
    cine.n = n; cine.lot = lot; cine.point = dist; if (!suite) cine.fait = 0;
    if (composer) {
      const ouv = bokeh.uniforms.aperture.value; fxaa.enabled = !n; fxaa.uniforms.resolution.value.set(1 / renderer.domElement.width, 1 / renderer.domElement.height);
      if (n) {
        cine.rayon = ouv * 2.1 * dist * Math.tan(camera.fov * Math.PI / 360) * camera.aspect;
        bokeh.uniforms.aperture.value = ouv * 1.5 / Math.sqrt(cine.fait + lot);      // comble l'espace entre deux points de vue
      }
      composer.render();
    } else {
      // léger : les ombres ne dépendent que du temps de la scène (pas de la caméra) ; on les recalcule à chaque image où
      // le temps avance, et plus du tout à l'arrêt (pause, caméra libre). Une image sur deux ne suffit pas : les pièces
      // qui se posent ou montent gardent l'ombre de l'image d'avant, et le sol scintille en mouvement.
      if (!renderer.shadowMap.autoUpdate && tReal !== tOmbres) { renderer.shadowMap.needsUpdate = true; tOmbres = tReal; }
      renderer.render(scene, camera);
    }
  }
  let tOmbres = NaN;
  // ---- préchauffage : rien ne se compile ni ne part vers la carte graphique pendant la lecture. Un shader lié en route
  // arrête l'image, de quelques centièmes à plusieurs secondes selon la machine (Windows traduit chaque shader en
  // Direct3D). On parcourt donc la chronologie derrière l'écran de chargement ; pour chaque jeu de lumières allumées et
  // chaque état de matière (opaque, transparent, faces) rencontré, on compile puis on dessine une fois les pièces
  // concernées, même cachées ou hors champ : programmes, textures et maillages sont prêts avant la première image.
  async function prechauffer(pas = .1) {
    const objets = [], lampes = [], vus = new Set(), etapes = [], souffle = () => new Promise(r => setTimeout(r, 0));
    scene.traverse(o => { if (o.isLight) lampes.push(o); else if (o.material) objets.push(o); });
    const allumee = o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
    const etat = t => { enRendu = true; try { runUpdaters(t); } finally { enRendu = false; } updateFold(t); updateLook(t, cfg.look?.(t)); updateCamera(t); };
    const exposer = pieces => {                    // tout visible, sauf les lampes éteintes ; seules « pieces » se dessinent
      const on = new Set(lampes.filter(allumee)), avant = [];
      scene.traverse(o => { avant.push([o, o.visible, o.frustumCulled, o.layers.mask]); o.visible = !o.isLight || on.has(o); o.frustumCulled = false; if (o.material && !pieces.has(o)) o.layers.mask = 0; });
      return () => avant.forEach(([o, v, f, m]) => { o.visible = v; o.frustumCulled = f; o.layers.mask = m; });
    };
    const attentes = []; let pause = performance.now();
    for (let t = 0; t < TL.D; t += pas) {
      etat(t);
      const feu = lampes.filter(allumee).map(l => l.type + +l.castShadow).sort().join(), pieces = new Set();
      for (const o of objets) for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
        const k = `${feu}|${o.id}|${m.id}|${+m.transparent}${m.side}${+(m.alphaTest > 0)}${+m.visible}`;
        if (!vus.has(k)) { vus.add(k); pieces.add(o); }
      }
      if (pieces.size) {
        etapes.push([t, pieces]); const remettre = exposer(pieces);
        renderer.setRenderTarget(scenePass?.rt ?? null);
        try { attentes.push(renderer.compileAsync(scene, camera)); } finally { renderer.setRenderTarget(null); remettre(); }      // lancés tous ensemble : le navigateur les traduit en parallèle
      }
      if (performance.now() - pause > 50) { await souffle(); pause = performance.now(); }
    }
    await Promise.race([Promise.all(attentes), new Promise(r => setTimeout(r, 30000))]);
    for (const [t, pieces] of etapes) {
      etat(t); const remettre = exposer(pieces);
      try { renderer.shadowMap.needsUpdate = true; renderer.setRenderTarget(scenePass?.rt ?? null); renderer.render(scene, camera); } finally { renderer.setRenderTarget(null); remettre(); }
      await souffle();
    }
    renderAt(0); const gl = renderer.getContext(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));      // la carte a vraiment tout fini
    window.prechauffage = { etapes: etapes.length, programmes: renderer.info.programs.length };
  }
  // ---- audit des apparitions : une pièce posée dans world sans life() ni bâtisseur est visible dès l'ouverture
  // du livre (elle flotte au-dessus de la page avant que le monde ne se construise). On simule la chronologie
  // sans rendre d'image et on liste toute pièce en relief déjà visible au début de la double page.
  function auditAppearances({ at = null, minTop = .06, minSize = .004 } = {}) {
    const box = new THREE.Box3(), size = new THREE.Vector3(), sc = new THREE.Vector3(), out = [], PT = pagesTL();
    let at0 = null;
    PAGES.forEach((P, pk) => {                       // chaque page est vérifiée au début de sa propre double page
      const tA = at ?? Math.min(PT[pk].build[0], PT[pk].open[1]) - .02; at0 ??= tA;
      runUpdaters(tA); updateFold(tA);
      scene.updateMatrixWorld(true);
      if (!P.world.visible) return;
      P.world.children.forEach((child, idx) => {
        let panel = false; child.traverse(o => { if (o.userData.onPanel) panel = true; });
        if (panel || child.userData.noFold) return;
        child.traverseVisible(o => {
          if (!o.isMesh || o.userData.noAudit) return;
          let p = o, on = false; while (p && !pageSet.has(p)) { if (p.userData.onPanel) on = true; p = p.parent; }
          if (on) return;
          o.getWorldScale(sc); if (Math.min(Math.abs(sc.x), Math.abs(sc.y), Math.abs(sc.z)) < .05) return;   // encore « écrasée » par son apparition
          const m = Array.isArray(o.material) ? o.material[0] : o.material;
          if (m && (m.opacity === 0 || m.visible === false)) return;
          box.setFromObject(o); box.getSize(size);
          if (box.max.y < minTop + P.y || Math.max(size.x, size.y, size.z) < minSize) return;
          out.push({ page: multi ? pk + 1 : undefined, at: +tA.toFixed(2), worldChild: idx, name: o.name || child.name || '', color: m?.color ? '#' + m.color.getHexString() : '', top: +box.max.y.toFixed(3),
            center: box.getCenter(new THREE.Vector3()).toArray().map(v => +v.toFixed(2)), size: size.toArray().map(v => +v.toFixed(3)) });
        });
      });
    });
    return { at: at0, count: out.length, items: out };
  }
  // z-fighting : deux faces de pièces différentes dans le même plan (écart < eps) qui se recouvrent → elles scintillent.
  // Analyse au niveau des triangles, donc aussi à l'intérieur des assemblages cuits (bake). Instant : monde construit.
  function auditZFight(o = {}) {                     // chaque page est vérifiée juste avant d'être pressée
    const PT = pagesTL();
    if (o.at != null || !multi) return zfightAt({ ...o, at: o.at ?? PT[0].press[0] - .05 });
    const rs = PAGES.map((P, k) => { const r = zfightAt({ ...o, at: PT[k].press[0] - .05 }); r.items.forEach(it => it.page = k + 1); return r; });
    const items = rs.flatMap(r => r.items);
    return { at: rs[0].at, count: items.length, items };
  }
  function zfightAt({ at, eps = .0001, minArea = 2e-6, minTris = 20 } = {}) {
    runUpdaters(at); updateFold(at);
    scene.updateMatrixWorld(true);
    const buckets = new Map(), A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), N = new THREE.Vector3(), E = new THREE.Vector3();
    const meshes = [];
    scene.traverseVisible(o => {
      if (!o.isMesh || o.userData.noZCheck || !o.geometry?.attributes?.position) return;
      const m = Array.isArray(o.material) ? o.material[0] : o.material;
      if (!m || m.visible === false || (m.transparent && m.opacity < .99) || m.depthWrite === false || m.polygonOffset) return;
      let s = o; while (s) { if (!s.visible) return; s = s.parent; }
      const id = meshes.length; meshes.push(o);
      const pos = o.geometry.attributes.position, col = o.geometry.attributes.color, idx = o.geometry.index, nt = (idx ? idx.count : pos.count) / 3, mw = o.matrixWorld;
      for (let i = 0; i < nt; i++) {
        const ia = idx ? idx.getX(3 * i) : 3 * i, ib = idx ? idx.getX(3 * i + 1) : 3 * i + 1, ic = idx ? idx.getX(3 * i + 2) : 3 * i + 2;
        A.fromBufferAttribute(pos, ia).applyMatrix4(mw); B.fromBufferAttribute(pos, ib).applyMatrix4(mw); C.fromBufferAttribute(pos, ic).applyMatrix4(mw);
        N.subVectors(B, A).cross(E.subVectors(C, A)); const area = N.length() / 2; if (area < minArea) continue; N.normalize();
        if (N.y < -.7) continue;   // dessous des pièces : posé sur un support, jamais vu
        const ax = Math.abs(N.x) > Math.abs(N.y) ? (Math.abs(N.x) > Math.abs(N.z) ? 0 : 2) : (Math.abs(N.y) > Math.abs(N.z) ? 1 : 2);
        const pr = v => ax === 0 ? [v.y, v.z] : ax === 1 ? [v.x, v.z] : [v.x, v.y];
        const d = N.dot(A), key = `${Math.round(N.x * 40)},${Math.round(N.y * 40)},${Math.round(N.z * 40)}`;
        const tri = { mesh: id, d, n: N.toArray(), pts: [pr(A), pr(B), pr(C)], c: [(A.x + B.x + C.x) / 3, (A.y + B.y + C.y) / 3, (A.z + B.z + C.z) / 3], area,
          col: col ? col.getX(ia) + col.getY(ia) * 3 + col.getZ(ia) * 9 : 0 };
        const kd = Math.floor(d / eps);
        (buckets.get(key + '|' + kd) || buckets.set(key + '|' + kd, []).get(key + '|' + kd)).push(tri);
      }
    });
    // recouvrement 2D de deux triangles, réduits vers leur centre pour ignorer les simples arêtes communes
    const shrink = t => { const cx = (t[0][0] + t[1][0] + t[2][0]) / 3, cy = (t[0][1] + t[1][1] + t[2][1]) / 3; return t.map(([x, y]) => [cx + (x - cx) * .9, cy + (y - cy) * .9]); };
    const sep = (P, Q) => { for (const T of [P, Q]) for (let i = 0; i < 3; i++) {
      const [x1, y1] = T[i], [x2, y2] = T[(i + 1) % 3], nx = y1 - y2, ny = x2 - x1;
      let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
      for (const [x, y] of P) { const v = x * nx + y * ny; a0 = Math.min(a0, v); a1 = Math.max(a1, v); }
      for (const [x, y] of Q) { const v = x * nx + y * ny; b0 = Math.min(b0, v); b1 = Math.max(b1, v); }
      if (a1 <= b0 || b1 <= a0) return true; } return false; };
    const ray = new THREE.Raycaster(), cache = new Map();
    const covered = (c, n) => { const k = c.map(v => Math.round(v / .004)).join(','); if (cache.has(k)) return cache.get(k);
      ray.set(new THREE.Vector3(...c).addScaledVector(new THREE.Vector3(...n), .0004), new THREE.Vector3(...n)); ray.near = 0; ray.far = .02;
      const hit = ray.intersectObjects(meshes, false).length > 0; cache.set(k, hit); return hit; };
    const pairs = new Map();
    for (const [k, list] of buckets) {
      const [nk, kd] = k.split('|'), next = buckets.get(nk + '|' + (+kd + 1)) || [];
      const all = list.concat(next.map(t => ({ ...t, nb: true })));
      if (all.length < 2) continue;
      const grid = new Map(), G = .04;
      all.forEach((t, i) => { t.s = shrink(t.pts); const xs = t.s.map(p => p[0]), ys = t.s.map(p => p[1]);
        for (let gx = Math.floor(Math.min(...xs) / G); gx <= Math.floor(Math.max(...xs) / G); gx++) for (let gy = Math.floor(Math.min(...ys) / G); gy <= Math.floor(Math.max(...ys) / G); gy++) {
          const c = gx + ',' + gy; (grid.get(c) || grid.set(c, []).get(c)).push(i); } });
      const seen = new Set();
      for (const cell of grid.values()) for (let a = 0; a < cell.length; a++) for (let b = a + 1; b < cell.length; b++) {
        const i = cell[a], j = cell[b], P = all[i], Q = all[j]; if (P.nb && Q.nb) continue;
        const sk = i * 1e6 + j; if (seen.has(sk)) continue; seen.add(sk);
        if (Math.abs(P.d - Q.d) > eps || sep(P.s, Q.s)) continue;
        if (P.mesh === Q.mesh && Math.abs(P.col - Q.col) < .4) continue;   // même maillage, papiers de teintes voisines : invisible
        // seulement si la zone en conflit est à l'air libre : une couche posée juste au-dessus la cache
        const S = P.area < Q.area ? P : Q;
        if (covered(S.c, S.n)) continue;
        const pk = Math.min(P.mesh, Q.mesh) + '-' + Math.max(P.mesh, Q.mesh), r = pairs.get(pk) || pairs.set(pk, { n: 0, a: P.mesh, b: Q.mesh, at: S.c, gap: Math.abs(P.d - Q.d), nrm: S.n.map(v => +v.toFixed(2)) }).get(pk);
        r.n++;
      }
    }
    const desc = o => { const m = Array.isArray(o.material) ? o.material[0] : o.material; let w = o; while (w.parent && !pageSet.has(w.parent) && w.parent !== scene) w = w.parent;
      const pw = pageSet.has(w.parent) ? w.parent : null, pn = multi && pw ? `page ${PAGES.findIndex(P => P.world === pw) + 1}, ` : '';
      return `${o.name || w.name || o.type}${m?.color ? ' #' + m.color.getHexString() : ''}${pw ? ' (' + pn + 'world.children[' + pw.children.indexOf(w) + '])' : ''}`; };
    const agg = new Map();   // regroupe par pièce de `world` (un assemblage cuit compte une fois)
    for (const r of pairs.values()) { const a = desc(meshes[r.a]), b = desc(meshes[r.b]), k = a === b ? a : [a, b].sort().join(' ↔ ');
      const g = agg.get(k) || agg.set(k, { a, b: a === b ? '(à l\'intérieur de la même pièce)' : b, triangles: 0, at: r.at.map(v => +v.toFixed(3)), gap: +r.gap.toFixed(5) }).get(k); g.triangles += r.n; g.normal ??= r.nrm; }
    const all = [...agg.values()].sort((x, y) => y.triangles - x.triangles), items = all.filter(x => x.triangles >= minTris);   // en dessous : bords qui se frôlent, invisible
    return { at, count: items.length, items };
  }
  window.auditZFight = auditZFight; window.__dbg = { world: PAGES[0].world, pages: PAGES.map(P => P.world), scene };
  window.auditAppearances = auditAppearances;
  // couverture à plat, pour l'étagère : couleur, masque d'or (G = rugosité, B = métal) et relief, réduits à w pixels de large
  window.exportCover = (w = 1024) => Object.fromEntries(Object.entries(BOOK.coverCanvases || {}).map(([k, cv]) => {
    const c = document.createElement('canvas'); c.width = w; c.height = Math.round(w * cv.height / cv.width);
    c.getContext('2d').drawImage(cv, 0, 0, c.width, c.height);
    return [k, c.toDataURL(k === 'couleur' ? 'image/jpeg' : 'image/png', .9)];
  }));
  if (cfg.gazon !== false && !params.has('nogazon') && !params.has('origine')) semerGazon(pagesTL(), t => { runUpdaters(t); updateFold(t); }, TL.D, cfg.gazon ?? 1);
  window.renderAt = renderAt; window.renderInfo = () => { let n = 0; scene.traverse(o => { if (o.isMesh) n++; }); return { meshes: n, calls: renderer.info.render.calls, tris: renderer.info.render.triangles }; }; window.DURATION = D; window.SLOW = SLOW; window.shotStarts = cfg.shots ? cfg.shots.map(s => s.t[0] * SLOW) : null; window.camAt = t => camFn(t / SLOW); window.prechauffer = prechauffer; if (CAPTURE || params.get('t') !== null) window.ready = true;
  window.QUALITE = QUALITE;
  if (CAPTURE) return;
  const fixed = params.get('t');
  if (fixed !== null) { renderAt(+fixed); return; }

  addEventListener('resize', resize); resize();
  const css = document.createElement('style');
  css.textContent = `
  .pw-ui{position:fixed;left:0;right:0;bottom:0;display:flex;gap:10px;align-items:center;padding:10px 16px;background:linear-gradient(transparent,rgba(0,0,0,.75));color:#eee;font:13px system-ui;opacity:.3;transition:opacity .3s}
  .pw-ui:hover{opacity:1} .pw-ui button{background:rgba(255,255,255,.06);border:1px solid #777;color:#eee;border-radius:5px;cursor:pointer;padding:3px 10px;font:inherit}
  .pw-bib{color:#e3c48a;text-decoration:none;font:italic 14px Georgia,serif;white-space:nowrap;padding-right:6px} .pw-bib:hover{color:#f6dfa6}
  .pw-ui input{flex:1;accent-color:#e3c48a} .pw-tc{width:96px;text-align:right;font-variant-numeric:tabular-nums}
  .pw-title{position:fixed;top:18px;left:22px;color:#f3e7cf;font:600 22px Georgia,serif;text-shadow:0 2px 8px #000;pointer-events:none;transition:opacity .6s}
  .pw-title small{display:block;font:italic 15px Georgia,serif;opacity:.8;margin-top:3px}
  .pw-help{position:fixed;top:18px;right:18px;color:#ddd;font:12px/1.6 system-ui;background:rgba(0,0,0,.5);padding:9px 12px;border-radius:7px;pointer-events:none;display:none}
  .pw-hidden{opacity:0!important;pointer-events:none}
  .pw-vignette{position:fixed;inset:0;pointer-events:none;background:radial-gradient(circle at 50% 50%,${
    // même assombrissement que la passe finale : × mix(.55, 1, smoothstep(1.15, .35, r)), r en hauteurs d'écran
    Array.from({ length: 9 }, (_, i) => { const r = .35 + i * .1, u = clamp((1.15 - r) / .8), a = .45 * (1 - u * u * (3 - 2 * u)); return `rgba(0,0,0,${a.toFixed(3)}) ${(r * 100).toFixed(0)}vh`; }).join(',')})}
  .pw-tourner{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);color:#f3e7cf;font:italic 15px Georgia,serif;text-align:center;background:rgba(0,0,0,.55);padding:10px 16px;border-radius:8px;pointer-events:none;transition:opacity 1s;max-width:70vw}
  @media (pointer:coarse){
    .pw-ui{opacity:.85;gap:8px;padding:8px 10px calc(8px + env(safe-area-inset-bottom))} .pw-ui button{padding:9px 12px;font-size:15px}
    .pw-tc{width:auto;font-size:12px} #fps{display:none} .pw-title{top:12px;left:14px;font-size:17px;right:14px} .pw-title small{font-size:13px}
    .pw-help{top:auto;bottom:64px;right:10px;left:10px}
  }`;
  document.head.appendChild(css);
  if (LEGER) { const v = document.createElement('div'); v.className = 'pw-vignette'; document.body.appendChild(v); }
  const tactile = matchMedia('(pointer:coarse)').matches, en = !/^fr/.test(document.documentElement.lang || 'fr');
  if (tactile && innerHeight > innerWidth * 1.2) {     // téléphone tenu droit : le livre est plus grand en paysage
    const tip = document.createElement('div'); tip.className = 'pw-tourner';
    tip.textContent = en ? 'Turn your phone sideways for a bigger book' : 'Tournez le téléphone pour agrandir le livre';
    document.body.appendChild(tip); setTimeout(() => { tip.style.opacity = 0; setTimeout(() => tip.remove(), 1200); }, 4500);
  }
  const title = document.createElement('div'); title.className = 'pw-title';
  title.innerHTML = `${cfg.title || ''}<small>${cfg.subtitle || ''}</small>`; document.body.appendChild(title);
  const ui = document.createElement('div'); ui.className = 'pw-ui';
  ui.innerHTML = `<a class="pw-bib" href="../../" title="Retour à la bibliothèque">← Bibliothèque</a><button id="pp">❚❚</button><input id="sc" type="range" min="0" max="${D}" step="0.01" value="0"><span class="pw-tc" id="tc"></span><button id="fb"></button><span id="fps" style="width:54px;color:#999"></span>`;
  document.body.appendChild(ui);
  const help = document.createElement('div'); help.className = 'pw-help';
  help.innerHTML = tactile ? (en ? '<b>Free camera</b><br>one finger: turn · two fingers: zoom and move<br>tap an object: centre and focus'
      : '<b>Caméra libre</b><br>un doigt : tourner · deux doigts : zoomer et déplacer<br>toucher un objet : centrer et faire la mise au point')
    : '<b>Caméra libre</b><br>glisser : tourner · clic droit : déplacer · molette : zoom<br>Z Q S D / W A S D : se déplacer · R / F : monter / descendre · Maj : vite<br>clic sur un objet : centrer et faire la mise au point<br>Espace : pause · ← → : ±1 s · H : masquer l\'interface<br>C : revenir au film';
  document.body.appendChild(help);
  const $ = id => ui.querySelector('#' + id);
  let t = 0, playing = true, last = performance.now(), frames = 0, fpsT = last, hidden = false;
  const setPlaying = p => { playing = p; $('pp').textContent = p ? '❚❚' : '▶'; };
  $('pp').onclick = () => setPlaying(!playing);
  $('sc').oninput = () => { t = +$('sc').value; };
  const controls = new OrbitControls(camera, renderer.domElement);
  Object.assign(controls, { enabled: false, enableDamping: true, dampingFactor: .08, minDistance: .12, maxDistance: 16, maxPolarAngle: Math.PI * .495, zoomSpeed: .8, screenSpacePanning: false });
  free.controls = controls;
  const setFree = on => {
    free.on = on; controls.enabled = on; $('fb').textContent = tactile ? (on ? '🎬' : '🎥') : on ? '🎬 Film (C)' : '🎥 Caméra libre (C)'; $('fb').title = on ? 'Film' : en ? 'Free camera' : 'Caméra libre';
    help.style.display = on && !hidden ? 'block' : 'none';
    if (on) { const { q } = camFn(t / SLOW); controls.target.set(...q); controls.update(); }
  };
  setFree(false);
  $('fb').onclick = () => setFree(!free.on);
  addEventListener('keydown', e => {
    if (e.code === 'Space') { setPlaying(!playing); e.preventDefault(); }
    if (e.code === 'ArrowRight') t = mod(t + (e.shiftKey ? 5 : 1), D);
    if (e.code === 'ArrowLeft') t = mod(t - (e.shiftKey ? 5 : 1), D);
    if (e.code === 'KeyC') setFree(!free.on);
    if (e.code === 'KeyH') { hidden = !hidden; [ui, title].forEach(el => el.classList.toggle('pw-hidden', hidden)); help.style.display = free.on && !hidden ? 'block' : 'none'; }
    free.keys.add(e.code); if (e.shiftKey) free.keys.add('Shift');
  });
  addEventListener('keyup', e => { free.keys.delete(e.code); if (!e.shiftKey) free.keys.delete('Shift'); });
  addEventListener('blur', () => free.keys.clear());
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(); let downAt = null;
  renderer.domElement.addEventListener('pointerdown', e => { downAt = [e.clientX, e.clientY]; });
  renderer.domElement.addEventListener('pointerup', e => {
    if (!free.on || !downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 4) return;
    ndc.set(e.clientX / innerWidth * 2 - 1, -e.clientY / innerHeight * 2 + 1); ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(scene.children, true).find(h => { let o = h.object; while (o) { if (!o.visible) return false; o = o.parent; } return true; });
    if (hit) { controls.target.copy(hit.point); controls.update(); }
  });
  const fwd = new THREE.Vector3(), right = new THREE.Vector3(), move = new THREE.Vector3();
  const flyStep = dt => {
    const k = free.keys; move.set(0, 0, 0);
    camera.getWorldDirection(fwd); fwd.y = 0; fwd.normalize(); right.crossVectors(fwd, camera.up).normalize();
    if (k.has('KeyW') || k.has('KeyZ')) move.add(fwd);
    if (k.has('KeyS')) move.sub(fwd);
    if (k.has('KeyD')) move.add(right);
    if (k.has('KeyA') || k.has('KeyQ')) move.sub(right);
    if (k.has('KeyR') || k.has('KeyE')) move.y += 1;
    if (k.has('KeyF')) move.y -= 1;
    if (!move.lengthSq()) return;
    move.normalize().multiplyScalar(dt * clamp(camera.position.distanceTo(controls.target) * .3, .25, 1.6) * (k.has('Shift') ? 3 : 1));
    camera.position.add(move); controls.target.add(move);
  };
  // léger : 30 images par seconde au plus, et une résolution qui suit la cadence (de 0,55 à 1,25 pixel par point
  // CSS) : on la baisse si les images arrivent trop lentement, on la remonte quand il y a de la marge
  let prochaine = 0, ecart = 33, ratio = renderer.getPixelRatio(), aise = 0, bilan = 0;
  const RMIN = .55, RMAX = Math.min(devicePixelRatio, 1.25);
  const adapter = (now, dtms) => {
    ecart += (dtms - ecart) * .1;
    if (now - bilan < 1000) return; bilan = now;
    let r = ratio;
    if (ecart > 44) { r = Math.max(RMIN, ratio * .85); aise = 0; }
    else if (ecart < 36 && ++aise >= 3) { r = Math.min(RMAX, ratio * 1.1); aise = 0; }
    if (Math.abs(r - ratio) > .01) { ratio = r; renderer.setPixelRatio(r); renderer.setSize(innerWidth, innerHeight); }
  };
  const POSE = 96; let pose = '', calme = 0;
  const loop = now => {
    if (LEGER) {
      if (now < prochaine - 4) { requestAnimationFrame(loop); return; }
      prochaine = Math.max(prochaine + 33.3, now + 25); adapter(now, now - last);
    }
    const dt = Math.min(.1, (now - last) / 1000); last = now;
    if (free.on) { flyStep(dt); controls.update(); camera.position.y = Math.max(.03, camera.position.y); }
    if (playing) t = mod(t + dt, D);
    const cle = playing || LEGER ? '' : [t, innerWidth, innerHeight, renderer.getPixelRatio(), ...camera.position.toArray(), ...camera.quaternion.toArray()].map(v => +v.toFixed(5)).join();
    if (!cle || cle !== pose) { pose = cle; calme = 0; renderAt(t); if (cle) pose = [t, innerWidth, innerHeight, renderer.getPixelRatio(), ...camera.position.toArray(), ...camera.quaternion.toArray()].map(v => +v.toFixed(5)).join(); }
    else if (++calme > 6 && cine.fait < POSE) renderAt(t, POSE, calme === 7 ? { lot: 6 } : { lot: 2, suite: true });       // à l'arrêt, l'image s'affine comme une photo en pose longue
    $('sc').value = t; $('tc').textContent = tactile ? `${t.toFixed(0)} / ${Math.round(D)} s` : `${t.toFixed(1)} / ${D.toFixed(1)} s ↻`;
    frames++; if (now - fpsT > 1000) { $('fps').textContent = frames + ' fps'; frames = 0; fpsT = now; }
    requestAnimationFrame(loop);
  };
  setTimeout(async () => {
    if (!LEGER) {      // l'audit est une aide d'auteur : pas sur un téléphone
      const r = auditAppearances();
      if (r.count) console.warn(`⚠ ${r.count} pièce(s) visible(s) avant la construction (t = ${r.at.toFixed(2)} s) : enveloppe-les dans life() / un bâtisseur`, r.items);
    }
    try { await prechauffer(); } catch (e) { console.warn('préchauffage interrompu :', e); }
    renderAt(0); window.ready = true; last = fpsT = performance.now(); requestAnimationFrame(loop);
  }, 0);
}

// ================================================================ briques ajoutées pour la montgolfière
// corde / suspente / amarre animée : cylindre unitaire réorienté entre deux points à chaque image
export function liveRope(parent, { r = .0012, color = '#cbb68a', segs = 6 } = {}) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, segs, 1), paperMat(color)); m.castShadow = true; parent.add(m);
  const A = new THREE.Vector3(), B = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3();
  return { mesh: m, set(a, b) {
    A.set(a[0], a[1], a[2]); B.set(b[0], b[1], b[2]); const L = A.distanceTo(B);
    m.position.copy(A).add(B).multiplyScalar(.5); m.scale.set(r, Math.max(1e-4, L), r);
    if (L > 1e-6) m.quaternion.setFromUnitVectors(up, d.copy(B).sub(A).normalize());
  } };
}
// animaux de basse-cour en papier (même construction que les pantins : cartes à attaches, avant = +x)
// kind : 'sheep' | 'rooster' | 'duck' → { g, body, legs, wing, head, s }
export function barnAnimal(kind, { scale = 1 } = {}) {
  uvScale(6);
  const T = .004, g = new THREE.Group(), body = new THREE.Group(); g.add(body); g.scale.setScalar(scale);
  const both = (parent, shp, col, z0, th = .001) => { for (const sg of [1, -1]) { const m = cardPiece(shp, col, th, null, { cut: false }); m.position.z = sg * (z0 + th / 2); parent.add(m); } };
  const scallop = (cx, cy, rx, ry, n, bump) => { const pts = []; for (let i = 0; i < n * 6; i++) { const a = i / (n * 6) * Math.PI * 2, k = 1 + bump * Math.abs(Math.sin(a * n / 2)); pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); } return shapeOf(pts); };
  const legs = []; let wing = null, head = null;
  if (kind === 'sheep') {
    const fleece = '#efe8d6', dark = '#3a322e';
    for (const [x, side] of [[-.022, -1], [-.022, 1], [.02, -1], [.02, 1]]) {
      const lg = new THREE.Group(); lg.position.set(x, .026, side * .004); body.add(lg);
      lg.add(cardPiece(shapeOf([[-.0035, 0], [.0035, 0], [.003, -.022], [.004, -.026], [-.0035, -.026]]), side < 0 ? shade(dark, .8) : dark, T)); legs.push(lg);
    }
    body.add(cardPiece(scallop(0, .038, .034, .02, 9, .18), fleece, T * 1.6));
    both(body, scallop(-.002, .04, .026, .014, 7, .22), shade(fleece, .92), T * .8);           // seconde toison, plus serrée
    both(body, scallop(.004, .043, .015, .008, 5, .3), shade(fleece, 1.04), T * .8 + .001);     // boucles du dessus
    head = new THREE.Group(); head.position.set(.032, .05, 0); body.add(head);
    head.add(cardPiece(shapeOf([[-.006, .004], [.004, .008], [.016, .002], [.019, -.006], [.014, -.011], [.002, -.008], [-.006, -.004]]), dark, T));
    both(head, shapeOf([[-.004, .005], [-.012, .009], [-.013, .005], [-.005, .001]]), shade(dark, 1.25), T / 2, .0008);   // oreille
    both(head, circle(.0016, .006, .002), '#f2e3b0', T / 2, .0007); both(head, circle(.0008, .0065, .002), '#141010', T / 2 + .0007, .0005);
    both(head, scallop(-.003, .007, .007, .004, 5, .3), fleece, T / 2 + .0002, .0008);           // toupet
    const tail = cardPiece(scallop(-.036, .044, .006, .005, 4, .3), fleece, T); body.add(tail);
  } else if (kind === 'rooster') {
    const plum = '#a8471f', hackle = '#d98a2b', tailC = '#22362e';
    for (const side of [-1, 1]) {
      const lg = new THREE.Group(); lg.position.set(.002, .018, side * .003); body.add(lg);
      lg.add(cardPiece(shapeOf([[-.0012, 0], [.0012, 0], [.0012, -.016], [.007, -.018], [.007, -.019], [-.004, -.019], [-.0012, -.017]]), '#d8a83a', T * .6)); legs.push(lg);
    }
    body.add(cardPiece(shapeOf([[-.016, .026], [-.006, .018], [.01, .018], [.017, .026], [.018, .036], [.012, .042], [-.004, .04], [-.016, .034]]), plum, T));
    for (let k = 0; k < 5; k++) { const a = .5 + k * .32; const tl = cardPiece(shapeOf([[0, 0], [Math.cos(a) * .006, Math.sin(a) * .006], [-.02 * Math.cos(k * .3) - .004, .028 + k * .004], [-.026 + k * .003, .03 + k * .005], [-.003, .004]]), k % 2 ? tailC : shade(tailC, 1.35), T * .5); tl.position.set(-.014, .032, (k - 2) * .0012); body.add(tl); }
    head = new THREE.Group(); head.position.set(.016, .046, 0); body.add(head);
    head.add(cardPiece(shapeOf([[-.008, -.01], [.002, -.012], [.006, -.004], [.006, .004], [0, .007], [-.006, .004]]), hackle, T));
    head.add(cardPiece(shapeOf([[.005, .001], [.012, -.0005], [.005, -.003]]), '#e3b23c', T * .7));                     // bec
    both(head, shapeOf(zigzag(-.004, .006, .005, .006, 6).concat([[.006, .004], [-.004, .004]])), '#cc2a2a', T / 2, .0008);   // crête
    both(head, shapeOf([[.003, -.003], [.006, -.004], [.005, -.01], [.002, -.009]]), '#cc2a2a', T / 2, .0008);           // barbillon
    both(head, circle(.0012, .002, .001), '#f0c040', T / 2 + .0008, .0005); both(head, circle(.0006, .0023, .001), '#111', T / 2 + .0013, .0004);
    wing = new THREE.Group(); wing.position.set(.006, .036, 0); body.add(wing);
    for (const sg of [1, -1]) { const w = cardPiece(shapeOf([[0, 0], [-.004, .004], [-.022, .002], [-.026, -.004], [-.012, -.008]]), shade(plum, .8), .0012); w.position.z = sg * (T / 2 + .0011); wing.add(w); }
  } else if (kind === 'duck') {
    const white = '#f3f0e8';
    for (const side of [-1, 1]) {
      const lg = new THREE.Group(); lg.position.set(0, .012, side * .003); body.add(lg);
      lg.add(cardPiece(shapeOf([[-.0012, 0], [.0012, 0], [.0012, -.01], [.007, -.012], [-.003, -.012]]), '#e08a2e', T * .6)); legs.push(lg);
    }
    body.add(cardPiece(shapeOf([[-.022, .024], [-.016, .014], [.004, .011], [.016, .016], [.018, .022], [.008, .028], [-.012, .029], [-.024, .03]]), white, T));
    head = new THREE.Group(); head.position.set(.016, .034, 0); body.add(head);
    head.add(cardPiece(shapeOf([[-.006, -.012], [-.002, -.012], [.002, -.004], [.006, -.002], [.007, .004], [.002, .008], [-.004, .006], [-.006, 0]]), white, T));
    head.add(cardPiece(shapeOf([[.005, 0], [.016, -.002], [.016, -.004], [.006, -.004]]), '#e8902e', T * .7));          // bec plat
    both(head, circle(.001, .002, .003), '#111', T / 2, .0005);
    wing = new THREE.Group(); wing.position.set(.006, .024, 0); body.add(wing);
    for (const sg of [1, -1]) { const w = cardPiece(shapeOf([[0, 0], [-.004, .004], [-.022, .003], [-.026, -.002], [-.01, -.006]]), '#d8d5cc', .0012); w.position.z = sg * (T / 2 + .0011); wing.add(w); }
  }
  uvScale(1);
  legs.forEach(l => bake(l)); if (wing) bake(wing); if (head) bake(head);
  bake(body, { skip: [...legs, wing, head].filter(Boolean) });
  return { g, body, legs, wing, head, s: scale };
}
