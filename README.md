# Dioramas en papier

Mini-dioramas animés en boucle, construits en papier procédural avec Three.js : un livre animé s'ouvre, le monde se lève du pli, la scène s'y joue, puis le livre se referme.

Un livre peut avoir une seule double page ou plusieurs (`timeline({ pages })` puis `page(n)` : chaque page a son monde, se construit, se presse puis bascule derrière la reliure).

Quatre familles de sujets : **événements** historiques, **lieux** emblématiques (animés par un cycle : marée, heure, saison), **sciences** (un processus qu'on comprend en le regardant : mission spatiale, machine en coupe, intérieur d'une cellule, phénomène naturel) et **fictions** (contes, mythes, domaine public, scènes originales).

```
diorama                 raccourci : ./diorama <commande> [nom] [options]
moteur/engine.js        moteur papier, version de développement
moteur/versions/        versions figées du moteur + registre.json (empreintes)
moteur/versions.mjs     versions, lecteurs générés, contrôles
moteur/publication.mjs  règles de publication (aussi utilisées par la bibliothèque centrale)
publication.json        où ./diorama publier envoie les dioramas
moteur/capture.mjs      serveur, rendu et contrôles (Chrome headless via puppeteer-core)
moteur/catalogue.mjs    lit et valide les fiches diorama.json, construit le catalogue
index.html, etagere/    la bibliothèque : page d'entrée en Three.js
schema/                 diorama.schema.json, le format des fiches
moteur/montage.sh       planche d'un dossier de PNG (ffmpeg)
dioramas/<nom>/         tes dioramas (non versionnés) : scene.js + diorama.json + index.html généré + apercu/ + frames/
skill/                  skill Claude « diorama » (lien : ~/.claude/skills/diorama)
reference/paper-world/  la référence de qualité (film 4K + main.js)
```

## Démarrer

```bash
npm install
ln -s "$PWD/skill" ~/.claude/skills/diorama   # rend la skill « diorama » disponible dans Claude Code
./diorama serve                 # la bibliothèque sur http://localhost:8787
./diorama serve apollo-11       # un diorama
```

## Commandes

```bash
./diorama liste
./diorama nouveau <nom>                          # depuis skill/template
./diorama sheet <nom> --n 16 --out frames/sheet.png
./diorama stills <nom> --times 6,12 --out frames [--cam x,y,z,tx,ty,tz] [--pose 64]   # --pose : passes accumulées (0 = l'image du temps réel)
./diorama qualite <nom>                          # tous les contrôles ci-dessous en une fois, un seul verdict (30 à 90 s)
./diorama casting <nom>                          # chaque personnage, seul, sous quatre angles
./diorama loopcheck|audit|zcheck|camcheck <nom>
./diorama fluidite <nom> [--legere]              # ce qui gèlerait la lecture : shader ou texture en route, image trop longue, fuite
./diorama contacts <nom> [--tol 4 --flotte 6 --pas 0.1 --tout --ancrages]   # pièces mobiles qui traversent le décor ou flottent (calcul)
./diorama decor <nom> [--jeu 6 --tol 12 --at t --tout]              # décor sans appui, ou objets enfoncés l’un dans l’autre (calcul)
./diorama video <nom> --w 1920 --h 1080 --fps 30 --loops 2 --out film.mp4
./diorama vignettes [nom]                        # aperçus pour la bibliothèque (sans nom : tous)
./diorama catalogue                              # valide les fiches, écrit catalogue.json
./diorama moteur <nom> [x.y.z|dev] · ./diorama figer · ./diorama lecteur [nom]
./diorama publier <nom> [--oui | --local <bibliothèque>]   # vérifie, puis envoie à la bibliothèque commune
```

## La bibliothèque

`./diorama serve` ouvre la page d'entrée : une bibliothèque en noyer, un rayon par famille (événements, lieux, fictions, atelier). Chaque livre y est construit à partir de sa **fiche** `dioramas/<nom>/diorama.json` (titre, sous-titre, famille, date, résumé, auteur, licence, couleurs du livre, instant de l'affiche, sources ; format dans `schema/diorama.schema.json`). La même fiche fournit à `scene.js` son titre et ses couleurs : rien n'est écrit deux fois.

- Le dos du livre (toile, nerfs, pièce de titre, lettres dorées) est dessiné par la page ; son épaisseur suit le nombre de doubles pages.
- La couverture est celle que le moteur imprime, exportée par `./diorama vignettes` dans `apercu/` (`couverture.jpg`, `couverture-or.png`, `couverture-relief.png`), avec l'affiche (`affiche.jpg`) et la durée mesurée (`infos.json`).
- Le serveur sert `/catalogue.json`, reconstruit à chaque demande ; `./diorama catalogue` l'écrit en fichier (pour un hébergement statique) et refuse les fiches invalides.
- La page ne lit que des fiches et des images, jamais le code d'un diorama.

Survol : le livre sort du rayon. Clic : il vient devant soi, couverture visible, avec sa fiche ; « Ouvrir le livre » (ou Entrée) l'ouvre et enchaîne sur le diorama, dont le lecteur offre un lien « ← Bibliothèque ». Filtres par famille, recherche plein texte, molette ou flèches pour changer de rayon.

Les chemins `--out` sont relatifs au dossier du diorama.

## Dioramas

`dioramas/` est l'espace de travail de chacun : il n'est pas versionné ici. Les dioramas terminés sont publiés dans la
bibliothèque commune, où leur code complet sert d'exemple :
[bibliotheque-dioramas/dioramas](https://github.com/drschizzo/bibliotheque-dioramas/tree/main/dioramas)
(Premier pas sur la Lune, Exposition universelle de 1889, la Montgolfière de Versailles,
la chute du mur de Berlin, et `essai-trois-pages`, un livre en trois doubles pages). Site :
https://drschizzo.github.io/bibliotheque-dioramas/

## Publier

La bibliothèque commune est un projet à part, [bibliotheque-dioramas](https://github.com/drschizzo/bibliotheque-dioramas) (GitHub Pages). `./diorama publier <nom>` vérifie le diorama (fiche, moteur figé, fichiers et imports autorisés, code sans réseau ni stockage, aperçus à jour, audit, boucle) et affiche ce qui partirait ; avec `--oui`, il ouvre une pull request sur la bibliothèque. Le livre est en ligne quand elle est acceptée.

Ce qui part : `diorama.json`, `scene.js`, `briques.js` (les briques propres à ce diorama) et `apercu/`. La bibliothèque régénère le lecteur, l'ouvre dans une iframe isolée avec une politique de sécurité stricte, et sert les moteurs figés et three.

Les dioramas que tu crées dans `dioramas/` ne sont pas versionnés par l'atelier : publie-les, ou versionne-les de ton côté.

## Langues

Chaque fiche déclare la `langue` du livre (ses textes imprimés) et peut porter des `traductions` (titre, sous-titre, résumé…) pour la bibliothèque, dont l'interface existe en français et en anglais (`?lang=en`, sélecteur FR | EN, filtre par langue des livres).

## Versions du moteur

Une scène importe le moteur par son nom nu (`from 'diorama'`). La version vient du champ `moteur` de sa fiche ; le lecteur `index.html` est **généré** depuis la fiche (`./diorama lecteur`) et son importmap pointe vers `moteur/versions/<version>/engine.js`. Les versions figées ne changent plus : un diorama publié rend toujours la même chose.

```bash
./diorama moteur <nom>              # version utilisée, versions disponibles
./diorama moteur <nom> dev          # travailler sur moteur/engine.js (ajouter une brique)
./diorama figer --note '…'          # figer moteur/engine.js sous sa VERSION
./diorama moteur <nom> 1.1.0        # passer le diorama sur la nouvelle version
./diorama lecteur [nom]             # régénérer index.html depuis la fiche
```

`./diorama catalogue` refuse une version inconnue, une version figée modifiée (empreinte sha256 de `registre.json`) et un lecteur qui ne correspond plus à sa fiche ; il signale les dioramas restés en `dev`.
