# Direction artistique — monde de papier

Référence : un court métrage en stop-motion de papier découpé, filmé en macro sur une table d'atelier, avec un budget énorme. Le spectateur doit pouvoir dire, pour chaque objet, comment il a été découpé, plié et collé.

## Les quatre actes de la boucle

1. **Le livre** (≈ 0–6 s) : un livre toilé, fermé, repose sur une table de noyer sous un projecteur ; titre, filets et emblème dorés en relief. La couverture bascule en arrière (papier de garde imprimé), la page de titre tourne (gravure du lieu), puis la double page se dresse à 90° : la page du ciel debout, la page du sol à plat avec la pièce de sol déjà collée. Soleil et nuages sortent de la page du ciel sur leurs languettes, avec un rebond de carton.
2. **La fabrication** (≈ 6–15 s) : une seconde couche de sol se pose. Puis, en cascade et en décalé :
   - les couches de collines tombent ;
   - les patrons de montagnes tombent en fleur et se referment ;
   - la mer se déroule avec son rouleau ;
   - les lointains se dressent devant le ciel, le soleil monte dans sa fente ;
   - les maisons se plient mur par mur, puis le toit, puis la cheminée ;
   - les arbres et les herbes se dressent ;
   - le héros s'assemble ;
   - les pantins se lèvent.
   Rien n'apparaît par fondu ou par grossissement magique : tout tombe, se plie, se déroule ou se redresse.
3. **La scène** (≈ 15–27 s) : l'action d'un événement, le cycle d'un lieu (marée, heure, saison), le processus d'un sujet scientifique ou le récit d'une fiction, en temps saccadé à 12 i/s, avec ses micro-événements.
4. **La page se tourne** (≈ 27–44 s) : la fermeture n'est **pas** la symétrie de l'ouverture. La page du sol se relève contre le ciel, en portant le décor : chaque pièce se couche vers l'avant et s'aplatit au moment exact où la page la touche, d'abord près de la reliure, puis vers le bord. La lumière du jour baisse. Au verso apparaît la **page de fin** (épilogue, « le saviez-vous ? » ou fin du conte : texte justifié, gravure et sa légende, « FIN »), lu sous le projecteur : on lit d'abord le texte, page debout et de face (≈ 7 s de scène), puis on coupe sur la gravure à plat (≈ 3 s). Puis la couverture revient d'un seul geste, ramasse la page de titre et toutes les pages, et le livre se referme, cadré comme à t = 0. Automatique si tout passe par `life` et vit dans `world`.

## Précision et matière (ce qui sépare le stop-motion de la démo 3D)

- **Bords** : tout contour est découpé à la main (légère ondulation) et biseauté ; la tranche, plus claire, accroche la lumière rasante. Les sols, berges, nuages bas et collages sont en **papier déchiré** avec un liseré blanc fibreux.
- **Grain** : le papier montre ses fibres à deux échelles et une marbrure de teinte ; ne pas le recouvrir d'aplats unis.
- **Densité** : à toute distance, l'œil doit trouver du détail. Au loin, des silhouettes et des touffes ; à mi-distance, des rides, des traces et des galets ; au premier plan, des pièces de 2 à 5 mm (rivets, boutons, nervures, haubans).
- **Construction visible** : montrer comment c'est assemblé (attaches parisiennes, tourillons, languettes, cales sous les rails, haubans tendus, cerclages). Un sujet sans structure apparente paraît synthétique.
- **Fumée, vapeur, poussière** : boulettes de papier de soie froissé (`paperSmoke`), jamais des disques plats.
- **Personnages** : visage de profil complet, vêtements en couches, accessoires d'époque, mains et chaussures.

## Livre en plusieurs pages

- Chaque double page est un **acte** : construction, action, pressage. La transition se lit : le verso de la page pressée (une phrase ou deux, en italique) et, à plat, la page de chapitre suivante (numéro, titre, gravure, une ligne). Puis la double page bascule derrière la reliure et la suivante se dresse.
- Fais varier les pages : heure et lumière (`look(t)`), palette de la page du sol (`page(n, { ground })`), ciel de `skyTheatre`, point de vue. Mais garde un fil (un personnage qui revient, un même lieu vu autrement) pour que le livre reste une seule histoire.
- La page 1 garde son ouverture complète (couverture, page de titre) ; les pages suivantes s'ouvrent plus vite. Seule la dernière a la page de fin.
- Caméra : pour chaque transition, un plan de lecture frontal (verso debout et page de chapitre à plat, par exemple de `[[0.3, 6.0, 10.4], [0, 2.3, -2.3]]` à `[[0.3, 6.3, 10.8], [0, 2.2, -2.2]]`), qui dure jusqu'à l'ouverture de la page suivante.

## Composition

- Un **héros** lisible (navire, machine, monument, cortège, créature, personnage de conte), un **chœur** de pantins qui réagissent, et des **micro-événements** répartis sur toute la page pour récompenser la caméra libre.
- Du relief partout : collines en couches, dunes, berges, rampes. Une ligne d'horizon interne (chaîne, colline, rempart) structure le fond, puis le ciel de théâtre prend le relais.
- Densité de détails décroissante du centre vers les bords. Laisse des zones calmes.
- La page imprimée du livre reste visible en bordure, et le ciel est imprimé sur la page debout : c'est la signature « tout sort de ce livre ». Hors du livre, la table et le noir.

## Cohérence spatiale : chaque objet tient, sert et se relie

Un spectateur qui inspecte la maquette en caméra libre doit pouvoir répondre, pour **chaque** objet : sur quoi repose-t-il ?
à quoi sert-il ? d'où vient-il, où mène-t-il ? Un accessoire juste « historiquement » mais illisible à l'écran est une faute :
il paraît tombé de nulle part.

- **Appui** : tout objet touche un support visible (sol via `groundAt`, toit, mur, table, autre objet) sur toute sa base.
  Rien ne flotte, rien ne s'enfonce, rien n'est en porte-à-faux sans attache montrée (console, câble, hauban, tourillon).
  Seuls volent ce qui vole vraiment (oiseau, ballon, fumée, pièce accrochée à la page du ciel).
- **Liaison** : un objet qui relie deux points (échelle, escalier, passerelle, pont, rampe, câble, corde, chemin, rail,
  tuyau) a **ses deux extrémités** ancrées sur quelque chose qui a un sens : une échelle va d'un sol à un palier, une
  trappe, un toit-terrasse ou une fenêtre ; un chemin va d'un endroit à un autre ; un câble est tendu entre deux points
  d'attache. Une échelle dont le haut donne dans le vide, ou qui repose sur un toit qu'on ne lit pas comme un toit, est
  à refaire.
- **Lisibilité du support** : si l'appui n'est pas évident (trappe dans un toit, palier, saillie), rends-le évident —
  ouverture plus grande et plus sombre, rebord, garde-corps, contraste de couleur, personnage qui l'utilise. Sinon,
  supprime l'objet ou déplace-le.
- **Raison d'être** : un accessoire illustre un usage (outil près de l'ouvrage, barque au bord de l'eau, caisses près
  d'une porte ou d'un quai). Pas d'objet posé « pour meubler » au milieu de rien ; regroupe les accessoires autour de ce
  qu'ils servent.
- **Orientation et échelle** : portes, escaliers et échelles à l'échelle des pantins voisins (une marche ≈ 0,012, une
  porte ≈ 0,15 de haut) ; une entrée donne sur un passage dégagé, pas contre un mur ni au-dessus du vide.
- **Ordre de construction** : un objet n'apparaît pas avant son support (`life` de l'échelle après celle du toit et du
  mur qui la portent), et disparaît avec lui.

## Échelle (identique à paper-world)

- Page de sol 12,4 × 9 (reliure en z = −4,6) ; les objets hauts tiennent dans un ovale d'environ 9 × 6,3, le sol ou la mer va jusqu'à 11 × 7,4 (sinon un paysage laisse des bords vides). Pantin ≈ 0,15 (1 unité ≈ 12 m). Maison 0,3 × 0,3 × 0,22. Arbre 0,3 à 0,6.
- Épaisseurs : sol 0,014, couches de colline 0,045, murs 0,011, cartes debout 0,006, pantins 0,0045. Aucune pièce plus fine que 0,002.

## Palette

- Les pages sont crème (`BOOK.paper`) : tout ce qui est construit doit **contraster** avec elles. La toile de la couverture (`cloth`) prend une teinte sombre et sobre (bleu nuit, bordeaux, vert bouteille), l'or reste discret. Des papiers de couleurs franches et un peu désaturées, comme du papier Canson de couleur.
- La pièce de sol a une couleur nette (vert prairie, olive, ocre, gris ardoise). Sa seconde couche est un ton voisin plus clair.
- 4 ou 5 familles de teintes tirées du lieu, plus 1 ou 2 accents saturés réservés au héros et aux uniformes (rouge brique, bleu roi, jaune d'or).
- Ciel : dégradé franc (bleu profond en haut, horizon clair), soleil orange ou lune pâle en carte découpée.
- Vérification : si une planche contact paraît sépia ou monochrome, la palette est ratée.

## Lumière

- Livre fermé et page de fin : un projecteur seul, fond noir ; le projecteur suit ce qu'on lit (couverture, double page, page de fin).
- Phase monde : une lumière principale rasante (élévation 35 à 50°) pour des ombres longues qui révèlent couches et tranches ; une hémisphérique ; un contre-jour froid ; fond brun très sombre.
- `look(t)` peut faire varier l'heure pendant la scène (aube, crépuscule, nuit avec fenêtres `glow`), à condition de revenir à l'état de départ avant que la page se tourne.
- Les fenêtres émissives (`LOOK.glow`) sont plus belles au crépuscule ou à la nuit. En plein jour, reste sous 0,4.

## Caméra

- **Cadrer sans montrer le noir de la table** : la focale couvre 34° en hauteur et 57° en largeur ; à la distance d, l'image est large de 1,1 × d. Au plan du ciel (z = −4,6), elle doit rester dans x ±6,2. Vise donc droit devant, ou à moins de 15–20° de côté quand la caméra est près du bord de la page ; pour montrer un objet du bord, place la caméra de l'autre côté et regarde vers le centre. `qualite` donne la part du cadre hors du décor.
- **Le sujet d'abord** : pour chaque plan, note qui on doit voir. Son visage est dans le cadre, devant tout le reste, entier du début à la fin. Le héros a au moins un plan où il occupe le tiers de la hauteur.
- **Une histoire finit sur une rencontre** : si deux personnages se cherchent, le dernier plan les montre ensemble.

Pense en **monteur de cinéma**, pas en drone. Le film est un **découpage en plans** (`run({ shots })`) :
`{ t: [a, b], from: [pos, cible], to: [pos, cible], ease }`. Entre deux plans, une **coupe franche** ; un plan dont `from` reprend le `to` précédent s'enchaîne sans coupe (l'ouverture du livre, le recul final).

- **Un plan = une idée = un seul mouvement lent** : plan fixe qui respire, lente avancée, travelling latéral, panoramique, grue. Jamais de rotation autour du sujet suivie d'un retour, jamais deux mouvements dans un plan.
- **Durée** : 2 à 8 s à l'écran. Le plan commence avant le geste qu'il montre et finit après (un pantin entre dans le champ, fait son geste, on coupe).
- **Amplitude** : sur un plan, la caméra se déplace de 10 à 30 % de sa distance au sujet, et la cible bouge à peine. Au-delà de 12°/s de rotation, l'image « virevolte ».
- **Grammaire** : alterne les grosseurs (plan d'ensemble → plan moyen → gros plan au ras du papier) et les axes (contrechamp, profil). Un travelling qui accompagne un véhicule ou un pantin utilise `ease: x => x` et la même vitesse que lui.
- Le livre (fermé, ouverture, introduction, double page qui se dresse ; page de fin, gravure, fermeture) : `bookShots()` le cadre pour toi, ne le réécris pas. Construction : un ou deux plans moyens, lents, sur ce qui se monte.
- Pendant la scène, au moins deux plans **au ras du papier** (0,1 à 0,6 au-dessus du sol), un travelling latéral qui accompagne l'action et un contrechamp.
- Page qui se tourne : un plan de profil (x ≈ 10) pour voir le décor se coucher, qui finit à `TL.read[0]` ; `livre.ending` prend la suite (texte de face, gravure, recul jusqu'au livre fermé cadré comme à t = 0).
- La cible de chaque plan est le sujet : le bokeh fait la mise au point dessus.
- `./diorama camcheck <nom>` juge chaque plan (vitesse, changements de sens, durée) ; vérifie aussi un `stills` au début, au milieu et à la fin de chaque plan : le sujet doit y être.

## Personnages

- **Une silhouette, un rôle** : à 15 cm de haut, on reconnaît quelqu'un à son chapeau, sa carrure et sa couleur dominante. Le personnage principal porte la couleur la plus franche de la scène, que personne d'autre ne porte.
- **Une foule n'est pas un clone** : varie l'âge, la corpulence, la coiffure et l'expression autant que les couleurs ; un enfant, un vieillard et une personne ronde suffisent à la rendre vivante.
- **L'expression suit l'action** : `attentif` pour qui regarde, `surpris` au moment fort, `severe` pour un garde. Le même sourire partout vide la scène.
- **Le costume est daté** : vérifie coiffures, chapeaux et longueur des vêtements dans la documentation, pas de mémoire.
- **Chacun regarde quelque chose** : `face` vise l'événement, un voisin ou son outil, jamais le vide.

## Animation

- **Tempo** : le moteur joue la scène `TL.slow = 1,6` fois plus lentement (36 s de scène → 57,6 s). Un geste lisible dure au moins une seconde à l'écran, et on laisse une respiration (0,5 s) entre deux actions importantes. Plutôt que de tasser, retire un micro-événement.

- **Gestes** (membres des pantins, battements d'ailes, vagues, drapeaux, flammes) en temps saccadé (`step12`). **Trajectoires** (un pantin qui traverse la plage, un véhicule, un avion), caméra, lumière et dépliages en temps continu : un objet que la caméra suit et qui avance par paliers de 1/12 s paraît saccadé et buggé, pas stop-motion. Ce contraste donne l'aspect stop-motion haut de gamme.
- Les apparitions utilisent `spring` (rebond de carton), les chutes `dropIn` (balancement de feuille morte), les pliages `easeInOut`.
- Décale tout : aucune pièce ne démarre en même temps que sa voisine (0,05 à 0,15 s d'écart).
- Les foules ne sont jamais synchrones : phases (`ph`), départs et vitesses différents.

## Lieux, sciences et fictions

- **Lieu** : le cycle (marée, heure, saison) remplace l'action, mais il faut quand même un **moment fort** au milieu (le mont devient île, la lanterne s'allume, le train arrive) et un chœur de passants qui vit sa journée. Un lieu sans habitants paraît une maquette d'architecte.
- **Science** : c'est un livre animé d'école, de ceux qu'on manipule pour comprendre. Le processus se lit sans texte : chaque étape a **un geste** (le piston descend, la soupape s'ouvre, la sonde allume son moteur) et **un repère visuel** constant d'un bout à l'autre (même couleur pour le mélange frais, le gaz brûlé, l'ARN messager…). Règles :
  - **Couleurs codées** : 3 à 5 papiers francs, chacun pour une seule chose (bleu = air frais, orange = combustion, gris = gaz d'échappement). Le reste du décor en tons plus calmes, pour que le code se voie.
  - **La coupe se montre** : une machine ou un organe en écorché garde ses tranches de carton coupées bien visibles (une autre couleur sur la tranche), comme une maquette de musée ouverte au cutter. Ce qui est derrière la coupe reste plein.
  - **Les flux sont des objets** : flèches en papier découpé qui glissent le long d'un ruban, petites billes de papier (molécules, gouttes, photons) qui suivent un trajet en boucle (`cyc`), un `ribbon` qui se déroule pour une trajectoire. Jamais de ligne numérique.
  - **Légendes** : 3 à 6 étiquettes au plus par page, un ou deux mots dans la langue du livre, imprimées à l'encre sur une petite carte crème qui se dresse sur une languette au moment où la partie entre en jeu (`popUp`), reliée à sa partie par un fil (`rod` fin) ou posée à côté. L'étiquette est une `cardPiece` dont le `faceMat` porte une texture canvas (à écrire dans `briques.js`) ; vérifie qu'elle se lit en gros plan et qu'elle ne masque pas le geste.
  - **Un cycle se répète entier** : un moteur fait 2, 3 ou 4 cycles complets pendant la scène (`cyc(t, n)`), le premier lent pour qu'on suive, les suivants à la vitesse de croisière. Une orbite fait un nombre entier de tours.
  - **L'espace** : ciel nocturne étoilé (`skyTheatre({ stars })`), planètes en fuseaux (`paperGlobe`) sur des tiges de laiton ou accrochées à la page du ciel (`hangOnSky`), orbites en fils de laiton ou rubans fins posés sur la page, anneaux en disques de papier découpé concentriques et calque, sonde en papier métallisé (`foilMat`) assemblée pièce par pièce. La page du sol devient une table d'astronome (carte du ciel imprimée, repères gravés) plutôt qu'un paysage.
  - **L'infiniment petit** : un monde à part entière, avec des formes molles (`blob`, `curvedCard`, `crumpleGeo`), des membranes en doubles rubans, des pièces translucides (calque), et la même densité de détails qu'un paysage : une cellule vide est aussi ratée qu'une plage vide.
  - Les micro-événements restent indispensables : une vésicule qui éclate en confettis, un boulon qui roule, une goutte d'huile, la sonde qui photographie (petit éclair), un mécanicien qui s'essuie le front.
- **Fiction** : le récit doit se lire sans paroles, en trois temps ; exagère gestes et silhouettes (le loup plus grand, la baleine qui ouvre l'œil). Le merveilleux reste en papier : une créature est un pantin articulé, la magie des paillettes de papier doré et de la lumière, jamais un effet numérique.
- La palette peut s'éloigner du réel pour un conte (ciel violet, forêt bleu nuit), mais garde des papiers de couleurs franches qui contrastent avec la page crème.
