# Appartenance des producteurs — addendum du lot 4

Source F : `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`. Contrôle des critères dans les **109 compacts F**, confronté aux appels source. Les blobs examinés sont identiques sur `822f7bb7`.

| Fonction | Appelant propre | Usage observé dans F | Suite |
| --- | --- | --- | --- |
| pairedPassageChoice | paired-passage.ts | PORT, 110 actions | Corriger le producteur propre, en module séparé si nécessaire |
| gaugeChoice | marked-gauge.ts | S5I5, 13 actions | Corriger identités, incréments et contrôles |
| gaugeChoiceRationale | coupled-gauge-route.ts | S5I5, 239 actions | Corriger identités, plans et contrôles |
| cuePreparationChoice | reproduce-cue.ts | SC25, 151 actions | Corriger correspondances, préparation et prudence |
| portChoiceRationale | port-pairing.ts | CN04, 222 actions | Producteur propre restant à corriger |
| cavityAccessChoice | cavity-access.ts | 7 jeux : AS66, CN04, DC22, FITE, THER, TRIA, WA30 | Remise réellement transverse |
| coupled.measure_untested_direction | coupled-motion.ts | 10 jeux : AS66, CN04, COLM, GMAP, LS19, M0R0, SS01, SS04, TR87, TU93 | Remise réellement transverse |

L’usage unique observé ne garantit pas qu’une famille soit inapplicable à un autre jeu futur. Il suffit toutefois à écarter le mauvais argument « fichier commun donc correction commune ». Les fonctions propres peuvent être isolées tout en réutilisant la grammaire existante et sans changer les décisions.

Les revues déjà sauvegardées ne signifient pas que ces producteurs ont été corrigés. Ce checkpoint clôt leur **lecture**, et ouvre la correction PORT/S5I5/SC25. Les cas prepared.*, la grammaire générale, les conversions de couleurs et le rendu commun des retours restent distincts ; un retour propre peut être corrigé par son producteur si le contrat existant le permet.

Prochaine action exacte : commencer PORT `remainingVisits=0`, puis rendre les états/retours depuis les faits de sa famille ; corriger ensuite l’identité des jauges S5I5 et le motif/prudence SC25. Tests causaux ciblés et rejeu de chacun depuis L1. Aucun merge, aucune campagne complète, aucune publication.
