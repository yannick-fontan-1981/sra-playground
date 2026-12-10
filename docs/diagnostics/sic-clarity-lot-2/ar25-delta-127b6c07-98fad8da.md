# AR25 — delta relu de 127b6c07 à 98fad8da

## Résultat

**Huit niveaux, 255 actions et préfixes F identiques. Les 148 Why et 11 Check modifiés sont relus ; les 22 réserves Why et 11 réserves Check sont levées sur ce parcours. Note dynamique : 4,2/5.**

La source évaluée est `98fad8daecf669d72878416491c0d373c90f23a1`, run `48480804182`, job `148927631974`, artefact `16370493982` (`sha256:09d97d9a889c6f90d428a34ef34b38fdea4cf91524c3439344d80b491a51e5b3`). L’export des preuves `48486786372`, job `148947548516`, relit cet artefact sans nouveau rejeu.

Le [registre de delta](ar25-delta-127b6c07-98fad8da.json) contient les 255 actions, les textes exacts, les faits et leurs empreintes, les offsets natifs, les jugements indépendants et les raisons de reprise des champs identiques. La [revue précédente](ar25-delta-874aeb06-127b6c07.md) reste figée à **3,8/5 sur 127b6c07**.

| Élément comparé | Changements 127→98 |
| --- | ---: |
| Why | 148 |
| Check | 11 |
| Alternatives Observed | 0 |
| Texte hérité de la même action | 0 |
| Faits retenus | 0 |
| Commandes et frames publics avant/après | 0 |
| Métadonnées des crops | 1 : A225 |

Les 107 Why, 244 Check et 255 Observed identiques reprennent explicitement leur revue antérieure, après contrôle de l’identité du texte, de l’hérité, des faits et des frames. Le delta a été lu dans l’ordre des actions. Dix comparaisons visuelles du SHA98 ont été examinées : **A19, A33, A79, A132, A133, A209, A210, A225, A226, A255**. Les autres images ne sont pas déclarées relues et aucun Playground publié n’a été inspecté live.

## 1. La même commande porte deux mesures, pas deux options physiques

À **A19**, l’ancien candidat disait :

> Left ranks first among 2 compatible controls with the priority of the role of the vertical line of reflection at pixel (35, 2).

Le candidat98 dit :

> The measured displacement of the vertical line of reflection at pixel (35, 2) ranks before the transferred displacement of the pieces.

Les deux entrées `eligibleControls` portent **ACTION3** et le même déplacement `[-1,0]`, mais des rôles `axis` et `piece`. Le nouveau texte expose le fait qui départage : la mesure de la ligne actuelle a priorité sur la mesure transférée des pièces. Il ne fait plus croire à deux boutons concurrents. Le plan choisi, son point requis et le prochain point projeté restent nommés.

Même correction vérifiée à **A30–35 et A70–74**. À A33/A34, la couverture peut diminuer pendant cette préparation ; le rôle dans le plan choisi demeure explicite, sans déclarer ce geste nécessaire à toute solution.

## 2. Un total constant peut cacher un échange de cibles

À **A79**, l’ancien candidat disait :

> The projected movement keeps the coverage unchanged.

Le candidat98 distingue le compteur et les objets couverts :

> The projected movement keeps the count of the covered cells unchanged.

Il ajoute que deux cellules marquées doivent perdre leur couverture et que deux autres cibles doivent être couvertes. Les faits retenus valent `coveredBefore=4`, `coveredAfter=4`, `lostTargetCount=2` et `newTargetCount=2`. Ce n’est donc pas la même couverture, malgré le même total.

Le même lien a été vérifié pour **A81, A108, A109, A158, A161, A193, A231, A233 et A240**, avec deux ou quatre cibles échangées. Sur les autres paliers, la phrase précise seulement que le **nombre** reste constant ; les faits y donnent zéro nouvelle cible et zéro perte. La cible finale du plan reste distincte du retour immédiat.

## 3. Le destinataire de Space doit être observé

Les onze Check de sélection orthogonale ne demandaient que si la sélection changeait et si l’arrangement restait fixe. Le candidat98 conserve ces contrôles et ajoute :

> Identify the recipient of the selection after Space.

Cette question reprend le détail utile de l’hérité : quelle pièce ou ligne reçoit effectivement le marqueur ? Elle ne promet pas que ce sera l’objet souhaité par le plan. Les onze actions relues sont **A95, A101, A130, A132, A152, A174, A184, A199, A215, A225 et A242**.

Les deux contre-exemples décisifs restent lisibles dans l’ordre :

- **A132 → A133** : le plan souhaite la pièce à (44,14), mais la sélection reçue porte sur celle à (53,29). Le geste suivant cite le retourA132 et déplace le destinataire réel.
- **A225 → A226** : la pièce souhaitée est à (23,23), celle effectivement sélectionnée à (41,41). Le retourA225 fonde le changement de foyer décrit au geste suivant.

Le cropA225 passe à **33×63** et contient maintenant l’objet souhaité auparavant exclu, la ligne de départ et l’objet qui reçoit la sélection. L’inspection visuelle confirme que cette comparaison est possible. Les frames publics restent exactement les mêmes.

## 4. Les limites d’Observed restent visibles

Les **255 Observed demeurent orange**. Ils sont inchangés et leurs détails manquants ne sont pas compensés par les améliorations de Why/Check. Les motifs déplacés, compteurs de pixels et fins officielles perdent encore l’identité du contributeur, le rôle de sa copie, la sélection réellement reçue, la couverture physique ou la limite de mesure.

La différence entre succès officiel et couverture finale prouvée reste décisive : l’hérité maintient `final coverage remains unverified` à **A17, A28 et A118**. Une admission commune ne doit pas effacer cette limite. Les alternatives Observed sont évaluées séparément ; elles ne sont pas concaténées dans Playground.

## Preuves inspectées

B/R : plateaux publics complets. P/Q : crops réellement attachés aux preuves natives.

![AR25 A19 A33 A79 A132](ar25-98-A19-132.png)

L’axe, les pièces et les cibles permettent de comparer priorité de rôle et échanges de couverture. A132 conserve les deux destinataires possibles.

![AR25 A133 A209 A210 A225](ar25-98-A133-225.png)

À A209, les nouvelles cellules visibles font passer le total mesuré de58 à60. A210 cite ce retour ; le Check préalable d’A209 reste correctement lié au total alors connu. A225 montre maintenant le destinataire souhaité et le destinataire reçu.

![AR25 A226 A255](ar25-98-A226-255.png)

A226 utilise l’objet réellement sélectionné. A255 donne une preuve physique terminale, mais son Observed composé ne conserve pas tous les détails hérités.

## Jugements et note

| Champ | Proposition blanche sur les actions relues | Héritage orange |
| --- | ---: | ---: |
| Why | 255 | 0 |
| Check | 255 | 0 |
| Observed | 0 | 255 |

Ces propositions sont propres aux actions du parcours relu. Le registre commun reste inchangé ; aucune variante extérieure à ce parcours n’est admise par ce bilan.

| Axe | Note | Motif |
| --- | ---: | --- |
| Clarté | 4 | Mesure prioritaire, compteur constant et destinataire réel explicités ; Observed encore trop générique. |
| Fidélité | 4 | Faits inchangés, pas de bouton fictif ni de sélection garantie, distinction entre nombre et identité. |
| Enchaînement | 4 | Révisions de foyer et58→60 liées aux retours ; les descriptions génériques ne ferment pas toute la boucle. |
| Preuves | 4 | 255 chaînes vérifiées, dix comparaisons visuelles ; A225 inclut les deux objets utiles. |
| Couverture décisive | 5 | **40/40**, recalculés sur98, avec **27 variantes**. |

Calcul : `(4+4+4+4+5)/5=4.2`. La couverture mécanique distingue présence du triplet et admission sémantique. La note127 de3,8 et la note historique F restent intactes. Les préfixes natifs sont `[17,11,40,22,28,53,37,47]` ; la trace est `fc3126fd0a24c31285a68826d7c27e5db9a80ff39a6f8276683a89d9149f5d97`. Les audits invalid/future/foreign/untraceable et missingWhy valent zéro.

## Reprise exacte

Aucun nouveau correctif propre ni rejeu AR25 n’est demandé par ce delta. Pour le rapprochement commun, ouvrir sur la source98 dans Playground **A19, A33, A79, A132, A133, A209, A210, A225, A226, A255**, puis les limites finales **A17/A28/A118**. Garder Observed orange jusqu’à ce que son propre texte conserve les faits physiques et leur limite.

Prochaine tâche de cet agent : revue chronologique des **561 actions RE86 sur d693e563**, avec Why/Check/Observed séparés et les preuves natives exportées.
