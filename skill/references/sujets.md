# Catalogue de sujets

Quatre familles : **événements**, **lieux emblématiques**, **sciences**, **fictions**. Chaque entrée : **sujet, lieu ou moment** — ce que montre la maquette · *Action / Cycle / Processus / Récit :* ce qui se joue entre `build` et `press` · micro-événements.
La remise à zéro est automatique (la page se relève, presse le décor, la page de fin apparaît et le livre se referme) : l'action peut finir n'importe où sur la page, pourvu que tout soit posé. Prévois pour chaque sujet sa page de fin : « Épilogue » (événement), « Le saviez-vous ? » (lieu), « Comment ça marche ? » (science), « Fin » (fiction).
Choisis 4 options variées à proposer (en général au moins une par famille) ; l'utilisateur peut toujours en proposer une autre.

## Traduire un objet en papier

| Objet | Construction |
|---|---|
| maison, hangar, chapelle, baraque | `foldHouse` (patron à charnières) ; `planks: true` pour du bois |
| forteresse, rempart, tour | patron sur mesure : murs à charnières + créneaux découpés au `zigzag` ; tours = cylindres de carton (Lathe à peu de facettes, `flatShading`) |
| pyramide, tente, montagne, volcan | `foldedPeak` (patron en étoile) ; volcan = couches `contourHill` + panache `paperSmoke` |
| navire | coque en deux cartes courbes + pont `flatPiece` + voiles en cartes cintrées qui se déroulent ; petits canots `paperBoat` |
| fusée, locomotive, canon | cylindres de carton + anneaux `cardPiece`, rivets en `bradMat` |
| foule | 10 à 30 `puppet` en `actor`, phases et départs décalés ; au loin, `foule(x0, z0, x1, z1, { regarde: [x, z], t0 })` : un rang de spectateurs découpés, cheveux de dos et yeux de face |
| mer, rivière, route, voie ferrée | `ribbon` (rouleau visible pendant le déroulé) |
| fumée, poussière, nuage d'explosion | `paperSmoke`, disques de papier plus gros et plus nombreux |
| feu | flammes en cartes `zigzag` orange et jaune empilées, `glowMat`, oscillation saccadée |
| neige, cendres, confettis, pétales | petits `flatPiece` qui tombent en boucle (`cyc`) |
| marée, crue, lac qui monte | `ribbon` ou nappe `tornPiece` bleue qui glisse et monte par couches ; écume en liseré déchiré |
| jour → nuit, saisons | `look(t)` (lumière, ciel, `glow` des fenêtres) ; feuillages qui changent de couleur par cartes superposées qui se rabattent |
| créature (dragon, géant, loup, baleine) | pantin articulé à attaches parisiennes, comme `puppet` / `barnAnimal` : corps en cartes, écailles ou plumes en `cardPiece` superposées, ailes en `curvedCard` |
| magie, lumière surnaturelle | `glowMat`, étincelles en petites cartes dorées (`foilMat`), fumée colorée `paperSmoke` |
| planète, lune, étoile | `paperGlobe` (fuseaux imprimés : bandes de Saturne, taches de Jupiter, continents) sur une tige de laiton, ou accrochée au ciel par `hangOnSky` |
| anneaux, orbite, trajectoire | anneaux = disques découpés concentriques de teintes voisines, calque translucide entre eux ; orbite = fil de laiton (`rod` en arcs) ou `ribbon` fin qui se déroule derrière la sonde |
| sonde, satellite, télescope | assemblage `foilMat` (or et aluminium), parabole en `curvedCard`, mâts en `rod`, panneaux en `cardPiece` quadrillés qui se déplient sur charnières |
| machine en coupe (moteur, pompe, horloge) | écorché : carter en patron ouvert, tranches de coupe d'une autre couleur ; piston, bielle, vilebrequin et cames en cartes reliées par des attaches parisiennes (`bradMat`) qui tournent vraiment ; engrenages = `cardPiece` dentées (`zigzag` en couronne) qui engrènent |
| flux (gaz, sang, eau, courant, sève) | billes de papier ou petites cartes de couleur codée qui suivent un trajet en boucle (`cyc`), flèches découpées qui glissent |
| explosion, combustion, réaction | éclat en étoile de cartes `zigzag` jaune et orange qui jaillit et se replie en saccadé, `glowMat` |
| cellule, organe, microbe | membranes en doubles rubans souples, organites en `blob` et `curvedCard` empilés, calque pour le translucide, molécules en perles de papier ; vue en coupe, comme une demi-orange |
| coupe géologique, volcan, nappe | strates en couches de carton de couleurs franches posées sur la tranche, magma en ruban orange qui monte |
| onde, lumière, son | ruban ondulé en zigzag qui avance, faisceau de bandes de calque jaune |
| intérieur (salle, atelier, grotte) | maquette en coupe : trois murs à charnières, plafond absent ou ajouré, lumière par les fenêtres |

# Événements

## Techniques et inventions

1. **Premier vol motorisé** — Kill Devil Hills, 17 décembre 1903. Dunes en couches, mer qui se déroule, baraques et station de sauvetage pliées, rail, le Flyer assemblé nervure par nervure. *Action :* roulage, envol ondulant, atterrissage dans le sable. · Wilbur court au bout de l'aile, Daniels presse la poire (éclair), le chien poursuit l'avion, mouettes en origami, manche à air, bateau de pêche. *(c'est l'exemple fourni dans `skill/template/scene.js`)*
2. **Première traversée de la Manche en avion (Blériot)** — falaises de Douvres, 25 juillet 1909. *Action :* le monoplan apparaît de la brume au-dessus de la mer, se pose de travers sur la pelouse, on l'emmène vers le hangar en le poussant pendant qu'un second aéroplane approche à son tour. · Policier qui agite un drapeau tricolore, journalistes, mouettes, ferry qui passe.
3. **Montgolfière à Versailles** — 19 septembre 1783. Mouton, coq et canard en passagers. *Action :* gonflement au-dessus d'un brasier de paille, ascension, la caméra suit la montée puis redescend au sol où un nouveau ballon se gonfle. · Louis XVI et la cour, gardes suisses, fumée, mouton qui regarde par-dessus la nacelle.
4. **Inauguration du chemin de fer Liverpool–Manchester** — 15 septembre 1830. *Action :* train de la Rocket qui fait un circuit fermé (déguisé en remise et viaduc). · Foule en haut-de-forme, vapeur, chevaux effrayés, fanfare.
5. **Construction de la tour Eiffel** — Champ-de-Mars, été 1888. *Action :* une poutrelle hissée par la grue de chantier, rivetée, puis la même manœuvre recommence au niveau suivant (cycle naturel). · Riveteurs et leur forge, cheval de trait qui tire un chariot, badauds à ombrelle.
6. **Lancement d'Apollo 11** — Cap Kennedy, 16 juillet 1969. *Action :* compte à rebours, décollage, la fusée disparaît dans les nuages ; la caméra revient sur la tour où une fusée identique (la prochaine mission) est prête. · Foule sur la plage avec jumelles, flamands roses, voitures des années 60, ventilateurs.

## Politique et société

7. **Prise de la Bastille** — Paris, 14 juillet 1789. *Action :* assaut sur le pont-levis, les chaînes coupées, le pont tombe ; fumée de canon qui masque la remise en place. · Cocardes, charrettes de paille enflammées, gamin perché sur un réverbère, chat qui s'enfuit.
8. **Chute du mur de Berlin** — Porte de Brandebourg, nuit du 9 au 10 novembre 1989. *Action :* foule qui monte sur le mur, coups de marteau, un pan qui tombe puis est remis par la « fin de soirée » (lumières qui baissent et remontent). · Trabants qui klaxonnent, champagne, gardes-frontières indécis, feux d'artifice.
9. **Marche du sel de Gandhi** — Dandi, 6 avril 1930. *Action :* la marche suit une route en boucle sur la côte, Gandhi ramasse une poignée de sel au bord de l'eau. · Vaches, chèvres, journalistes, palmiers, vagues.
10. **Signature de la Déclaration d'indépendance** — Independence Hall, 4 juillet 1776 (intérieur, maquette en coupe). *Action :* chaque délégué passe signer à tour de rôle (cycle naturel). · Plume dans l'encrier, chien sous la table, mouches, ventilation par fenêtres.

## Exploration et sport

11. **Arrivée d'Amundsen au pôle Sud** — 14 décembre 1911. *Action :* traîneaux qui arrivent, la tente et le drapeau dressés, les chiens tournent autour du camp. · Neige soufflée, chien qui se roule, sextant, aurore discrète.
12. **Première ascension de l'Everest** — 29 mai 1953, arête sommitale. *Action :* Hillary et Tenzing arrivent au sommet, photo, redescente vers le camp IV où la cordée suivante attend. · Drapeaux de prière, nuages qui défilent sous la crête, corbeau à bec jaune.
13. **Premier Tour de France — départ de Montgeron** — 1er juillet 1903. *Action :* coureurs sur une boucle de route de campagne. · Café « Au Réveil-Matin », chiens qui courent après les vélos, voiture suiveuse, poules.
14. **Jeux olympiques d'Athènes, arrivée du marathon (Spyrídon Loúis)** — 10 avril 1896. *Action :* tour de piste du stade Panathénaïque. · Chapeaux lancés en l'air, princes qui courent à côté, colombes.

## Catastrophes et mers

15. **Naufrage du Titanic** — Atlantique Nord, 15 avril 1912, 2 h 20. Ton sobre. *Action :* l'iceberg glisse le long de la coque, les canots descendent, la brume enveloppe la scène et le paquebot réapparaît intact. · Fusées éclairantes, orchestre sur le pont, mouettes absentes (nuit), reflets d'étoiles.
16. **Éruption du Vésuve vue de Pompéi** — 24 octobre 79. *Action :* panache qui monte, chute de cendres sur le forum, la cendre « se soulève » en fondu au début. · Chien enchaîné, marchands qui plient leurs étals, char à bœufs.
17. **Grand incendie de Londres** — 2 septembre 1666, Pudding Lane. *Action :* l'incendie progresse sur trois maisons, les seaux passent de main en main, pluie de fin de boucle qui éteint et efface. · Barques sur la Tamise, cochon qui s'échappe, Pepys qui enterre son fromage.
18. **Débarquement à Omaha Beach** — 6 juin 1944, 6 h 30. Ton de musée, aucune violence graphique. *Action :* péniches qui arrivent par vagues successives (cycle naturel). · Ballons de barrage, mouettes, hérissons tchèques, vagues qui déferlent.

## Antiquité, art et culture

19. **Construction de la pyramide de Khéops** — Gizeh, vers 2560 av. J.-C. *Action :* un bloc tiré sur la rampe par une équipe sur traîneau, posé, une nouvelle équipe repart (cycle naturel). · Porteur d'eau qui mouille le sable devant le traîneau, chats, scribe, felouques sur le Nil.
20. **Première projection des frères Lumière** — Salon indien du Grand Café, 28 décembre 1895 (maquette en coupe). *Action :* « L'Arrivée d'un train » à l'écran, les spectateurs reculent, rient, le film recommence. · Projectionniste qui tourne la manivelle, faisceau de poussière, chapeau qui tombe.
21. **Woodstock** — Bethel, 17 août 1969. *Action :* concert sous la pluie puis éclaircie, la boue sèche. · Tentes, VW Combi, hélicoptère, chiens, bulles de savon.
22. **Le sacre de Napoléon** — Notre-Dame, 2 décembre 1804 (intérieur, maquette en coupe). *Action :* procession circulaire dans la nef, couronnement, la procession reprend. · Encensoir, pape Pie VII, enfant de chœur qui baille, pigeons sous la voûte.
23. **Pose du dernier rivet du premier chemin de fer transcontinental** — Promontory Summit, 10 mai 1869. *Action :* deux locomotives avancent nez à nez, le clou d'or est posé, elles reculent pour la photo suivante. · Télégraphiste, photographe sous son drap noir, chevaux, sifflets de vapeur.
24. **Premier pas sur la Lune** — mer de la Tranquillité, 21 juillet 1969. *Action :* Armstrong descend l'échelle, pose le pied, plante le drapeau avec Aldrin, ils remontent ; la Terre tourne lentement dans le ciel (1 tour = la boucle). · Traces de pas, sismomètre, caméra télé, poussière qui retombe en paraboles.

# Lieux emblématiques

Pas d'événement unique : un **cycle** anime le lieu (marée, heure, saison, une journée de travail), avec un moment fort au milieu. Choisis une époque et tiens-t'y.

25. **Le Mont-Saint-Michel à marée montante** — baie, XVᵉ siècle ou aujourd'hui. Rocher en couches, abbaye pliée étage par étage, remparts crénelés, grève en papier déchiré. *Cycle :* la mer remonte la baie en nappes successives, les pèlerins pressent le pas, le mont devient île au coucher du soleil. · Moutons de prés salés, pêcheur à pied, mouettes, cloches, lanternes qui s'allument.
26. **Kyoto, le temple Kiyomizu-dera au printemps** — terrasse sur pilotis, cerisiers. *Cycle :* la journée du matin au soir, les pétales tombent, lanternes allumées à la nuit. · Moine qui balaie, chat sur une balustrade, cortège en kimono, corbeaux.
27. **Un phare breton dans la tempête** — Ar-Men ou Kéréon, nuit d'hiver. *Cycle :* vagues qui battent le rocher, le faisceau tourne, un caboteur passe au large et s'éloigne. · Gardien qui monte l'escalier, goélands, écume, linge qui claque.
28. **Venise, le Grand Canal au carnaval** — XVIIIᵉ siècle, façades à arcades. *Cycle :* gondoles qui se croisent, cortège masqué sur le pont du Rialto, feu d'artifice. · Chat sur une bitte d'amarrage, marchand de masques, pigeons, linge entre deux fenêtres.
29. **Les pyramides de Gizeh et le Sphinx au lever du soleil** — aujourd'hui ou dans l'Antiquité. *Cycle :* lever du soleil, caravane qui passe, ombres qui tournent. · Chameaux, fennec, vol d'ibis, vent de sable.
30. **Machu Picchu dans les nuages** — XVᵉ siècle. Terrasses en couches, murs de pierre ajustés. *Cycle :* les nuages montent puis se déchirent, lamas sur les terrasses, une procession vers l'Intihuatana. · Condor, porteurs, maïs qui sèche, lama qui broute une fleur.
31. **Une rue de Montmartre en 1900** — moulin, escaliers, réverbères. *Cycle :* de l'après-midi au soir, le moulin tourne, le cabaret s'allume, un peintre plie son chevalet. · Chat noir, livreur à vélo, marchande de violettes, pigeons.
32. **La Grande Muraille en automne** — Mutianyu, tours de guet sur les crêtes. *Cycle :* les feuillages virent au rouge, une patrouille relève la garde, un signal de fumée court de tour en tour. · Chèvres, cerfs-volants, porteur de thé.
33. **Le port de Honfleur** — maisons à pans de bois, bassin. *Cycle :* marée basse → haute, les bateaux se redressent et sortent. · Marchande de crevettes, peintre au chevalet, mouettes, chien sur un quai.
34. **Un village de montagne suisse et son train à crémaillère** — chalets, alpages, glacier. *Cycle :* le train monte puis redescend, la traite du soir, les vaches redescendent. · Cloches de vaches, marmotte, edelweiss, fromager.

# Fictions

Contes, mythes, légendes, œuvres du domaine public et scènes originales. Une seule scène lisible sans paroles, en trois temps (situation, péripétie, chute). Pas d'univers reconnaissable d'une œuvre récente protégée : propose une scène originale « dans l'esprit de ».

35. **Le Petit Chaperon rouge** (Perrault, 1697 ; Grimm, 1812) — forêt en couches, chaumière de la grand-mère. *Récit :* le chaperon traverse la forêt, le loup la devance par un raccourci, se glisse dans le lit ; la porte s'ouvre (le chasseur des Grimm, ou la morale de Perrault en page de fin). · Écureuil, champignons, panier de galette, oiseaux qui s'envolent.
36. **Le Chat botté** (Perrault, 1697) — campagne, moulin, château de l'ogre. *Récit :* le chat chausse ses bottes, attrape un lapin pour le roi, fait croire que les champs sont au marquis de Carabas, l'ogre se change en souris… · Moissonneurs qui saluent, carrosse du roi, rivière où le meunier « se noie ».
37. **Jason et la Toison d'or** (mythe grec) — Colchide, le dragon qui garde la toison dans un chêne. *Récit :* l'Argo accoste, Médée endort le dragon, Jason décroche la toison, l'Argo repart. · Bœufs de bronze, rameurs, chouette d'Athéna.
38. **Vingt mille lieues sous les mers** (Verne, 1870) — maquette en coupe de la mer. *Récit :* le Nautilus glisse entre les coraux, les plongeurs marchent au fond, un calmar géant approche, le Nautilus s'éloigne. · Poissons en origami, épave, bulles, méduses.
39. **Alice et le thé chez le Chapelier** (Carroll, 1865 ; illustrations de Tenniel) — longue table sous un arbre. *Récit :* Alice arrive, les convives changent de place, le Loir finit dans la théière. · Lapin pressé avec sa montre, chat qui disparaît par morceaux, cartes-jardiniers qui repeignent les roses.
40. **La Belle au bois dormant** (Perrault) — château pris par les ronces. *Récit :* les ronces s'écartent devant le prince, tout le château dort (cuisinier, chiens, pigeons), il entre, tout se réveille en même temps. · Fumée qui reprend dans la cheminée, mouche qui repart, flamme qui se rallume.
41. **Sinbad et l'île-baleine** (Mille et Une Nuits) — mer, navire. *Récit :* les marins accostent sur une île, allument un feu, l'île se réveille : c'est une baleine. · Palmiers, marmite, oiseau Rokh au loin.
42. **Le joueur de flûte de Hamelin** (légende, Grimm) — ville médiévale à colombages. *Récit :* les rats envahissent les rues, le joueur de flûte les entraîne vers la rivière. Ton de conte, pas d'horreur : la page de fin raconte la suite. · Chats impuissants, bourgmestre sur son balcon, fromages.
43. **Le roi Arthur et l'épée dans le rocher** — cour d'église, tournoi en arrière-plan. *Récit :* les chevaliers échouent un à un, l'écuyer Arthur tire l'épée, tout le monde s'agenouille. · Bannières, chevaux, marchand de tourtes, chien qui vole un gant.
44. **Scène originale : la ville-lanterne sur le dos d'une tortue géante** — exemple de fiction inventée. *Récit :* la tortue se réveille et avance, les lanternes s'allument une à une, elle s'arrête au bord d'une mer de nuages. · Marchands de lanternes, poissons volants, enfant au bord du toit.

# Sciences

Un **processus** qu'on comprend en le regardant : un cycle qui se répète ou un enchaînement d'étapes, chacune avec son geste. Choisis le point de vue de la maquette (coupe, modèle réduit d'un système trop grand, agrandissement de l'invisible) et son échelle ; la page de fin dit ce qui a été simplifié.

## Espace

45. **La mission Cassini-Huygens vers Saturne** — 1997-2017. Table d'astronome étoilée, Saturne en fuseaux avec ses anneaux découpés, Titan orangé, la sonde en feuille d'or. *Processus :* la sonde arrive en spirale, se glisse entre les anneaux, largue Huygens qui descend sous parachute vers Titan ; plusieurs pages possibles (lancement et assistances gravitationnelles, arrivée, Huygens, plongée finale de 2017). · Encelade qui crache ses geysers de glace, une petite lune bergère qui sculpte un anneau, la Terre en point bleu au loin, la sonde qui photographie (éclair).
46. **Le système solaire en planétaire** — mécanique céleste. Planétaire de laiton et de papier, planètes sur leurs bras. *Processus :* les planètes tournent à leurs vitesses relatives (Mercure fait plusieurs tours quand Mars en fait un), les saisons de la Terre via son axe incliné. · Comète qui passe et perd sa queue en confettis, lune qui montre ses phases, ceinture d'astéroïdes en boulettes.
47. **Les phases de la Lune et les éclipses** — Soleil, Terre et Lune sur leurs tiges. *Processus :* la Lune tourne, ses phases s'impriment sur un calendrier de papier ; à un tour, l'ombre la couvre (éclipse de Lune rouge cuivre). · Marée qui monte sur une plage miniature, chouette qui regarde, astronome à sa lunette.
48. **Le télescope James Webb se déplie** — en route vers le point L2, 2022. *Processus :* le pare-soleil en cinq couches se déplie, les miroirs dorés hexagonaux s'ouvrent comme des pétales (le pliage est le spectacle). · Galaxies lointaines qui apparaissent dans le ciel, Terre et Lune qui s'éloignent, ventilateur de propulseur.

## Machines et techniques

49. **Le moteur à explosion à quatre temps** — coupe d'un moteur de voiture. Bloc en écorché, piston, bielle, vilebrequin, soupapes et arbre à cames sur attaches parisiennes. *Processus :* admission (mélange bleu), compression, étincelle et explosion (éclat orange), échappement (gris) ; un cycle lent puis trois à la vitesse de croisière, la roue entraînée tourne. · Bougie qui crépite, goutte d'huile, mécanicien dans un coin avec sa clé, fumée au pot d'échappement.
50. **La machine à vapeur de Watt** — atelier vers 1780. *Processus :* chaudière, cylindre, balancier qui monte et descend, volant d'inertie et régulateur à boules qui s'écartent. · Chauffeur qui pellette le charbon, chat qui se chauffe, sifflet de vapeur.
51. **Une écluse sur un canal** — péniche qui monte. *Processus :* la péniche entre, les portes se ferment, l'eau monte par couches, les portes amont s'ouvrent, elle repart. · Éclusier à la manivelle, cheval de halage, canards, linge sur la péniche.
52. **Le cœur d'une horloge mécanique** — mouvement en coupe. *Processus :* le poids descend, les engrenages tournent, l'échappement à ancre bat la seconde, la sonnerie frappe l'heure. · Coucou qui sort, araignée sur une roue, horloger à la loupe.

## Le vivant

53. **L'intérieur d'une cellule animale** — vue en coupe. Membrane, noyau et ses pores, réticulum en rubans plissés, appareil de Golgi en piles de disques, mitochondries, ribosomes en perles. *Processus :* un ARN messager sort du noyau, un ribosome fabrique une protéine, le Golgi l'emballe, une vésicule la livre à la membrane qui s'ouvre. · Mitochondrie qui « respire », vésicules qui éclatent en confettis, cytosquelette qui vibre, virus qui frappe à la porte.
54. **La photosynthèse dans une feuille** — coupe d'une feuille au soleil. *Processus :* la lumière entre, les chloroplastes s'allument, l'eau monte par les nervures, le CO₂ entre par les stomates qui s'ouvrent, l'oxygène sort en bulles, le sucre descend. · Puceron, goutte de rosée, abeille qui passe, stomates qui se ferment le soir.
55. **Le voyage d'un globule rouge** — cœur et poumons en coupe stylisée. *Processus :* le globule entre dans l'oreillette, les valves claquent, il part aux poumons et change de couleur (sombre → rouge vif), revient et repart vers le corps. Ton de planche anatomique, rien de réaliste. · Globules blancs en patrouille, plaquettes, valves qui battent en rythme.
56. **La pollinisation et la vie d'une ruche** — prairie et ruche en coupe. *Processus :* l'abeille butine, le pollen colle, elle rentre, danse pour indiquer la fleur, les alvéoles se remplissent de miel. · Reine pondeuse, faux bourdon paresseux, papillon, frelon refoulé.

## La Terre

57. **Le cycle de l'eau** — un paysage de la mer au sommet, en coupe. *Processus :* évaporation, nuage qui grossit, pluie puis neige, ruissellement, nappe souterraine, retour à la mer. · Arc-en-ciel, grenouille, moulin à eau, pêcheur sous la pluie.
58. **Un volcan en coupe** — Stromboli ou un volcan type. *Processus :* le magma monte dans la cheminée, la pression gonfle, éruption (bombes de papier, panache), la lave coule et refroidit en croûte sombre. · Village au pied, chèvres qui s'éloignent, sismographe qui gratte son papier, vulcanologue en combinaison.
59. **La dérive des continents** — un globe qui s'ouvre. *Processus :* la Pangée se fragmente, l'Atlantique s'ouvre, l'Himalaya se plisse (les couches de carton se froissent en montagnes). · Dinosaures qui changent d'époque, fossiles dans les strates, volcans de dorsale.

# Pour un sujet proposé par l'utilisateur

Range-le dans une famille et remplis la même fiche avant de coder : sujet, lieu, moment (date et heure, époque ou monde inventé), ce que montre la maquette (un instant fort, un cycle, un processus en étapes ou une scène en trois temps ; pour la science, aussi le point de vue et l'échelle), 4 à 8 micro-événements, tonalité, page de fin. Si le sujet est trop étendu, réduis-le à un lieu et un moment.
