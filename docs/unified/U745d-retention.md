# U745d · Une restriction peut revenir vers les premières familles

[Protocole](U745-protocole.md) · [Parent issu des deux premières incidences](U745c-remontee.md) · [Remontée, activations et pertes](evidence/U745d-revise.json.gz)

**V4 mesuré dans C.** Les mêmes contrôles donnent 72 crédits avec M2 et 106 avec M3 sur 120. Les 34 gains supplémentaires ne s'accompagnent d'aucune perte par rapport à M2. Vingt-quatre concernent des incidences antérieures. Les 120 comprennent les 72 contrôles de T4. Ils ne doivent pas être additionnés à ceux-ci. Les deux régressions par rapport à M0 subsistent.

## Apparition et portée de la restriction

Une fois les outils rencontrés, certains retours d'une action vérifiant les conditions du parent montrent une dépense définitive. Une condition supplémentaire distingue les prises en charge réussies, l'absence d'un autre élément local en plus du porteur proposé. Cette condition devient disponible après 20 des 32 épisodes dans la convention 0, après 8 dans la convention 1, dans les deux ordres. Elle intervient dans une autre incidence seulement si les témoignages favorables antérieurs y restent compatibles. La prévision d'effet locale conserve les autres conditions, y compris les deux polarités opposées de la taille. Ce principe de projection est programmé. Les mesures déterminent le rôle et le sens de la nouvelle restriction.

Exemple de retour de Z vers X, pression 7, convention 0. Après trois actions identiques, le poste (32,11) aurait épuisé la dernière unité. La quatrième commande se porte sur (32,32), celle d'après sur (32,53). La commande en (32,11) achève alors la tâche. Avec les mêmes spécialistes locaux privés du parent, cette reprise est perdue. La révision prioritaire est la prévision de remise à disposition, sans changement du but ni des opérateurs de perception.

| Famille, deux conventions | M0 | M2 | Z seul | Trois spécialisations sans parent | Parent M3 seul | M3 complet |
|---|---:|---:|---:|---:|---:|---:|
| X, contrôles T4 /24 | 11 | 17 | 11 | 17 | 17 | 19 |
| Y, contrôles T4 /24 | 9 | 17 | 9 | 17 | 18 | 19 |
| Z, contrôles T4 /24 | 13 | 18 | 20 | 20 | 20 | 20 |
| X, obstacles /16 | 6 | 6 | 6 | 6 | 16 | 16 |
| Y, obstacles /16 | 6 | 6 | 6 | 6 | 16 | 16 |
| Z, obstacles /16 | 8 | 8 | 16 | 16 | 16 | 16 |
| Total /120 | 53 | 72 | 68 | 82 | 103 | 106 |

M3 et le retrait de son droit à calcul conservé diffèrent sur 71 trajectoires, avec 55 gains et deux pertes face à la procédure à froid. Les 71 premiers écarts ont des coûts, des candidats et une préférence calculée identiques. Le calcul direct équipé des mêmes hypothèses rejoint M3, de même que l'index plat et les permutations. L'ordre Y puis X puis Z produit les mêmes 120 trajectoires complètes. Les 256 témoignages d'acquisition par rotation sont compatibles avec les profils locaux de M3 lors de leur relecture. Cette concordance interne ne mesure pas la généralisation.

## Un défaut que le crédit masque

Les 12 témoins à obstacle perméable terminent tous, avec ou sans restriction. Le trajet change dans neuf cas. Dans les douze, la condition appliquée reporte l'élément suspect au dernier geste utile. La dépense définitive y est prédite. L'examinateur sait par la mécanique construite que la récupération aurait été possible. Le crédit arrive sans nouvelle image, donc GSA ne peut pas tirer cette conclusion du retour public. Ces douze essais ne valident pas la nécessité de l'absence d'un élément supplémentaire. La prochaine expérience doit rendre cette erreur observable avant la fin, proposer un test lorsque son prix peut être amorti et conserver une situation réellement indécidable.

112 épreuves sur 120 sont physiquement réalisables sous connaissance parfaite. Les 14 échecs comprennent les huit impossibilités et six inversions sans indice. Le résidu de démentis du parent sur ses propres sources reste de 17 par convention. L'échec d'une condition suffisante ne démontre pas la fausseté de sa nécessité.

## Économie et remise

Dans les quatre acquisitions Z, 50 crédits en 562 gestes contre 38 en 550 en répétition à froid. Durée totale 5,50 s, dont 0,87 s de lancement et 0,71 s de consolidation. M3, 991 ou 970 octets hors preuve. Sur les 120 contrôles, 576 occasions, 316 choix entre gestes, 422 consultations, 894 offres enrichies et 272 sélections. 304 prévisions correctes sur 316 mesurées. 562 gestes, 2 304 développements, 422 recherches et 249 606 arêtes ou contrôles contre 444 gestes, 999 développements et 110 119 arêtes à froid. 3 703 ms CPU contre 3 360. Temps interne médian 3,08 ms, p95 7,04, maximum 26. Pic 198 148 Kio. Le travail supplémentaire permet de franchir des situations, sans économie de temps démontrée.

Les 112 processus sur les deux ordres totalisent 6 384 épisodes, 25 922 gestes rejoués, 24 branches au plus, zéro coupure. Le premier contrôle hors ligne supposait qu'un PID ne pouvait jamais être réemployé. Cinq réutilisations numériques apparaissent après des sorties complètes de processus. Le lanceur attend explicitement la sortie avant chaque nouveau démarrage. Le vérificateur contrôle désormais le reçu complet de démarrage et inclut le processus de répétition source. Seul le contrôle hors ligne a changé. Les trois archives de résultats ont été revérifiées sans réexécuter ni modifier les décisions.

Node 24.22.1. Programme et tirages U745a `559c38edfb84d04a8ae9caeabe8dd92e0787c3eb`, exécution U745r `bba1e7c094212632f0928993008870fa9a2b7131`. Après les deux phases précédentes, les commandes suivantes ont été exécutées, dont 12 tests. Les contrôles sans préfixe relisent les preuves publiées.

```sh
node scripts/unified/continuing-study.mjs ../u-lab/U745 revise
node scripts/unified/continuing-verdict.mjs revise ../u-lab/U745
node --test --test-concurrency=2 tests/unified/common-startup.test.mjs tests/unified/common-settlement-audit.test.mjs tests/unified/common-contrasts.test.mjs tests/unified/common-settlements.test.mjs
node scripts/unified/continuing-verdict.mjs first
node scripts/unified/continuing-verdict.mjs join
node scripts/unified/continuing-verdict.mjs revise
```

La réserve de confirmation du gel reste distincte de cette mesure. Aucun accès au jury ou changement de pilote.
