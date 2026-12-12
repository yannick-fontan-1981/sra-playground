# Contrôles et reproduction IV-06

Dépôt yannick-fontan-1981/sra-playground, branche docs/inner-voice-20261211. À l'ouverture, 3351fa261c9a61822d1162bb06c0e510cfbf3159 suit 6683adfcf1d8a945558dd8d3798069958654b7f3 par cinq fichiers documentaires. Main 0831c47de2efed3467355569a24bf52a3ac141e9. Depuis e2b16336, 36 commits propres à la branche et 186 à main. Les 91 différences de fichiers dans src comprennent le panneau et des familles SIC. Les arbres logos-engine 4f8973ca et runtime 9e5c7f88, active-recovery 6360b965, observed-actor-composition 8fe91f04, measure-and-match c188576b et les neuf fichiers de revue ou revalidation concordent. Aucun rapprochement automatique. Aucune modification de src, tests, scripts ou des études de BCA, G et EBG.

| Source GitHub | Reçu |
| --- | --- |
| 8e6e8168 | [48989264683](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48989264683) · reprise complète, 76 tests, typecheck, douze jeux de journaux Chromium et comparaison |
| fd8109ff | [Observation et gel PRSM](prsm-protocol.md), puis neuf processus natifs locaux et comparaison à 3f24b7a3 |
| 094be674 | [Reproduction des préfixes](prefix.mjs), dont le témoin actif déjà qualifié en IV-05 |
| 9a996bf7 | [48990376891](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48990376891) · 16 SS11 et 12 LIFE ou SS10, tous réussis techniquement. Les échecs scientifiques restent enregistrés. Réserve ouverte après vérification du gel |
| ee41d97d | [Transfert](transfer.md) exécuté en processus isolés puis contrôlé sur les reçus |
| 82233e83 / 724dce1d | [48991112202](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48991112202) · comparaison aux 28 artefacts natifs, lecteur et vérifications indépendantes |
| 7026f58a | Diagnostics locaux complémentaires en observation, trois relevés des deux cases et une relecture prédictive, contrôlés contre les empreintes de la qualification |

La reprise inclut `npm run test:sic-continuity` sur les 26 lots archivés, 27 jeux, 175 niveaux, 8 551 commandes et 4 945 continuations. Les vérifications de SS10 incluent les tickets de préparation et d'effet. Aucun nouveau contrat de niveau, aucune grande campagne SIC ni qualification de production. Le lanceur Chromium local initial n'avait pas son exécutable. Les vérifications ont repris avec Chromium 141 de remplacement, puis sur GitHub avec Playwright 1.56. Le [contrôle ordinaire](browser.md) et le [lecteur du banc](reader.md) sont distincts. Deux largeurs, 128 vues du lecteur et huit liens par largeur. Aucun lecteur humain recruté.

## Coûts et fichiers

Le [comparateur](compare.mjs) vérifie les séries et les empreintes de tous les bras. Les [mesures](comparison.json) distinguent temps mural de chaque session, observation, collecte immédiate du texte et intervention. Pour les seize SS11, 711,41 s cumulées. L'observation prend 42,71 s et la combinaison 56,75 s sur des runners différents. Les mesures directes de cette dernière totalisent 598 ms, dont la projection des textes. Ce n'est pas une estimation du coût sur le Site. La production du lecteur après la partie n'entre pas dans le budget du solveur. Les douze sessions de protection cumulent 562,32 s et restent sous 53 ms directs chacune. PRSM cumule 222,09 s. Les processus de transfert traitent les 48 cas en moins de 30 ms de calcul par condition à la première ouverture, hors lancement du processus. Aucune de ces durées n'a servi au choix.

Les archives [observation](observe-fields.json) et [combinaison](full-fields.json) conservent pour chaque geste Why, Check, Observed à l'acquisition, puis Observed de clôture et première acquisition où cette formulation est visible si elle diffère. Le changement concerne 175 et 157 retours respectivement. Aucun changement de Why ou Check. Le comparateur reconstitue les trois instantanés, y compris les 240 champs historiques à 80. Les enrichissements sont des précisions de lecture et ne sont pas réinjectés comme preuves. Les autres compteurs restent dans les reçus compacts. Les archives GitHub complètes ont une rétention limitée.

Le premier contrôle exploratoire des échanges a rencontré une erreur après la fin de la partie. Les sondes sur copie retrouvaient le module instrumenté dont l'écouteur avait déjà été fermé. Le banc neutralise désormais les deux points d'écoute pour ces seules sondes après clôture. Les trois relevés ont été recommencés à froid avec vérification des traces d'origine. Aucun changement du contrôleur gelé.

## Rejouer séparément

Exécuter d'abord les [contrôles de reprise](../REPRISE.md). Pour reconstruire les campagnes sur une machine, utiliser un dossier neuf et exécuter en série. Node 24, Python 3, NumPy, Pydantic 2, Playwright et Chromium sont nécessaires pour les différents bancs.

```bash
set -e
D=docs/diagnostics/inner-voice
OUT=$(mktemp -d)
node "$D/iv06/prefix.mjs"
for m in base observe I C M IC IM CM full entry outside return obligation restore mute rollback
do
  node --max-old-space-size=4800 "$D/iv06/actor.mjs" "$m" "$OUT"
done
for g in LIFE SS10
do
  for m in base observe active withdraw restore mute
  do
    node "$D/iv05/protected.mjs" "$g" "$m" "$OUT"
  done
done
node "$D/iv06/reader.mjs" "$OUT"
for m in full observe IC
do
  node "$D/iv06/exchange.mjs" "$m" "$OUT"
  diff "$OUT/exchange-$m.json" "$D/iv06/exchange-$m.json"
done
node "$D/iv06/shadow.mjs" "$OUT"
diff "$OUT/shadow.json" "$D/iv06/shadow.json"
```

La commande `node "$D/iv06/compare.mjs"` contrôle la synthèse versionnée. Avec un dossier d'entrée, elle contrôle l'identité intégrale des artefacts GitHub d'origine, durées incluses. Pour une nouvelle mesure, exécuter la version avec dossier et option `--write` dans une copie de travail réservée à cet usage. Ne pas substituer les nouvelles durées aux preuves qualifiées. Les commandes de PRSM, du navigateur et du lecteur sont indiquées dans leurs études. La réserve est consommée, son rejeu n'est qu'un test de reproductibilité.
