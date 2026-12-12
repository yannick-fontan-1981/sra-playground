# IV-05 · Vérification et reproduction

[Bilan](README.md) · [Études](results.md) · [Workflow dédié](../../../../.github/workflows/inner-voice-05.yml)

## Provenance des mesures

Branche `docs/inner-voice-20261211`. Départ `030d4de521e47ea1cdaa62f6b3648a28cd7dfd53`. La base `27ad31e175ffcbb276251b1712baeb32b729190f` est suivie de deux commits de preuves et documentation avant IV-05. Main `0831c47de2efed3467355569a24bf52a3ac141e9`, ancêtre commun `e2b16336`. À l'ouverture, 186 commits propres à main et 24 à la branche. Les sources de plusieurs familles et projections diffèrent. Les arbres Git de logos-engine `4f8973ca` et runtime `9e5c7f88` ainsi que les neuf fichiers contrôlés de revue et revalidation concordent. Ne pas extrapoler les résultats au rendu d'un autre commit.

| GitHub Actions | Source | Contrôle |
| --- | --- | --- |
| [48982646515](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48982646515) | db644c33 | Références, douze commandes de reprise, tests, typecheck, continuité sur reçus |
| [48982834922](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48982834922) | f6a24615 | Douze parties du Playground compilé et contrôle natif des suspensions LIFE |
| [48983040693](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48983040693) | 0998eff0 | Observation SS11 et PRSM sans écriture |
| [48983393746](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48983393746) | a539e7f3 | Dix sessions PRSM et douze sessions LIFE et SS10, contrôle scellé |
| [48984152858](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48984152858) | 3844e7b7 | Première comparaison SS11 à 240. Échec de trois contrôles de texte à 80 |
| [48984332171](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48984332171) | d6cd520c | Relecture complète des journaux Chromium, images de récupération incluses |
| [48984430187](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48984430187) | 7641d39e | Captures SS11 aux trois horizons, retrait initial remplacé depuis |
| [48984807947](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48984807947) | 364c5d94 | Nouvelle reprise, 76 tests réussis, typecheck, relecture de continuité et lecteur |
| [48984930512](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48984930512) | 6ed43138 | Neuf parcours SS11 L1 à autorité comparable. Retraits d'entrée et de changement extérieur séparés |
| [48985219596](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48985219596) | 6683adfc | Comparaison des reçus avec les artefacts des 31 sessions et tests du lecteur Chromium |

La continuité a été relue avec `npm run test:sic-continuity` sur les 26 lots archivés, 27 jeux, 175 niveaux, 8 551 commandes, 4 945 continuations. Les vérifications de reprise n'ont pas relancé ces 27 jeux. Les sept parcours communs des deux derniers bancs SS11 ont les mêmes empreintes de commandes, tickets, champs, transitions et clôtures aux trois horizons. Les reçus complets de CI ont une rétention limitée. Les résumés et leur vérification compacte sont versionnés.

## Rendu du Playground ordinaire

[Rapports des trois modes](browser-reports.json), Chromium 141. Un mode avec voix, un sans voix, un panneau fermé. Dans chaque mode, 462 gestes sur les sessions complètes retenues (LIFE L1–3, SS10 L1–5). Les douze départs sont indépendants. Les budgets du Playground couvrent les niveaux de chaque jeu, avec 600 commandes par niveau. Ils sont identiques entre modes pour un jeu. Ils peuvent différer des plafonds du banc natif. Contrôle des commandes, retours, animations, crédits, budgets et clôtures avec l'interface entière. Vérification de l'égalité des champs entre les deux modes ouverts. LIFE et SS10 retrouvent aussi les projections isolées. Une comparaison d'affichage n'éprouve pas le comportement modifié du banc actif.

| Jeu | Why | Check | Observed | Question | Answer | Proposed revision | Used at |
| --- | --- | --- | --- | --- | --- | --- | --- |
| SS11 | 0/80/0 | 0/80/0 | 0/80/0 | 11/69 | 11/69 | 7/73 | 1/79 |
| PRSM | 0/29/0 | 0/29/0 | 0/29/0 | 12/17 | 12/17 | 3/26 | 4/25 |
| LIFE | 5/41/0 | 9/37/0 | 0/46/0 | 2/44 | 2/44 | 2/44 | 2/44 |
| SS10 | 0/308/0 | 1/246/61 | 1/307/0 | 62/245 | 62/245 | 0/307 | 2/305 |

Les trois champs historiques séparent qualifié, préécrit et absent. Les quatre autres donnent préécrit et absent par geste, y compris les détails. Le reset explique la 308e position de SS10. Les 61 attentes absentes le restent. Les formulations préécrites sont orange. Les champs d'accompagnement comptent une fois par action, même avec deux dialogues. À A17, une question de départ précède la critique au retour.

| Durée des commandes en ms | Avec voix | Sans voix | Panneau fermé | Ouverture du résumé avec / sans voix en ms |
| --- | ---: | ---: | ---: | ---: |
| SS11 | 20 260 | 19 707 | 17 783 | 112 / 104 |
| PRSM | 75 542 | 75 023 | 74 693 | 348 / 322 |
| LIFE | 39 738 | 38 796 | 38 621 | 986 / 969 |
| SS10 | 82 551 | 74 357 | 72 621 | 65 / 59 |

Le surcoût apparent avec voix atteint 8 194 ms sur SS10 par rapport au mode sans voix. Un seul tirage par mode, des machines différentes et les animations ne permettent pas de le lui attribuer avec certitude. Sur le banc natif, la mesure directe de l'exclusion temporaire sur 240 gestes de SS11 inclut 38,9 ms d'observation et 526,5 ms de sondes. PRSM restreint consomme 13,9 ms et 9,0 ms de sondes. Le retrait sur copie n'est jamais envoyé. LIFE actif consomme 44,4 ms directement et SS10 avec réparation 11,5 ms. Les coûts directs restent dans les plafonds annoncés. Les reçus distinguent ces mesures du temps mural. Le mode masqué du banc supprime la restitution des dialogues. Certaines formulations peuvent encore être calculées par l'instrumentation.

## Objections et limites

- SS11 en observation du banc, 4 questions d'approche et 3 critiques de retour en 80 gestes, 73 silences. Une seule offre jugée admissible à la révision. Les 21 pas concordent avec les trois préparations de référence. Les deux rappels symétriques ont un intérêt pédagogique incertain. Sur 240 gestes, 15 gestes avec question et 225 sans. Après la première intervention, le banc ne propose plus de correction. Le retour du détour à A55 est une occasion manquée de reconsidérer son coût. Une alerte au retour n'aurait pas suffi à le supprimer.
- PRSM en observation, huit questions avant le geste seraient superflues comme interruptions, une proposition après A17 et 21 silences. En session active, neuf questions avant, quatre après, 17 gestes silencieux. Deux gestes portent deux échanges. La révision A24 reste sans consommateur démontré.
- LIFE, deux explications utiles à la lecture mais superflues pour contrôler le trajet, quatre silences sur les six retours retenus. Sur SS10 intact, 63 retours inspectés dont 31 fins silencieuses et 32 étapes internes. T254 est hors de ces 31 fins. Les dialogues sur demande du panneau ne sont pas des objections automatiques.
- L'évaluation automatique ne mesure ni la compréhension humaine ni le taux d'objections manquées sur toutes les décisions. Aucun nouveau lecteur humain n'a été recruté. Le [protocole humain](../iv04/lecture.md) reste disponible. Le lecteur expérimental vérifie 57 entrées, trois instants par entrée, huit liens et les deux suspensions, sur 1 280 et 390 pixels. Le contrôle local n'a pas pu ouvrir Chromium. Le contrôle complet a réussi sur GitHub Actions.

## Échec de capture et correction

La première comparaison de SS11 lisait les 80 premières lignes **après** 240 gestes. À A80, la série commencée à A72 est encore ouverte. À sa clôture, le résumé peut remplacer la description de pixels par une description de la pièce. Neuf Observed changent dans la référence (A72–80), puis trois à l'horizon suivant (A158–160). Les Why et Check sont figés. À A80 le texte initial de la référence décrit « A visible shape moved from (38, 41) to (41, 41) in board pixels. » Le reçu conserve les deux versions. La nouvelle capture fige les 240 champs au moment convenu, avant la suite. Elle retrouve l'empreinte `65f39d08` et les 80 tickets originaux. Cette correction du banc ne change pas la projection de production. Le [second défaut](ADDENDUM.md) concernait le droit d'écriture du témoin de retrait.

## Exécution

Depuis la racine, Node 24, Python 3 et Playwright 1.56 avec Chromium. Commencer par [les contrôles de reprise](../REPRISE.md). Pour reconstruire les mesures dans un dossier neuf, installer les dépendances npm, NumPy et Pydantic 2. Les jobs du workflow donnent les commandes de construction Vite et d'initialisation du moteur Python. Sur une machine unique exécuter les processus en série. Les commandes suivantes ne modifient pas les archives.

```bash
D=docs/diagnostics/inner-voice/iv05
OUT=$(mktemp -d)
for m in base observe active withdraw restore mute persistent withoutEntry withoutExternal
do
  node --max-old-space-size=4800 "$D/ss11.mjs" "$m" "$OUT/ss11"
done
for m in base observe global broad active withdraw restore mute induce omitEpisode
do
  node "$D/prsm.mjs" --one "$m" "$OUT/prsm"
done
node "$D/prsm.mjs" --join "$OUT/prsm"
for g in LIFE SS10
do
  for m in base observe active withdraw restore mute
  do
    node "$D/protected.mjs" "$g" "$m" "$OUT/guard"
  done
done
```

La commande `node "$D/compare-actor.mjs" "$OUT/ss11"` régénère le reçu compact SS11 sur une copie de travail. Sans argument, elle relit le reçu existant. `node "$D/reader.mjs" --write` reconstruit le lecteur à partir des reçus locaux. Le lecteur n'ouvre aucune connexion. Les jobs de comparaison inter-runs utilisent les artefacts identifiés dans le workflow jusqu'à leur expiration. Les contrôles compacts restent utilisables indépendamment de ces téléchargements.
