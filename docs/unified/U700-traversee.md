# U700 · Préserver une possibilité avant de pouvoir la vérifier

[Gel du lecteur](https://github.com/yannick-fontan-1981/sra-playground/commit/36fc1259133e45a33dc792b28fd41087921aeaa2) · [Préfixes](evidence/U700b-address.json.gz) · [Départs libres](evidence/U700c-address.json.gz) · [Protocole](U687-protocole.md).

## Verdict et première rupture

Sur B, 30 départs de développement et 190 niveaux. **Deux jeux et treize niveaux pour le lecteur isolé.** AMZE 6/6 en 34 gestes, ZIPP 6/6 en 101 gestes, CAVA 1/6 en 11 gestes dont quatre au niveau suivant. Les 27 autres départs restent à zéro. Huit menus sans pointage, dix-huit sans relation de mouvement retenue et un arrêt sur plusieurs récepteurs concurrents (SERI). Les résultats des 16 bras portent sur les mêmes 30 départs libres, soit 480 parcours, avec rejeu natif des 1 409 gestes. Chaque lecteur repart sans mémoire après un crédit. Aucun de ces jeux n’est nouveau pour le pilote historique, déjà à 190/190. Le lecteur U693 qui utilise d’autres représentations n’est pas activé ici. On ne peut pas encore sommer leurs résultats en un seul lecteur.

### ZIPP · Protéger avant de mesurer

À la première observation, la méthode d’extraction des mailles, la notion d’enveloppe et l’algorithme de visite sont fournis. Les positions, la relation de contact, l’enveloppe active et le lieu final sont hypothétiques, liés aux pixels courants. Un but possible est d’atteindre le site 8. Un autre est d’épuiser les positions avant cette arrivée. La politique de préservation cherche un chemin compatible avec les deux. Elle choisit **(32,12)**, là où l’atteinte seule choisit **(16,28)**. Le déplacement est vérifié après les deux premiers choix respectifs. Une trace commune reste présente sur les deux positions touchées et absente des témoins non touchés. Après (16,28), le lecteur ne trouve plus de prolongement qui respecte les deux obligations dans son graphe. Cela n’établit pas l’impossibilité d’une récupération dans le vrai jeu.

La protection anticipée seule gagne déjà 6/6. La détection de trace seule reste à 0/6. Ce cas ne prouve donc pas que l’observation d’une trace a appris la finalité. Il montre l’avantage possible de ne pas supprimer une hypothèse trop tôt. Au geste global 9, deux contours ont un pronostic daté. Le premier échoue sur la matière, le deuxième se déplace, libère son point initial et arrive en (14,34). Le premier contour seul s’arrête après un niveau. Le changement utile est la poursuite au geste 10. Les empreintes de choix et les révisions du calcul direct concordent.

### AMZE · Quand la précaution devient une dépense

Les signes orientés suggèrent un ensemble d’arcs. La voie complète voit les départs rétablir un support ordinaire. Elle cesse de chercher l’épuisement et peut réutiliser une suite valide. La protection seule, sans ce constat, s’arrête au troisième niveau avec huit recherches dépensées. Après le geste global 11, le bras complet a encore six recherches. L’atteinte seule gagne les six niveaux. L’interaction protection × révision vaut **13 − 9 − 7 + 7 = +4** sur B. Les quatre niveaux proviennent de la réparation de cette dépense sur AMZE. ZIPP apporte les six niveaux de la protection, son interaction propre vaut zéro. Il faut contrôler si un simple réemploi d’un échec de recherche suffirait.

### CAVA · Première hypothèse manquante

L’orbite est induite à partir de deux offres autour d’un motif. La suite de sept actions atteint le crédit du premier niveau. Au second, geste global 11, le point (51,52) est considéré comme récepteur. Les deux prévisions de déplacement sont démenties, les deux formes restent sur place. Le lecteur exclut la transition locale. Une nouvelle recherche épuise 29 développements sans trouver de trajet dans son graphe. Il reste six recherches. La dépendance qui rendrait l’accès possible n’est pas représentée. La prochaine question porte sur le lien entre une marque du récepteur et d’autres opérations, en distinguant un vrai prérequis d’une ressemblance fortuite.

## Témoins, retraits et coûts

| Lecteur | AMZE | ZIPP | CAVA | Niveaux | Gestes | Déplacements vérifiés / mesurés | Développements | Recherches | Branches max. | p95 total ms | p95 hors capteurs et recherche ms |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Complet | 6 | 6 | 1 | 13 | 146 | 132/133 | 557 | 27 | 12 | 9,578 | 0,709 |
| Direct | 6 | 6 | 1 | 13 | 146 | 132/133 | 557 | 27 | 12 | 8,779 | 0,377 |
| Premier porteur | 6 | 1 | 1 | 8 | 54 | 44/46 | 202 | 18 | 8 | 11,541 | 0,486 |
| Atteinte seule | 6 | 0 | 1 | 7 | 52 | 42/45 | 192 | 12 | 11 | 7,014 | 0,463 |
| Trace seule | 6 | 0 | 1 | 7 | 46 | 38/39 | 187 | 11 | 11 | 10,006 | 0,698 |
| Protection seule | 2 | 6 | 1 | 9 | 123 | 113/114 | 517 | 37 | 11 | 7,826 | 0,416 |
| Ni protection ni trace | 6 | 0 | 1 | 7 | 52 | 42/45 | 192 | 12 | 10 | 8,659 | 0,422 |
| Sans indice de disponibilité | 6 | 6 | 1 | 13 | 146 | 132/133 | 557 | 27 | 12 | 7,159 | 0,524 |
| Sans réutilisation | 5 | 1 | 1 | 7 | 59 | 51/52 | 677 | 66 | 12 | 6,942 | 0,423 |
| Sans symétrie | 6 | 6 | 0 | 12 | 135 | 123/123 | 491 | 24 | 12 | 6,504 | 0,379 |
| Sans direction | 0 | 6 | 1 | 7 | 112 | 104/105 | 445 | 15 | 12 | 7,034 | 0,479 |
| Sans voisinage | 6 | 0 | 1 | 7 | 45 | 37/38 | 178 | 15 | 12 | 7,826 | 0,359 |
| Sans vérification | 0 | 0 | 0 | 0 | 3 | 0/0 | 36 | 4 | 11 | 7,343 | 0,339 |
| Sans certificat de fin | 6 | 0 | 1 | 7 | 46 | 38/39 | 201 | 18 | 13 | 8,683 | 0,628 |
| Local | 1 | 0 | 1 | 2 | 118 | 114/116 | 0 | 0 | 10 | 5,369 | 0,423 |
| Proximité | 3 | 0 | 0 | 3 | 126 | 118/123 | 0 | 0 | 10 | 6,246 | 0,451 |

Le calcul de proximité préfère un lieu neuf puis une distance plus faible. Les mouvements locaux utilisent les mêmes positions et les mêmes contrôles. Aucun des deux lecteurs locaux ne finit de jeu. La suppression du certificat de fin ou de l’identification empêche un engagement par construction. Les résultats de ces suppressions mesurent la dépendance à ces vérifications. Ils ne prouvent pas un avantage de l’indexation dans l’atlas.

Quatre formes de l’atlas sur 900 interviennent dans les appels des 146 gestes exécutés. `world.motion.drift` 180 applications, `reasoning.revision.disprove` 133, `reasoning.abduction.difference` 126 et `world.goal.finish` 95. Les contours et les hypothèses de but viennent du couplage entre les capteurs, ces calculs et la planification. Le calcul direct fournit exactement les mêmes pronostics de déplacement, choix, états de couverture et trajectoires que l’atlas. La contribution démontrée porte sur les inférences communes.

Sur le traitement complet, 174 occasions y compris les abstentions. Temps du lecteur en millisecondes, médiane / p95 / maximum. Ensemble 3,686 / 9,578 / 66,548. Capteurs et construction des espaces 3,426 / 9,028 / 34,100. Recherche 0,053 / 0,208 / 1,436. Reste 0,238 / 0,709 / 31,012. CPU des boucles de jeu incluant l’environnement 2,549 s contre 2,078 s en direct. Maximum résident de processus observé 540 948 Kio, incluant les autres bras du même processus. Trois processus, ordre des conditions tournant, un passage. Ni le coût à froid par jeu ni le maximum n’est un benchmark de vitesse. Les contrôles de trajectoire ne mesurent pas la totalité des opérations élémentaires du calculateur de chemins.

## Préfixes fixes et périmètre réel

Sur 2 910 gestes imposés hors hôte et 190 niveaux, 183 choix proposés dont 164 identiques au geste extérieur. 182 prévisions sur la commande réellement reçue, 167 avec mesure et 165 déplacements confirmés. AMZE 28/28, ZIPP 95/95. CAVA 42/44, les commandes 40 et 73 sont les deux démentis. L’unique proposition sur SERI ne donne aucune mesure du déplacement. Les commandes ne sont pas des décisions autonomes dans cette partie. Une proposition écartée n’est pas une expérience réalisée.

Le mécanisme conserve des limites importantes. Les relations de symétrie, d’orientation et de contact sont prévues. Il ne fabrique pas de primitive de déplacement. Sa première sélection de cadre repose sur un classement fourni. La marque commune est un indice de couverture, sans preuve de nécessité ou de suffisance à elle seule. La protection initiale est une stratégie programmée. L’acquisition de cette stratégie dans une autre famille reste à tester. Aucun succès sur réserve indépendante et aucune qualification du pilote.

## Reproduire

Consulter le gel U700a pour générer de nouvelles données dans un arbre propre disposant du banc natif. La vérification des archives fonctionne sans lancer de jeu. Les empreintes des décisions et commandes, la séparation des bras et l’identité des parcours face au direct sont contrôlées.

```sh
node --test tests/unified/address-reader.test.mjs
node scripts/unified/address-study.mjs docs/unified/evidence/U700b-address.json.gz passive check
node scripts/unified/address-study.mjs docs/unified/evidence/U700c-address.json.gz active check
```

```sh
node scripts/unified/allowed-observations.mjs ../observations
node --max-old-space-size=2048 scripts/unified/address-study.mjs ../lecteur passive 0 1 ../observations
node --max-old-space-size=2048 scripts/unified/address-study.mjs ../lecteur active 0 1
node scripts/unified/address-study.mjs ../lecteur passive collect ../fixe.json.gz
node scripts/unified/address-study.mjs ../lecteur active collect ../libre.json.gz
```
