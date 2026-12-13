# Catalogue de sujets

Trois familles : **événements**, **lieux emblématiques**, **fictions**. Chaque entrée : **sujet, lieu ou moment** — ce que montre la maquette · *Action / Cycle / Récit :* ce qui se joue entre `build` et `press` · micro-événements.
La remise à zéro est automatique (la page se relève, presse le décor, la page de fin apparaît et le livre se referme) : l'action peut finir n'importe où sur la page, pourvu que tout soit posé. Prévois pour chaque sujet sa page de fin : « Épilogue » (événement), « Le saviez-vous ? » (lieu), « Fin » (fiction).
Choisis 4 options variées à proposer (en général au moins une par famille) ; l'utilisateur peut toujours en proposer une autre.

## Traduire un objet en papier

| Objet | Construction |
|---|---|
| maison, hangar, chapelle, baraque | `foldHouse` (patron à charnières) ; `planks: true` pour du bois |
| forteresse, rempart, tour | patron sur mesure : murs à charnières + créneaux découpés au `zigzag` ; tours = cylindres de carton (Lathe à peu de facettes, `flatShading`) |
| pyramide, tente, montagne, volcan | `foldedPeak` (patron en étoile) ; volcan = couches `contourHill` + panache `paperSmoke` |
| navire | coque en deux cartes courbes + pont `flatPiece` + voiles en cartes cintrées qui se déroulent ; petits canots `paperBoat` |
| fusée, locomotive, canon | cylindres de carton + anneaux `cardPiece`, rivets en `bradMat` |
| foule | 10 à 30 `puppet` en `actor`, phases et départs décalés ; au loin, rangées de silhouettes `cardPiece` qui se dressent |
| mer, rivière, route, voie ferrée | `ribbon` (rouleau visible pendant le déroulé) |
| fumée, poussière, nuage d'explosion | `paperSmoke`, disques de papier plus gros et plus nombreux |
| feu | flammes en cartes `zigzag` orange et jaune empilées, `glowMat`, oscillation saccadée |
| neige, cendres, confettis, pétales | petits `flatPiece` qui tombent en boucle (`cyc`) |
| marée, crue, lac qui monte | `ribbon` ou nappe `tornPiece` bleue qui glisse et monte par couches ; écume en liseré déchiré |
| jour → nuit, saisons | `look(t)` (lumière, ciel, `glow` des fenêtres) ; feuillages qui changent de couleur par cartes superposées qui se rabattent |
| créature (dragon, géant, loup, baleine) | pantin articulé à attaches parisiennes, comme `puppet` / `barnAnimal` : corps en cartes, écailles ou plumes en `cardPiece` superposées, ailes en `curvedCard` |
| magie, lumière surnaturelle | `glowMat`, étincelles en petites cartes dorées (`foilMat`), fumée colorée `paperSmoke` |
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

# Pour un sujet proposé par l'utilisateur

Range-le dans une famille et remplis la même fiche avant de coder : sujet, lieu, moment (date et heure, époque ou monde inventé), ce que montre la maquette (un instant fort, un cycle ou une scène en trois temps), 4 à 8 micro-événements, tonalité, page de fin. Si le sujet est trop étendu, réduis-le à un lieu et un moment.
