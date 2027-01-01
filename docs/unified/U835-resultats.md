# U835b · G3 — Un premier effet sans premier crédit

[Protocole](U835-protocole.md) · [Gel de calcul](https://github.com/yannick-fontan-1981/sra-playground/commit/1b32722d0fb6c35c23ec4c98e80ffd7ba0a4c2f6) · [360 parcours et décisions](evidence/U835b-native.json.gz) · [Vérificateur](../../scripts/unified/contrast-results.mjs) · [U834b](U834-matrice.md) · [U833b](U833-resultats.md) · [Registre](distillation/registre.md)

**Le premier silence est levé sur 20/20. Le deuxième test n'améliore pas la résolution.** Sur les 20 cas, sept prévisions initiales se réalisent, neuf départs ont au moins une prévision locale confirmée et quatre ont deux confirmations. Zéro premier crédit sur les 126 niveaux de ces jeux. Même total que U833b, 15 jeux terminés sur 40 et 112 niveaux sur 270, avec 40 gestes de plus. Les 20 autres trajectoires, y compris les décisions, intentions et compteurs, sont identiques au témoin. Les 15 jeux terminés de K10 gardent leur trajectoire complète et leurs deux verdicts de distillation. Le surplus de trois crédits sur K10 vient du seul déblocage U833 sur SS10.

## Neuf bras, mêmes 40 départs

Les trois colonnes de lecture portent seulement sur les vingt ouvertures silencieuses. Un changement hors de la région ou hors de l'axe prédit ne valide pas la prévision. Les 5 confirmations du geste simple incluent une modification du centre arbitraire, seules 4 sont rattachées à une marque. Un geste émis, une prévision correcte et une conséquence décisive sont trois mesures différentes. Chaque bras n'a obtenu aucun crédit sur ces vingt cas.

| Bras | Jeux | Crédits | Gestes | 1er test confirmé sur 20 | Prévisions concordantes | Départs avec concordance | Pic branches | p95 cycle ms | CPU jeu ms |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `model` | 15 | 112 | 3918 | 7 | 13/40 | 9 | 30 | 12.80 | 64925 |
| `prior` | 15 | 112 | 3878 | 0 | 0/0 | 0 | 29 | 12.89 | 65075 |
| `simple` | 15 | 112 | 3898 | 5 | 5/20 | 5 | 29 | 13.21 | 66469 |
| `one` | 15 | 112 | 3898 | 7 | 7/20 | 7 | 30 | 13.21 | 69014 |
| `blind` | 15 | 112 | 3918 | 7 | 14/40 | 9 | 30 | 13.05 | 64064 |
| `nochoice` | 15 | 112 | 3878 | 0 | 0/0 | 0 | 30 | 12.66 | 65406 |
| `nofollow` | 15 | 112 | 3898 | 7 | 7/20 | 7 | 30 | 13.02 | 64173 |
| `direct` | 15 | 112 | 3918 | 7 | 13/40 | 9 | 30 | 13.03 | 67752 |
| `permuted` | 15 | 112 | 3918 | 7 | 13/40 | 9 | 30 | 13.52 | 66865 |

Le témoin `prior` reproduit les commandes et les journaux complets d'U833. Le contrôle sans droit `nochoice` retire le geste après la comparaison et la prévision. `nofollow` fait de même au second choix. Comparaisons strictes des préfixes, budgets entrants, calculs, questions, projets, classement et prévisions au point d'intervention, 20/20 dans les deux cas. L'égalité de coût s'arrête alors. Le calcul direct produit les mêmes décisions et retours hors journal des requêtes de l'atlas sur 40/40. Même trajectoire sous permutation et duplication sur 40/40. Les égalités et les coupures spatiales restent dépendantes du repère.

## Deuxième lecture de chaque silence

Un ✓ signifie que l'effet annoncé a été mesuré dans la région désignée. Les quatre groupes sont les constats hors jeu d'U834. « Positions » désigne l'absence de positions comparables dans le capteur testé, « contenu » l'absence de cible inférée et « liaison » l'absence de liaison qualifiée. `blind` conserve la nouvelle image et le geste déjà testé, retire le choix conditionnel de la question suivante. « Ailleurs » peut aussi être un effet différent de celui testé, sans localisation identifiée.

| Jeu | G0 | Première commande et retour | Seconde commande et retour | Seconde sans verdict | Branches |
|---|---|---|---|---|---:|
| AS66 | sans clic | ↑ ailleurs | ↓ translation ✓ | idem | 6 / 4 |
| CATL | contenu | (10,11) immobile | (16,52) immobile | idem | 21 / 9 |
| CATR | liaison | (26,17) immobile | (27,17) immobile | idem | 17 / 9 |
| CONN | contenu | (12,10) immobile | (12,9) immobile | idem | 22 / 9 |
| DAME | positions | (16,18) immobile | (17,26) immobile | idem | 9 / 9 |
| DICO | positions | (13,26) ailleurs | (13,29) ailleurs | idem | 10 / 9 |
| FITE | sans clic | ↑ immobile | ↓ immobile | idem | 7 / 4 |
| HOLE | positions | ↑ immobile | ↓ immobile | idem | 18 / 12 |
| LOGI | positions | (25,50) zone ✓ | (3,50) zone ✓ | (49,50) ✓ | 9 / 9 |
| LS19 | sans clic | ↑ translation ✓ | ← translation ✓ | ↓ ✓ | 8 / 4 |
| LS20 | sans clic | ↑ translation ✓ | ← ailleurs | ↓ ✓ | 10 / 4 |
| MEMO | positions | (30,29) zone ✓ | (47,22) zone ✓ | (51,22) | 9 / 9 |
| MIND | contenu | (10,46) immobile | (1,54) immobile | idem | 15 / 9 |
| REWI | positions | ← translation ✓ | → translation ✓ | idem | 12 / 10 |
| RLAI | contenu | (12,39) zone ✓ | (21,37) ailleurs | (10,5) | 15 / 9 |
| SC25 | contenu | ↑ immobile | ↓ ailleurs | idem | 30 / 12 |
| SEQN | sans clic | ↑ zone | ↓ ailleurs | idem | 9 / 4 |
| SKBN | sans clic | ↑ translation ✓ | ← immobile | ↓ ✓ | 9 / 4 |
| STCK | positions | (30,24) immobile | (33,20) immobile | idem | 10 / 9 |
| THER | positions | ↑ ailleurs | ↓ translation ✓ | idem | 19 / 12 |

- LS19 et REWI permettent de suivre une marque après deux gestes. REWI ne vérifie que l'aller-retour. LOGI et MEMO présentent deux changements compatibles avec une transformation persistante. Le caractère causal de l'effet et l'utilité au-delà de deux gestes restent ouverts.
- Sur six commandes de suivi modifiées, une confirmation propre au modèle sur MEMO, deux propres au contrôle sur LS20 et SKBN, trois verdicts inchangés. Sur LS20 par exemple, la direction perpendiculaire choisie après le premier succès modifie l'image ailleurs. La direction opposée du contrôle produit le déplacement prévu. Cette perte de prédiction ne démontre pas une perte de connaissance sur la commande testée. Le succès du jeu demeure nul dans les deux cas.
- La limitation la plus immédiate est double. Sur 18/40 commandes l'image reste identique, huit autres donnent seulement un changement ailleurs et une commande change la zone sans le déplacement attendu. Après une observation réussie, le modèle ne dispose ici d'aucun moyen de convertir la variation mesurée en condition à poursuivre. Le deuxième test vient d'une règle fournie. La chaîne de décision n'a pas appris à composer une stratégie.
- Prochaine contre-épreuve. Distinguer les effets sous plusieurs porteurs, retrouver une unité de déplacement ou de transformation, puis chercher une différence qui puisse servir d'objectif. Réutiliser le même mécanisme dans des structures différentes et lui présenter un témoin dont le changement est spontané ou purement indicatif. En attendant, le témoin sans dépense est préférable à score égal.

## Prix et limites des compteurs

Sur les 40 essais du modèle, 3 690 composantes examinées, 26 416 comparaisons de sites, 2 680 liaisons, 1 034 contraintes comptées, 295 pistes formées et soumises. Les 40 domaines ont été tronqués à huit sites, 36 portent au moins une égalité en limite de sélection. Aucun rappel exhaustif revendiqué. Le maximum de la somme des deux pics locaux déclarés est de 42 emplacements, sans inclure le capteur ou le journal. La limite de branches porte sur les calculs concurrents, pas sur les emplacements en mémoire.

- Sur les essais G3, branches médiane 9, p95 21, maximum 30. Préparation chronométrée dans le choix, médiane 0,087 ms, p95 0,427 ms, maximum 0,965 ms. La relecture des marques après le geste appartient à la révision, p95 2,947 ms. Choix complet, p95 10,544 ms. Mesures sous concurrence sur une seule exécution alternée, sans verdict de vitesse.
- Supplément face à U833 à l'échelle des quarante parcours, 368 148 transitions comptables, 335 vérifications, 40 enquêtes et 40 sondes. Les développements et recherches restent à 455 574 et 241. Les lectures antérieures avaient déjà consommé jusqu'à deux enquêtes avant la première commande. Le premier vérificateur imputait le cumul à la commande et a rejeté ces preuves. Corrigé pour comparer les soldes juste avant et après la commande, sans changer de calcul ni de campagne.
- CPU de la boucle de jeu 64 925 ms, 150 092 ms pour les travaux des processus de ce bras incluant contrôles et rejeux, pic cumulé du processus 1 022 040 Kio. Les traitements de révision, les vérifications de l'examinateur et l'exécution native ne sont pas tous inclus dans la préparation.

## Vérification

Node 24, empreinte du bilan `b0bb64eb3017d0cf60ec4356ec9018b95de0a85c72a58c712acf04b6200634b0`. Le premier test unitaire du retrait avait révélé un champ de contrôle dans le projet. Décision du retrait déplacée après la prévision avant le gel. 86 tests passés sur le périmètre annoncé dans le journal.

```sh
node --max-old-space-size=8480 scripts/unified/contrast-results.mjs
node --test tests/unified/common-contrast-inquiry.test.mjs tests/unified/contrast-results.test.mjs
```

Pour une nouvelle collecte, utiliser la commande de départ au gel puis le vérificateur de cette révision dans une copie où le nouveau fichier de sortie est absent. Les durées peuvent varier. Aucun changement de H, F12, U447z, du site ou des droits de lecture. Aucun lancement masqué.
