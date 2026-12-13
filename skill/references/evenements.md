# Catalogue d'événements

Chaque entrée : **lieu, date** — ce que montre la maquette · *Action :* ce qui se joue pendant la fenêtre de l'événement · micro-événements.
La remise à zéro est automatique (la page se relève, presse le décor, l'épilogue apparaît et le livre se referme) : l'action peut finir n'importe où sur la page, pourvu que tout soit posé. Prévois pour chaque événement un épilogue : ce qui s'est passé juste après (un chiffre, un destin, un objet conservé dans un musée).
Choisis 4 options variées à proposer ; l'utilisateur peut toujours en proposer un autre.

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
| neige, cendres, confettis | petits `flatPiece` qui tombent en boucle (`cyc`) |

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

## Pour un événement proposé par l'utilisateur

Remplis la même fiche avant de coder : lieu, date et heure, ce que montre la maquette (un seul instant fort), comment se referme la boucle, 4 à 8 micro-événements, tonalité. Si l'événement est très étendu, réduis-le à un lieu et un moment.
