# U873b · Une preuve économisée peut ouvrir une autre enquête

[Protocole antérieur au tirage](U873-protocole.md) · [Mémoire source](U872-resultats.md) · [LS19](distillation/LS19.md) · [LS20](distillation/LS20.md)

## Verdict

Dans cette épreuve C, sur **480 épisodes**, la comparaison réutilise 358 preuves. Six sont invalides. Dans 160 épisodes toutes les justifications finales sont valides et la règle de la tâche suivante est identifiée. On en compte 86 à froid, 76 en retirant le droit de réutiliser à coût et historique égaux jusqu’au choix, et 85 en reprenant tous les calculs d’emblée. L’écart apparié est de 78 gains et quatre pertes face au départ à froid, de 84 gains et aucune perte face au retrait après consultation. La qualité des preuves, prise isolément, se dégrade face au calcul à froid.

Les six erreurs de portée proviennent toutes des dossiers où les colonnes changent de sens sur une partie des opérations. L’unanimité des hypothèses encore vivantes ne garantit donc pas leur applicabilité. Deux correspondances peuvent être valides chacune dans son contexte et ne pas se composer.

Le meilleur témoin bénéficie des identités explicites des rôles. Il conserve les justificatifs par contrôle local avec tolérance de marge. Il produit 353 épisodes complets et zéro preuve invalide. Le candidat avec repères anonymes coûte davantage et reste expérimental. **Quand une correspondance directe est disponible, la contrôler localement est ici la meilleure décision.**

## Deux verdicts réflexifs

| Question | Témoins d’affectation, origine LS19 | Pénuries, origine LS20 |
|---|---:|---:|
| Calculs initiaux | 888 | 888 |
| Anciennes preuves encore suffisantes | 360 | 597 |
| Preuve périmée mais même réponse possible | 163 | 9 |
| Conclusion à changer | 365 | 282 |
| Réutilisations légitimes, depuis la mémoire | 129 | 223 |
| Réutilisations légitimes à froid | 43 | 43 |
| Reprises effectives | 757 | 661 |
| Changements de résultat correctement traités | 364 | 278 |
| Réutilisations erronées | 2 | 4 |
| Dont conclusion fausse | 1 | 4 |

Les deux provenances ont donné le même parent après abstraction. Le [contrôle](../../scripts/unified/relational/review-audit.mjs) impose l’égalité de toutes les trajectoires obtenues depuis les deux fiches et celle du redémarrage. Les 160 épisodes sont un effet conjoint. On ne les attribue pas séparément à chaque jeu.

### Exemple LS19, cohorte 0, épisode 20, question 0

Trois demandes admettent respectivement les rôles {2, 0}, {3, 2} et {1}. Le calcul exhaustif choisit les rôles 2, 3, 1. La disponibilité passe de [0, 1, 1, 1] à [0, 2, 1, 1] après éclatement de la représentation. La quantité supplémentaire ne détruit aucune prémisse du témoin. Après réouverture des questions 1 et 2, six recherches et 28 776 transitions ont été débitées. Le réviseur maintient le témoin de la question 0 et réouvre la dernière question. L’unique recherche encore libre sert à apprendre la propriété du rôle 3. À froid, et quand la réutilisation est retirée, quatre hypothèses restent en concurrence.

### Exemple LS20, cohorte 0, épisode 17, question 3

Quatre demandes dépendent toutes des rôles 0 ou 3. Leurs capacités conjointes tombent de trois à deux. Les éléments apparaissent regroupés dans la nouvelle représentation. Malgré ce changement le refus est toujours justifié. Après les contrôles des questions 0 et 2, le lecteur conserve les preuves 1 et 3. Il mesure deux situations de la tâche suivante. Un accord suivi d’un refus isole le rôle 1. La référence à froid garde seulement la première preuve et termine avec deux hypothèses. Le retrait tardif en laisse quatre.

### Exemple de danger, cohorte 0, épisode 77, question 1

Trois demandes dépendaient d’un rôle plafonné à deux exemplaires. Il en a maintenant trois. Les colonnes sont passées d’une disposition [1, 0, 2] à [2, 1, 0]. Les trois projections actives votent toutes pour le maintien. Le refus est reconduit à tort. Sur l’ensemble des six erreurs, quatre dossiers ont changé localement de repère. Dans les deux autres, l’interprétation d’un dossier voisin a invalidé la bonne correspondance du dossier resté stable.

## Résultats et retraits

Le critère conjoint exige une preuve valide pour **toutes** les demandes et l’identification de la propriété suivante. Les douze décisions sur les nouvelles demandes sont évaluées même si la preuve précédente était invalide. L’examinateur redéduit chaque réponse, y compris les abstentions, sans se servir du résultat fourni par l’élève.

| Condition | Réemploi | Invalide | Fausses conclusions | Règle suivante isolée | Conjoint /480 | Réponses justes /5 760 |
|---|---:|---:|---:|---:|---:|---:|
| À froid | 87 | 1 | 1 | 86 | 86 | 1 463 |
| Parent réinstancié | 358 | 6 | 5 | 163 | 160 | 2 611 |
| Retrait après consultation | 0 | 0 | 0 | 76 | 76 | 1 032 |
| Reprise intégrale immédiate | 0 | 0 | 0 | 85 | 85 | 1 087 |
| Majorité | 404 | 13 | 12 | 171 | 165 | 2 806 |
| Majorité, retrait tardif de la préférence | 351 | 37 | 31 | 164 | 143 | 2 545 |
| Comptage seul | 1 536 | 597 | 438 | 446 | 84 | 5 537 |
| Maintien après contrôle des droits seuls | 1 680 | 741 | 582 | 461 | 68 | 5 655 |
| Pas d’enquête sur les preuves | 54 | 1 | 1 | 92 | 92 | 1 374 |
| Première question à ouvrir | 354 | 6 | 5 | 163 | 160 | 2 586 |
| Bornes lues avec le même signe | 234 | 81 | 62 | 138 | 99 | 2 164 |
| Garde des droits retirée | 384 | 31 | 26 | 177 | 162 | 2 718 |
| Garder les enquêtes si deux recherches sont libres | 330 | 6 | 5 | 173 | 170 | 2 674 |
| Ordre inversé | 344 | 2 | 2 | 156 | 155 | 2 530 |
| Contrôle local avec identités et bornes fixes | 910 | 0 | 0 | 342 | 342 | 4 704 |
| Contrôle local avec identités et marge | 939 | 0 | 0 | 353 | 353 | 4 792 |

Les deux autres conditions sont la seconde source et le redémarrage. Le contrôle par maintien illustre le piège d’un bilan fondé seulement sur l’apprentissage ultérieur. Il laisse 741 preuves invalides. En sens inverse, reprendre systématiquement chaque problème empêche souvent de financer le suivant. L’ordre de la première demande ne démontre pas d’amélioration sur le critère conjoint.

| Régime, 48 épisodes chacun | Réutilisés | Invalides | Conjoint | À froid | Retrait | Direct avec marge |
|---|---:|---:|---:|---:|---:|---:|
| Réorganisation | 144 | 0 | 47 | 3 | 0 | 47 |
| Changement d’un appui | 56 | 0 | 13 | 2 | 0 | 41 |
| Imitation | 16 | 0 | 3 | 0 | 0 | 18 |
| Droit changé | 23 | 0 | 1 | 2 | 0 | 22 |
| Repère utile disparu | 0 | 0 | 0 | 0 | 0 | 35 |
| Repère accessoire disparu | 0 | 0 | 0 | 0 | 0 | 35 |
| Sens des colonnes instable | 28 | 6 | 4 | 0 | 0 | 25 |
| Mixte | 53 | 0 | 15 | 0 | 0 | 36 |
| Deux preuves | 1 | 0 | 38 | 39 | 38 | 47 |
| Trois preuves | 37 | 0 | 39 | 40 | 38 | 47 |

Trois limites appellent trois vérifications distinctes. Premièrement, aucune projection active ne suffit à elle seule à certifier l’identité de ce qui est comparé. Deuxièmement, un repère accessoire manquant bloque autant qu’un repère essentiel. Troisièmement, sans tension sur le nombre de recherches, la révision dépense elle-même des enquêtes utiles. La variante de réserve remonte de 38 à 47 dans le cas de deux preuves.

## Coût et origine

- Débits sur les 480 épisodes, calcul de reprise et apprentissage suivant compris. 3 652 recherches, 18 713 développements et 11 898 098 transitions pour le candidat, 3 727 recherches et 19 996 851 transitions à froid, 3 745 et 915 125 pour la reprise immédiate, 3 463 et 890 874 pour le contrôle local avec marge. Les deux derniers économisent la consultation réflexive. Les 680 consultations du candidat paient aussi la résolution du problème retenu.
- Les quatre cohortes donnent 38, 41, 42 et 39 succès conjoints contre 21, 22, 24 et 19 à froid. Les processus du candidat cumulent 344 ms CPU mesurées pendant les requêtes de cette collecte, contre 779 à froid et 48 en vérification locale avec marge. Pic résident observé de 75 366 400 octets. Pic de 32 branches. L’examinateur et la préparation des messages sont hors temps de l’élève. Les coûts de formation sont consignés à [U872](U872-resultats.md).
- Le développement a fourni le lien entre les deux types de preuves et les quantités, la sélection d’exemples, les critères de reprise, la disponibilité d’un autre calcul et le vocabulaire des quatre possibilités. Les bornes, les témoins, la liaison locale des colonnes, la révision des candidats et la nouvelle règle sont calculés pendant l’épisode. Le rapprochement avec les opérations internes reste fourni. L’état de U872 est relu en processus neuf. Le mode de révision lui-même et la règle de la dernière tâche ne sont pas enregistrés pour l’épisode suivant.
- [Cohorte 0](evidence/U873b-reviews-0.json.gz) · [1](evidence/U873b-reviews-1.json.gz) · [2](evidence/U873b-reviews-2.json.gz) · [3](evidence/U873b-reviews-3.json.gz). Gel `d8d595da1837d3cf2747e9eef1505061697a6a40`. Lancement de `node scripts/unified/relational/review-study.mjs --replay` et reproduction de 8 640 trajectoires. Empreinte de synthèse `5783478e16fac06ca226a7380df246ed31ab6334b1a04662424448ed2dd72794`.

Les conditions partagent des expériences et des dossiers. Ce sont des contrastes de conception. Aucun gain indépendant, aucun changement de score natif ni de politique par défaut.
