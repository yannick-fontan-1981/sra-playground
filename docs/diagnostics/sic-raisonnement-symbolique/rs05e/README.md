# RS-05E · Quand faut-il dépenser une charge pour apprendre ?

## Résultat

Avec le même modèle des effets et la même information initiale, anticiper les décisions possibles après le retour améliore le taux de réussite sur les deux jeux. Le test porte sur la valeur de la bifurcation anticipée. Il ne sépare pas la contribution individuelle de la BCA et d’Inner Voice.

| Série de 320 essais | Progrès immédiat | Exploration prioritaire | Plan fixe recalculé | Arbitrage | Gestes sur succès communs, arbitrage / fixe |
| --- | ---: | ---: | ---: | ---: | ---: |
| [Les Relais](RLAI-comparaison.json) | 257 | 251 | 298 | 320 | 837 / 845 |
| [La Réserve, rendu initial](RSRV-original.json) | 203 | 198 | 232 | 256 | 701 / 706 |
| [La Réserve, rendu corrigé](RSRV-comparaison.json) | 253 | 248 | 296 | 320 | 957 / 962 |
| [La Réserve, réplication](RSRV-replication.json) | 233 | 230 | 287 | 320 | 919 / 923 |

Chaque série couvre 160 configurations, 32 par difficulté de L2 à L6, jouées chacune sous les deux câblages. Ces essais appariés ne sont ni des niveaux supplémentaires ni 320 observations indépendantes. Sur La Réserve corrigée, l’arbitrage gagne sur les deux câblages de 160 paires contre 136 pour le plan fixe. Il gagne 24 essais sans perte inverse. La réplication donne 33 gains sans perte. Les Relais donne 22 gains sans perte.

En SIC natif, depuis L1 en continu, [Les Relais](RLAI-natif.json) prend 2 + 2 + 3 + 3 + 3 + 3 gestes et [La Réserve](RSRV-natif.json) 2 + 2 + 3 + 3 + 4 + 4. Vérification locale dans l’interface SIC, Solve All, WIN en 16 et 18 gestes. Les méthodes témoins sont comparées dans le laboratoire sur les retours du jeu, sans leur attribuer de campagne native.

## Ce qui change dans le raisonnement

La BCA (C13) repère une conséquence observable qui départagerait les deux colonnes. La projection conditionnelle garde un programme commun tant que les retours restent identiques. Elle peut préférer une commande moins productive si elle permet ensuite deux fins différentes. Si une fin sûre est disponible tout de suite, une expérience supplémentaire est inutile. Les deux décisions inverses ont un test synthétique dans tests/sic-conditional-choice.test.ts.

Après action, la révision Inner Voice vérifie le lien des observations, la charge consommée et les commandes restantes. Elle retient les hypothèses compatibles, suspend le raisonnement si aucune ne convient et repart des deux colonnes au prochain niveau. Le témoin fixe possède les mêmes effets, la même profondeur et la même mise à jour après chaque action réelle. Seule sa projection doit conserver une suite commune avant le retour. Ni comparaison à temps CPU égal ni apprentissage spontané de la règle de transition ne sont revendiqués.

## Traçabilité et limites

- [Protocole](PROTOCOLE.md), jeux et distribution fixés dans ceee824cd. Pilote sur Les Relais uniquement. Décideur gelé dans e8a4066a2.
- Premier passage sur La Réserve conservé. Une conduite recouvrait le bord de la dernière charge. Les 64 essais L6 avec retour illisible sont comptés en échec pour chaque méthode. Le premier parcours natif a utilisé un geste de secours. Le commit aaf1721e4 raccourcit la conduite sans modifier les règles ni le décideur. Le rejeu des mêmes tirages mesure la correction visuelle. La réplication emploie de nouvelles graines après correction.
- Les deux jeux ont été conçus ensemble. Le changement de palette, de disposition et de capacité transfère le choix conditionnel dans une grammaire connue. Une évaluation indépendante sur une autre famille reste ouverte. Les deux titres expérimentaux restent hors du décompte historique des 109 jeux.
- Dans les fichiers comparatifs, paired contient difficulté, graine, colonne cachée puis nombre de gestes signé (négatif pour un échec) dans l’ordre arbitrage, direct, exploration, fixe. Les exemples samples contiennent les prédictions et les décisions. Le champ sha définit les graines.

## Reproduction

Node 24, dépendances du projet installées, depuis la racine sur le commit de cette expérience. Le script contrôle les sources gelées avec Git.

```powershell
$d = "docs/diagnostics/sic-raisonnement-symbolique/rs05e"
$gel = "e8a4066a231b385ebe5bf7465cb7c35f050ae2ec"
node --test tests/sic-conditional-choice.test.ts
node "$d/compare.mjs" RLAI $gel
node "$d/compare.mjs" RSRV $gel
node "$d/compare.mjs" RSRV aaf1721e41efb2dc537ef673316ecb5e9c1617c6
node "$d/natif.mjs" RLAI
node "$d/natif.mjs" RSRV
```

Pour le tout premier passage, utiliser dans une copie isolée le draw.ts de e8a4066a2 avec le script de mesure final et les arguments RSRV, $gel, un chemin de sortie et original.
