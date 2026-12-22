# API du moteur papier (`engine.js`)

`scene.js` importe ce dont il a besoin depuis `'diorama'` (nom nu : l'importmap du lecteur le fait pointer vers `moteur/versions/<version>/engine.js`, ou vers `moteur/engine.js` en mode `dev`, selon le champ `moteur` de la fiche), appelle `timeline(...)`, construit le monde, règle `LOOK`, puis appelle `run({...})` à la fin.

## Temps et boucle

| Fonction | Rôle |
|---|---|
| `timeline({ D, slow, cover, flyleaf, spread, build, press, read, plate, close })` | fenêtres de la boucle, en **temps de scène** (défaut, moteur ≥ 1.2.0 : 44 s, `cover [0.8,2]`, `flyleaf [2.3,3.1]`, `spread [3.9,5.9]`, `build [5.6,14.5]`, `press [27,30]`, `read [29.6,37]` (lecture du texte de la page de fin), `plate [37,40]` (sa gravure), `close [40.4,43]`). Sans `close`, il est calculé depuis la fin du dernier pressage (7,4 s de lecture, 3 s de gravure), et `D` aussi quand `pages`, `press` ou `close` sont donnés ; un `D` explicite trop court (ancien `timeline({ D: 36 })`) garde l'ancienne fin, `close [D−3.6, D−1]`. `slow` (défaut 1,6) : la scène est jouée d'autant plus lentement ; le lecteur, `stills --times` et la vidéo sont en secondes à l'écran (D × slow) |
| `life(t, a, b)` | **apparition** : 0 → 1 sur [a,b], puis 1. Pendant `press`, tout enfant de `world` est automatiquement porté par la page et aplati au contact ; `userData.onPanel = true` pour une pièce accrochée à la page du ciel, `userData.noFold = true` pour l'exclure |
| `track([[t, v], ...], ease)` | images-clés d'action (nombre ou tableau), tenues avant et après |
| `step12(t)` | temps saccadé à 12 poses par seconde à l'écran, quel que soit `slow` |
| `osc(t, rate, ph)` | sinus d'environ `rate` rad/s, arrondi à un nombre entier de cycles par boucle |
| `cyc(t, n)` | phase 0..1 de `n` cycles entiers par boucle |
| `prog`, `smooth`, `easeInOut`, `easeOut`, `spring`, `lerp`, `clamp`, `mod` | interpolation |
| `seed(n)`, `R(a,b)`, `pick(arr)` | aléatoire déterministe, **à la construction uniquement** |
| `onUpdate(fn(t))` | fonction appelée à chaque image, `t ∈ [0, D)` ; doit être pure et ne rien créer (ni pièce, ni matière, ni autre animation : `actor`, `piedsPoses`, `outil` s'appellent à côté, pas dedans) |
| `dayAmount(t)` | 0 sous le projecteur, 1 en plein jour |

## Plusieurs doubles pages

| Fonction | Rôle |
|---|---|
| `timeline({ pages: [26, 22, 22] })` | livre en plusieurs doubles pages. Chaque entrée est la durée de la page (de son ouverture à la fin de son pressage, en temps de scène), ou un objet `{ len, open, build, press, turn }` pour fixer une fenêtre. Calcule `TL.pages`, `TL.read`, `TL.plate`, `TL.close` et `TL.D` (sauf s'ils sont donnés). Page 1 : ouverture 3,9 s ; entre deux pages, 2,4 s de lecture puis 2 s de bascule (`turn`) |
| `page(n, { ground, caption, title, text, illustration, end })` | passe à la double page `n` (1 = la première), **après `popupBook`** et avant le contenu de la page. Tout ce qui est construit ensuite lui appartient (`world`, collines, `blockers`, ciel de `skyTheatre`) et `TL.spread` / `TL.build` / `TL.press` prennent ses dates. Renvoie ses fenêtres `{ open, build, press, turn }`. Réimpressions : `ground` et `caption` (page du sol et sa légende), `title`, `text`, `illustration(c, x, y, w, h, ink)` (page de chapitre, lue à plat avant l'ouverture, n ≥ 2), `end: { title, text }` (verso de la page du sol, lu quand elle se presse, n < N) |
| `pagesTL()` | les fenêtres de toutes les pages (une seule pour un livre classique) |

```js
timeline({ pages: [22, 20, 20] });
popupBook({ title, subtitle, fin: { title: 'Fin', text, caption } });
const P1 = page(1, { end: { title: 'À midi', text: '…' } });
groundPiece({ … }); skyTheatre({ t0: P1.build[0] + 2, … }); …
const P2 = page(2, { ground: '#b7b384', title: 'La forêt', text: '…', end: { … } });
groundPiece({ …, t0: P2.build[0] }); …                     // dates absolues : partir de P2.build[0]
```

- **Les dates restent absolues** (temps de scène depuis t = 0) : écris celles d'une page à partir de ses fenêtres (`P2.build[0] + 3`), pas en dur.
- Chaque animation (`onUpdate`) se rejoue dans le contexte de la page qui l'a créée : `groundAt`, `TL.build` ou `TL.press` y désignent bien cette page.
- Une page n'est affichée que de son ouverture à la fin de sa bascule : seule la page ouverte coûte à l'affichage.
- Les pages 2 et suivantes sont des cartons glissés sous la première : leur sol est 0,024 × (n − 1) plus bas et leur ciel autant plus en avant. Garde le décor à plus de 0,15 de la reliure (comme `skyTheatre` le fait déjà).
- `LOOK` et `look(t)` sont communs au livre : fais-les dépendre de `t` pour changer d'ambiance d'une page à l'autre (`t > P3.open[0] ? { … } : {}`).

## Pièces de papier

| Fonction | Rôle |
|---|---|
| `paperMat(couleur, opts)` | papier à fibres (`MeshPhysicalMaterial`) ; opts : `emissive`, `flatShading`… |
| `flatPiece(shape, couleur, épaisseur)` | pièce découpée **posée à plat** : forme dans XY, couchée au sol (y devient -z) |
| `cardPiece(shape, couleur, épaisseur)` | **carte debout** dans le plan XY |
| `uvScale(k)` | à mettre à 4 à 6 avant de créer de petites pièces (fibres à la bonne taille), puis remettre à 1 |
| `shapeOf(pts)`, `shapeXZ(pts)`, `rect`, `circle`, `blob`, `symBlob`, `zigzag` | formes |
| `makeHinge(parent, x, y, z, outX, outZ)` | charnière : le contenu à plat s'étend vers -z, et plier revient à faire `rotation.x` sur le groupe renvoyé. Base de tous les patrons |
| `shade(hex, k)`, `jitter(hex)` | variations de teinte |
| `glowMat(couleur)` | matériau de fenêtre ou lanterne, allumé par `LOOK.glow` |
| `bradMat` | laiton des attaches parisiennes |
| `G` | hauteur du dessus de la pièce de sol (la page est en y = 0 ; rien ne doit descendre sous 0) |

## Précision et matière

| Fonction | Rôle |
|---|---|
| `CUT.amp` | irrégularité de la découpe à la main (1 par défaut, 0 = découpe laser) ; `flatPiece`/`cardPiece` ont un dernier argument `{ cut: false }` pour une forme exacte, `{ torn: true }` pour un bord déchiré |
| `tornPiece(pts, couleur, épaisseur, { fringe, w })` | papier déchiré posé à plat (pts dans le plan x, z) avec liseré blanc de l'âme du papier |
| `patches(n, [x0,x1,z0,z1], couleurs, t0, { size, accept })` | collage de pièces déchirées qui casse les grands aplats du sol |
| `litter(n, zone, t0, { colors, size, accept })` | galets, coquillages, copeaux, débris |
| `ripples(x, z, longueur, nombre, t0, { color, gap, rot })` | rides de sable, sillons, vaguelettes en bandes fines |
| `footprints([[x, z], ...], t0, { stride, span })` | traces de pas révélées progressivement |
| `rod(parent, a, b, r, couleur, { metal })` | tourillon, mât, hauban, rambarde, rayon de roue entre deux points |
| `curvedCard(w, L, profil(u, v), couleur, { thick, nx, nz, outline })` | carte cintrée : aile cambrée, voile, coque, tuile |
| `crumpleGeo(v)` | boulette de papier froissé (rochers, brouillons, feuillage dense) |
| `nuageGeo(v)` | bouffée de coton en bosses rondes, à normales lisses (fumée, nuages bas) ; moteur ≥ 2.0.0 |
| `aPart(fn, graine)` | exécute `fn` avec son propre hasard : on ajoute du détail sans décaler les tirages du reste de la scène ; moteur ≥ 2.0.0 |
| `bake(groupe, { skip })` | fusionne les pièces de papier statiques d'un assemblage en un seul objet ; `skip` = sous-groupes animés à exclure. **À appeler sur chaque assemblage statique** |

## Animations de base

| Fonction | Rôle |
|---|---|
| `dropIn(obj, t0, dur, hauteur, balancement)` | l'objet tombe comme une feuille |
| `popUp(obj, t0, dur)` | une carte couchée se redresse avec un rebond |

## Bâtisseurs

| Fonction | Rôle |
|---|---|
| `popupBook({ title, subtitle, intro, cloth, gold, paper, ink, ground, emblem, frontispiece, fin: { title, text, caption, illustration }, w, l, gutter })` | le livre animé (appeler en premier). `intro` : une ou deux phrases qui décrivent la scène (140 signes au plus), imprimées en gros italique sur la page lue juste avant l'ouverture de la double page (moteur ≥ 1.2.0 ; sans `intro`, le titre seul). `fin` (alias historique : `epilogue`) est la page de fin ; son `title` vaut « Épilogue » par défaut (« Le saviez-vous ? » pour un lieu, « Comment ça marche ? » pour un sujet scientifique, « Fin » pour une fiction). `emblem(c, cx, cy, r, col)` dessine l'emblème doré de la couverture, `frontispiece(c, x, y, w, h, ink)` la gravure de la page de titre, `fin.illustration(c, x, y, w, h, ink)` celle de l'épilogue (canvas 2D ; par défaut une rose des vents). `fin.text` : paragraphes séparés par une ligne vide. `ground` : couleur de l'aquarelle imprimée sur la page du sol |
| `groundPiece({ pts, color, second: { pts, color }, t0 })` | pièce de sol collée sur la page, et seconde couche déchirée qui se pose à `t0` |
| `bookAngles(t)`, `BOOK` | angles des couches du livre et ses dimensions (`W`, `L`, `Zg`) |
| `rule(c, x, y, w, col)`, `compassRose(c, cx, cy, r, col)` | filet à fleuron et rose des vents gravée, pour les dessins du livre |
| `contourHill(cx, cz, R0, couches, couleurs, t0, { step, stretch })` | colline en courbes de niveau ; alimente `groundAt` |
| `groundAt(x, z)` | hauteur du dessus du sol : colline, seconde couche de `groundPiece` (`G`), bande du bord hors d'elle (`G − 0,008`), page nue hors du sol (0,002) ; moteur ≥ 1.3.0 (avant : `G` partout hors des collines) |
| `foldedPeak(cx, cz, r, h, n, palette, t0, { skirt, band, snow })` | montagne, pyramide, tente, toit conique : patron en étoile qui tombe et se ferme |
| `foldHouse({ x, z, w, d, h, rh, wall, roof, rot, t0, door, round, chimney, shingles, planks })` | maison à charnières → `{ g, chimneyTop() }` |
| `popTree(x, z, 'pine'/'round'/'palm'/'cypress', t0, { h, colors })` | arbre à cartes encastrées |
| `grassTuft(x, z, t0, { color, h, w })` | touffe d'herbe, roseaux, oyats |
| `field(x, z, w, d, rot, couleur, couleurRangs, t0)` | champ dont les rangs poussent |
| `ribbon(points, { width(u), color, t0, t1, waves, flow, thick })` | rivière, mer, route ou rail qui se déroule → `{ curve, pts, dist(x,z), top }` |
| `skyTheatre({ t0, sky[], skyGlow, ranges[], rangeH, sun: { color, rays, pos }, clouds, cloudCol })` | ciel imprimé sur la page debout (`sky` du haut vers l'horizon), lointains en cartes, soleil dans une fente et nuages sur languettes (`sun: { color, rays: null }` donne une lune). Appeler après `popupBook` |
| `paperSmoke(getPos(t), { t0, count, rise, size, color, cycles, drift, on(t) })` | fumée, vapeur, poussière en bouffées de papier de soie |
| `paperFlag(x, z, t0, { colors, vertical, w, h, pole, cycles, dir })` | drapeau ou manche à air |
| `origamiBird(couleur, échelle)` | grue en origami → `{ g, flap(t, ph, rate) }` (avant = +x) |
| `paperBoat(couleur, échelle)` | bateau plié |
| `scatter(n, [x0,x1,z0,z1], fn(x,z,i), { minDist, accept, density, pad })` | éparpillement qui respecte `blockers` |
| `blockers` | ajouter `{ x, z, r }` pour réserver une zone |
| `crater(cx, cz, r, t0, { cols, floor, layers, step, rim, ejecta })` | cratère en anneaux de carton empilés, fond déchiré plus sombre, éjectas ; se pose au-dessus de ce qu'il recouvre (construire les collines avant) |
| `paperGlobe(r, draw(ctx, w, h), { gores, rows })` | globe en fuseaux de papier (planète, ballon) ; `draw` peint la carte équirectangulaire |
| `hangOnSky(g, z, { w, h, color })` | accroche une pièce à la page du ciel par une languette (astre, étoile, vaisseau) |
| `foilMat(couleur, { metal, rough })` | papier métallisé (feuille d'or, aluminium) ; `bake(g, { metal: true })` pour un assemblage de feuilles |
| `skyTheatre({ ..., stars: n, washes: false })` | ciel nocturne étoilé imprimé |

## Pantins (attaches parisiennes)

```js
const p = puppet({ body, body2, legs, skin, hair, shirt, tie, buttons, shoes, mustache, hatBand, dress: true, belt, beard, cockade,
                   hat: 'cap'|'top'|'tricorne'|'bicorne'|'kepi'|'bonnet'|'helmet'|'turban', hatColor, scale }, 'person'|'dog'|'horse'|'astronaut');
// 'astronaut' : scaphandre, sac dorsal, casque { visor: 'up'|'down' }, { camera: true } pour un appareil photo
actor(p, [[0, [x, z]], [18, [x2, z2]], ...], t0, {
  face: t => [x, z],               // point regardé à l'arrêt
  pose: (t, auto) => 'cheer',      // walk | run | idle | cheer | push | point | wave | sit | lope | hop | salute | photo | carry | reach | climb
});
// hauteur imposée (escalier tournant, passerelle au-dessus d'un passage) : actor(p, [[t, [x, y, z]], …], t0)
posePuppet(p, t, 'idle');          // pour un pantin placé à la main (sur un véhicule, couché…)
p.siege = true;                    // reste assis quel que soit le geste (point, wave, cheer…) : conducteur, rameur, passager
p.arms[1].add(objet);              // accessoire dans la main avant (main en (0, -.046) du bras)
```

`piedsPoses(p, yAt = sol, { descend, devant })` : à appeler après `actor()` quand le pantin marche sur un relief (marche, mur, bord de colline). Relève le pantin si un point bas passe sous `yAt(x, z, sous)`. Ne recopie pas cette boucle dans une scène : elle coûtait 200 ms par image. Pour un `yAt` à toi, transmets `sous` à `solSous(x, z, sous)`.

### Un personnage, pas un figurant (moteur ≥ 2.2.0)

Le moteur donne à chaque pantin un corps en volume, un visage (yeux, sourcils, nez, bouche, joues, oreilles), des mains, une coiffure et un vêtement qui font le tour du corps. Les couleurs suffisent ; ces options le rendent reconnaissable :

| Option | Valeurs |
|---|---|
| `expression` | `content` (défaut), `calme`, `ravi`, `attentif`, `surpris`, `severe`, `triste` |
| `age` | `'enfant'` (grosse tête, joues rondes ; avec `scale: .65` à `.75`), `'vieux'` (front dégarni ; donne-lui un `hair` gris) |
| `corpulence` | 1 par défaut ; .85 maigre, 1.25 rond |
| `nez`, `yeux`, `sourcils` | taille du nez (1 = moyen, .75 à 1.4), couleur des yeux et des sourcils |
| `coiffure` | `court`, `raie`, `boucle`, `degarni`, `chauve`, `chignon`, `long`, `carre`, `tresse` |
| `hat` | `cap`, `top`, `tricorne`, `bicorne`, `kepi`, `bonnet`, `helmet`, `turban`, `melon`, `canotier`, `feutre`, `paille`, `foulard` ; `hatBand`, `plume` |
| vêtements | `jupe` (hauteur de l'ourlet au-dessus du sol, .0125 par défaut, ou `false` : robe fendue sans jupon), `ourlet`, `tablier`, `echarpe`, `gants`, `revers`, `ruban`, `lunettes` |
| `homme: true` | robe, toge ou kimono porté par un homme (carrure droite) ; déduit de `beard` et `mustache` |
| `graine` | variante de visage, pour une foule où personne ne se ressemble |

- **Pièces ajoutées par la scène** (cape, sac, tabard) : une carte ajoutée à `p.body`, à la tête ou à un bras est mise en volume toute seule. Pose-la à la main dans le plan, le moteur l'enroule.
- **Créature faite à la main** (lama, chat, dragon) : `relief({ g, body, legs, arms, neck, head })` juste avant ses `bake`. Sans lui, elle reste une carte plate, et `qualite` le signale.
- **Objet long tenu** : `outil(p, objet, yAt)` après `actor`, pour que sa pointe s'arrête au sol. Tout groupe ajouté à un bras reste une pièce à part, que la scène peut animer (`ombrelle.rotation.z = …`).
- `./diorama casting <nom>` montre chaque personnage seul sous quatre angles : regarde-le avant de mettre en scène.

### Assis (moteur ≥ 2.2.0)

En pose `sit`, l'origine du pantin est **le dessus du siège** (banc, tapis, banquette, sol) : `yAt: () => dessusDuBanc`. Le moteur couche les jambes et arrête la robe ou le manteau au siège ; n'ajoute ni ne retranche de hauteur pour compenser, le personnage flotterait. Garde les jambes devant lui (environ 5 cm) hors de tout meuble. Il n'est jamais écarté automatiquement d'un voisin : à toi de laisser la place.

### Plantes qui se dégagent seules (moteur ≥ 2.2.0)

`popTree` et `grassTuft` sont vérifiés à la construction : pied entièrement porté, rien qui traverse un mur, un toit ou un personnage, aucun trajet d'`actor` dans les jambes. Une plante en faute est écartée de quelques centimètres, au besoin resserrée, et reposée sur le sol réel. `plante(g, { pied })` inscrit une plante faite à la main ; `g.userData.plante = false` la laisse où elle est. `DEGAGEES` liste ce qui a été déplacé ; ce qui n'a pas pu l'être ressort dans `qualite`.

Un pantin vit dans le plan XY et son avant est +x. Pour le coucher : `p.g.rotation.z = -Math.PI / 2`. Pour le mettre sur un véhicule : l'ajouter au groupe du véhicule.

### Le pas suit la distance (moteur ≥ 2.0.0)

Les jambes ont un genou, les bras un coude, et le cycle de marche avance avec la distance parcourue : le pied posé reste immobile sur le sol. `actor` tient cette distance à jour. Quand la scène déplace elle-même un pantin, elle la donne avant la pose :

```js
p.g.position.set(x(t), y, z); p.parcours = x(t);     // distance parcourue, en unités de scène
p.foulee = .4;                                       // facultatif, constant : son allure habituelle (longueur des pas)
posePuppet(p, t, 'walk');
```

Trajet courbe : `const d = distance(f)` avec `f(t) → [x, z]`, puis `p.parcours = d(t)`. Sans `parcours`, le pantin marche sur place à l'horloge.

### Pieds sur leur appui

`actor` pose l'origine du pantin à `yAt(x, z)` (par défaut `groundAt`), puis `posePuppet` plie les jambes, fait rouler le corps et balance les accessoires : un pied, un bâton ou une jupe peut alors passer sous l'appui, surtout sur un escalier ou une pente. Après chaque pose, relève le pantin de ce qui dépasse. Déclare cet `onUpdate` **après** `actor` (il passe après la pose) :

```js
// hauteur exacte sous un point : le dessus de la marche (nez compris) sur l'escalier, sinon le sol
// (sous : hauteur en dessous de laquelle la réponse ne sert à rien ; solSous s'arrête alors aussitôt)
const yWalk = (x, z, sous = -1) => Math.max(stairTop(x, z), solSous(x, z, sous));
actor(p, keys, t0, { yAt: yWalk }); piedsPoses(p, yWalk);
```

### Prise de vue, gazon et poussière (moteur ≥ 2.1.0)

- **Prise de vue** : `renderAt(t, n)` accumule `n` passes (optique réelle, bords et ombres lissés). `stills` en prend 64 par défaut, la couverture 96, le film 24 ; `--pose 0` rend l'image du temps réel. Dans le lecteur, l'image s'affine toute seule dès que la lecture est en pause.
- **Gazon** : le moteur photographie chaque page d'en haut à cinq moments et sème des brins de papier là où le sol est vert, libre et que rien n'y passe. `run({ gazon: false })` l'enlève, `run({ gazon: .5 })` l'éclaircit ; `?nogazon` pour comparer.
- **Poussière** dans la lumière : profil `haute` seulement. Montagnes de `skyTheatre` et pièces de pantin : coupe adoucie, sans changer les tirages au hasard.

### Marques pour `./diorama contacts`

- `userData.noContact = true` (sur la pièce ou un ancêtre) : ignorée par `contacts`. Pour ce qui n'est pas solide : lueurs, éclairs, poussière, éclaboussures, fumée faite à la main (celle de `paperSmoke` est reconnue d'office). Les bâtisseurs qui ne renvoient pas leurs pièces s'enveloppent ainsi :
  `const nonSolide = f => { const n0 = world.children.length, r = f(); world.children.slice(n0).forEach(o => o.userData.noContact = true); return r; };`
- `userData.liquide = true` : de l'eau (`ribbon` de mer ou de rivière, avec ses vagues) : une pièce peut y entrer sans être signalée, mais l'eau compte comme appui (une barque à flot est posée). Même enveloppe que ci-dessus avec `o.userData.liquide = true`. Jamais sur une route.
- `userData.onPanel` (déjà posé par `skyTheatre` et `hangOnSky`) : pièce du ciel, ignorée.
- Une petite pièce de `world` (< 60 cm) dont une partie bouge est vérifiée tout entière ; un pantin (`userData.head`) l'est toujours, même immobile. Un arbre qui ondule en restant planté est un ancrage : ses contacts permanents ne sont pas signalés.

### Marques pour `./diorama decor`

- `noContact`, `onPanel` et la fumée de `paperSmoke` sont ignorés, comme pour `contacts`.
- `userData.fil = true` : suspendu exprès, sans tige visible.
- `userData.liquide = true` : l'eau porte, et ce qui y plonge n'est pas signalé.
- `userData.encastre = true` : bâti dans son voisin exprès ; ses pénétrations ne comptent pas, son appui reste vérifié.

## Lumière, rendu, lecteur

- `LOOK = { key, keyDir, hemi, rim, bg, keyI, hemiI, rimI, glow, spotI }` à régler dans `scene.js` ; `run({ look: t => ({ ...surcharges }) })` pour une lumière qui évolue.
- **Nuit** qui reste lisible (point de départ) : `Object.assign(LOOK, { key: '#b9cdf0', hemi: '#7f9fd0', rim: '#9fc0ff', bg: '#0b0e14', keyI: 2.9, hemiI: .62, rimI: 1.5, glow: 1.5 })`, puis deux ou trois sources chaudes (fenêtres, lanternes) qui désignent le sujet.
- **Lumière locale** (lanterne, foyer) : `PointLight(couleur, .05 à .2, 1.2)` **sans ombre**, ajoutée à `scene` ou à l'objet qui la porte ; deux au plus. Près d'un visage, baisse-la jusqu'à revoir ses traits.
- `lights.key / hemi / rim / spot`, `bloom`, `bokeh`, `finish` sont exportés pour un réglage fin.
- `run({ title, subtitle, shots: [{ t: [a, b], from: [[x,y,z], [tx,ty,tz]], to: [...], ease }, ...], look, aperture })` : **découpage en plans** (temps de scène). Coupe franche entre deux plans, enchaînement si `from` reprend le `to` précédent ; le dernier plan finit là où le premier commence. `ease` par défaut : `smooth` ; `x => x` pour un travelling à vitesse constante.
- `bookShots()` → `{ opening, ending, closed }` (moteur ≥ 1.2.0, après `timeline` et `popupBook`) : les plans du livre, cadrés d'après la taille des pages et la chronologie. `opening` va de 0 à la double page dressée (livre fermé ; la couverture s'ouvre et la page de titre tourne ; lecture de l'introduction ; coupe sur la double page qui se dresse, jusqu'à `spread[1] + .5`). `ending` va de `TL.read[0]` à `TL.D` : la page de fin debout, de face, cadrée sur son texte ; coupe sur sa gravure à plat, cadrée avec sa légende ; recul jusqu'au livre fermé de t = 0. Usage : `const livre = bookShots(); run({ shots: [...livre.opening, { t: [6.4, …], from: livre.opening.at(-1).to, to: … }, …, ...livre.ending] })`.
- `camera: [[t, [x,y,z], [tx,ty,tz]], ...]` (à la place de `shots`) : ancienne caméra en spline fermée, à éviter (elle virevolte).
- Contrôles automatiques : `./diorama zcheck <nom>` (`window.auditZFight()` : faces coplanaires qui se recouvrent, `userData.noZCheck` pour exclure), `./diorama camcheck <nom>` (vitesse et sens de la caméra, durée des plans ; seuils `--maxdeg 12 --maxrel .3 --minshot 2`) et `./diorama contacts <nom>` (pièces mobiles qui entrent de plus de `--tol 4` mm dans le décor ou dans une autre, ou qui flottent de plus de `--flotte 6` mm pendant `--duree 1` s ; marques ci-dessus ; calcul dans `moteur/contacts.mjs`, valable pour toutes les versions du moteur).
- Paramètres d'URL : `?t=6` (image figée), `?cam=x,y,z,tx,ty,tz`, `?nobokeh`, `?nobloom`, `?nogtao`.
- **Profils de qualité** (moteur ≥ 1.1.0) : `QUALITE` vaut `'haute'` (rendu de référence) ou `'legere'` (téléphones, tablettes, machines ≤ 4 Go ou ≤ 4 cœurs ; forcé par `?qualite=haute|legere`, la capture reste en haute). Le profil léger garde la scène, la chronologie et le hasard ; il réduit les impressions à 1024 px, les fibres à 512 px, retire biseau et un point sur deux des contours découpés, garde une seule ombre, enlève vernis, transparence physique, occlusion, halo et flou, plafonne à 30 i/s et adapte la résolution. Une scène n'a rien à faire pour en profiter ; si elle teste `QUALITE`, ce ne doit être que pour alléger, jamais pour changer ce qui se passe. `./diorama leger <nom>` mesure le diorama dans ce profil (budget mobile).
- `bake()` soude les sommets identiques (géométrie indexée, même rendu) : `setDrawRange(0, k * par)` reste juste, avec `par` = nombre de sommets non indexés d'une pièce.
- Lecteur : Espace (pause), barre de défilement, ←/→ ±1 s (Maj ±5 s), C (caméra libre : orbite, molette, ZQSD/WASD, R/F, clic pour la mise au point), H (masquer l'interface).
- Bibliothèque : `window.exportCover(w)` rend la couverture imprimée à plat (`{ couleur, or, relief }` en data-URL, w pixels de large) ; `./diorama vignettes` s'en sert. Le lecteur affiche un lien « ← Bibliothèque » vers la page d'entrée. Titre, sous-titre et couleurs viennent de la fiche `diorama.json` (`meta.titre`, `meta.sousTitre`, `meta.livre.toile`, `meta.livre.or`).

## Mer, embruns, pluie (moteur ≥ 2.2.0)

```js
const eau = mer({ t0: 6, houle: .12, force: t => 1 - .4 * prog(t, 25, 29), zone: [-5.3, 5.3, -3.7, 3.1] });   // .03 calme, .08 vent, .15 tempête
eau.flotte(bateau, t => [x(t), z(t)], { longueur: .95, largeur: .3, tirant: .04, cap: (t, auto) => auto });
gerbe(x, G + .1, z, { h: .35, l: .25, n: 15, ph: .3 });          // embruns au pied d'un rocher
pluie(400, 13, 30, [-5, 5, -3.6, 3], t => 1);
```

- `mer` : rangs de cartes découpées à crête mobile et liseré d'écume. **À appeler après les rochers, îles et quais** : elle s'arrête à eux d'elle-même (`libre(x, z)` pour décider autrement). Pose dessous un sol bleu et quelques `patches` bleus.
- `flotte` : `bateau` est un groupe construit autour de sa quille, avant vers +x. Il suit la houle, tangue, roule, prend son cap de sa route, et la mer s'ouvre autour de lui. Rend `etat(t)` → `{ x, y, z, cap, tang, roulis }`, pour l'amarre ou les marins. Le plus simple : ajoute les marins au groupe.
- `eau.hauteur(x, z, t)` : hauteur de l'eau, pour une bouée, un phoque, un nageur.

## Foule lointaine (moteur ≥ 2.2.0)

`foule(x0, z0, x1, z1, { regarde: [x, z], t0, n, taille, habits, cheveux, chapeaux, partChapeau, partRobe })` : un rang de spectateurs en papier, tournés vers ce qu'ils regardent. Adapte `habits` et `chapeaux` à l'époque ; deux ou trois rangs décalés font une foule. Ce sont des cartes : à plus de 2 unités de la caméra, jamais au premier plan, où l'on met des `puppet`. Si tu découpes tes propres silhouettes, `teteDeCarte(parent, x, y, r, { avant, cheveux, haut })` leur donne une nuque et un regard : une tête restée couleur peau de dos se voit tout de suite.

## Briques ajoutées au fil des dioramas

- `liveRope(parent, { r, color, segs })` → `{ mesh, set(a, b) }` : corde, suspente ou amarre tendue entre deux points recalculés à chaque image (montgolfière).
- `barnAnimal(kind, { scale })` avec `kind` = `'sheep' | 'rooster' | 'duck'` → `{ g, body, legs, wing, head, s }` : animaux de basse-cour construits comme les pantins (avant = +x).
- Options de `puppet` pour le XVIIIᵉ siècle : `sash` (grand cordon en écharpe), `lace` (jabot), `pouf` / `poufRibbon` / `plume` (coiffure haute poudrée), `queue` (catogan).
