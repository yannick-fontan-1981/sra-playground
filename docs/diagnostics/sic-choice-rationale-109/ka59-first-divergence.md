# KA59 après C : cause du premier arrêt et correction ciblée

## Résultat local vérifié

Le rejeu corrigé part du niveau 1 en SIC, avec un seul worker et exactement les budgets du manifeste C. Les sept niveaux sont terminés en **311 actions**, réparties **15 / 43 / 37 / 38 / 20 / 51 / 107**. Les 311 commandes et leurs états publics avant/après sont identiques à la référence `0fd59fb43e7c613a619e1eee74c2c8197c44210c`. Les sept préfixes de parcours et tous les budgets correspondent. Empreinte de trajectoire commune :

`bbe0c97e3aa2f1df0a8f12dea8dd970fcd84b0559b8ee275df8f53a9c58c5c70`

Ceci est une acceptation locale, avant le gel de la prochaine candidate. La continuité protégée et la campagne complète sur un SHA figé restent des contrôles distincts. `ka59-local-acceptance.json` conserve l'identité du checkout, son empreinte de fichiers, les empreintes des journaux, la comparaison et le certificat de l'action 145. Le SHA seul ne représente pas le code modifié pendant ce rejeu.

## L'action 154 révèle un défaut créé à l'action 145

La candidate C s'arrête avant Down, action globale 154, au début du niveau 6. Les 153 commandes précédentes et tous leurs états publics sont identiques à la référence. L'état après l'action 153 de C est intégralement identique à celui précédant l'action 154 de référence ; son SHA-256 JSON canonique à clés triées est `76b630af0d50dff3c84800f50c5746d42a86dfd0a1ef1c7c66b7d9634dc27b02`.

Le rejeu diagnostique local, depuis L1, localise l'exception au moment de sauvegarder la série native commencée à la révision 142 :

`prefix_evidence:142.proposal.steps.3.resolutionExplanation.choice`

Cette quatrième étape est l'action **145**, au niveau **5**. Elle fait partie de la série de douze commandes 142–153. Les commandes sont réellement exécutées. À la clôture de la série après l'action 153, la sauvegarde stricte rencontre un champ `choice` explicitement égal à `undefined` et lève `Native state requires explicit JSON values`. Le niveau 6 n'a donc encore exécuté aucune commande.

Le premier geste fautif dans les métadonnées est un déplacement Up qui **augmente** temporairement la distance Manhattan au but. L'ancienne extraction de dépendance n'admettait, dans cette branche, que les déplacements diminuant cette distance. Elle ne savait pas exposer la raison de ce détour. `contactChoiceRationale` renvoyait alors `undefined`, valeur que le producteur inscrivait explicitement dans la proposition. Ce n'est ni une absence de chemin ni un refus du garde natif de la commande 154.

Un hook temporaire de diagnostic a enregistré ce chemin exact. Le sérialiseur livré n'a pas été modifié ni rendu permissif.

## Faits utilisés pour le détour

Les coordonnées suivantes sont celles du moteur, à partir de zéro ; la présentation anglaise ajoute un à chaque coordonnée.

| Fait disponible avant la commande | Valeur |
|---|---|
| Pièce avant le détour | `(27,27)` |
| Déplacement sélectionné | Up vers `(27,24)` |
| Ouverture correspondante | `(48,27)` |
| Cellule de séparation bloquant l'approche directe | `(30,27)` |
| Distance avant / après | 21 / 24 pixels |
| Longueur de la route sélectionnée restante | 9 commandes, geste actuel compris |
| Extrémité du même suffixe en omettant le geste actuel | `(27,30)`, hors de l'ouverture |

Le producteur vérifie le suffixe **déjà choisi** avec le même modèle natif de commandes et de rythmes. Il retient les cellules de séparation observées, le déplacement actuel, la destination et le résultat contrefactuel d'une omission. Il ne relance pas une recherche et ne change pas la route, l'ordre des candidats, les budgets ou les commandes. Cette preuve montre pourquoi ce geste appartient à cette route ; elle ne prétend pas qu'aucune autre route puisse exister.

Le déplacement public et les transferts ont été mesurés dans les niveaux précédents. Les références de contrôle et la calibration du contact restent dans la proposition ; les mesures de rythmes du niveau 5 sont aussi conservées. Leur réemploi exige que les positions et phases attendues correspondent au retour public. Un retour contradictoire ferme la série. Les nouveaux fronts du niveau 6 font l'objet de leurs propres mesures.

## Changement de source

- `translate-coupled-pieces.ts` omet le champ optionnel lorsque la source ne peut pas produire de certificat. La formulation héritée reste disponible et le manque de composition reste compté. Cela s'applique aux trois chemins du producteur, afin qu'une lacune d'explication ne rompe pas la sauvegarde d'un parcours valide.
- `periodicDetourDependency` retient la preuve géométrique et la comparaison du suffixe pour les détours d'une pièce. Il exige des rythmes mesurés, une route sélectionnée exactement reproduite par le modèle et une ouverture effectivement atteinte dans cette projection. Une absence de preuve ou une contradiction produit une lacune, jamais une admission.
- `choice-contact-detour-rationale.ts` compose la nouvelle raison `contacts.detour_for_complete_fitting_route`. Elle dit explicitement que la distance augmente. Le grand composeur des autres familles `choice-route-rationales.ts` reste inchangé.
- `periodic-contact-route.ts` expose une fabrique de projection d'une commande pour réutiliser le modèle existant. Les fonctions de recherche existantes restent inchangées.

Aucun identifiant de jeu, numéro de niveau, parcours enregistré, couleur absolue ou coordonnée fixe ne participe au comportement de production. Le cas public conservé sert uniquement de fixture de test.

## Validation et limites

Les **25 tests ciblés** passent : les 19 contrôles existants des raisons de route et six nouveaux contrôles couvrant la vraie série, sa sérialisation, le retour observé puis contradit, une explication volontairement non établie, deux scènes de transfert distinctes et un rythme ou suffixe non établi. Les transferts modifient la forme du passage, l'origine, l'échelle, les couleurs observées et les associations de commandes ; enlever l'obstruction change le premier geste choisi et supprime la justification du détour.

Le rejeu local utilise :

```sh
SIC_REPLAY_REFERENCES=docs/architecture/sic-replay-reference-levels-20261126.json \
  node scripts/check-sic-choice-rationale.mjs KA59 7 RESULT.jsonl 1 sic
```

Les temps actifs par niveau sont 5,097 / 14,463 / 11,346 / 12,199 / 3,876 / 13,608 / 29,077 secondes, sous les limites respectives 16 / 39 / 25 / 28 / 11 / 21 / 41 secondes.

Un premier essai local avait omis le fichier de références et utilisait à tort un plafond de 80 actions au niveau 7. Sa recherche divergeait à l'action 211 et s'arrêtait à 284 actions. Il est exclu de l'acceptation ; aucun plafond n'a été relevé pour obtenir le résultat final. L'essai retenu vérifie l'égalité des budgets avec le manifeste et avec les reçus de référence.

La correction du parcours ne qualifie pas l'ensemble des phrases : les 311 raisons restent à soumettre à la revue exacte de la candidate figée. Le nouvel audit local garde **11 actions sans certificat de choix composé**, situées au niveau 7. Leur formulation héritée ne devient pas une justification qualifiée. Leurs numéros exacts figurent dans `pendingChoiceActions` du dossier JSON. Le certificat du détour couvre la géométrie d'une pièce ; il ne prétend pas prouver les détours de plusieurs acteurs ou charges. L'attente et le résultat restent à qualifier indépendamment.
