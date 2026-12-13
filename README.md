# Dioramas en papier

Mini-dioramas animés en boucle, construits en papier procédural avec Three.js : un livre animé s'ouvre, le monde se lève du pli, la scène s'y joue, puis le livre se referme.

Un livre peut avoir une seule double page ou plusieurs (`timeline({ pages })` puis `page(n)` : chaque page a son monde, se construit, se presse puis bascule derrière la reliure).

Trois familles de sujets : **événements** historiques, **lieux** emblématiques (animés par un cycle : marée, heure, saison) et **fictions** (contes, mythes, domaine public, scènes originales).

```
diorama                 raccourci : ./diorama <commande> [nom] [options]
moteur/engine.js        moteur papier commun
moteur/capture.mjs      serveur + galerie, rendu et contrôles (Chrome headless via puppeteer-core)
moteur/montage.sh       planche d'un dossier de PNG (ffmpeg)
dioramas/<nom>/         index.html + scene.js + frames/
skill/                  skill Claude « diorama » (lien : ~/.claude/skills/diorama)
reference/paper-world/  la référence de qualité (film 4K + main.js)
```

## Démarrer

```bash
npm install
./diorama serve                 # galerie sur http://localhost:8787
./diorama serve apollo-11       # un diorama
```

## Commandes

```bash
./diorama liste
./diorama nouveau <nom>                          # depuis skill/template
./diorama sheet <nom> --n 16 --out frames/sheet.png
./diorama stills <nom> --times 6,12 --out frames [--cam x,y,z,tx,ty,tz]
./diorama loopcheck|audit|zcheck|camcheck <nom>
./diorama video <nom> --w 1920 --h 1080 --fps 30 --loops 2 --out film.mp4
```

Les chemins `--out` sont relatifs au dossier du diorama.

## Dioramas

| dossier | événement |
|---|---|
| `apollo-11` | Premier pas sur la Lune, 21 juillet 1969 |
| `expo-1889` | Exposition universelle de Paris, 1889 (moteur figé : `engine-ancien.js`) |
| `montgolfiere-1783` | La montgolfière de Versailles, 19 septembre 1783 |
| `mur-berlin-1989` | La chute du mur de Berlin, 9-10 novembre 1989 |
| `essai-trois-pages` | essai technique : un livre en trois doubles pages (village, forêt, lac) |

Le moteur est partagé : n'y faire que des ajouts, ou revérifier les autres dioramas après un changement.
