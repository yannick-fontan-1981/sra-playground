# HID-12 · Rôles et intentions concurrentes

**195 niveaux franchis sur 923, contre 185 pour HID-11.** Le pilote GSA termine désormais 20 jeux sur 137, contre 19 auparavant. Le nombre de jeux à zéro passe de 81 à 78. Les 134 autres parcours conservent exactement les mêmes commandes et les mêmes empreintes des retours du moteur.

| Jeu | HID-11 | HID-12 | Acquis testé | Première limite |
| --- | ---: | ---: | --- | --- |
| FT09 | 0/6 | **6/6** | Déduire une convention locale et la réutiliser | Jeu terminé en 75 gestes |
| SS02 | 0/8 | **3/8** | Distinguer charges, passages et dalles | N4 |
| FOGW | 0/6 | **1/6** | Distinguer mobile contrôlé et mouvement indépendant | N2 |

Le passage complet exécute 9 423 gestes contre 9 214 à réglages identiques. Il atteint 312 niveaux distincts. Les 923 niveaux sont le total du panel. Un échec met fin au parcours du jeu. CAVA reste à 6/6 en 83 gestes.

## Ce que le pilote construit

**FT09 · Exemple, instruction ou simple indicateur.** Pour chaque motif miniature, le pilote cherche une correspondance entre ses cases et les voisins qui l’entourent. Il compare huit orientations et vérifie si les symboles prédisent une égalité ou une différence avec la couleur centrale. Au premier niveau, trois exemples complets soutiennent une seule orientation. Le pilote agit alors sur les voisins du motif incomplet. Il ne mémorise la convention qu’après le crédit natif.

Il réapplique cette convention aux grilles suivantes, combine les contraintes qui se recouvrent et réexamine les couleurs après chaque clic. Au niveau 4, une case peut demander plusieurs clics. Au niveau 5, certaines cases modifient leurs voisines. Au niveau 6, il ordonne les modifications selon la position de la marque sur le bord. Le résultat est de **4, 7, 14, 16, 21 et 13 gestes**, soit 75 gestes. Pour les trois derniers niveaux, la liste initiale de cases à corriger ne prédit pas tous les clics nécessaires.

**SS02 · Obstacle fixe ou charge déplaçable.** Le pilote repère une grille, un mobile, une destination et des éléments dont la forme suggère plusieurs emplois. Il cherche d’abord un trajet si les obstacles sont fixes. Si cette lecture ne donne aucun trajet, il explore des états comprenant la position du mobile, les charges déplacées et les passages créés. Une charge qui sert à franchir une coupure ne peut plus servir à maintenir une dalle. Le pilote vérifie le déplacement du mobile et la modification du lieu de réception après chaque poussée. Les trois premiers plans aboutissent en **24, 27 et 39 gestes**. Au niveau 4, la recherche bornée ne fournit plus de plan et le reste du pilote épuise les 96 gestes disponibles.

**FOGW · Quel objet obéit à la commande ?** Deux lectures sont compatibles avec le premier geste. La marque peut être contrôlée ou avancer indépendamment pendant que le contour est contrôlé. Le pilote envisage deux trajets. Il peut diriger la marque droit vers la sortie ou déplacer le contour pour intercepter la marque juste avant la sortie. Les deux lectures divergent au geste 5, alors que la marque est masquée. Au geste 7, sa réapparition à la position prédite étaye un mouvement indépendant. La rencontre a lieu au geste 8 et le niveau est franchi au geste 9. Au niveau 2, le quatrième retour contredit la position attendue du contour. Le pilote abandonne cette hypothèse et ne trouve pas d’autre solution.

### Ce que mesurent les prévisions

Sur les trois parcours, **178 décisions** relèvent de HID-12. Le moteur crédite dix fins de niveau. Parmi les autres retours, 167 satisfont le contrôle local et un le contredit. La vérification locale porte selon le cas sur la couleur modifiée, le déplacement observé ou la présence des repères. Elle n’établit pas la vérité de toute l’interprétation.

Pour sept des dix niveaux gagnés, la séquence annoncée dès la première image coïncide exactement avec les commandes et la fin effective du niveau. Cela comprend les trois premiers niveaux de FT09, les trois de SS02 et le premier de FOGW. Cette concordance est mesurée après coup. Elle ne signifie pas que le pilote avait simulé chaque pixel futur.

## Jusqu’où ces acquis se transfèrent-ils ?

La relecture du premier geste sur les **81 jeux bloqués** distingue trois cas.

| Observation à l’ouverture | Jeux | Conséquence |
| --- | ---: | --- |
| Une proposition HID-12 est retenue | 3 | FT09, SS02 et FOGW progressent |
| Des charges et une destination sont reconnues | 3 | SS03, SS04 et SS05 restent sans trajet dans le modèle et le budget de recherche |
| Aucune des trois nouvelles lectures retenue | 75 | Les mécanismes antérieurs restent seuls à décider |

Les rôles envisagés pour SS03 à SS05 restent à confirmer expérimentalement. Aucun gain de niveau ne peut leur être attribué. Parmi les 81 jeux, chaque mécanisme ne débloque encore qu’un seul jeu. Le transfert le plus net est celui d’une règle visuelle d’un niveau à l’autre de FT09.

### Comparaisons appariées

| Variante | Niveaux | Interprétation |
| --- | ---: | --- |
| HID-11 reproduit | 185 | Témoin du panel historique |
| HID-12 complet | 195 | Gain de dix niveaux sur trois jeux |
| Obstacles fixes et marque dirigée tout droit | 191 | Les trois gains de SS02 et celui de FOGW disparaissent |
| Sans rappel de la convention entre niveaux | 190 | Seul FT09 recule, de six niveaux à un |
| Exclusion de la collection, sans HID-12 | 184 | Référence pour la ligne suivante |
| Même exclusion avec HID-12 | 194 | Gain de dix niveaux dans la comparaison appariée |

Le premier contrôle retire deux mécanismes ensemble. Le second retire uniquement la mémoire de la convention des motifs. L’exclusion remplace les connaissances distillées HID-08 et HID-09 par celles issues des autres collections. Elle change les parcours de POLA et SELE et coûte un niveau sur SELE dans les deux variantes. Cette différence précède HID-12. Les trois jeux bénéficiaires conservent le même parcours avec ou sans cette exclusion.

### Résistance aux transformations visuelles

| Transformation | FT09 | SS02 | FOGW | Niveaux conservés |
| --- | ---: | ---: | ---: | ---: |
| Grille native | 6 | 3 | 1 | 10 |
| Permutation de la palette | 6 | 3 | 1 | 10 |
| Miroir horizontal | 6 | 3 | 0 | 9 |
| Échange des axes | 6 | 3 | 1 | 10 |

Ces neuf essais supplémentaires font jouer le pilote depuis le premier niveau sur la grille transformée. Les commandes sont ramenées dans le repère du moteur, y compris les clics. Les 289 gestes sont identiques en cas de permutation des couleurs. Les transformations spatiales peuvent modifier l’ordre des gestes sans modifier le score.

En miroir, FOGW ne produit aucune intention d’interception. Après réflexion, la marque de largeur trois est décalée d’un pixel par rapport à la grille de pas quatre. Le test de divisibilité écarte la scène avant le premier geste. Le résultat indiqué conserve cette limite de la version évaluée.

## Protocole et portée

- [Campagne GitHub Actions](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/51431498737) sur le [pilote 51158f609](https://github.com/yannick-fontan-1981/sra-playground/commit/51158f609aa3d4a1d6e29101b89bb55a37bca2a5). Les 24 lots des 81 jeux bloqués sont terminés avant le début des 144 lots du catalogue. Les 81 parcours sont identiques dans les deux passages. Les 137 parcours du témoin reproduisent les empreintes HID-11.
- Campagne de 9 min 19 s avec 20 tâches simultanées au maximum. 903 reçus pour les 81 essais initiaux et six passages sur 137 jeux. Le panel HID-11 est conservé pour la comparaison. HDDM, arrivé après sa définition, en est exclu.
- Une graine par jeu, mêmes observations initiales et budgets, départ au niveau 1. Le processus de décision reçoit des images et des commandes publiques sous une identité anonyme. Aucune décision de Codex, d’oracle ou du pilote SIC pendant les essais. Chaque reçu est contrôlé pour le mode GSA seul, l’absence d’autorité externe et le nombre de travailleurs. Les modèles GSA déjà distillés et les dépendances techniques communes restent présents.
- Les mécanismes ont été conçus à partir d’images publiques et de gestes exploratoires sur des jeux bloqués avant de figer le pilote. Le code propose des rôles dans trois familles de scènes définies par programmation. Il ne contient ni identifiant de jeu ni solution enregistrée. Les résultats ne mesurent pas une induction générale sur des jeux jamais observés.
- L’explorateur montre les intentions et les hypothèses sous forme de libellés français associés aux catégories du journal. Les positions, commandes, images, prévisions et verdicts proviennent des reçus et du rejeu natif. Les formulations françaises ne sont pas composées par le moteur.

## Reproduire le bilan

[Résultats par jeu](results.json) · [Reçus de la campagne](runs.tar.gz) · [Premiers gestes des 81 jeux](openings.json.gz) · [Contrôles visuels](views.json) · [Reçus des transformations](views.tar.gz) · [Code de décision](../../../src/gsa/role-competition.mjs)

Depuis la racine du dépôt, avec Node 24, relire les archives, comparer les deux JSON régénérés avec les fichiers versionnés, puis produire l’explorateur hors ligne et le CSV.

```sh
mkdir audit-runs audit-views
tar -xzf docs/hid/HID-12/runs.tar.gz -C audit-runs
tar -xzf docs/hid/HID-12/views.tar.gz -C audit-views
node scripts/hid/competition-report.mjs audit-runs audit-runs/results.json
node scripts/hid/competition-robustness.mjs audit-runs audit-views audit-views/views.json
node scripts/hid/competition-view.mjs outputs
```

Les deux suites locales totalisent 48 tests GSA et 53 tests HID réussis. Les deux rapports JSON ont été reproduits à l’identique après extraction des archives. Le vérificateur a rejeté un reçu témoin volontairement altéré.

Pour contrôler les images avec le moteur natif, utiliser les ressources de la version évaluée et les scripts de ce bilan. Le rejeu ne participe à aucune décision de la campagne.

```sh
node scripts/prepare-python.mjs
node scripts/hid/competition-openings.mjs audit-runs audit-runs/openings.json.gz
node scripts/hid/competition-replay.mjs audit-runs audit-grids full
node scripts/hid/competition-replay.mjs audit-views audit-grids views
node --test tests/gsa-role-competition.test.mjs
```
