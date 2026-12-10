# FOGW — delta après la revue native 745d9eb4

Base relue : `745d9eb4618e91b1188c01d86f503f8eb59ace42`, run `48475744479`, artefact `16369221071`. Les blobs de base de ces quatre fichiers existants ont été revérifiés sur `codex/sic-clarity-lot-4` avant remise. Aucune ref n’a été écrite par l’agent.

## Défauts corrigés dans le producteur privé

**Couleur du carrier courant, L4 A70–72.** La mémoire d’activation conserve `carrierInk=10`, qui identifie la pièce initiale cyan. Après l’arrivée A69, les quatre coins de la pièce au support `(50,10)` sont blancs (`0`). `offerActivation` mesure maintenant `receptionServiceCarriers(rows, local.layout)` et transmet la couleur seulement si le carrier unique est au point `local.at`. La mémoire, les commandes et les conditions de décision restent identiques. Si ce match manque, la couleur est omise ; aucun fallback cyan n’est inventé.

Avant : `Check whether the cyan controlled piece at pixel (50, 10) stays at pixel (50, 10).`

Après sur le même cadre public : `Check whether the white controlled piece at pixel (50, 10) stays at pixel (50, 10).`

Preuve : le retour public A69 est identique au plateau avant A70. Le test passe par le vrai `record` de la famille avant de proposer A70. La mémoire conserve bien `carrierInk=10` pendant que le fait descriptif courant vaut `0`.

**Domaine de comparaison, L1 A9/A11.** Le producteur expose maintenant la liste `alternatives` réellement triée par la branche `experiments`, qui ne contient que les directions encore non mesurées et non exclues. À A9, `Down` et `Left` ont chacune une distance nominale de 16 ; `Up` est déjà mesuré. À A11, seul `Left` reste. Le mot « nominal » et le domaine de comparaison empêchent d’attribuer à ce test une réduction immédiate de la distance actuelle de 12.

Avant : `The nominal direction of Down minimizes the distance of the cyan controlled piece at pixel (50, 38) to the support at pixel (50, 26).`

Après : `The nominal direction of Down ranks first among the unmeasured directions of Down and Left to minimize the distance of the cyan controlled piece at pixel (50, 38) to the support at pixel (50, 26).`

**Repère bleu conservé, L4 A47 et suivantes.** Les étapes `route` et `hold` nomment désormais le support avec `activeColor`, déjà retenu dans la preuve d’activation. Le repère `(42,42)` à contacter reste distinct du support bleu `(50,10)`. Aucun nouveau texte n’annonce une réception observée.

Avant : `The mark of the support at pixel (50, 10) matched the earlier mark of the successful support.`

Après : `The mark of the blue support at pixel (50, 10) matched the earlier mark of the successful support.`

**Relation géométrique du point intermédiaire, L1 A4–7/A10.** La clause existante `minimize` a maintenant une destination `to support`, au lieu de faire du support le propriétaire de la distance. Elle produit `The reachable position at pixel (50, 42) minimizes the distance to the support at pixel (50, 26).` Cette correction utilise les primitives communes existantes sans les modifier.

## Validation locale

30 tests réussis dans trois fichiers :

- `tests/sic-fogw-current-carrier.test.ts` : cadre A69→A70, maintien A70–72, recoloration des quatre coins, absence de match, A9/A11 dont le déplacement peut augmenter la distance, point intermédiaire A4 et cue bleu A47/A58/A70.
- `tests/sic-reception-access-clarity.test.ts` : contact/activation, attente différente de maintien, exclusions de temps liées à l’activation réellement consultée.
- `tests/sic-choice-navigation-rationales.test.ts` : contrats du producteur et absence de causalité rétroactive.

Le journal reste local sous `fogw-delta-tests.log` ; le run natif devra conserver son propre journal dans l’artefact. La fixture `sic-fogw-current-carrier-public.json.gz` contient neuf lignes publiques du natif 745 : A4, A9, A11, A47, A58, A69, A70, A71, A72. Chaque ligne audit a été extraite à son offset et son SHA256 vérifié. Sa provenance est dans `fogw-delta-fixture-provenance.json`.

`fogw-delta-preview.json` contient les textes avant/après et les faits pour ces neuf cadres. C’est une composition sur des preuves retenues, pas un nouveau rejeu depuis L1. La note de qualité 3,0/5 de FOGW reste liée au seul SHA 745 et aux 47 actions relues.

## Reprise exacte

Le parent doit enregistrer les blobs sur `codex/sic-clarity-lot-4`, lancer les trois tests ci-dessus puis rejouer FOGW seul depuis L1. Garder comme focus L1 A1–4, A8–12, A15–18 et L4 A44–49, A52–60, A69–72. Comparer toutes les 47 actions de la portée de revue 745, les trois canaux séparément, avec identité des autres textes/frames et parcours complet identique à F. Ne pas rejouer GABA/HANO si leurs producteurs ne changent pas.

Les cas communs restent orange et documentés : motif des coins absent du lexique, `over 1 cell`, formulation du contact, répétition des repères et Observed générique. Aucun rendu, lexique, registre d’admission ou producteur Observed commun n’est modifié par ce delta.
