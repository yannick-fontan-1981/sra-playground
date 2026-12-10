# KATA — clôture du contrôle d’identité des preuves finales

La réserve de comparaison des rasters de la revue `2d56bdb4` est **levée par identité vérifiée**, sans changer la note **3.8/5**, les verdicts éditoriaux ou le statut UI.

Le [job 148947813644](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48486866050/job/148947813644), source de contrôle `db10012306fd4073935c873605ff823b8c02942f`, a comparé les **144** actions KATA de `efef857a` à `2d56bdb4` et revalidé les empreintes de **288 lignes brutes**. Aucune différence dans les matrices `summary.proof.before/after`, les frames publiques, les palettes, les commandes ou les métadonnées de preuve. Les 144 crops de preuve ont été retrouvés dans les frames natives, sans crop manquant. Les sorties structurées exactes figurent dans le JSON associé.

## Portée de la clôture

Les douze inspections visuelles déjà consignées sur **A3, A15, A20, A45, A46, A68, A69, A75, A80, A103, A106 et A144** sont réutilisées pour les témoins finaux identiques. Il ne s’agit pas d’une nouvelle inspection des 144 rasters par ce relecteur. La panne de l’exécuteur reste un fait historique ; le contrôle CI fournit désormais le maillon d’identité qui manquait.

Les deux nouvelles planches proviennent du même artefact :

| Planche | Actions | SHA256 |
| --- | --- | --- |
| `kata-final-part1-2d56bdb4.png` | 3, 15, 20, 45, 46, 68 | `2653ae0663ff76cbc3a9039ab0fa4788ec6e8a0ca8a4f504ff0f52a06239e26b` |
| `kata-final-part2-2d56bdb4.png` | 69, 75, 80, 103, 106, 144 | `721d80065993fdee9c7984708a38ee8710073ec0e60c177e80850da36b87953f` |

Artefact **16373074394**, SHA256 `936bad451f31f2fdb9b8d1d8149b09171d2c0144b5ea33ec11699de5f9e77edb`. Les planches et le manifeste sont sauvegardés par le coordinateur du lot ; leurs chemins d’archive sont conservés dans le JSON.

## Verdict conservé

Why **144/144** et Check **144/144** admissibles sur le périmètre relu. Observed réellement affiché : **0/144** admissible. Les **144 candidats propres** restent admissibles à l’intégration commune, avec **52** retours immédiats et **92** retours différés. Aucune admission blanche n’est activée par ce supplément. La note reste **3.8/5** et la couverture décisive **20/20**.

Prochaine action exacte : raccorder le lecteur `readPreviewPlacementReturn` et le composeur `composePreviewPlacementReturn` au rendu commun avec identité des refs et moment de publication explicite. À ouvrir pour le contrôle : **L1 A6→A8**, où le résultat A6 est publié dans `A8 acquiredState.trace/47/facts` ; **L4 A45–46**, opérateur encore ambigu ; **L4 A68**, outline entier et préservation des autres pièces non confirmée ; **L6 A144**, fin observée. Ne pas transformer ces retours tardifs en connaissances disponibles avant leur action.
