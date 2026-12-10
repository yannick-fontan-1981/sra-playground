# MIND — conserver la portée de la comparaison

## Reçu déclencheur

Relecture native de `1bdb93530c95b7e3d682f3fb0fdefb2969759214`, run `48479980776`, artefact `16370501522`. Le ZIP contrôlé a le SHA-256 `0adc71de7fcee063b7ba2ecdb0f97367deda4f5ff288506804f0b7a4698c85bd`. La revue historique de ce SHA reste valable et ne reçoit aucune note anticipée pour le correctif.

À L6 A70, les faits conservent `evaluatedTrials: 52` et le Why composé dit « among 52 compared trials ». À A71–74, la continuation conserve le plan et sa borne `worstResidual: 155`, mais ne conserve pas le nombre d'évaluations. Le Why perd alors la qualification « among the trials compared » de l'héritage et peut se lire comme une optimalité globale. La même omission apparaît sur les autres saisies de la portée dont la borne existe sans compteur d'évaluations.

## Correctif privé

`feedbackChoiceRationale` borne désormais toujours la minimisation aux essais comparés. Quand le nombre est connu, la phrase reste « among 52 compared trials » ; sinon, elle dit « among the compared trials ». Aucun compteur n'est reconstitué, aucune action jouée n'est confondue avec une évaluation, aucun choix ou état logique ne change. Le producteur et le rendu communs ne sont pas modifiés.

Exemple L6 A71, fin du Why :

- Avant : `The selected trial minimizes the worst-case count of the answers.`
- Après local : `The selected trial minimizes the worst-case count of the answers among the compared trials.`
- Preuve : même `trial`, `worstResidual`, `continuedPlan`, absence réelle de `evaluatedTrials` dans les faits natifs de A71 ; le calcul de la borne vient du plan choisi parmi les essais effectivement comparés, pas d'une preuve d'optimalité sur tout l'espace.

## Validation déjà réalisée

18 tests passent dans `sic-feedback-trial-clarity.test.ts` et `sic-choice-family-rationales.test.ts`. Le nouveau test reprend les cadres publics réels de A71 et A76 et vérifie les commandes inchangées, la qualification sans nombre inventé, et l'absence de revendication de minimisation si la borne du plan est retirée. Le test A70 conserve la formulation « 52 compared trials » et exclut « tested trials ».

Journal local : `mind-boundary-tests.log`, à garder dans les artefacts, hors de cette note Git.

## Prochaine action exacte

Rejouer MIND depuis L1 sur le SHA qui intégrera ce correctif, puis comparer Why A2–3, A5–7, A71–74, A76–80, A82–86 et A88–92 aux textes de `1bdb9353`. Vérifier l'identité des autres champs, des commandes, des effets, des préfixes et des budgets. La relecture native et sa note seront enregistrées sur ce nouveau SHA. Aucun rejeu HPDL n'est requis par ce correctif.
