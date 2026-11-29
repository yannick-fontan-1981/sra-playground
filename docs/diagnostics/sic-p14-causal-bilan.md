# P14 — premier cycle de suivi des évolutions temporelles

## Résultat et périmètre

Le nouveau composant réussit **84/84 situations**, soit **96 franchissements réellement exécutés dans le laboratoire**, contre 80/84 situations et 92 franchissements pour son prototype optimiste. Les quatre échecs de traversée du prototype disparaissent. Les 318 valeurs futures annoncées par le candidat aux ticks exécutés concordent avec le rejeu physique indépendant ; aucune n’est réfutée. Cette vérification peut porter sur un état masqué pour le sujet : elle ne signifie pas 318 observations publiques nouvelles.

Le lot part exactement de `a4c62cc70ea41f1046983212e0ae4e61c54a7927`, sur une branche isolée, `feat/sic-p14-causal-cycle-20261128`. Le **SHA de code qualifié** est `b60df8f1c3d19de7f18245522e7129b07ffd5873`. La campagne complète a réussi dans [GitHub Actions, exécution 46208680772](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46208680772). Le commit documentaire qui contient ce bilan ajoute les preuves à ce code sans le modifier.

L’extension est un service P14 réutilisable par la composition P09. Elle conserve plusieurs causes compatibles et protège la traversée par leur accord. Le pack SIC natif par défaut reste inchangé : les rejeux EVAS/G50T établissent sa stabilité, et deux scénarios construits établissent le passage du nouveau service par les tickets V6. Ce lot ne démontre pas encore son emploi automatique dans tous les jeux natifs.

Les sources de résultat sont le [rapport machine](sic-p14-causal-evidence/development/report.json), les [traces complètes](sic-p14-causal-evidence/development/results.jsonl.gz) et le [corpus](sic-p14-causal-evidence/development/corpus.jsonl.gz). Le [protocole](sic-p14-causal-protocol.md) décrit le contrat de preuve. Aucun SS08–SS25 ni réserve indépendante n’a été consulté ou évalué.

## Génération, causes et indépendance de l’oracle

La graine maître est **26112814**. Les 84 situations positives comprennent 12 cas par famille. Les 12 situations ambiguës possèdent chacune deux mondes, d’où 96 exécutions physiques positives. Quatorze diagnostics distincts, deux par famille et 16 mondes, couvrent les budgets insuffisants ; ils ne complètent pas le quota résoluble.

| Famille | Cause physique variée | Situations / mondes positifs | Graine de famille |
| --- | --- | ---: | ---: |
| `delay` | Effet différé après déclenchement, persistant après relâchement | 12 / 12 | 2679704215 |
| `held` | Maintien continu requis ; relâcher annule ou révoque | 12 / 12 | 1038123100 |
| `periodic` | Fenêtre autonome, indépendante des commandes et du reset | 12 / 12 | 3676839429 |
| `expiry` | Ouverture qui expire, renouvelable par `set(1)` même si la pose reste 1 | 12 / 12 | 2035520970 |
| `queue` | File FIFO des deux contrôleurs ; une même pose peut enfiler un événement | 12 / 12 | 379261875 |
| `stages` | Retours intermédiaires et visibilité partielle du passage | 12 / 12 | 3032656248 |
| `ambiguous` | Mêmes observations initiales : délai ou commande active suivante | 12 / 24 | 1376397089 |

La déduplication élimine les identifiants, l’ordre des commandes et la permutation des contrôleurs avant de comparer la structure causale et les coûts. Elle a rejeté 11 doublons : délai 2, maintien 1, expiration 6, ambiguïté 2. Les 84 variantes de renommage/réordonnancement restent hors quota ; aucune ne change la séquence de commandes après remise en correspondance. Les échanges de contrôleurs sont également couverts par les tests ciblés. Le laboratoire ne prétend pas qualifier l’invariance d’une perception de pixels ou de coordonnées qu’il n’exerce pas.

Le sujet reçoit la carte publique des commandes, leurs durées, les bornes communes, le budget et les retours réellement reçus. Il ne reçoit ni famille, graine, loi physique, paramètres vrais, ni indice du monde. Le vocabulaire commun comporte 510 hypothèses avant filtrage : délais 1–8, périodes 2–12, largeurs 1–6, services de file 1–6, deux contrôleurs. Ces bornes définissent la portée inductive du résultat.

Le générateur/environnement, la projection des hypothèses du sujet et l’oracle ont trois implémentations distinctes. L’oracle n’importe que `node:crypto`. Il a certifié **84/84 politiques réalisables** dans les plafonds originaux : 48 commandes, 96 ticks du jeu et 100 000 états de recherche cumulés. Son pic est de 9 024 états. Les paires ambiguës partagent un préfixe sûr jusqu’à l’obtention de retours distincts ; les branches ne disposent pas d’une connaissance gratuite du monde. Tous les 16 mondes négatifs sont physiquement insolubles sous leurs plafonds.

Le contrat complet des causes se trouve dans [schema.md](../../scripts/sic-p14-causal/schema.md). Les durées de commande, la préparation et les retours intermédiaires sont facturés. Une traversée doit être ouverte avant et après chacun de ses ticks. Un reset conserve le temps global et la préparation déjà acquise.

## Observation, prédiction, validité et invalidation

`CausalTemporalBelief` conserve le dernier retour vérifié séparément des projections. Un canal `null` reste inconnu : il n’est pas interprété comme une fermeture. Les retours d’une préparation de deux ticks ne la déclarent acquise qu’à son dernier tick.

Une prévision porte son instant d’émission, les ticks visés, la fin de validité, la commande qui la conditionne, les références de preuve antérieures et les causes encore possibles. Elle devient un garde de traversée uniquement si toutes les causes compatibles autorisent l’intégralité du geste. Elle n’autorise pas une ouverture au-delà de sa fenêtre.

Un autre geste, un changement de contrôleur hors projection, un reset, un retour contraire ou l’expiration de la prévision empêchent son réemploi. L’expiration d’une projection ne supprime pas toute la mémoire des faits acquis. Après chaque commande, le sujet réconcilie avec les retours reçus. Si toutes les hypothèses sont réfutées, il s’arrête explicitement.

`CausalTemporalAccess` utilise `composePlan` de P09 avec des invariants explicites : contrôleurs conformes à la projection, préparation acquise, passage ouvert pendant tous les ticks de traversée. Une étape qui dépend d’un nouveau retour reste conditionnelle. Les traces contiennent 127 préparations utiles alors que la porte était fermée et 53 épisodes où une traversée suspendue est ensuite réellement jouée.

## Comparaison du prototype et du candidat

`optimistic-v0` et `universal` reçoivent les mêmes données et plafonds. Le prototype propose à partir d’une seule hypothèse compatible ; le candidat exige l’accord des hypothèses survivantes. **V0 désigne le prototype de ce lot, pas tout le SIC figé à `a4c62cc7`.** La base possédait déjà `inferControlledPulse` et `bindControlledPulse`, avec contrôles causaux appariés.

| Mesure sur les 96 mondes positifs | Prototype V0 | Candidat |
| --- | ---: | ---: |
| Situations réussies | 80 / 84 | **84 / 84** |
| Franchissements exécutés | 92 / 96 | **96 / 96** |
| Scores 1 du simulateur | 92 | 96 |
| Traversées exécutées en échec | 4 | **0** |
| Valeurs futures réfutées | 497 | **0** |
| Valeurs futures vérifiées / évaluées | 562 / 1 059 | **318 / 318** |
| Violations de preuve / écarts de rejeu | 0 / 0 | 0 / 0 |
| Commandes | 915 | **899** |
| Ticks du jeu | 1 059 | **1 043** |
| États de recherche cumulés | 41 724 | 84 456 |
| Fenêtres exploitables ratées | 5 | **27** |
| Première prédiction utile, médiane en ticks | 0 | **7** |
| Épisodes terminés avec plusieurs classes causales | 74 | **47** |

La première prévision utile du candidat apparaît entre les ticks 1 et 17, moyenne 7,385. « Utile » signifie qu’elle est émise avant le retour et consommée par une traversée, une suspension explicite ou une composition comprenant une traversée. L’émission précoce du prototype ne signifie pas que ses valeurs sont fiables.

Le candidat atteint au plus 20 commandes, 24 ticks et 2 195 états de recherche dans un épisode positif. Son temps de calcul cumulé pour les épisodes est de 21,741 s, contre 2,509 s pour V0 : le gain de sécurité ne constitue pas un gain de calcul. Les 16 gestes économisés au total ne masquent pas cette hausse de recherche.

Les 27 fenêtres ratées comprennent des accès que les expériences ou resets du candidat laissent se refermer. Le compteur exige une préparation terminée et une traversée abordable qui aurait effectivement tenu ; il ne compte pas simplement les ticks où le passage est ouvert. Cette hausse de 5 à 27 est une limite mesurée de la politique actuelle.

L’oracle confirme 203 points de décision où la traversée explicitement suspendue par le candidat aurait échoué, répartis sur 53 épisodes. V0 en évite 569 sur 94 épisodes. Ces nombres dépendent des états visités et ne classent pas seuls la sécurité des politiques ; les quatre échecs exécutés contre zéro constituent la comparaison directe.

| Famille | Situations V0 → candidat | Mondes franchis par le candidat | Gestes candidat | Première prévision utile, médiane | Fenêtres ratées candidat | Risques évités candidat |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Délai | 12 → 12 | 12 / 12 | 136 | 12 | 9 | 51 |
| Maintien | 12 → 12 | 12 / 12 | 124 | 9 | 6 | 31 |
| Période | 12 → 12 | 12 / 12 | 116 | 6 | 5 | 57 |
| Expiration | 12 → 12 | 12 / 12 | 105 | 6 | 0 | 12 |
| File | 12 → 12 | 12 / 12 | 110 | 8 | 0 | 7 |
| Retours intermédiaires | **8 → 12** | 12 / 12 | 85 | 3 | 0 | 0 |
| Délai ou commande suivante | 12 → 12 | 24 / 24 | 223 | 7 | 7 | 45 |

Les quatre gains se situent dans `stages`, cas 1, 2, 4 et 6. Les premières commandes diffèrent dès t = 0 : une préparation sous projection unique est remplacée par une inspection ou une expérience de contrôleur. Le détail des quatre premiers écarts et des traversées fautives est archivé dans [derived-analysis.json](sic-p14-causal-evidence/derived-analysis.json). Au total, 80 situations présentent un premier écart entre les politiques.

Les scores du laboratoire restent enregistrés même lorsqu’une hypothèse antérieure a été réfutée. Aucune victoire native n’entre dans les 92 ou 96 scores simulés.

## Premier correctif : une commande répétée peut créer un événement

Un défaut distinct de l’optimisme a été reproduit sur une file : le planificateur supprimait `set(1)` si le contrôleur affichait déjà 1. Cette élimination était incorrecte lorsque le contact créait une demande FIFO, renouvelait une ouverture ou consommait un effet armé. Le correctif conserve ces gestes selon les effets encore possibles, sans sélectionner une famille par son nom.

La [fixture](../../tests/fixtures/sic-p14-causal-renewal.json) conserve un préfixe réellement exécuté de 11 commandes. Au checkpoint t = 16, la préparation est terminée, les contrôleurs sont `[1,0]`, la porte est fermée et les services FIFO `[2,4]` ont été identifiés par les retours. Il reste trois ticks.

| Même préfixe, mêmes retours et budget | Suite réellement exécutée | Résultat |
| --- | --- | --- |
| `universal-before-renewal-fix` | `inspect`, `inspect`, `inspect` | Accès manqué à t = 19 |
| `universal` corrigé | **`set`, `inspect`, `cross`** | **Franchissement à t = 19** |

Le premier écart est la commande d’indice 11, à t = 16. L’empreinte du préfixe commun est `ee96b8925c624c88dd84ad53445ae0168f7add4a2b6f39460f8322ad679131df`. Les deux exécutions sont conservées dans [renewal.json](sic-p14-causal-evidence/correction/renewal.json) et reproduites par le test de régression.

## Ablation : retirer une preuve change une action jouée

Le protocole retire un seul retour historique réellement cité, strictement antérieur au retour courant. Ses canaux deviennent inconnus ; sa date, sa référence, les contrôleurs, la préparation et le reçu sont conservés. Le monde physique, le préfixe exécuté et le budget ne changent pas. La mémoire est reconstruite sans cette mesure ; le sujet ne reçoit aucun indicateur d’ablation.

Le contrôle reconstruit sans retrait reproduit la trace originale. L’oracle vérifie ensuite le changement d’une commande réellement jouée et interdit le réemploi de la preuve retirée. Les 96 mondes ont fait l’objet de 665 essais de retrait ; **77 mondes présentent un changement valide**, 19 n’en présentent pas avec le protocole exécuté, et aucune ablation n’est invalide. Les sept familles sont représentées. Les 77 suites obtiennent finalement un franchissement après nouvelle observation ou replanification, avec un surcoût médian de trois commandes, entre zéro et onze.

| Cas | Instant de décision | Retour historique retiré | Commande originale → commande exécutée après retrait | Suite |
| --- | ---: | --- | --- | --- |
| `p14-held-development-0` | t = 9 | `t:6:c:6` | `cross` → **`inspect`** | Franchissement, +1 commande |
| `p14-expiry-development-0` | t = 7 | `t:4:c:4` | `cross` → **`inspect`** | Franchissement, +1 commande |
| `p14-queue-development-0` | t = 15 | `t:11:c:9` | `cross` → **`reset`** | Franchissement, +4 commandes |
| `p14-stages-development-0` | t = 3 | `t:2:c:2` | `cross` → **`inspect`** | Franchissement, +1 commande |

Le maintien et l’expiration fournissent les deux mécaniques indépendantes demandées. Il s’agit de dépendances de décision à une preuve temporelle, pas nécessairement d’une perte définitive de succès. Les 19 absences de changement sont conservées ; elles ne sont pas interprétées comme des preuves d’inutilité de toute la mémoire.

## Mondes encore indiscernables et mesure manquante

Pour les 12 paires délai/commande suivante, l’oracle certifie depuis l’état initial une expérience sûre de deux commandes, puis une politique qui termine sous le plafond. La politique autonome produit effectivement des retours distincts dans **9/12 paires**. Les trois autres atteignent le passage par une continuation sûre commune et restent compatibles avec les deux causes. Plus largement, 47 des 96 succès finissent avec plusieurs classes causales possibles.

Les trois cas autonomes non séparés ont fait l’objet d’un contrôle complémentaire au checkpoint précédant leur traversée. L’expérience est prescrite par l’oracle, exécutée dans les deux mondes, et produit des retours différents dans le budget restant. Elle ne s’ajoute pas aux résultats autonomes et n’enseigne rien rétroactivement au sujet.

| Cas ambigu | Checkpoint et budget restant | Mesure prescrite effectivement exécutée | Coût supplémentaire |
| --- | --- | --- | --- |
| `development-9` | t = 6 ; 42 commandes, 90 ticks | Reset, activation, inspection | 3 commandes, 3 ticks |
| `development-10` | t = 9 ; 41 commandes, 87 ticks | Reset, activation, attente d’un tick | 3 commandes, 3 ticks |
| `development-11` | t = 7 ; 41 commandes, 89 ticks | Reset, activation, attente de deux ticks | 3 commandes, 4 ticks |

Ces contrôles et leurs retours figurent dans [derived-analysis.json](sic-p14-causal-evidence/derived-analysis.json), avec `executed: true` et `autonomouslySelected: false`. Ils prouvent qu’une mesure discriminante était disponible ; ils ne prouvent pas une sélection autonome parfaite de l’expérience.

Les diagnostics à budget insuffisant indiquent ce qui reste possible :

- **`p14-ambiguous-bounded-0`** dispose d’une seule commande. Le candidat effectue une préparation de deux ticks. Il reste zéro commande et 94 ticks. Pour séparer les causes, il faudrait activer le contrôle pertinent puis attendre deux ticks : deux commandes supplémentaires, indisponibles.
- **`p14-ambiguous-bounded-1`** dispose de cinq ticks. Le candidat termine deux préparations, puis un geste de contrôle : trois commandes, cinq ticks. Il reste 45 commandes mais zéro tick. Deux interventions complémentaires demanderaient encore deux ticks.

Les propositions hors budget sont explicitement marquées **non exécutées** dans [bounded-measurements.json](sic-p14-causal-evidence/correction/bounded-measurements.json). Elles expriment la mesure manquante et ne sont pas ajoutées au score. Sur l’ensemble des 16 mondes négatifs : zéro traversée, zéro traversée dangereuse, 28 préparations alors que le passage est fermé, 36 commandes et 60 ticks.

Ces verdicts d’indiscernabilité concernent les préfixes effectivement exécutés, après consommation de leur budget. Ils ne prouvent pas qu’une autre politique depuis t = 0 n’aurait jamais distingué les causes. L’insolubilité certifiée des 14 diagnostics concerne le franchissement. L’enveloppe de recherche supplémentaire de quatre commandes/huit ticks inscrite dans le fichier n’est pas présentée comme le coût minimal des mesures proposées.

## Vérification native, tests et temps

Les témoins EVAS et G50T sont rejoués depuis L1, avec un worker, le mode SIC par défaut et les plafonds d’origine, sur la base puis le candidat. Leurs trajectoires publiques sont identiques entre les deux SHA.

| Témoin natif | Base | Candidat | Gestes par niveau, identiques |
| --- | --- | --- | --- |
| EVAS | 6/6 niveaux, 86 gestes | 6/6 niveaux, 86 gestes | 3, 4, 13, 16, 27, 23 |
| G50T | 7/7 niveaux, 301 gestes | 7/7 niveaux, 301 gestes | 27, 32, 65, 32, 51, 50, 44 |

L’empreinte de trajectoire EVAS est `46369580aed408e434b5d9e617dc67ae556fc5bbe4775f56d7c03630f5657dfc` ; celle de G50T est `3439182e859d557cbabe18d6955270bde6036bf1ad888c418617571f827f182c`. Tous les plafonds sont respectés. Les [références et commandes natives](sic-p14-causal-witnesses.md) sont publiées, ainsi que les quatre manifestes et leurs journaux dans [native](sic-p14-causal-evidence/native/).

Ces scores proviennent de rejeux techniques du moteur natif. Ils n’établissent aucun gain natif nouveau du service, ni une validation de l’interface Site. L’ablation de phase EVAS existante reste un diagnostic contrefactuel d’offre ; elle n’est pas présentée comme une ablation exécutée du nouveau composant ou comme une preuve sur G50T.

Deux scénarios construits supplémentaires, maintien et file, passent le nouveau service à travers `createNativeBridge` : respectivement 10 tickets/10 reçus et 9 tickets/9 reçus, avec un franchissement chacun. Les retours ne sont acquis qu’après les scellements V6. Ils ne constituent pas des victoires supplémentaires de jeux natifs.

La CI réussit **67/67 tests ciblés** : 40 nouveaux et 27 existants autorisés. Le contrôle TypeScript strict réussit. L’oracle et l’environnement concordent sur toutes les commandes jusqu’à profondeur trois pour les sept lois ; les tests comprennent aussi des historiques plus longs, les coûts intermédiaires, les entrées publiques, les ablations et la régression FIFO. Le journal est [tests.txt](sic-p14-causal-evidence/validation/tests.txt).

`npm run test:sic-continuity` n’a pas été exécuté : ce vérificateur importe un jeu réservé. Les tests ciblés ne valent pas qualification globale de continuité. Cette limite interdit de présenter le lot comme intégré et qualifié sur l’ensemble du pack.

La campagne utilise sept lots générés, quatre rejeux natifs et les contrôles/agrégations, tous réussis. Du premier démarrage au dernier contrôle : **6 min 05 s**, avec un pic de **8 jobs simultanés**. Dans les lots générés, les situations sont exécutées en série. Leur durée de calcul cumulée est **53,660 s**, oracle, ablations et invariances inclus. Les quatre exécutions de jeux natifs cumulent **471,613 s**. La durée murale n’est donc pas la somme de ces durées. Les fluctuations de temps des témoins natifs ne sont pas revendiquées comme une accélération.

Horodatage de la campagne : **28 novembre 2026, 21:55:04–22:01:09 en UTC−3**. Les reçus machine conservent UTC, soit le 29 novembre 00:55:04–01:01:09. Le [reçu de workflow](sic-p14-causal-evidence/workflow.json) contient les intervalles par job. Les analyses de discrimination et le rejeu documentaire de la correction sont des contrôles locaux complémentaires séparés, effectués après la campagne ; leurs durées ne sont pas incluses dans les 6 min 05 s.

## Reproduction et intégrité

Avec Node 24, depuis le dépôt :

```sh
git fetch origin feat/sic-p14-causal-cycle-20261128
git switch --detach b60df8f1c3d19de7f18245522e7129b07ffd5873
npm ci
node --test tests/sic-p14-causal-*.test.*
node scripts/sic-p14-causal-campaign.mjs \
  --count 84 --negative-count 14 --seed 26112814 \
  --expect-sha b60df8f1c3d19de7f18245522e7129b07ffd5873 \
  --out artifacts/p14-causal-reproduction
```

Le répertoire de sortie doit être nouveau. La commande produit le corpus, les certificats, toutes les traces des deux variantes, les premiers écarts, les essais d’ablation et les variantes d’invariance. Pour reproduire un seul lot, ajouter par exemple `--family held` en gardant les mêmes `--count`, `--negative-count` et graine, afin de conserver la séquence complète de génération.

Pour un témoin natif candidat :

```sh
node scripts/prepare-python.mjs
node scripts/sic-p14-causal-witnesses.mjs \
  --game EVAS --label candidate \
  --expect-sha b60df8f1c3d19de7f18245522e7129b07ffd5873 \
  --out artifacts/p14-native-evas-reproduction
```

Remplacer EVAS par G50T et choisir un nouveau répertoire pour l’autre témoin. Le wrapper n’accepte que ces deux codes et retire les variables `SIC_*` héritées. Le workflow publié réalise également la comparaison avec la base exacte.

Le [manifeste](sic-p14-causal-evidence/development/manifest.json) fixe les archives et l’empreinte des sources. Les champs temporels de mesure peuvent varier entre reproductions ; les situations, décisions et résultats logiques doivent rester identiques.

| Élément | SHA-256 |
| --- | --- |
| Empreinte des sources qualifiées | `f0699f60d22831d8d1f53726ff5e4619319b512ac2e5c84dcc3aa5a637e54c7a` |
| Corpus compressé, 16 332 octets | `8d951062622297d9a3d09473956f367e5f72270ea25658217a335fcb7237feda` |
| Résultats compressés, 477 652 octets | `3040dd37eedb5b4fa581f50600a8060a07ff04cc81d911389d415ca1d238f475` |

## Ce qui reste à tester

Les exécutions établissent la sûreté mesurée et la réussite dans les sept lois bornées, la consommation décisionnelle de preuves retirables, la réparation FIFO et le passage par V6 de deux mécaniques construites. Elles n’établissent pas la loi unique dans les 47 épisodes encore ambigus, ni la capacité à identifier des causes hors vocabulaire, à apprendre une interface inconnue, à traiter une perception bruitée, ou à transférer automatiquement le service à des jeux natifs nouveaux.

Les suites utiles sont de réduire les fenêtres perdues pendant l’expérimentation, de sélectionner spontanément la mesure discriminante lorsque l’identification est elle-même requise, puis de brancher le service sur des observations publiques natives et qualifier les invariants de continuité dans un périmètre autorisé. Les réserves SS09–SS25 restent destinées à l’évaluation externe.

État de livraison : branche isolée poussée sur GitHub ; code qualifié au SHA indiqué ; bilan et preuves archivés dans le commit documentaire suivant. Aucune intégration sur `main`, aucune publication Site, et aucune correspondance GitHub/Site revendiquée dans ce lot de qualification de composant.
