# BCA · Quelles relations déclenchent un examen ?

La [bibliothèque native](../../../../src/sic/coherence-library.ts) associe 28 noms à des prédicats exécutables. Pour comprendre la portée de ce nombre, il faut remonter au moment où le moteur décide de les examiner.

1. [Le lecteur d'accès](../../../../src/sic/coherence-access.ts) demande notamment deux acteurs reconnaissables, une grille compatible, des preuves antérieures sur le groupe et la porte, et des rôles de traction ou d'échange. Il doit identifier les commandes, l'accès masqué et les plateformes. La recherche doit ensuite produire un trajet candidat.
2. `explainRoute` vérifie les contraintes applicables à ce trajet. Les tests portent sur les états **projetés**. Une condition nécessaire en échec invalide le trajet. Si le trajet est retenu, chaque étape emporte les références des contraintes correspondantes. Des tests restent inapplicables suivant les événements présents.
3. [Le transfert](../../../../src/sic/coherence-transfer.ts) relie certaines contraintes après un succès attesté. Les trois compositions couvrent la traversée sous maintien (C22, C08, C25, C28, C26), le rétablissement d'une commande (C11, C17) et le changement de porteur (C19, C20). L'épisode source et le sujet doivent être distingués.
4. Des lecteurs spécialisés entrent autrement dans la bibliothèque. [C13](../../../../src/sic/coherence-probe.ts) exige une action disponible et deux modèles qui prédisent des résultats différents. Elle intervient sur les clics à égalité, les commandes mémorisées, les prolongements de séries, les échanges entre stratégies et les choix de cartes. C20 peut rapprocher deux commandes après une réaction mesurée. [C02](../../../../src/sic/series-effect.ts) peut proposer de compléter une série d'après l'effet observé et une lacune compatible. Ces adaptateurs ne constituent pas un déclencheur universel des 28 règles.

## Grille de lecture des contrôles de trajet

Cette colonne décrit quand le contrôle est demandé et ce qu'il vérifie une fois la scène admise. Elle ne fixe pas les conditions minimales universelles de chaque cohérence.

| Règle | Occasion et contrôle dans le planificateur |
|---|---|
| C01 Correspondance | Les portes doivent avoir des commandes distinctes dont les marques concordent. |
| C02 Complétude | Une porte est masquée, une commande supplémentaire est visible. |
| C03 Symétrie | Une projection doit avoir un répondant à même distance sur un autre bras. |
| C04 Conservation | Le bilan des charges, acteurs et réflecteurs doit tenir à chaque transition. |
| C05 Continuité | Un acteur sur une plateforme devait s'y trouver ou en être voisin. |
| C06 Exclusivité | Les corps doivent occuper des emplacements distincts et ouverts. |
| C07 Complémentarité | Tous les acteurs interviennent dans le trajet. |
| C08 Dépendance | L'occupation de la commande exposée doit rendre disponibles les plateformes liées. |
| C09 Utilité fonctionnelle | La solution doit emprunter au moins une plateforme. |
| C10 Progression | Un appui acquis doit subsister. |
| C11 Causalité | Un changement de porte doit correspondre au changement de sa commande. |
| C12 Temporalité | Une répétition de commande ne doit pas ramener à la même configuration. |
| C13 Information | Le premier dégagement de la porte doit révéler une relation contrôlable. |
| C14 But | Les positions finales des acteurs couvrent les destinations. |
| C15 Consensus | Deux sens possibles du piston doivent autoriser le même premier geste et le même retour. |
| C16 Réciprocité | Un déplacement non adjacent sans projection vérifie l'échange des occupants. |
| C17 Réversibilité | Après fermeture, la réouverture doit retrouver l'occupation antérieure de la commande. |
| C18 Compensation | Une fermeture sur un acteur devant une charge vérifie le décalage et le bilan. |
| C19 Substitution | Un remplacement direct du porteur préserve l'état de la porte. |
| C20 Équivalence fonctionnelle | Un autre porteur de la même commande doit aussi ouvrir la porte. |
| C21 Composition | Chaque état de départ doit prolonger l'état précédent et l'arrivée être praticable. |
| C22 Propagation | La fermeture sur une case occupée doit produire un effet au bout de la file. |
| C23 Synchronisation | Si plusieurs acteurs bougent, tous doivent arriver sur un support ouvert. |
| C24 Provenance | Les preuves d'accès et d'échange doivent être présentes. |
| C25 Persistance conditionnelle | Une plateforme empruntée doit rester disponible sous maintien de sa commande. |
| C26 Déblocage | L'entrée doit suivre l'activation d'une plateforme initialement inaccessible. |
| C27 Minimalité | Sans impulsion ni projection, les mouvements des charges doivent rester locaux. |
| C28 Hiérarchie des contraintes | Le contrôle de la plateforme doit rester occupé de son activation à son utilisation. |

## Les 28 règles ont-elles déjà été exécutées ?

La même sonde a suivi les [témoins de calibration](controls.json). Sur les sept crédits de SS10 elle lit 23 règles distinctes. Sur SS11 elle en lit 26 au cours du rejeu depuis L1, qui garde cinq crédits puis s'arrête au L6. Le plafond du banc est de 240 commandes par niveau, hors reprises ordinaires. SS10 fournit C18 et C23 absentes des tickets de SS11. SS11 fournit C03, C10, C16, C19 et C20 absentes des tickets de SS10. L'union couvre les 28. C28 est portée par quatre gestes de SS10 et deux de SS11. Il s'agit de deux jeux de la même famille, hors des 111. Aucune de ces mesures ne prouve que chacune de ces 28 règles est indispensable.

PRSM fournit un contrôle de périmètre supplémentaire. Les six niveaux sont crédités en 28 gestes. Le [lecteur des affichages](../../../../src/sic/measure-and-match.ts) appelle les fonctions de [comparaison des attentes](../../../../src/sic/expected-coherence.ts) sans émettre les identifiants du catalogue. Sur deux premiers niveaux de contrôle, CATR L1 et UPST L1, la sonde lit respectivement une et deux commandes portant à la fois C13 et C20. Ces témoins ont été reproduits avec le pilote chronologique et le backend Python pour les deux jeux concernés.

## Comment lire la matrice

La [sonde](audit.mjs) ne modifie ni les coûts ni l'ordre des propositions. Le banc ajoute une annotation de diagnostic aux clics départagés et enregistre les retours natifs. Le [contrôle](campaign.mjs) exige un retour compté par commande, le bon SHA, chaque partie une fois, un seul worker par jeu et tous les niveaux dans l'ordre. Les plafonds historiques restent identiques pour les 109. Les deux jeux expérimentaux utilisent le budget par défaut du banc, 80 actions et 90 secondes actives par niveau.

Chaque cellule de la matrice est un triplet **examens / conditions remplies / commandes portant cette relation**. L'unité d'examen est l'appel, y compris dans les simulations de variantes. Une commande peut citer plusieurs relations. Une condition peut être remplie dans une branche écartée. Les appels ne sont donc pas un dénominateur de taux de réussite. Pour C02 et C20, les adaptateurs de séries et de clics ont une granularité différente des contrôles de trajet. Pour C13, l'examen englobe les projections internes. Une réaction attendue ne devient un apprentissage que lorsque son retour réel est vérifié.

La mesure couvre les chemins explicitement raccordés aux identifiants. Des mécanismes apparentés, par exemple l'annulation générique, la mesure des affichages de PRSM ou l'arbitrage du coût de SS10, n'incrémentent aucun compteur par simple analogie. Zéro signifie qu'aucune trace de cette règle n'a été recueillie par cette sonde. Démontrer un gain causal exige de retirer la règle à connaissances, budgets et observations identiques.

Pour généraliser, le prochain contrôle utile consiste à proposer une relation dès que ses prémisses visibles sont réunies, avant de construire une trajectoire. Mesurer séparément le cas positif, un témoin où manque une seule prémisse, une contradiction et le rejeu sans cette proposition. Commencer par C08 et C25 sur commandes, ressources et portes, puis C17 et C20 sur les différentes manières de rétablir un effet.