# RS-10Z · Lire une ouverture et s’en servir

[Partie native](HDL2.json) · [Observations et tickets](HDL2.observations.gz) · [Contrôle des décisions](verification.json) · [Variantes](transfers.json) · [Parcours de faisabilité indépendant](manual.json)

GSR obtient **HDL2 L1 en 48 gestes** depuis le début, sans annulation ni remise à zéro, avec un travailleur et la limite standard de 80 gestes. Mesure sur `c0c07d0ca`, mode actif et cible limitée au premier niveau. Les 22 plans ont produit 47 retours conformes dont la frontière officielle et une prévision révisée. Le compteur de l’interface locale confirme le niveau. La longueur du parcours de faisabilité indépendant est de 51 gestes, sans revendication d’optimalité.

## Première décision perdue

Sur le site précédent, les gestes 1, 6 et 14 ouvraient la porte et les gestes 2, 7 et 15 la refermaient. Le lecteur de prises demandait deux contours à intérieur uniforme. En lui fournissant uniquement la géométrie, il reconnaissait les deux acteurs, les deux caisses, six prises et une seule cible. Le motif de pression occupe le centre du second contour. Sur une copie de l’image où ce motif seul prend la couleur du sol, le lecteur démarre.

## Comment la décision se construit

1. [Lire les superpositions](../../../../src/sic/handle-access.ts). Si la lecture habituelle échoue, une cible nette suggère une grille. Le second contour de même couleur reçoit une hypothèse de cible si son intérieur partage ses couleurs avec la bordure d’une coupure entre deux murs. Une seule décomposition est admise. Les prises qui se superposent au passage et à la station sont inférées à partir des autres profils, sans attribuer d’emblée leur effet. La position d’un acteur est contrôlée sur sa silhouette encore visible. Les pixels attribués à une poignée, au bord du passage, à la plaque et au motif de station sont séparés.
2. [Présupposer un passage](../../../../src/sic/inner-voice-terrain.ts). C01 et C08 rapprochent deux marques et proposent l’appui. Au geste 1, les six pixels intérieurs lisibles passent de la couleur des deux flancs à celle du sol. La bordure exposée reste fixe. C11 suggère une cause, C25 une condition à préserver et C13 oppose le déplacement effectif à un simple changement d’affichage. C21, C24 et C28 relient ouverture et usage. La mémoire cite cette observation dès la sélection du second acteur au geste 2. Le contrôle commun distingue persistance, entrée, contradiction et absence de lecture. L’entrée au geste 6 est un test physique distinct. Cette partie n’isole pas la nécessité du maintien par un essai de relâchement à vide.
3. **Relève.** Une prise donne une translation conjointe au geste 7. La relation entre direction et prise est réemployée de l’autre côté de la caisse. C19 propose une substitution sur le contact qui correspond également à une cible. Le geste 13 remplace l’acteur par la caisse et conserve le passage ouvert. L’acteur ainsi libéré le traverse au geste 19.
4. **Transport.** Deux motifs semblables joignent des composantes disjointes. C01 et C13 proposent un essai de la commande d’interaction disponible. L’acteur voyage seul au geste 23. C20 permet d’envisager un effet analogue sur une charge. Au geste 34 l’acteur se déplace sans la seconde caisse. Le moteur interrompt la série et revoit cette prise en traction, en conservant la première. La poussée réussit au geste 40. La caisse et son porteur sont transférés au geste 41. Le dernier geste donne le crédit du jeu.
5. **Portée.** Les deux salles modifiées utilisent le moteur physique du jeu et le planificateur de prises en isolation. Les changements portent sur la forme du sol, les positions, l’orientation des poignées et la palette. Après un quart et un demi-tour, les premières commandes deviennent Droite et Bas. L’entrée reste au geste 6 et le remplacement au 13. Les salles sont terminées en 45 et 44 gestes. Ce sont deux tests de transfert dans la même famille, sans crédit de catalogue supplémentaire.

## Contre-épreuves et limites

Sur les tickets, retirer séparément le souvenir de l’ouverture, la couleur de sol au centre ou une marque exposée du bouton retire la proposition du geste 2. L’inversion du changement suggère la fermeture. Une réponse visuelle mélangée reste indéterminée, une case redevenue mur contredit la persistance prévue et une entrée impossible contredit la traversabilité. Ces essais contrôlent la décision, sans attribuer le crédit final à chaque cohérence isolée.

Le calcul de changement de terrain est indépendant du jeu et de la palette. Son branchement actif est encore limité à une lecture de prises avec une cible composée et un circuit unique. Le planificateur recherche des trajets avec maintien puis substitution et envisage un transfert quand il reste une destination isolée. Il ne découvre pas encore arbitrairement l’ordre de tous ces sous-buts. Il ne transfère pas automatiquement les circuits appris d’un niveau à l’autre. Aucun retrait d’un autre lecteur ni progrès de verbalisation n’est revendiqué.

## Affichage et reproduction

Le [rendu](../../../../src/games/hdl2/render.mjs) place les prises tenues au-dessus des plaques et des stations. La position sélectionnée garde son point central. Les gestes 11 et 12 montrent quatre pixels jaunes sur le bouton, avec changement de sélection. La démo autonome a été régénérée. Le parcours témoin continu des huit salles vérifie les images et les frontières en 451 commandes. Il est distinct de la partie autonome. Les six contrôles du transport individuel sont passés.

Avec Node 24 depuis ce dossier, `node verify.mjs` vérifie les 48 gestes archivés, leurs commandes, clics, empreintes et conséquences. `node transfer.mjs` exécute uniquement les deux variantes. La relecture de `../rs10y/verify.mjs` retrouve les cinq crédits archivés de HDLE en 404 gestes.

## Contrôles de développement

[Campagne GitHub Actions](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49588158130) sur `c0c07d0ca`. Les 34 jeux protégés et PRSM conservent les 35 empreintes de trajectoire, 244 niveaux et 11 162 gestes. SS10 et SS11 gardent huit crédits en 562 et 325 gestes, PRSM six en 26. Les vingt lots disjoints ont pris 10 min 54 s du premier départ à la dernière fin, avec un pic de vingt et une durée cumulée de 88 min 22 s, installation comprise. En local, `SIC_REUSE_ONLY=1 npm run test:sic-continuity` a consommé 31 parties et démarré zéro partie. Le périmètre ne couvre pas tout le catalogue.
