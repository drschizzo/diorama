---
name: diorama
description: Crée un mini-diorama animé en boucle, entièrement construit en papier procédural avec Three.js, sur un sujet au choix — un événement historique, un lieu emblématique, un sujet scientifique (mission spatiale, machine, vivant) ou une scène de conte, de mythe ou de fiction originale. Un livre animé (pop-up) s'ouvre dans le noir, le monde se lève du pli et la scène s'y joue, puis la page se relève en pressant le décor, la page de fin apparaît et le livre se referme. Lisible dans une page web avec un lecteur et une caméra libre. Propose une liste de sujets au choix (ou accepte celui de l'utilisateur), se documente, met en scène des micro-événements, rend des images pour se relire et corrige les moments faibles. À utiliser quand l'utilisateur demande un diorama, une maquette animée, un livre animé ou pop-up, une scène miniature (historique, lieu, science, conte, fiction), une maquette qui montre comment ça marche, un monde en papier, une reconstitution animée en boucle, ou tape /diorama (ou /diorama-historique).
---

# Diorama en papier

Le résultat attendu : un court film en boucle (44 s de scène, **environ 70 s à l'écran** : le moteur joue la scène `TL.slow = 1,6` fois plus lentement) qui ressemble à un **stop-motion en papier découpé hors de prix, fait à la main**. C'est un **livre animé** : un livre toilé, fermé, repose sur une table sous un projecteur, titre et sous-titre frappés à l'or. La couverture bascule en arrière (papier de garde imprimé), la page de titre tourne (gravure du lieu), puis la double page se dresse à 90° : la page du ciel debout, la page du sol à plat, et le monde **se lève du pli puis se construit physiquement**. Des patrons se plient en bâtiments et en montagnes, des collines s'empilent en couches de carton, des rubans se déroulent en rivières, soleil et nuages sortent de la page du ciel sur leurs languettes, des arbres à cartes encastrées se dressent, des pantins à attaches parisiennes se lèvent. La scène se joue en miniature : un événement, la vie d'un lieu, un mécanisme ou un phénomène qui s'explique en s'animant, un épisode de conte. Puis **la page du sol se relève contre le ciel** : chaque pièce se couche et s'aplatit au moment où la page la touche. Au verso apparaît **la page de fin** (texte et gravure), puis la couverture revient d'un seul geste en ramassant toutes les pages. Livre fermé : la dernière image rejoint la première, et la fin n'est pas un rembobinage de l'ouverture.

Chaque objet doit garder sa construction en papier : fibres, couches superposées, bords pliés, épaisseur visible (tranche plus claire), vraies ombres de papier. Jamais d'aplats vectoriels, jamais de matière autre que papier, carton, attaches en laiton et fils.

## Quatre familles de sujets

Le livre, la construction et le pliage sont les mêmes pour tous les sujets ; ce qui change, c'est la façon de se documenter, ce qui « se joue » et ce que dit la page de fin.

| Famille | Exemples | Ce qui se joue | Documentation | Page de fin (`fin`) |
|---|---|---|---|---|
| **Événement** | premier vol, chute du mur de Berlin | un instant fort, daté | sources d'époque, musées, archives : rien d'inventé présenté comme historique | « Épilogue » : ce qui s'est passé ensuite, un chiffre, un destin |
| **Lieu emblématique** | Mont-Saint-Michel à marée montante, Kyoto au printemps, un phare breton dans la tempête | un **cycle** : marée, jour → nuit, saison, une journée de marché, l'arrivée d'un bateau | architecture, topographie, matériaux, couleurs, vie quotidienne du lieu ; on choisit une époque (aujourd'hui ou un état historique daté) | « Le saviez-vous ? » : trois faits sur le lieu, une date, un chiffre |
| **Science** | la mission Cassini vers Saturne, le moteur à explosion, l'intérieur d'une cellule, le cycle de l'eau | un **processus** : un cycle qui se répète (les quatre temps du moteur, la division cellulaire) ou un enchaînement de causes (lancement → survol → plongée), dont chaque étape se voit | sources scientifiques fiables (agences spatiales, musées des sciences, manuels, articles de synthèse), ordres de grandeur, planches techniques et encyclopédiques | « Comment ça marche ? » : le principe en une phrase, les vrais chiffres (et l'échelle de la maquette), une découverte ou une application |
| **Fiction** | conte, mythe, légende, roman du domaine public, scène originale | un **récit en trois temps** (situation, péripétie, chute) lisible sans paroles | l'imaginaire visuel : illustrations anciennes du texte, folklore, architecture et costumes de l'univers ; on invente librement, mais avec cohérence | « Fin » : la chute ou la morale, une citation courte du texte s'il est du domaine public |

**Fiction et droits** : contes, mythes, légendes et œuvres du domaine public (Perrault, Grimm, Andersen, Verne, Carroll, les Mille et Une Nuits, la mythologie…) et scènes originales sont bienvenus. Ne reproduis pas l'univers reconnaissable d'une œuvre récente protégée (personnages, lieux, costumes, logos d'une franchise) : propose à la place une scène originale « dans l'esprit de » (genre, ambiance, époque), et dis-le à l'utilisateur.

**Science et exactitude** : la maquette simplifie, mais ne dit rien de faux. Une simplification assumée (échelles compressées, couleurs conventionnelles, organites moins nombreux, pièces du moteur réduites à l'essentiel) est bienvenue ; une erreur (mauvais ordre des temps du moteur, Titan sans atmosphère, ADN hors du noyau d'une cellule animale) ne l'est pas. Ce qui est déformé exprès se dit sur la page de fin (« les distances ne sont pas à l'échelle : Saturne est à 1,4 milliard de km du Soleil »). Pour le corps humain ou la médecine, reste dans le registre de la planche anatomique stylisée, jamais réaliste ni sanglant.

**Science ou événement ?** Si le cœur du livre est *ce qui s'est passé ce jour-là* (des gens, un lieu, une date : le décollage d'Apollo 11 vu de la plage), c'est un événement. Si c'est *comment ça marche* ou *ce qu'on y découvre* (la trajectoire de Cassini, ce que la sonde a vu des anneaux), c'est la science.

## Une ou plusieurs doubles pages

Par défaut le livre n'a **qu'une double page**. Il peut en avoir **2 à 4** : chaque double page a son monde, son ciel, sa construction et son pressage ; entre deux pages, on lit le verso de la page pressée (un court texte de transition) et la page de chapitre suivante, puis la double page bascule derrière la reliure et la suivante se dresse.

Propose plusieurs pages quand l'utilisateur le demande, ou en une ligne quand le sujet s'y prête :
- **chapitres d'une même histoire** (le cas courant) : les trois temps d'un conte, les phases d'un événement (avant, pendant, après), un lieu au fil de la journée ou des saisons, les étapes d'un processus scientifique (lancement, croisière, arrivée ; ou l'ADN dans le noyau, le ribosome, la protéine qui sort de la cellule) ;
- **recueil** : des tableaux indépendants sur un thème (trois merveilles d'une ville, trois contes d'un même auteur).

Compte 20 à 24 s de scène par page en plus de la première (26 s) : trois pages ≈ 81 s de scène, plus de 2 min à l'écran. Au-delà de 4 pages, le film devient long et le livre trop épais.

## Le projet

Tout vit dans un seul projet, l'atelier (noté `<projet>` ci-dessous) : le dossier qui contient cette skill. La skill en est le dossier `skill/`, reliée par un lien symbolique depuis `~/.claude/skills/diorama` ; `<projet>` est donc la cible de ce lien sans `/skill` (`dirname "$(readlink ~/.claude/skills/diorama)"`). L'atelier peut être installé n'importe où :

```
<projet>/
  diorama                 raccourci : ./diorama <commande> [nom] [options]
  moteur/engine.js        le moteur papier en développement (sa constante VERSION = la prochaine version à figer)
  moteur/versions/        versions figées du moteur (<x.y.z>/engine.js) et registre.json (empreintes)
  moteur/capture.mjs      serveur, rendu, contrôles (qualite, casting, stills, sheet, loopcheck, audit, zcheck, camcheck, contacts, decor, video, vignettes, catalogue)
  moteur/catalogue.mjs    lit et valide les fiches, construit le catalogue
  index.html, etagere/    la bibliothèque : page d'entrée qui range tous les dioramas comme des livres
  schema/                 diorama.schema.json, le format des fiches
  dioramas/<nom>/         un diorama = scene.js + diorama.json (fiche) + index.html (généré) + apercu/ + frames/ ; non versionné par l'atelier
  skill/                  cette skill (SKILL.md, references/, template/)
  reference/paper-world/  la référence de qualité
  node_modules/           three + puppeteer-core, installés une fois à la racine
```

La référence de qualité est `<projet>/reference/paper-world/` : son film `paper_world_4k60_share.mp4` et son `main.js`. Le moteur en reprend les techniques. Les dioramas déjà publiés sont de bons modèles de `scene.js` : leur code complet est dans la bibliothèque, https://github.com/drschizzo/bibliotheque-dioramas/tree/main/dioramas (et `./diorama liste` montre ceux de ce poste).js`.

## Niveau de détail exigé

Le film doit ressembler à un stop-motion artisanal hors de prix, **jamais à une démo 3D low poly**. En pratique :
- **Aucune grande surface vide** : le sol est un collage de pièces déchirées de teintes voisines (`patches`), avec des rides (`ripples`), des traces de pas (`footprints`), des galets et débris (`litter`), et une végétation dense en touffes multi-couches.
- **Chaque objet est une maquette, pas une primitive** : pas de boîte nue ni de cylindre nu pour un sujet important. Un avion, un bateau, une locomotive ou un monument se construit pièce par pièce : longerons et montants en tourillons (`rod`), surfaces cambrées (`curvedCard`), nervures, haubans, rivets, lisses, planches avec veinage, cerclages.
- **Le héros doit tenir un gros plan à 0,3 de distance** : compte une centaine de pièces au minimum.
- **Les pantins ont un visage** (œil, oreille, joue, bouche, sourcil), des vêtements en couches (revers, plastron, boutons, ourlets), des chaussures et des mains. Ils sont habillés selon l'époque.
- **Les bords trahissent le papier** : découpe à la main légèrement irrégulière et biseau qui accroche la lumière (automatiques), papier déchiré avec liseré blanc (`tornPiece`) pour les sols, les berges et les collages.
- **Le livre est un objet précieux** : toile tissée, titre et filets dorés en relief, tranches de pages, dos arrondi, pages imprimées à l'encre sur papier à fibres. Écris ses textes avec soin (titre, sous-titre, page de fin juste — et sourcée pour un sujet réel) et dessine ses gravures (`emblem`, `frontispiece`, `epilogue.illustration`).
- **Performance** : cuis (`bake`) tout assemblage statique pour garder plus de 40 i/s. Les bâtisseurs du moteur le font déjà. Fais-le aussi pour tes propres assemblages (le héros, ses sous-ensembles, les décors). Vise moins de 1 200 objets au total.
- Vérifie au moins trois **gros plans** (`--cam` à 0,3–0,6 du sujet) : c'est là que la précision se juge.

## Pile technique (ne pas en changer)

- **Three.js** (module ES, importmap vers `node_modules`), `MeshPhysicalMaterial` avec textures de papier procédurales (fibres, grain, normal map), ombres à pénombre variable (nettes au contact, douces au loin), lumière rebondie de papier à papier et occlusion en espace écran, papier translucide à contre-jour, post-production (halo léger, flou de profondeur, vignette et grain). Profil léger : ombres simples, sans post-production.
- **`renderAt(t)` pur et déterministe**, `t` modulo la durée : la capture image par image et la boucle parfaite en dépendent.
- **puppeteer-core + Chrome** pour se relire (planches contact, raccord de boucle) et exporter, **ffmpeg** pour l'encodage.

Le moteur est écrit et **versionné**. Pour chaque sujet on écrit **uniquement `scene.js`** (et la fiche). La scène importe le moteur par son nom nu, `import { ... } from 'diorama'` ; c'est le champ `moteur` de la fiche qui choisit la version (l'importmap de `index.html`, généré par `./diorama lecteur`, pointe vers `moteur/versions/<version>/engine.js`). Les versions figées ne changent plus jamais : un diorama terminé rend donc toujours la même chose, quoi qu'on fasse ensuite au moteur.

S'il manque une brique générique (un nouveau type de patron, de pantin, d'animal, de mécanisme), écris-la dans **`briques.js`**, à côté de `scene.js`, sous la forme de fonctions exportées (elles importent ce qu'il leur faut depuis `'diorama'` et `'three'`) ; `scene.js` l'importe par `import { ... } from './briques.js'`. Le diorama reste sur une version figée du moteur, et `briques.js` est publié avec lui. Une brique utile à tous remonte ensuite dans le moteur par une pull request sur l'atelier.

Seul le mainteneur de l'atelier fait évoluer le moteur lui-même : `./diorama moteur <nom> dev` (le diorama utilise alors `moteur/engine.js`), ajoute la brique et augmente `VERSION` (ajout → version mineure, changement d'un rendu existant → majeure), puis `./diorama figer --note '…'` et `./diorama moteur <nom> <VERSION>`. Un diorama en `dev` ne peut pas être publié. Les autres dioramas restent sur leur version : pas besoin de les revérifier. Ne modifie jamais un fichier de `moteur/versions/` (`./diorama catalogue` contrôle leurs empreintes). Pour passer un ancien diorama sur une version plus récente : `./diorama moteur <nom> <version>`, puis revérifie-le (sheet, audit, loopcheck).

## Déroulé

### 1. Choisir le sujet

Si l'utilisateur n'a pas déjà nommé un sujet, propose-lui une liste avec `AskUserQuestion` (il peut toujours répondre « Autre » pour proposer le sien). Lis `references/sujets.md` : il contient le catalogue des quatre familles et, pour chaque entrée, ce qui se construit en papier et les micro-événements. Présente **4 options variées** : en général des familles différentes (événement, lieu, science, fiction), d'époques, de continents et de tonalités différents, avec une phrase qui donne envie pour chacune. Si l'utilisateur a précisé une famille (« un conte », « un lieu au Japon », « un sujet scientifique »), les 4 options en font partie. Change de sélection d'une conversation à l'autre ; le reste du catalogue peut être cité en une ligne dans ton message.

Si l'utilisateur propose son propre sujet, range-le dans une famille et vérifie qu'il tient en miniature :
- **Événement** trop vaste (« la Seconde Guerre mondiale ») : propose un instant précis (« Omaha Beach, 6 h 30 »). Pour les événements tragiques, garde un ton de reconstitution de musée : aucune violence graphique, la tension passe par la mise en scène.
- **Lieu** trop étendu (« Paris ») : propose un point de vue (« les quais de Seine sous Notre-Dame ») et un cycle qui l'anime.
- **Science** trop vaste (« l'astronomie », « le corps humain ») : propose un objet et un processus (« Cassini plonge entre Saturne et ses anneaux », « un globule rouge fait le tour du cœur »). Choisis le **point de vue de la maquette** : une coupe (moteur, volcan, cellule, fusée), un modèle réduit d'un système trop grand (système solaire, trajectoire d'une sonde, cycle de l'eau sur un paysage), ou un agrandissement de l'invisible (cellule, atome, virus, abeille qui butine). Le processus se résume en 3 à 6 étapes, chacune lisible à l'image sans légende.
- **Fiction** : réduis l'histoire à une seule scène lisible sans paroles. Pour une œuvre protégée, voir « Fiction et droits » plus haut. Une scène originale peut naître d'un simple thème (« une ville de marchands de lanternes sur le dos d'une tortue ») : invente alors un monde cohérent et donne-lui un titre.

**Langue du livre** : par défaut, celle dans laquelle l'utilisateur te parle (sauf s'il en demande une autre). Tous les textes imprimés dans le diorama (titre, page de titre, légendes, page de fin, enseignes) sont dans cette langue, et `fiche.langue` la déclare. La bibliothèque montre la langue de chaque livre et permet de filtrer par langue.

### 2. Se documenter et écrire le synopsis

Rassemble ce qui rend la scène juste. Fais une vraie recherche web (pas seulement de mémoire), adaptée à la famille :
- **Événement** : topographie, heure et météo, bâtiments, véhicules, costumes et couleurs d'uniformes, nombre de personnes, déroulé minute par minute. Privilégie les récits contemporains de l'événement et les sources de musées ou d'archives ; ne présente pas un détail inventé comme historique.
- **Lieu** : plan et silhouette des bâtiments, matériaux et couleurs réels, relief, végétation, faune, lumière selon l'heure et la saison, gestes de la vie quotidienne. Choisis une époque et tiens-t'y (pas de voiture moderne dans un Mont-Saint-Michel médiéval). Les faits de la page de fin sont sourcés.
- **Science** : le principe et ses étapes dans l'ordre exact, les ordres de grandeur (taille, durée, vitesse, température), les formes et les couleurs réelles (ou conventionnelles quand rien n'a de couleur : les organites d'une cellule, les flux d'un moteur) et les noms des parties. Privilégie les sources de référence : agences spatiales (NASA, JPL, ESA, CNES) et leurs dossiers de presse de mission, musées des sciences et des techniques (Musée des Arts et Métiers, Science Museum, Smithsonian, Cité des sciences), manuels et articles de synthèse, encyclopédies. Vérifie chaque chiffre de la page de fin dans au moins deux sources. Pour un objet historique (une sonde, une machine d'une époque), le modèle exact compte : le moteur d'une Ford T n'est pas celui d'une voiture moderne.
- **Fiction** : le texte (ou ses versions principales pour un conte), les illustrations historiques (Doré, Rackham, Tenniel, Dulac, estampes japonaises…), l'architecture et les costumes du pays et de l'époque où l'histoire se situe. Tu inventes librement, mais le monde doit être cohérent et reconnaissable.

**Iconographie (obligatoire, toutes familles)** : cherche aussi des images de référence et **regarde-les** (navigateur intégré ou Chrome : ouvre l'image, capture d'écran) : gravures et estampes d'époque, tableaux, photographies, plans, objets conservés ; pour la science : planches encyclopédiques (Encyclopédie de Diderot, planches Deyrolle), coupes de brevets et de manuels techniques, maquettes de musée, photographies de la sonde et images qu'elle a prises, micrographies. Les collections en ligne sont de bonnes sources (Smithsonian, Met, Gallica/BnF, Science Museum, Château de Versailles, Library of Congress, Wikimedia Commons). Pour chaque image, note ce qu'elle établit (disposition des lieux, silhouette des bâtiments, forme des machines, gréement, costumes, densité de la foule, gestes) et ce qui relève de la liberté de l'artiste : deux tirages coloriés d'une même estampe peuvent avoir des couleurs différentes, donc en cas de désaccord les textes priment sur le coloriage. Cite ces références dans l'en-tête de `scene.js` et dans le résumé final, et traduis en maquette au moins deux ou trois détails qu'on ne trouve que dans l'image.

Écris en tête de `scene.js` un **synopsis de boucle** daté à la seconde (voir l'exemple fourni) :
- la chronologie du livre `timeline({ D, cover, flyleaf, spread, build, press, read, plate, close })` (les valeurs par défaut conviennent presque toujours : laisse `D` et `close` se calculer, ils réservent le temps de lire la page de fin) ;
- les textes du livre : titre et sous-titre de la couverture, une **introduction** (`intro`) d'une ou deux phrases (140 signes au plus) qui dit ce qu'on va voir — le lieu, le moment, ce qui va se passer — sans répéter le titre : elle est lue sur la page juste avant que la double page ne se dresse, et une **page de fin** (`fin: { title, text, caption, illustration }`) de trois courts paragraphes avec la légende de sa gravure : « Épilogue » pour un événement (ce qui s'est passé juste après, un chiffre, un détail humain), « Le saviez-vous ? » pour un lieu (trois faits sourcés), « Comment ça marche ? » pour un sujet scientifique (le principe en une phrase, les vrais chiffres et ce que la maquette a déformé, une découverte ou une application), « Fin » pour une fiction (la chute, la morale ou une courte citation du domaine public). Elle est lue en une dizaine de secondes : 60 à 100 mots en tout, pas plus ;
- **ce qui se construit, dans quel ordre et comment** (quel élément tombe, se plie, se déroule, se dresse) : la construction est un spectacle à part entière ;
- ce qui se joue dans la fenêtre entre `build` et `press` : l'action (événement), le cycle (lieu), le processus étape par étape (science) ou le récit en trois temps (fiction) ;
- 5 à 10 **micro-événements** : animaux, passants, fumée, oiseaux en origami, un détail drôle ou touchant ;
- pour un livre en plusieurs pages, tout ce qui précède **page par page** (titre de chapitre, texte de transition au verso, construction, action), avec `timeline({ pages: [...] })` ;
- un **découpage en plans** (10 à 16 plans par page, 2 s de scène au moins chacun, `run({ shots })`) : pour chaque plan, ce qu'il montre et son unique mouvement (voir « Caméra » dans `references/direction-artistique.md`). Le livre lui-même (livre fermé, ouverture, introduction, page de fin, gravure, fermeture) est cadré par `bookShots()` : tes plans vont de `livre.opening.at(-1).t[1]` à `TL.read[0]`.

### 3. Créer le projet

```bash
cd <projet> && ./diorama nouveau <nom>     # ex. titanic-1912, mont-saint-michel, petit-chaperon-rouge
```

Avant de créer quoi que ce soit, `./diorama nouveau` vérifie que l'atelier est à jour avec GitHub (moteur, skill, règles de publication). S'il est en retard, il **refuse** et dit ce qui manque (par exemple un moteur plus récent). Montre ce message à l'utilisateur et propose-lui de mettre l'atelier à jour (`git pull` dans le dossier de l'atelier : ses dioramas ne sont pas touchés) ; ne le fais qu'avec son accord, puis relance `./diorama nouveau <nom>` et **recharge cette skill** (elle a pu changer). S'il préfère garder sa version : `./diorama nouveau <nom> --sans-maj`. Sans connexion, la vérification est sautée. `./diorama a-jour` fait la même vérification seule.

Cela crée `dioramas/<nom>/` avec `scene.js` (l'exemple des frères Wright, à remplacer entièrement), `diorama.json` (la fiche, sur la version courante du moteur) et `index.html` (le lecteur, généré depuis la fiche : ne le modifie pas, relance `./diorama lecteur <nom>` si tu changes la fiche), et installe les dépendances à la racine si besoin. `scene.js` importe le moteur par `from 'diorama'`. Lis `references/api-moteur.md` et garde l'exemple sous les yeux comme modèle avant de le réécrire.

### La fiche `diorama.json`

Chaque diorama a une fiche (format : `<projet>/schema/diorama.schema.json`). C'est elle qui porte le titre, le sous-titre et les couleurs du livre : `scene.js` la lit (`import meta from './diorama.json' with { type: 'json' }`) et passe `meta.titre`, `meta.sousTitre`, `meta.livre.toile`, `meta.livre.or` à `popupBook` et à `run`. Ne les écris jamais en dur dans `scene.js`. La bibliothèque lit la même fiche pour dessiner le dos du livre et sa fiche de présentation. Remplis-la entièrement dès l'étape 3 :
- `id` = nom du dossier ; `titre` (60 caractères au plus, frappé sur la couverture et le dos) ; `sousTitre` (lieu et date, ou accroche) ;
- `famille` : `evenement`, `lieu`, `science` ou `fiction` (c'est le rayon de la bibliothèque) ; `date` (lisible) et `annee` (entier, négatif avant notre ère, `null` pour une fiction ou un sujet scientifique hors du temps, comme une cellule : sert au tri) ; `lieu` (pour un sujet sans lieu, l'endroit où se passe la maquette : « orbite de Saturne », « dans une cellule animale », « sous le capot ») ;
- `resume` : deux ou trois phrases sur ce que montre le livre, au présent ;
- `version` du diorama (1.0.0, augmentée à chaque correction publiée) ; `auteur` (l'identifiant GitHub de l'auteur), `licence` (`MIT` par défaut ; sinon `CC-BY-4.0`, `CC-BY-SA-4.0` ou `CC0-1.0`), `langue` (code ISO 639-1 : celle du livre, de ses textes imprimés et de la fiche) ; `moteur` (version figée `x.y.z`, ou `dev` : se change avec `./diorama moteur <nom> <version>`, qui régénère aussi le lecteur) ;
- `livre` : `toile` et `or` (couleurs `#rrggbb`) ;
- `affiche.t` : l'instant **à l'écran** (secondes, temps du lecteur, ralenti compris) le plus parlant, quand le décor est construit et l'action en cours, pour l'image d'aperçu ;
- `traductions` (facultatif) : `{ "en": { titre, sousTitre, resume, date, lieu, tags } }` pour présenter le livre dans la bibliothèque en d'autres langues (elle existe en français et en anglais) ; le livre lui-même reste dans sa langue ;
- `tags`, `sources` (les références consultées) ; `essai: true` pour un diorama technique (ni sur l’étagère ni dans l’atelier).

### 4. Construire la scène

Lis `references/direction-artistique.md` avant de commencer. Ordre conseillé, avec une planche contact entre chaque étape :
1. `popupBook({ title, subtitle, cloth, gold, ground, emblem, frontispiece, fin })` (et, pour plusieurs pages, `timeline({ pages })` avant, puis `const P = page(n, {...})` avant le contenu de chaque page : voir `references/api-moteur.md`, « Plusieurs doubles pages », et l'exemple `essai-trois-pages` de la bibliothèque, https://github.com/drschizzo/bibliotheque-dioramas/tree/main/dioramas/essai-trois-pages), puis `groundPiece` (contour du sol collé sur la page et sa deuxième couche). Le monde doit tenir dans la page : x ∈ [−6,2 ; 6,2], z ∈ [−4,6 ; 4,4], la reliure est en z = −4,6.
2. Relief et eau : `contourHill`, `foldedPeak`, `ribbon` (rivière, mer, route).
3. `skyTheatre` : ciel imprimé sur la page debout, lointains en cartes qui se dressent, soleil ou lune dans une fente, nuages sur languettes.
4. Architecture : `foldHouse` pour le bâti courant ; pour un monument (pyramide, tour, cathédrale, navire, machine), construis un **patron sur mesure** avec `makeHinge` + `flatPiece` / `cardPiece`, qui se plie à l'écran.
5. Végétation et détails : `popTree`, `grassTuft`, `field`, clôtures, caisses, barques.
6. Le « héros » de la scène (machine, monument, créature, personnage principal), construit pièce par pièce, avec des pièces qui tombent, se dressent et se déplient en décalé.
7. Les pantins (`puppet` + `actor`) en costumes d'époque, et la chronologie de l'action. Donne à chacun ce qui le distingue (âge, corpulence, coiffure, chapeau, expression : voir « Un personnage, pas un figurant » dans `references/api-moteur.md`) et passe `./diorama casting <nom>` avant de les mettre en scène. Pour un sujet scientifique sans personnage (cellule, orbite), le processus tient ce rôle, et un témoin à l'échelle (mécanicien près du moteur, savant au bord de la page) reste bienvenu s'il a sa place.
8. Les micro-événements, puis la lumière (`LOOK`, `look(t)`) et la caméra.

Toute apparition passe par `life(t, a, b)`, directement ou via les bâtisseurs. Tout objet doit être ajouté à `world` (pas à `scene`) : c'est ce qui le fait porter et replier par la page à la fin.

### 5. Se relire et améliorer les moments faibles (obligatoire)

**Une commande fait tous les contrôles : `./diorama qualite <nom>`** (30 à 90 s, en parallèle). Lance-la dès que la scène
tient debout, puis après chaque série de corrections. **Un diorama n'est jamais « fini », montré ni publié tant qu'elle affiche
un ✘.** Elle ne remplace pas ton œil : elle prépare aussi ce que tu dois regarder.

| Ligne du verdict | Ce qu'elle mesure | Correction habituelle |
|---|---|---|
| personnages en volume | un personnage ou une bête réduit à une carte plate | `relief(p)` juste avant de souder ses pièces (`bake`) |
| le personnage du plan se voit (avis) | le visage du plus grand personnage du plan est caché ou coupé du début à la fin | déplacer la caméra de quelques degrés, ou celui qui le cache |
| les mains tiennent ce qu'elles portent | un accessoire à plus de 3 mm de la main | la main est en (0, -.046, 0) du bras : y poser le manche, l'anse ou le col, pas le centre de l'objet |
| les assis ont un siège | rien sous un personnage assis, ou un siège qui l'avale | son origine est le dessus du siège ; le banc est tourné du même côté que lui |
| passagers à leur aise | un corps noyé dans le véhicule, le toit ou le dossier qui le porte | rehausser le toit, creuser la caisse, remonter ou rapetisser le passager |
| plantes dégagées | un arbre que le moteur n'a pas pu écarter d'un mur ou d'une marche | le semer ailleurs |
| cadrage et lumière | cadre qui déborde du décor, blanc brûlé, image sans contraste, vide, plan immobile | resserrer, relever la caméra, varier l'heure, habiter le vide |
| rien ne se traverse, rien ne flotte | tout ce qui bouge, image par image (`contacts`) | écarter le trajet ou l'obstacle ; `piedsPoses`, `outil` |
| pièces prises dans leur voisin (avis) | une pièce animée sur place, toujours en contact | à relire : charnière voulue, ou lanterne dans son mur ? |
| le décor tient debout | pièces fixes sans appui, objets enfoncés l'un dans l'autre (`decor`) | poser, ou montrer l'attache (corde, potence, console) |
| tout apparaît en s'animant | pièces visibles avant la construction (`audit`) | `dropIn`, `popUp`, `life()` |
| la boucle est propre | raccord fin → début (`loopcheck`) | chercher ce qui ne revient pas |
| la lecture ne gèle pas | shader compilé, texture envoyée ou objet créé en pleine lecture, image à plus de 50 ms de calcul (`fluidite`, ordinateur et téléphone) | tout créer à la construction ; rien dans `onUpdate` |
| caméra posée, scintillement, budget mobile (avis) | `camcheck`, `zcheck`, `leger` | voir « Pièges connus » |

Les ✘ se corrigent tous. Un avis (!) se lit et se juge : corrige-le, ou dis pourquoi il est voulu. Le détail complet est dans
`frames/qualite/rapport.json`. Puis **regarde**, avec l'outil de lecture :
- `frames/qualite/planche.png` : la boucle en 24 images ;
- `frames/qualite/casting/` : chaque personnage seul, de face, de trois quarts, de profil et de dos. Yeux visibles sous le
  chapeau, coiffure et vêtement qui font le tour du corps, rien qui flotte ni ne dépasse, costume juste pour l'époque ;
- trois gros plans au moins en pleine résolution (héros, visage, sol).

Pour reprendre un point précis, les outils séparés :

```bash
./diorama stills <nom> --times 16.6,21 --out frames [--cam x,y,z,tx,ty,tz]   # images pleine résolution
./diorama casting <nom>                                  # les personnages seuls
./diorama contacts <nom> --de 23 --a 31                  # une fenêtre seulement (secondes à l'écran, bornée au temps de jeu), pour vérifier une correction en quelques secondes
./diorama decor|audit|loopcheck|zcheck|camcheck|leger <nom>
./diorama fluidite <nom> [--legere]                      # ce qui peut geler la lecture
```

Ces commandes se lancent depuis la racine du projet ; les chemins `--out` sont relatifs au dossier du diorama. Depuis `dioramas/<nom>/`, `node ../../moteur/capture.mjs <commande> [options]` fait la même chose.

Les instants passés à `stills --times` sont des **secondes à l'écran** (temps de la scène × `TL.slow`) ; les dates de `scene.js` sont en temps de scène.

Regarde **toutes** les images avec l'outil de lecture, et compare-les mentalement aux images de paper-world. Pour chaque image, demande-toi :
- La construction en papier se voit-elle (tranches, couches, plis, ombres) ?
- Comprend-on ce qui se passe ?
- Le sujet est-il net et bien cadré ?
- Y a-t-il un objet visible alors qu'il n'est pas encore construit, une pièce qui traverse une autre ou la caméra, un pantin qui flotte ?
- Chaque objet tient-il, sert-il, se relie-t-il (voir « Cohérence spatiale » dans `references/direction-artistique.md`) ? Une échelle, un escalier, un pont, un câble ou un chemin doit partir d'un endroit et arriver à un autre qu'on reconnaît ; rien ne repose sur du vide.
- La palette est-elle trop uniforme ? (Tout beige, c'est raté : il faut des papiers de couleurs franches qui contrastent avec la page crème du livre.)
- Le ciel est-il lisible, sans ombres sales sur la toile ?
- Y a-t-il une zone vide ou un plan ennuyeux ?
- Le rythme laisse-t-il le temps de regarder ? Chaque geste important (un pas, un drapeau qui se déroule, un pliage) doit durer au moins une seconde à l'écran, et le plan qui le montre commencer avant lui et finir après.

Pour un livre en plusieurs pages, regarde aussi chaque transition : le verso et la page de chapitre doivent être lisibles, et aucune pièce d'une page ne doit apparaître sur une autre. `audit` et `zcheck` vérifient chaque page à son propre instant.

Identifie **les deux ou trois moments les plus faibles**, corrige-les, re-rends. Fais au moins trois passes. La dernière doit finir sur « ✔ qualité : tout passe ».

**Contacts (obligatoire, par le calcul, pas à l'œil)** : un pied enfoncé de 3 cm dans une marche, deux pèlerins qui se traversent dans une file ou une barque qui survole l'eau de 8 mm ne se voient pas sur une planche, et sautent aux yeux en caméra libre. `./diorama contacts <nom>` rejoue toute la fenêtre de jeu de chaque double page (de la fin de la construction au pressage, pas de 0,1 s) et, pour **chaque pièce qui bouge** (pantin, animal, véhicule, bateau, herse, porte, drapeau, pièce qui monte, glisse ou se déplie), mesure par calcul :
- de combien elle entre dans le décor ou dans une autre pièce mobile (parité de rayons sur ses sommets, puis l'inverse ; profondeur sur les trois axes) : rien au-delà de 4 mm (`--tol`) ;
- de combien elle flotte au-dessus de ce qui la porte (pieds en l'air, voiture au-dessus de la route) : jamais plus de 6 mm (`--flotte`) pendant plus d'1 s (`--duree`).
Chaque ligne donne l'instant (secondes à l'écran), la pièce (`world.children[i]`, son nom ou sa couleur), la profondeur et la pièce touchée, avec la position : `./diorama stills <nom> --times <t> --cam …` pour la voir. Corrige à la source (règles ci-dessous, « Pantins et pièces mobiles : contacts »), puis relance. Une pièce qui traverse **exprès** parce qu'elle n'est pas solide (lueur, éclair, poussière) porte `userData.noContact = true` ; l'eau porte `userData.liquide = true` (on y entre, elle porte) ; les pièces accrochées au ciel (`onPanel`) et la fumée de `paperSmoke` sont ignorées d'office. N'utilise ces marques que pour ce qui n'est pas solide, jamais pour faire taire un vrai défaut. Une pièce qui touche un voisin n'est pas « en l'air » (aiguille sur son axe, auvent sur sa charnière) ; le verre porte comme l'eau. Limites connues : une coque ouverte (tube, entonnoir, demi-coquille) compte comme un volume plein, et un sommet posé pile sur la face d'un solide fermé peut donner une profondeur absurde (recule-le de 1 à 2 mm) ; un saut ou un vol court (moins de 2 s, écart qui varie de plus de 1,5 cm) n'est pas compté comme « flotte ». Les numéros `world.children[i]` changent dès qu'on retire une pièce : réidentifie à chaque passage. Options : `--pas 0.05` (plus fin), `--de/--a <s>` (autre fenêtre), `--page n`, `--liste` (les pièces mobiles reconnues), `--tout`.

**Ancrages (à relire)** : une pièce animée sur place, en contact à toutes ses images, est prise pour un tronc planté et seulement comptée. `./diorama contacts <nom> --pas 5 --ancrages` les liste en quelques secondes : une lanterne prise dans son avant-toit, un arbre coupé par un mur ou enfoncé dans la marche de derrière se cachent là. (Avec un pas aussi large, ignore les lignes « flotte ».)

**Décor (obligatoire, par le calcul)** : `contacts` ne suit que ce qui bouge. `./diorama decor <nom>` regarde tout le reste, à un instant figé de chaque double page : il découpe le décor en morceaux d'un seul tenant et cherche ceux qui ne touchent rien (à plus de `--jeu` 6 mm de tout ce qui remonte jusqu'au livre), puis les objets différents enfoncés de plus de `--tol` 12 mm l'un dans l'autre. Chaque ligne donne la taille, la position, la hauteur de chute et la ligne de `scene.js` qui a créé la pièce. Les causes habituelles : posé à `G` au lieu de `groundAt`, couches de façade trop espacées, accessoire sans tige ni potence, arbre à cheval sur un bord. Corrige en ajoutant l'attache qu'un maquettiste collerait. Exceptions à marquer, avec parcimonie : `userData.fil = true` (suspendu exprès), `userData.encastre = true` (bâti dans son voisin : tour dans un rempart, traverse dans un pilier).

**Inventaire de cohérence (au moins une fois, sur la version presque finie)** : dresse la liste de tous les accessoires et
liaisons de la scène (échelles, escaliers, passerelles, câbles, cordes, chemins, caisses, outils, barques, panneaux…),
puis fais pour chacun un gros plan `--cam` à hauteur de pantin, à l'instant où il est entièrement construit. Écris pour
chacun, en une ligne : appui (sur quoi il repose), rôle, et, pour une liaison, ses deux extrémités. Tout ce qui n'a pas de
réponse nette à l'image — même si c'est exact dans la documentation — se corrige (support rendu lisible, objet déplacé,
prolongé jusqu'à son ancrage) ou se supprime. Exemple de faute : sur une tour, une échelle sortant d'une trappe trop
petite sur un toit qu'on ne distingue pas des murs : à l'écran, elle part de rien et ne mène nulle part.

Pour cadrer précisément un plan : `./diorama stills <nom> --times 6 --cam x,y,z,tx,ty,tz`. Fais au moins trois gros plans au ras du papier (héros, pantins, sol) en 1920×1080. Si une surface paraît lisse ou vide, ou si un objet ressemble à une primitive 3D, enrichis-le avant de continuer.

### 6. Livrer

- Lance le lecteur : `./diorama serve <nom>` (ou `./diorama serve` pour la bibliothèque de tous les dioramas), ou une config `.claude/launch.json` avec `preview_start` dans l'app. Vérifie la lecture, la caméra libre et la console.
- Sors ses pièces pour « L’envers du décor » (l’atelier, `coulisses.html`) : dans `scene.js`, balise 5 à 8 éléments emblématiques et reconnaissables hors contexte (personnages, bâtiments, véhicules, objets clés, un petit détail charmant ; jamais le sol, le ciel ni le décor de fond ; une seule instance d’une foule) avec `obj.userData.coulisses = { nom: 'Le module lunaire Eagle', note: 'Feuille d’or froissée, quatre jambes sur charnières.' }`, regroupés juste avant `run({`. Ajoute `t: <secondes>` si l’objet n’est pas visible et entier juste avant que la page se referme. Puis `./diorama coulisses <nom>` (écrit `coulisses/` : un `.glb` compressé par pièce et `pieces.json`) : chaque pièce ≤ 3 Mo, 6 Mo au total ; une ligne « invisible à t = … » veut dire qu’il faut un autre `t`.
- Range le livre dans la bibliothèque : `./diorama vignettes <nom>` (écrit `apercu/` : la couverture à plat et l'affiche à `affiche.t`) puis `./diorama catalogue` (valide toutes les fiches). Regarde `apercu/affiche.jpg` : si l'image n'est pas parlante, change `affiche.t` et relance.
- Si l'utilisateur le veut : `./diorama video <nom> --w 1920 --h 1080 --fps 30 --loops 2 --out film.mp4` (prévoir quelques minutes ; en 4K, beaucoup plus).
- Résume : le sujet, ce que montre la boucle, les micro-événements à repérer en caméra libre, les commandes, et ce qui reste imparfait. Propose la publication (étape 7) sans la lancer.

### 7. Publier (seulement si l'utilisateur le demande)

Publier envoie le diorama à la bibliothèque commune (`publication.json` : le dépôt GitHub et le site), où tout le monde pourra le voir : c'est une action publique, **ne la lance jamais sans l'accord explicite de l'utilisateur pour ce diorama-là**.
1. Prépare la fiche : `auteur` = l'identifiant GitHub de l'utilisateur (`gh api user --jq .login`), `version` (1.0.0 la première fois, augmentée à chaque correction), `licence` (`MIT` par défaut, sans demander ; CC-BY-4.0, CC-BY-SA-4.0 ou CC0-1.0 seulement si l'utilisateur le demande), `langue`, et propose une traduction de la fiche en anglais (ou en français si le livre est dans une autre langue) dans `traductions`.
2. `./diorama vignettes <nom>` si la scène a changé depuis les derniers aperçus, et `./diorama coulisses <nom>` si ses pièces ont changé (`coulisses/` part avec le livre). `./diorama leger <nom>` dit si le livre tient dans le budget des téléphones (un dépassement n'empêche pas de publier).
3. `./diorama publier <nom>` : vérifie tout (fiche, moteur figé, fichiers, imports, code sans réseau ni stockage, aperçus à jour, puis `qualite`) puis affiche ce qui partirait, **sans rien envoyer**. Corrige ce qui est signalé.
4. Montre ce résumé à l'utilisateur et demande-lui de confirmer. Après son « oui » : `./diorama publier <nom> --oui`. La commande ouvre une pull request sur la bibliothèque (depuis une copie du dépôt sur son compte GitHub) ; donne-lui le lien. Le livre sera en ligne quand un mainteneur l'aura acceptée.
5. Pour une correction : augmente `version`, relance les étapes 2 à 4.

Ce qui part : `diorama.json`, `scene.js`, `briques.js`, `apercu/`. Rien d'autre (le lecteur est régénéré par la bibliothèque). Le code d'un diorama publié ne peut rien charger d'extérieur, ni utiliser le réseau ou le stockage du navigateur : tout doit être procédural.

## Règles de boucle

- Tout ce qui apparaît utilise `life(t, a, b)` (ou un bâtisseur qui l'utilise) et vit dans `world`. `run()` enveloppe chaque enfant de `world` : pendant `press`, il est porté par la page qui se relève, couché vers l'avant s'il est haut, puis aplati dès que la page du ciel l'atteindrait (sa hauteur reste sous s·tan(angle libre), s = distance à la reliure). Cela vaut pour n'importe quel décor : rien n'a besoin d'être « remis en place » à la main, et aucune pièce ne traverse une page.
- Les états de l'action (avion qui vole, foule qui court) se décrivent avec `track` ou des fonctions de `t`. Ils peuvent finir n'importe où sur la page, mais l'action doit être retombée (objets posés, pas en l'air) avant `press`.
- Une pièce accrochée à la page du ciel (astre, nuage, oiseau suspendu) porte `userData.onPanel = true` : elle suit la page et y rentre quand le livre se ferme. `userData.noFold = true` exclut un objet du repli (rare).
- Les mouvements continus (hélices, vagues, drapeaux, oiseaux, fumée, respiration du papier) utilisent `osc`, `cyc` ou un nombre entier de tours. Jamais de `Math.sin(t * k)` brut, qui casserait le raccord.
- Pas d'état accumulé d'une image à l'autre, pas de `Math.random()` à l'exécution : `R()` seulement pendant la construction.

## Pièges connus

- **Échelle d'un sujet scientifique** : les cotes de la page (12,4 × 9) ne changent pas, mais l'unité si : 1 unité vaut un milliard de km pour une orbite, un micromètre pour une cellule. Choisis-la au synopsis, garde-la cohérente sur la page, et dis-la sur la page de fin. Quand un système est trop étiré pour tenir (distances des planètes), compresse les distances et garde l'ordre et les proportions relatives des tailles.
- **Échelle** (comme paper-world) : page de sol de 12,4 × 9 (les objets hauts tiennent dans un ovale d'environ 9 × 6,3 ; le sol ou la mer peut aller jusqu'à 11 × 7,4), pantin ≈ 0,15 de haut (1 unité ≈ 12 m), maison ≈ 0,3. Compresse les grands monuments, mais garde-les cohérents avec les pantins voisins.
- **La lecture ne doit jamais geler.** `onUpdate` ne fait que bouger ce qui existe : n'y appelle jamais `actor`, `piedsPoses`, `outil`, `liveRope`, `onUpdate`, ni `new THREE.…Material`, `needsUpdate` ou un dessin de canvas. Une animation créée dans une animation s'ajoute à chaque image, et le livre ralentit jusqu'à s'arrêter (le moteur ≥ 2.2.1 le refuse). Si ta fonction `yAt` parcourt un tableau, garde-le court : elle est appelée pour chaque point de chaque semelle. Une bonne cadence moyenne ne prouve rien : c'est `fluidite` qui fait foi.
- Les objets qui ne sont pas construits par un bâtisseur doivent être cachés tant que `life` vaut 0, sinon ils apparaissent dans le livre à peine ouvert (vérifie les images à 2 et 4 s). Piège typique : dans un groupe, seul un sous-ensemble passe par `dropIn` (la cabine) et ses voisins posés à la main (le plancher, un phare) restent visibles et flottent au-dessus de la page ouverte. Donne une apparition au **groupe entier** (`onUpdate(t => g.visible = life(t, a, b) > 0)`). `./diorama audit <nom>` simule la fin de l'ouverture et liste chaque pièce en relief déjà visible (`world.children[i]`, couleur, centre, hauteur) ; le lecteur affiche le même avertissement dans la console. `userData.noAudit = true` exclut une pièce volontairement présente d'emblée.
- **Rien sous la page** (y < 0) : une pièce qui descend sous le sol dépasse sous la page quand elle se relève (liseré au verso de la page de fin). Garde le soleil assez bas (`pos[1]` ≈ 2,3) pour qu'il soit dans le champ.
- **Interpénétrations** pendant l'ouverture et le pressage (hors de la fenêtre de `contacts`) : regarde image par image (`stills` tous les 0,3 s) l'ouverture de la double page, la chute des premières pièces, puis le pressage vu de profil (`--cam 10.5,3,-1,0,1.4,-2.6`). Une pièce qui pivote doit monter d'au moins son rayon × sin(angle) ; une pièce qui tombe en se balançant ne doit pas s'incliner plus que sa hauteur restante ne le permet (`dropIn` le fait déjà). Les couches du livre tournent toutes autour du même axe de reliure, à distance fixe : leurs angles doivent rester ordonnés (couverture ≥ page de garde ≥ ciel ≥ sol), c'est ce que garantit `bookAngles`.
- **Z-fighting** (deux papiers à la même hauteur qui scintillent) : ne pose jamais deux pièces fines qui se chevauchent au même niveau. Tout décor posé à plat qui doit en recevoir d'autres s'enregistre comme couche du sol (`hillLayers`, comme le font `contourHill` et `patches`), et ce qui vient ensuite se pose à `groundAt(x, z) + ≥ 0,0003`. Une bande ou un décor ne chevauche pas une marche de colline (`ripples` raccourcit ses rides). Vérifie une vue plongeante lointaine et un plan rasant : c'est là que ça scintille.
  - Pour un patchwork ou un empilement de pièces fines dans un même groupe (feuille d'or, rapiéçage, bandes, étiquettes), **chaque pièce a sa propre couche** : `y = base + k × (épaisseur + 0,0004)`, avec k le rang de la pièce. Jamais `k % 3` ni un décalage plus petit que l'épaisseur : deux pièces finissent dans le même plan.
  - Un bâtisseur qui se pose sur le sol (`crater`, `patches`) lit `groundAt` au moment de son appel : construis les collines **avant** ce qui peut les chevaucher, ou écarte-les.
  - `./diorama zcheck <nom>` trouve ces cas au niveau des triangles, même dans les assemblages cuits (`bake`), et ignore ce qu'une couche supérieure cache. Une pièce volontairement superposée peut porter `userData.noZCheck = true`.
- **Flashs** : un élément « provisoire » (trou noir, ombre, cache) qui reste affiché une image de trop recouvre ce qui se pose dessous. Conditionne sa visibilité à la position réelle de la pièce (hauteur), pas à une date, et vérifie les images tous les 0,05 s autour de chaque atterrissage.
- `popupBook` doit être appelé avant toute pièce (il fixe la taille des pages), et `skyTheatre` après lui (il réimprime le ciel).
- Un objet sous un pantin ou au-dessus d'une colline doit utiliser `groundAt(x, z)`.
- **Pantins et pièces mobiles : contacts** (ce que `./diorama contacts` vérifie ; ces règles l'évitent à la source) :
  - **Marche par marche** : un pantin suit la surface exacte de ce qui le porte. Sur un escalier, `yAt` renvoie le dessus de la marche sous ses pieds (nez compris), pas une rampe lissée du bas en haut, qui enfonce les pieds dans chaque contremarche. Les terrasses, quais et ponts qui ne sont pas des couches du sol ont leur propre fonction de hauteur, combinée avec `groundAt` (`Math.max`).
  - **Le pas suit le chemin** (moteur ≥ 2.0.0) : la marche avance avec la distance parcourue, le pied posé ne glisse pas. `actor` s’en charge ; une scène qui déplace elle-même un pantin lui donne `p.parcours` avant `posePuppet` (voir `references/api-moteur.md`).
  - **Relever après la pose** : après `posePuppet`, les jambes, le roulis du corps et les accessoires (bâton, outil, sac) descendent sous la hauteur de `yAt`. Mesure les points bas du pantin à chaque image et relève-le s'ils passent sous leur appui (voir « Pieds sur leur appui » dans `references/api-moteur.md`).
  - **Outils et bâtons** : tout objet long tenu à la main (bourdon, canne, bêche, balai, lance) passe par `outil(p, objet, yAt)` : il coulisse dans la main et sa pointe s'arrête au sol. Ne le soude pas au bras.
  - **Assis** : `pose: () => 'sit'`, l'origine du pantin posée **exactement sur le dessus du siège** (`yAt: () => dessus`), sans compensation. Regarde d'abord de quel côté est le dossier. Un geste sans se lever (il montre, il salue) : `p.siege = true`.
  - **Porter, boire, brandir** : la main tient l'objet par sa prise. Mets-le dans un groupe placé dans la main (`g.position.set(0, -.048, 0)`), décale l'objet à l'intérieur, et anime le groupe : `g.rotation.z = inclinaisonVoulue - bras.rotation.z` le garde droit pendant que le bras monte.
  - **Collage au bord du monde** : la couche du dessus n'atteint pas partout le bord (8 mm de marche). `groundAt(x, z)`, jamais `G`.
  - **Assis dans un véhicule** : la caisse est pleine ; une figure posée dedans y est noyée. Place le siège de façon que le bassin soit **au-dessus** du plancher ou de la carrosserie, compte 0,10 × `scale` du siège au sommet du crâne (0,13 avec un haut-de-forme), et monte le toit en conséquence.
  - **Chapeaux** : un auvent, une porte ou un toit sous lequel on passe laisse 0,19 × `scale` (0,21 avec un haut-de-forme).
  - **Entrer par une ouverture** (lucarne, trappe, tabatière) : la figure est entièrement repliée **quand elle atteint** l'ouverture, pas après ; elle arrive par le côté libre, jamais à travers le battant ouvert, et garde son cap au lieu de se retourner dedans.
  - **Ce qui roule** (cerceau, roue, tonneau) tourne autour de son axe, d'un tour par circonférence parcourue (`-distance / rayon`), et touche le sol.
  - **Couloirs** : ne dresse pas un rang de silhouettes en travers d'un trajet, et n'arrête personne dans le couloir d'un autre. Un animal qui suit quelqu'un attend de côté quand celui-ci fait demi-tour.
  - **Pas de destination fantôme** : avant d'envoyer un pantin, un animal ou un véhicule « derrière » une porte, une arche ou dans un bâtiment, vérifie qu'il y a vraiment la place derrière (une rue, une cour, un intérieur ouvert). Sinon, il se replie ou disparaît **avant** que son avant (chapeau, bâton, tête du cheval) n'atteigne l'ouverture, ou il s'arrête devant.
  - **Chemins dégagés** : tout ce qui sera foulé (sentier, route, escalier, quai, aire de jeu, boucle d'un animal qui broute) est libre de touffes, cailloux, buissons et décor éparpillé. Depuis le moteur 2.2.0, `popTree` et `grassTuft` s'écartent seuls des murs, des marches, des trajets d'`actor` et des personnages à l'arrêt ; une plante faite à la main s'inscrit avec `plante(g)`. Pour le reste, si `scatter` tire le décor avant que le chemin ne soit connu, retire après coup ce qui tombe dessus (`g.removeFromParent()` si `distAuChemin(x, z) < demi-largeur + rayon de la touffe`) plutôt que de changer le tirage. Pareil pour l'emprise d'un animal qui broute, d'un pantin qui attend, d'un véhicule garé.
  - **Une file ne se traverse pas** : les marcheurs d'une file ont chacun leur place sur le chemin (au moins la longueur de la pièce : 15 cm derrière un cheval), y compris avant le départ (pas de positions négatives ramenées au même point de départ). Celui qui court rattrape la file puis règle son pas sur celui de devant ; personne ne double dans un passage étroit. Celui qui attend (un guide) se tient **à côté** du chemin. Un animal ou un pantin qui traverse un troupeau ou une foule contourne chaque individu (écarte sa trajectoire de chacun).
  - **Pièces mobiles aux deux bouts de leur course** : herse, pont-levis, porte, volet, drapeau, bras de grue, piston se vérifient contre le décor en position haute, basse et au milieu (`contacts` le fait sur toute la fenêtre ; si la course dépasse la fenêtre de jeu, ajoute `--de/--a`). Une herse se replie sous son linteau, derrière la carte, pas dans la maçonnerie ; une porte ouverte ne rentre pas dans le mur voisin.
  - **Ce qui tourne dans une cage** (optique de phare, hélice dans son capot, manège sous sa coupole) : le calcul prend une coque ouverte pour un volume plein. Si la rotation ne se voit pas, ne l'anime pas ; sinon, mets la partie tournante en `noContact` après avoir vérifié à l'image qu'elle a la place.
  - **Mer agitée** : `mer({...})` et `eau.flotte(bateau, trajet)` (voir `references/api-moteur.md`) : même houle pour les vagues et la coque, et l'eau s'ouvre autour d'elle. N'écris pas la tienne.
  - **Bateaux** : à flot, une coque s'enfonce de quelques mm dans l'eau (tirant d'eau) ; échouée, elle touche le sable sur sa quille et son flanc.
  - **Bord du sol** : `groundPiece` colle une deuxième couche (`second`) dont le dessus est à `G` ; dans la bande du bord, hors de cette couche, la pièce de sol n'est qu'à `G − 0,008`, et la page nue à 0,002. Depuis le moteur 1.3.0, `groundAt` rend ces hauteurs exactes : pose avec `groundAt`, jamais à `G` en dur. Ce qui est à cheval sur un bord (touffe, arbre, maison) a une moitié qui flotte ou qui entre : retire-le ou déplace-le (`groundAt` différent à ± 4 cm du pied). Moteur 1.2.x et plus ancien : `groundAt` rend `G` dans la bande, il faut descendre soi-même à `G − 0,008`.
- **Caméra qui virevolte** : une spline à 15–20 clés rapprochées tourne sans arrêt dans tous les sens, ce qui donne un film nerveux et illisible. Utilise `run({ shots })` : des plans séparés par des coupes franches, chacun un seul mouvement lent. `camcheck` refuse plus de 12°/s de rotation, plus de 0,3 × la distance au sujet par seconde de déplacement, tout changement de sens dans un plan et les plans de moins de 2 s à l'écran. `camera: [...]` (spline) reste possible pour des cas particuliers, mais doit passer le même contrôle. Pendant l'ouverture, la couverture se dresse à 9 de haut : prends du recul.
- **Tempo** : un synopsis écrit « à la seconde » sur une seule page paraît toujours pressé à l'écran. Garde `TL.slow` à 1,6 (jamais sous 1,4) plutôt que de tasser l'action ; `step12` reste à 12 poses par seconde réelle quel que soit le tempo.
- Pas de `PCFSoftShadowMap` (supprimé dans cette version de Three.js).
