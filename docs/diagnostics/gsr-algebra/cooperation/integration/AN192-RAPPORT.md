# AN169–AN192 · De la relation perçue au détour

**146 niveaux gagnés sur 923, soit deux de plus qu’AN168b, sans perte.** Le nouveau classement de trajets suffit à expliquer les deux réussites sur ces observations. L’arbre l’a bien déclenché, mais son avantage sur la même stratégie appliquée systématiquement reste à démontrer.

[Campagne native](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50831102087) · [Code évalué](https://github.com/yannick-fontan-1981/sra-playground/commit/0117487cfdf8907cc34f5f1c479561feb8d199f4) · [137 jeux](AN192-games.csv) · [923 niveaux](AN192-levels.csv) · [443 capacités](AN192-capabilities.csv) · [28 cohérences](AN192-coherences.csv) · [Échos et divergences](AN192-pairs.json)

## Expérience

Chaque jeu commence à L1, avec les mêmes graines, familles, entrées publiques et budgets pour les trois variantes. Le pilote GSA prend toutes les décisions. Les composants communs d’observation et d’exécution restent partagés avec SIC. Aucun parcours de solution fourni au pilote. Les commandes, stratégies et retours du témoin reproduisent la campagne AN168b. Le plan de 72 lots a pris 344 secondes sur GitHub. Les temps cumulés du moteur dépendent du matériel et de la longueur des parties.

| 137 jeux par variante | Niveaux tentés | Gagnés | Actions | Temps moteur cumulé |
|---|---:|---:|---:|---:|
| AN168b rejoué | 266 | 144 | 8 612 | 448,6 s |
| Perception élargie et enquête locale, nouveaux votes neutralisés | 266 | 144 | 8 612 | 448,9 s |
| Même version avec arbitrage de l’arbre | 268 | 146 | 8 732 | 464,9 s |

46 jeux comptent au moins un crédit et 15 sont terminés. 122 niveaux arrêtés, 655 hors d’atteinte depuis L1. SS14 L1 reste le seul crédit au-delà de la référence SIC du banc. Les deux gains sont nouveaux pour cette série GSA. Il reste 777 niveaux à gagner.

## Deux détours utiles

| Niveau | Interprétations | Plus long intervalle prévu au début, local → actif | Première commande différente | Résultat local → actif |
|---|---:|---:|---:|---|
| LS19 L3 | 2 | 16 → 12 | 2 | arrêt à 51 → crédit en 42 |
| LS20 L3 | 3 | 27 → 19 | 12 | arrêt à 50 → crédit en 49 |

Sur LS19, le premier itinéraire retenu coûte 30 gestes contre 26 pour le témoin. La cible ressemble à un motif distant. Le moteur passe d’abord par une marque encadrée, y revient pour faire varier la couleur, puis essaie une autre marque qui modifie le motif. Les changements distants de forme sont relevés aux gestes 27 et 29. Crédit au geste 42. Sur LS20, un déplacement inattendu entraîne une révision au geste 8. L’itinéraire proposé au geste 9 change la commande au geste 12. Les deux niveaux 4 restent ouverts.

**Contrôle décisif.** En neutralisant les échos supplémentaires et en imposant la stratégie d’espacement lorsque la géométrie le permet, les 156 et 161 gestes depuis L1 ainsi que les états observés et crédits sont identiques au pilote actif, L4 compris. [Contrôle indépendant](AN192-control.json). Le témoin local sans cette règle échoue deux fois. Le bénéfice de choisir quand appliquer la règle est donc encore inconnu. Les deux cas appartiennent à la même famille et ont été examinés durant le développement.

Sur 266 niveaux comparables, neuf premières commandes divergent à préfixe égal. Les sept autres divergences concernent des sondes sur STCK, CONN, GARE, GLOB, DICO, CAVA et RECR. Aucun crédit supplémentaire et aucune amélioration immédiate du nombre de réponses locales. Les 27 trajectoires de ces neuf jeux ont été relues sur le moteur natif.

## Portée du raisonnement

- **Présomption de sens.** Sur 8 732 décisions, 767 439 apparitions de composantes, dont 761 894 encore inexpliquées et 188 401 sans sonde directe disponible. Ces nombres incluent les répétitions. Le pilote a posé 53 choix explicites de sondes de rôle. Il a exécuté 123 gestes appartenant à un trajet prévu d’au moins trois étapes, contre 90 chez le témoin local.
- **Échos.** 974 enregistrements agrégés de départ. Au moins un rapprochement sur 8 667 décisions réparties sur les 137 jeux. Sur 3 833 gestes dans 132 jeux, la commande exécutée partage effectivement une branche avec un précédent. 141 chemins observés avec un vote non nul et non suspendu, 21 types de cohérences associés. La correspondance avec une branche ne prouve aucune influence sur l’action.
- **Prédiction.** 5 451 accords sur 5 992 verdicts tranchés (91,0 %), contre 4 808 en prédisant toujours un appui (80,2 %). 3 647 autres prévisions ont un retour ambigu ou absent. Une même action peut avoir plusieurs tests corrélés. La cible est le verdict observable des tests de cohérence. La prévision antérieure de simple changement d’image reste derrière la persistance du dernier effet (2 910 contre 2 936 sur 3 485).
- **Cohérences.** 28 déclenchées, 26 associées au moins une fois à un geste exécuté, 25 avec un verdict actif. C12 attend une phase sans commande d’attente (152 décisions sans contrôle, 14 appuis et 40 objections passifs). C25 demande un relâchement sans commande correspondante (48 décisions, 42 objections passives). C18 a deux décisions de test sans compensation mesurable. Ces trois lacunes restent ouvertes. Les compteurs passifs portent sur des témoins individuels.
- **Catalogue.** 55 capacités appelées, dont 41 sur le chemin de décision, 3 en prévision et 11 en retour. Les 55 autres détectées par signature seule et les 333 sans appel restent hors de ce total. Le banc mesure des appels et ne démontre pas leur nécessité individuelle. Aucun élargissement de ce total face à AN168b.
- **Vérification.** 121 tests réussis, TypeScript sans erreur, continuité sur 35 journaux historiques, vérification hors ligne d’AN168b et AN192, recomptage indépendant des votes hors famille. Les traces natives et les contrôles géométriques sont archivés séparément.

## Ce que l'agent apprend et ce que nous avons fourni

| Lots | Mécanisme et contrôle |
|---|---|
| AN169–171 | Réutiliser les observations d’AN168b. Relier les questions dont le premier argument désigne le même élément. Retirer toute la famille du jeu courant avant l’agrégation. |
| AN172–174 | Construire l’arbre relation → cohérence → autres règles sur le même élément → modalité → effet précédent. Chercher la branche applicable la plus profonde. Réviser localement un avis contredit. |
| AN175–177 | Conserver la présomption de sens de chaque masque visible. Distinguer les objets directement sondables et ceux observés à distance. Réordonner les sondes admissibles par écho des branches. |
| AN178–180 | Relier la préparation, l’enchaînement et la composition. Comparer des trajets vers la cible par quatre contacts intermédiaires au maximum. Garder les contraintes de coût et la priorité des procédures protégées. |
| AN181–183 | Devant plusieurs cibles ou corps possibles, rechercher une correspondance avec un motif distant et un corps en deux parties. S’abstenir si ce rapprochement ne tranche pas. Différencier les rôles possibles des marques internes, composées et encadrées. |
| AN184–186 | Comparer séparément couleur et forme du motif. Réessayer un contact si l’affichage change sans atteindre la valeur attendue, avec détection des cycles et contrôle du budget. Auditer les contrôles absents et les effets indécidables. |
| AN187–189 | Comparer trois pilotes sur 137 jeux depuis L1. Distinguer le premier plan qui change et la première commande différente sur le même état. Rejouer les gains et neutraliser séparément la consultation de l’arbre. |
| AN190–192 | Recompter les votes depuis les sources, mesurer les verdicts, publier les reçus, le tableau de bord et les limites. |

**Lecture d’un écho.** Les feuilles contiennent des comptages de tests, sans nom de jeu, position ou commande à rejouer. Une famille contribue par le signe du solde appuis moins objections, indépendamment de sa taille. L’avis sur une sonde vaut (familles favorables − défavorables) / (familles favorables + défavorables + 2). Une contradiction locale suspend ce nœud. Ce score s’ajoute au classement AN168b. Les masques sans action conservent une prévision de persistance. La mémoire du niveau est réinitialisée au suivant. La partie inter-jeux est figée avant l’évaluation.

**Du clic au déplacement.** Quand un même intermédiaire apparaît dans C07, C21 et C28, l’arbre peut remonter de la touche au préfixe commun avec un clic. Ici la seule famille extérieure favorable est celle de HOLE, avec 28 appuis C28. LS19 et LS20 partagent la famille exclue. L’appui indique qu’une préparation peut servir. La règle de prudence qui en découle est écrite à la main. Elle minimise, après les critères de diversité et de complexité, la plus longue portion sans marque isolée. Ces marques pourraient renouveler une ressource. Leur fonction réelle reste à établir. Le calcul porte sur le trajet envisagé avant les essais supplémentaires.

**Portée.** La hiérarchie, les catégories de marques et la stratégie d’espacement sont programmées. Les votes, les correspondances et les itinéraires proviennent des observations. L’arbre ne déduit pas une loi causale générale à partir d’une réussite. Il n’invente pas encore une chaîne de rôles arbitraire. La présomption de sens ouvre une question, même si l’objet est décoratif. Elle ne justifie pas un détour irréalisable. Les bornes du lecteur élargi sont cinq cibles candidates et dix stations par interprétation. Le choix d’une hypothèse visuelle unique peut se tromper.

## Reproduction hors ligne et reprise

Depuis la racine du dépôt sous Node 24, avec les archives Git de cette branche, le vérificateur régénère les deux banques, les comparaisons, les tableaux et le contrôle géométrique.

```powershell
$lab='docs/diagnostics/gsr-algebra/cooperation/integration'
node --test "$lab/an192.test.mjs" "$lab/an168.test.mjs"
node "$lab/an96-verify.mjs" AN192
node "$lab/an96-view.mjs" AN192.html AN192
node "$lab/i1-evidence.mjs" unpack "$env:TEMP/an192-check" "$lab/AN192-native.br"
foreach($code in 'LS19','LS20'){node "$lab/an-replay.mjs" "$env:TEMP/an192-check" $code AN192 active observe base}
```

Les deux relectures supplémentaires de `AN192-geometry.br` utilisent le même pilote actif depuis L1 et `NODE_OPTIONS=--import=./docs/diagnostics/gsr-algebra/cooperation/integration/an192-geometry.mjs` uniquement dans le processus de diagnostic. Le contrôle conserve l’analogie antérieure AN168b. Il neutralise les nouveaux votes, puis applique systématiquement l’espacement sur les trajets admissibles. Les deux jeux ont servi au développement. Cette vérification ciblée mesure la nécessité du mécanisme sur ces cas et ne valide aucune généralisation hors échantillon.

**Prochaine étape proposée.** Sur `feat/gsa-world-models`, relire AGENTS.md et AN192-RAPPORT.md. Comparer sur 137 jeux l'espacement systématique et le déclenchement appris, avec des tâches où le détour est inutile ou coûteux. Apprendre la relation entre une intervention, une modification à distance et la réduction d’un écart au but. Chercher des donneurs indépendants et des exemples négatifs. Distinguer identité incertaine (C18) et intervention absente (C12 et C25). Préserver les témoins, les budgets et les travaux tiers. Aucune décision SIC, aucune fusion sur main, aucun déploiement.
