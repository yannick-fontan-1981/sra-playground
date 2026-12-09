# Candidate F — rapport final et continuité vérifiés

Source native **`4f9d2632957dfafcb9752a870435ca91d6ac4bc4`**, run [48395000648](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48395000648), tentative 1. Le rapport final a été produit le **2026-12-09T21:08:56.192Z**. Les horodatages de ce reçu sont en UTC.

## Verdict du parcours

**109/109 jeux, 708/708 niveaux, 19 768 actions et cinq récupérations.** Le rapport compare les commandes, retours publics, événements et préfixes aux reçus de la référence `0fd59fb4` reconstruite. Il ne relève aucun parcours changé, aucun parcours incomparable et aucun problème d’intégrité.

Le workflow reste rouge pour trois portes éditoriales ouvertes : qualification des actions, qualification des récupérations et qualification indépendante des champs. Ces verdicts appartiennent au registre figé lors du run F. La projection réalisée après revue n’altère pas ce reçu historique.

| Témoin | Niveaux | Actions | Constat |
| --- | ---: | ---: | --- |
| KA59 | 7/7 | 311 | Sept niveaux gagnés, même parcours que la référence. Onze actions sans raison dynamique au L7. |
| ESCT | 6/6 | 118 | Six niveaux gagnés. L6 : 25 actions, 13 067 ms actifs, 13 232 ms comptés, plafond 18 000 ms. |
| SS10, contrôle supplémentaire | 5/5 | 307 | Actions par niveau : 73, 114, 62, 40, 18. Ce témoin reste hors des 109 jeux et 708 niveaux. |

## Continuité

Le job **Required SIC continuity on the frozen source**, ID `148630117580`, a réussi. L’artefact retient le SHA F, la commande `npm run test:sic-continuity`, le code de sortie **0**, un début à `2026-12-09T20:15:40Z` et une fin à `2026-12-09T21:02:13Z`. Ce résultat vérifie le gel F ; il ne prétend pas exécuter une version modifiée ensuite.

## Temps et parallélisme

Le rapport officiel mesure **54 min 27,089 s** entre le manifeste et le dernier contrôle. Le pic mesuré est **18 lots candidats** simultanés. Les rejeux candidats cumulent **7 473,395 s**, soit **2 h 04 min 33,395 s** ; référence et candidate cumulent **15 099,663 s**. Les 26 lots candidats ont réussi.

## Raisons dynamiques encore absentes

Le compteur de F est **636 actions**, dans quinze jeux. Les champs hérités orange restent affichables ; ce compteur décrit l’absence du contenu dynamique, pas un écran vide.

| Jeu | Actions sans raison dynamique |
| --- | ---: |
| CATR | 1 |
| GARE | 56 |
| GLOB | 2 |
| GORI | 32 |
| GRIL | 71 |
| KA59 | 11 |
| KLOT | 100 |
| LF52 | 8 |
| MOTO | 57 |
| PIPE | 1 |
| PRTL | 100 |
| R11L | 97 |
| REGN | 2 |
| UPST | 41 |
| VALV | 57 |

## Preuves conservées

Les deux archives ont été téléchargées depuis les IDs officiels, puis vérifiées contre leurs tailles et empreintes GitHub. Le JSON détaillé conserve les IDs, noms, empreintes des archives, des membres et de leurs copies compressées.

- Rapport : artefact `16334977489`, 165 389 octets, SHA-256 `8a0a111931ec9d9c674b7e4695661a91c2811f0e5a8e8884e71a13b581e73968`. Copie fidèle du membre `report.json` : `candidate-f-official-report.json.gz`.
- Continuité : artefact `16334079932`, 13 988 octets, SHA-256 `caccb8ff749d17c9120d49330216ceee9abf265d3ab3dc1304c2c84c9dcff52e`. Copie fidèle du membre `full.log` : `candidate-f-continuity.log.gz`.

L’audit d’admission séparé est publié dans `candidate-f-admission-projection.md`. Les notes humaines restent dans `candidate-f-explainability.md`. Aucun nouveau rejeu complet n’a été lancé pour obtenir ces constats.
