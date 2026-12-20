# Des prévisions aux décisions de SIC · I9 à I12

**[Bilan des 137 jeux](I12-impact.csv)** · L’arbitrage final change 14 gestes proposés dans sept jeux. 768 niveaux validés sur 923 des deux côtés. Aucun gain ou perte de niveau et aucune économie de gestes établie. Sur les sept premières divergences, six commandes débloquent l’image, aucune ne valide le niveau. Les 35 cohortes de continuité passent. L’épreuve acteur SS09 reste en échec.

## Ce que le joueur a appris

Les [prévisions I5](I8-SUIVI.md) comparaient le dernier résultat de la commande, son résultat sur l’image courante et son résultat après la commande précédente. Elles interviennent désormais dans la sélection native. Avant une proposition isolée, [GSA](../../../../../src/sic/gsa-goal.ts) consulte ces trois indices et la préférence apprise hors de la famille de la cible. Une égalité non résolue entraîne une abstention.

Une commande est envisagée seulement si elle figure déjà dans les entrées autorisées. L’alternative doit avoir été essayée ailleurs dans le niveau mais jamais dans cet état. Les commandes paramétrées par coordonnées restent hors de cet arbitrage. Le moteur ne déplace pas les séries engagées, les continuations préparées, ni une commande dont le dernier retour local est confirmé par SIC. Le [joueur](../../../../../src/logos-engine/v6-native-runtime.ts) refait sa propre sélection. Si aucune proposition admissible ne subsiste, il restaure l’état du planificateur et revient aux entrées initiales. La [boucle](../../../../../src/sic/gsa-action-loop.ts) relie le ticket à la prévision, au geste joué et au retour. Les observations locales repartent à zéro au changement de niveau ou à la récupération.

### Calcul de contribution

Le but observable est de valider le niveau dans les huit gestes à partir de la commande envisagée, celle-ci comprise. L’horizon de huit est une hypothèse d’expérience. Le jeu n’est pas simulé huit coups à l’avance. L’[apprentissage](i9-train.mjs) compte les occasions de la campagne I8 où une image avait été vue, le geste n’était pas une continuation et la commande était non paramétrée. Les 908 exemples sont répartis selon la nouveauté du geste sur cette image et le résultat constaté. La validation immédiate est classée avec le changement. Une fin de budget sans validation compte comme absence de validation observée dans l’apprentissage.

| Table complète avant exclusion | Changement ou validation | Image inchangée |
|---|---:|---:|
| Geste inédit sur cette image | 52 / 467 | 3 / 67 |
| Geste déjà essayé sur cette image | 25 / 331 | 0 / 43 |

Pour une cible, on retire ses jeux apparentés de la [mémoire I4](I4-memory.json) et des [observations I8](I9-training.json), y compris les sources communes. Les 80 groupes sont attribués par l’évaluateur. Les commandes et les noms des jeux ne figurent pas dans la [table de fréquences](../../../../../src/sic/gsa-goal-memory.json). L’identité ne sert qu’à l’exclusion. Les tests vérifient les décomptes et la répartition des 137 cibles.

Pour chaque geste, on lit la fréquence de validation correspondant à l’effet **prévu** et à la nouveauté. La contribution estimée est la fréquence du candidat moins celle du geste de SIC. Une marge positive, des sources suffisantes et une alternative unique sont nécessaires. Cette différence de fréquences est observationnelle. Le moteur n’a pas essayé les deux gestes dans le même état caché.

Par défaut, le moteur sans identité de cible demande un accord entre toutes les exclusions. Le banc lui donne uniquement la table calculée après exclusion de la famille cible. Sur les 18 combinaisons d’indices et les 80 exclusions, les [tests de la version finale](i9.test.mjs) vérifient que l’éligibilité du geste initial, celle du candidat et le signe de la marge sont identiques aux décisions par consensus. Les valeurs des scores peuvent varier.

## Ce que les contrôles permettent d’attribuer

Tous les essais conservent SIC et le raisonnement antérieur de GSA. Le témoin calcule les nouveaux conseils sans les appliquer. Les versions actives modifient la seconde admission. Chaque comparaison part du niveau 1 sur une même révision, avec un seul travailleur par partie, les graines et les plafonds habituels. Le juge vérifie les empreintes, le préfixe commun, l’image avant le premier geste différent, les observations passées, le score, le ticket et le retour. Les décisions ultérieures peuvent dépendre de toute la trajectoire. Les fenêtres qui se chevauchent ne sont pas des victoires indépendantes.

### I9 et I10 · Premier essai et conséquences

[137 jeux](I9.csv) · [923 niveaux](I9-levels.csv) · [45 votes joués](I9-votes.csv) · [Premières divergences](I10-pairs.csv). [Version 923373026](https://github.com/yannick-fontan-1981/sra-playground/commit/923373026ddff1761a9f86e155ba87428cfa17e2).

- 768 niveaux contre 767. Le seul écart vient de WA30, avec 610 gestes identiques puis un arrêt au temps du témoin. Aucun crédit supplémentaire attribuable. Sur DIM3 une commande du témoin a été exécutée juste avant la coupure. Son retour non révisé reste déclaré et exclu des mesures de prévision.
- 15 jeux changent de trajectoire. Sur 131 conflits de gestes isolés effectivement joués, 101 effets sont correctement anticipés contre 56 avec la dernière réponse de la commande seule. Il s’agit d’une autre population que les 155 conflits de I5. Sur les 45 gestes réorientés, 36 changent l’image et quatre précèdent une validation dans les huit gestes. Une fenêtre est tronquée.
- Huit premiers niveaux de divergence sont gagnés des deux côtés. Trois sont plus courts, quatre plus longs et un de même longueur. Sur les parcours complets modifiés hors limite de temps, le solde est de six gestes économisés. Sur REGN, 116 gestes contre 130. Le niveau 4 passe de 59 à 10 gestes, les niveaux 5 et 6 coûtent 37 gestes supplémentaires au total. Les départs du niveau 6 diffèrent.
- Le [rappel des essais appariés](I10-pairs.json) conserve une expérience par première divergence comparable. Le module existant `methodEffects` compare des groupes indépendants. Aucune préférence spécifique ne réunit le soutien requis sur ces 14 cas. Le moteur ne transforme pas cette absence de preuve en règle.
- Les contrôles détectent deux régressions. SK48 L4 passe de 33 à 32 commandes, mais de 25 à 24 gestes de continuation. DC22 L6 passe de 258 à 265 commandes et de 80 à 77 gestes de continuation. Les deux contrôles échouent dans [la campagne I9](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50638251435). Les traces de ces échecs sont conservées avec des empreintes locales explicitement signalées, sans manifeste de succès.

### I11 · Isoler la contribution de l’analogie

[Comparaison principale](I11.csv) · [Sans prévision inter-jeux](I11-recent.csv) · [Trois variantes au même SHA](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50640032849).

I11 maintient la décision de SIC quand les deux commandes ont le même effet prévu. Une intervention oppose désormais une immobilité prévue à un changement prévu. La version complète et le témoin sans intervention valident chacun 768 niveaux. La version complète applique 16 conseils sur neuf jeux et aucun ne précède une validation dans les huit gestes.

Le troisième essai conserve les fréquences de progression et remplace la résolution des désaccords par le dernier retour de la commande. Il valide 767 niveaux. Les prévisions modifient le parcours de REGN, DIM6 et HDL3. Le premier désaccord sur REGN L4 survient au geste 34. La commande ACTION3 a dernièrement produit une image inchangée, alors que le contexte et la séquence prédisent tous deux un changement. Le rappel maintient ACTION3, et le changement est observé. Sans ce rappel, le score redirige vers ACTION4. Les deux variantes gagnent le niveau 4, puis celle sans rappel échoue au niveau 6. Le parcours complet égale le témoin historique à 6/6. La comparaison établit une régression évitée à l’échelle de la politique testée. Elle ne démontre pas qu’un seul geste décide du niveau 6.

Sur DIM6 L4 au geste 142, la mémoire fait jouer ACTION4 à la place d’ACTION3. Les deux gestes laissent l’image inchangée. Sur HDL3 L4, le geste 196 change l’image seulement avec la mémoire. Les deux niveaux restent ouverts. I11 est une expérience intermédiaire. Son raccourci sur SK48 conserve le défaut de continuité identifié en I9.

## I12 · Protéger les expériences déjà engagées

[Comparaison finale sur les 137 jeux](I12.csv) · [Niveaux atteints et non atteints](I12-levels.csv) · [Chaque vote et sa marge](I12-votes.csv) · [Premiers gestes différents](I12-pairs.csv) · [Historique des variantes](I12-impact.csv).

La [version e91f4cf2b](https://github.com/yannick-fontan-1981/sra-playground/commit/e91f4cf2bfd32dc199dfee03a83b1f8421df5f07) ajoute une condition à I11. Si la proposition de SIC porte une expérience, la commande concurrente doit déjà avoir été observée après la commande précédente. Une préférence venant de la seule fréquence des changements ne suffit plus. Aucun nom de jeu ni de famille SIC n’intervient. La décision est réévaluée après chaque retour.

Le banc valide 768 niveaux dans les deux variantes, sans aucun échange de niveaux gagnés ou perdus. 113 jeux sont terminés, 24 niveaux ont été visités sans être gagnés et 131 n’ont pas été atteints. Les 23 465 gestes de la version active ont chacun une prévision et une révision, dont 9 421 gestes de continuation préservés. Le témoin joue 23 464 gestes. La différence d’une commande provient de DIM4 sous limite de temps. DIM3 atteint également la limite dans les deux variantes.

Sur les 133 désaccords évaluables de gestes isolés joués dans la trajectoire active, 107 prévisions sont justes contre 60 pour le dernier effet de la commande. Cette comparaison est conditionnelle aux gestes joués. Sur 14 interventions réelles, sept comportent un désaccord entre prédicteurs. Douze modifient l’image. Six retrouvent l’image initiale dans la fenêtre d’évaluation et aucune ne mène à une validation en huit gestes. Ce décompte des retours inclut les gestes qui laissent immédiatement l’image inchangée.

| Jeu | Niveau | Geste depuis L1 | Témoin | Actif | Effet actif | Niveaux validés dans chaque variante |
|---|---:|---:|---|---|---|---:|
| DIM6 | 4 | 123 | ACTION2 | ACTION3 | changement | 3/8 |
| DIM5 | 3 | 130 | ACTION1 | ACTION2 | changement | 2/6 |
| DIM3 | 4 | 115 | ACTION3 | ACTION4 | changement | 3/8 |
| DIM2 | 3 | 134 | ACTION2 | ACTION4 | immobile | 2/8 |
| HDL3 | 4 | 190 | ACTION2 | ACTION4 | changement | 3/8 |
| HDL2 | 8 | 332 | ACTION4 | ACTION5 | changement | 7/8 |
| HDLE | 6 | 421 | ACTION2 | ACTION3 | changement | 5/8 |

Au premier geste différent, le témoin ne modifie l’image dans aucun des sept cas. L’actif la modifie six fois. Les deux variantes échouent néanmoins sur ces sept niveaux. Les traces de SK48 et DC22 sont redevenues identiques entre variantes. SK48 L4 retrouve 25 continuations pour 33 gestes et DC22 L6 en retrouve 80 pour 258 gestes. La correction supprime aussi les raccourcis de I9 sur les jeux gagnés.

### Limite décisive et suite

Après les deux gardes, l’arbitrage oppose systématiquement une répétition prévue immobile à une commande inédite sur cette image et prévue mobile. Dans chacune des 80 exclusions, la seconde fréquence est supérieure à la première. La marge varie, mais son signe ne distingue plus ces occasions. La progression vers le but est utilisée comme critère d’admission. Il reste à montrer une valeur supplémentaire du score par rapport au simple contraste entre immobilité et changement.

La priorité suivante est de comparer des conséquences persistantes à but égal. Conserver les sous-buts annoncés par SIC, mesurer leur réalisation sur les deux branches depuis le même préfixe, identifier les retours en boucle et apprendre la valeur des séquences qui établissent une condition utile. Exiger un témoin qui conserve la même prévision de mouvement et retire seulement le score de progression. Aucun succès de niveau supplémentaire n’est établi par I9 à I12.

## Contrôles et reproduction

Les [35 cohortes](I12-continuity.json) de 36 jeux passent sur I12, y compris la vérification locale `npm run test:sic-continuity` avec les 35 reçus. L’essai acteur SS09 s’arrête toujours à 3/8 après 358 gestes, avec la même empreinte que I1. SS08 passe. La [validation globale](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50642176616) échoue donc. Les seuils restent inchangés.

| Version | Parcours chronologiques | Cumul des temps dans les niveaux | Temps mural avec contrôles associés | Pic de lots |
|---|---:|---:|---:|---:|
| [I9](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50638247835) | 274 | 16 079,478 s | 36 min 29 s | 20 |
| [I11](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50640032849) | 411 | 23 801,184 s | 37 min 27 s | 20 |
| [I12](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50642022379) | 274 | 15 914,140 s | 36 min 29 s | 20 |

Les campagnes se chevauchent. Du premier lancement au dernier contrôle GitHub, 1 h 11 min 58 s, avec un pic de 20 lots. Les 959 parcours cumulent 15 h 29 min 54,802 s dans les niveaux. Les 242 tâches de rejeu et de contrôle cumulent 21 h 35 min 17 s, installation comprise. [Horaires I9](I9-actions.json), [I11](I11-actions.json) et [I12](I12-actions.json). I11 est une ablation intermédiaire sans campagne de continuité distincte. Son résultat contre le dernier retour ne peut pas être reporté tel quel sur I12.

Le [contrôle hors ligne](i11-check.mjs) reconstitue l’apprentissage depuis I8, décompresse les preuves, compare les tableaux, reproduit les deux régressions de I9 et vérifie les reçus de la version finale. Depuis la racine du dépôt sous Node 24, utiliser un dossier neuf pour l’extraction.

```powershell
$lab = 'docs/diagnostics/gsr-algebra/cooperation/integration'
node --test "$lab/i9.test.mjs" "$lab/i2-loop.test.mjs" "$lab/i3c.test.mjs"
foreach ($lot in 'I9','I11','I12') { node "$lab/i11-check.mjs" $lot }
node "$lab/i12-impact.mjs"
node "$lab/i1-evidence.mjs" unpack journal-i12 "$lab/I12-native.br"
node "$lab/i9-view.mjs" journal-i12 journal.html "$lab/I12.json"
```

Le journal est une lecture des preuves enregistrées. Les actions sont numérotées depuis le début du jeu. Les résultats des niveaux jamais atteints ne sont pas imputés au système. Le travail reste sur `feat/gsa-world-models`, sans fusion sur la branche principale ni déploiement du site.
