# U730 · Ce que perd un secours sans passé

Suite du [premier K](U729-reconstruction.md), [mandat P5 et P7](GSA-unification-modelisation-raisonnement-decision.md). Série de développement A+B sans ouverture nouvelle. U447z, pilote par défaut et exclusions inchangés. Examiner uniquement les départs autorisés et les gestes publics. [Archive F](evidence/U730b-rescue.json.gz), code `0eb7c9cba34a81249d96e9817e371faee4057f56`, preuves U730b.

## Mesure

K reconstruit jusqu'à sa première abstention. À ce moment seulement, l'examinateur instancie H avec ses exemples autorisés dans un processus séparé. La partie continue sur le même moteur, avec les mêmes pixels et le vrai solde. Aucun geste gratuit. Le nouveau pilote recommence son comptage de niveaux à un. Il ne reçoit ni priors supplémentaires ni apprentissages d'une partie fictive. Tous ses gestes, premier inclus, lui sont attribués jusqu'au bout. K continue d'observer les effets publics, sans droit d'opposition. Les deux ont des comptes de recherche distincts. Ce bras teste la compatibilité d'un relais, sans prétendre égaliser le calcul avec H.

| Population | Jeux finis | Niveaux | K seul jusqu'au bout | Délégation immédiate | Différée | Gestes K | Gestes empruntés | Crédits K | Crédits empruntés |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| A | 10/10 | 80/80 | 0 | 10 | 0 | 0 | 4 165 | 0 | 80 |
| B | 29/30 | 186/190 | 5 | 24 | 1 | 415 | 2 455 | 34 | 152 |
| A+B | 39/40 | 266/270 | 5 | 34 | 1 | 415 | 6 620 | 34 | 232 |

Les 7 035 gestes ont été rejoués, dont trois annulations du secours et aucun reset. Sur les 34 reprises immédiates, mêmes gestes, questions et décisions que H U722b. Les préfixes K et les preuves avant décision, abstention comprise, rejoignent U729b. Le suivi indépendant des retours et de leurs effets reproduit la suite. Les deux démentis recensés sur DIM6 aux gestes 49 et 198 concernent les prévisions de K en observation. Ils n'ont modifié aucune commande. Le contrôleur du premier gel U730a a refusé les annulations faute d'identification de l'autorité dans l'étiquette. Reprise intégrale U730i après correction de la pièce et tests de permission, sans assemblage de résultats.

## Comparaison appariée à H

35 parcours identiques sur 40. AMZE est le seul parcours identique entièrement décidé par K. Premiers écarts DNOI au geste 4, SB26 au 3, SYME au 2 et ZIPP au 40. Chacun de ces quatre parcours termine avec autant de gestes que H. Aucun crédit supplémentaire. Le cinquième écart est une perte.

**CAVA.** K et H effectuent les mêmes 15 gestes puis divergent au 16. Tous deux atteignent la même image publique du troisième niveau après 19 gestes. Empreinte `5745a3cbea586ee91d5332bbceb98be840e1ced9fbf8e0496f66a385d9f0ffe7`. K s'abstient. Le secours choisit (34, 21) contre (41, 28) pour H. Il dépense les 22 gestes restants sans crédit. H termine ce niveau en 17 gestes puis les trois suivants en 13, 15 et 20. La diminution globale de 43 gestes vient intégralement de cet arrêt prématuré. L'égalité de l'ouverture ne suffit pas à établir l'équivalence des états internes de l'environnement. Tester sur le même préfixe de K les effets du compteur, du passé observé et du contenu transmis.

## Coûts et limites

Quatre travailleurs, durée du lot 334,172 s sur cette machine. Par parcours, durée vive médiane 14,085 s, p95 67,871 s, maximum 89,211 s. Temps de décision observé du secours 786,370 s cumulé sur les appels, transfert et observation compris. Le champ historique `history.cpuMs` du premier gel est dérivé de `decisionUs`, donc un temps écoulé, pas une charge CPU. K totalise 27,067 s de temps d'appels en jeu et au plus 29 branches sur 32 par geste. Débits de K comprenant sa lecture passive, 2 486 développements, 49 marches, 742 414 arêtes, 203 investigations, 40 sondes et 81 138 tests. CPU du processus conducteur, 270,775 s pour les 40 parcours et les contrôles, hors sous-processus. Pic RSS de conducteur 801 152 Kio. Impossible d'en tirer un gain global de calcul ou une absence de perte. Pas de candidature au jury.

## Reproduction

Node 24.22.1, copie propre U730i pour la première ligne, révision des preuves pour les suivantes. La troisième ligne vérifie directement le fichier versionné. Créer la nouvelle archive dans un emplacement libre.

```sh
node scripts/unified/rescue.mjs ../u-lab/U730i-native rescue 4
node scripts/unified/rescue-verdict.mjs ../u-lab/U730i.json.gz ../u-lab/U730i-native
node scripts/unified/rescue-verdict.mjs
node --test --test-concurrency=2 tests/unified/common-rescue.test.mjs tests/unified/common-fallback.test.mjs tests/unified/common-decision.test.mjs
```
