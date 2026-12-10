# Lot 03 · SS05 L3 · Que change le contact d’A139 ?

**SIC pouvait prévoir le rapprochement des motifs. Il devait encore observer si le passage se libérait.** Avec les deux motifs côte à côte, le deuxième pas vers le haut serait bloqué. Sans eux, SIC calcule deux pas vers le haut puis onze vers la gauche. Sa mémoire antérieure suffit à retrouver ces treize pas sur la nouvelle image.

Le contact est nécessaire **depuis la position étudiée, dans le modèle local testé**. Le choix d’agir immédiatement tient au ticket en cours. La nécessité du contact pour toute solution du jeu reste ouverte.

## A139 · Décision relue avant de voir le retour

Le but reste la progression officielle. Pour rejoindre la sortie en (7, 5), le contour doit entrer dans le couloir par (7, 16) puis traverser (7, 15). Les coordonnées indiquent la ligne puis la colonne, à partir de 1. Ces deux passages obligés sont une **déduction de l’analyste** sur le sol reconnu. SIC a cherché une route sans consigner cette analyse du couloir.

- **Connaissances.** SIC connaît les quatre directions et reconnaît deux exemplaires du même motif rouge et noir, dont la mobilité est attestée en L3, révision 108. Le champ de transport s’étend à deux cases par axe autour du contour. La mémoire conserve aussi un modèle de pièce appris antérieurement, distinct de ces motifs. Le plan initial ne contient aucune référence de contact.
- **Choix du plan.** À la révision 134, la [recherche de sortie][search] exclut notamment les nouveaux contacts entre motifs mobiles. Elle ne trouve pas de route dans la profondeur allouée, avec un plafond de 18 000 états. Aucune marque active ne réclame une recherche d’accès. La recherche d’interaction trouve un contact en six gestes, *Right* puis cinq *Up*. Elle retient la première relation admissible trouvée en largeur. Dans le [groupe de propositions concerné][priority], l’essai de composition vient après le transport ordinaire et les autres accès applicables. La recherche ne classe pas les essais par gain d’information. Ces résultats figurent dans le ticket d’A139. SIC ne relance pas la recherche au sixième geste.
- **Pourquoi maintenant.** Le retour d’A138 confirme le contour en (10, 16) et le motif déplacé en (8, 16). L’autre est en (7, 15). Le [contrôle avant geste][guard] retrouve cette disposition. Il reste un seul *Up*, index 5. Le motif de droite est à portée. Celui de gauche, trois lignes plus haut que le contour, est hors de portée. La [projection][move] place le contour en (9, 16) et le motif de droite en (7, 16), à côté de l’autre.
- **Inconnue.** Le critère [`carry.test_joint_effect`][a] demande de tester l’effet du contact. Si le contour atteint la case prévue, le [contrôle du retour][check] accepte ici soit les deux motifs aux positions projetées, soit leur absence commune. La disparition est donc une possibilité prévue par le contrôle. Rien ne la sélectionne à l’avance. Le ticket s’arrête au test, sans suite engagée vers la sortie.

## Du contact à la première route

| Moment | Observation ou décision | Ce qu’elle autorise |
|---|---|---|
| A139, images 1 à 3 | Les bords se touchent déjà sur un pixel à l’image 1. À l’image 3, les deux carrés de 3 × 3 sont entièrement alignés en (7, 15) et (7, 16). Le contour est en (9, 16). | Le déplacement prévu est visible. On ignore encore l’état final des deux cases. |
| A139, image 8 | Les deux motifs ne sont plus visibles. Entre les images 3 et 8, seuls les 18 pixels des deux cases diffèrent. Le niveau reste le même. | `reachable_composition_observed` satisfait le besoin d’observer et [clôt les six gestes][seal]. Ce verdict seul ne distingue pas les deux issues acceptables. |
| [A140, avant le geste][b] | Le retour d’A139 devient l’entrée du nouveau ticket. La sortie est toujours en (7, 5), le contour en (9, 16). SIC ne repère plus de motif à transporter. | `carry.reuse_feasible_carry_route` engage 13 gestes. *Up* vers (8, 16), *Up* vers (7, 16), puis onze *Left* par (7, 15) jusqu’à (7, 5). |
| A140, image 3 | Le contour atteint (8, 16). Le contrôle donne `local_carry_witnessed`. | Un pas confirmé. La garde du suivant est admise. Les douze autres restent des prévisions dans ce bilan. |

**Ce que SIC conserve et ce qu’il apprend.** La signature mobile et le déplacement *Left* restent connus. Le déplacement *Up*, déjà documenté à la révision 123, reçoit la référence du retour d’A139. SIC [enregistre la relation testée et cette même référence][record] dans sa mémoire. Il n’en déduit aucune loi de destruction. Le changement décisif est que les deux motifs ne sont plus détectés sur le trajet.

**Pourquoi ce fait compte.** Avant A139, la [lecture de la scène][scene] place les motifs dans `other`. La recherche de composition les ajoute aux corps mobiles. Après A139, `other` est vide. Lire uniquement `bodies: []` dans la scène ordinaire aurait laissé cette différence inaperçue. Sans marque à servir, la [recherche locale][route] peut désormais viser directement la sortie. Elle demande aussi un modèle de corps (`body`) **ou** une référence de contact (`contactRef`). SIC possède les deux.

**Condition de reprise.** Retrouver le contour, la sortie et les déplacements utilisables sur la grille relue. Vérifier les occupations et obligations restantes, puis chercher une route dans le budget. Si les deux motifs persistent, le test peut être satisfait sans autoriser cette route. Un seul motif restant contredirait ici les deux issues admises. Pendant le nouveau ticket, une position ou une projection incompatible suspend les gestes qui en dépendent. La progression officielle reste à vérifier séparément.

## Le contact était-il nécessaire ?

**Contrôles de l’analyste, sans rejeu.** Les images 3 et 8 offrent un contrôle à position du contour identique. Soumises séparément à `checkFieldCarryReturn` au dernier index, elles sont toutes deux acceptées. Sur l’image 3, le premier *Up* placerait le contour juste contre le motif en (7, 16), ce que la recherche de composition écarte. Même en l’autorisant, le *Up* suivant ne peut pousser ce motif dans le mur en (6, 16). Sur l’image 8, les deux cases du couloir sont libres.

| Contrôle sur les données archivées | Résultat |
|---|---|
| Appliquer `planFieldCarry` aux huit images d’A139 avec la mémoire du ticket initial, puis avec celle d’A140 | La route apparaît pour la première fois à l’image 8 dans les deux calculs. SIC décide sur le retour final. Les images intermédiaires ne sont pas des tours de jeu. |
| Garder l’image 8 et retirer seulement `contactRef`, puis seulement `body` | Dans chaque cas, mêmes treize commandes et positions. Sans les deux, cette branche ne propose rien. |
| Garder l’image 8 et borner la recherche à 12, puis 13 gestes | Aucune route à 12. À 13, le ticket prévu. Les écarts de deux lignes et onze colonnes fournissent aussi la borne inférieure pour ces déplacements. |

**Une priorité de recherche ne prouve pas une nécessité.** Pour aller plus loin, nous avons exploré depuis l’état avant A139 les positions du contour et des deux motifs sur les 62 cases de sol potentiel. Les quatre translations sont connues. SIC ne repère ni miroir, ni support, ni porte, ni marque. Les nombres ci-dessous sont ceux de cette reconstruction, distincts du calcul d’origine à la révision 134.

| Hypothèse depuis (10, 16) | États atteints en 25 gestes au plus | États après épuisement | Distance à la sortie |
|---|---:|---:|---|
| Écarter tout nouveau contact entre motifs | 170 | 462 | Inaccessible |
| Autoriser le contact et conserver les deux motifs | 171 | 463 | Inaccessible |
| Conserver les deux motifs et lever aussi l’interdiction de voisinage entre contour et motif | 278 | 937 | Inaccessible |
| Retirer les deux motifs au contact, selon le retour observé | 232 | 524 | 14 gestes, A139 compris |

Avec la garde de voisinage, **une seule transition** mène au premier contact, le *Up* depuis la disposition d’A139. Dans ces hypothèses, il faut passer par elle pour obtenir la seule transformation qui ouvre la route. L’instant reste flexible. *Down* puis *Up* rétabliraient la disposition de départ. Si le même contact produisait alors le même effet, le détour porterait le total à 16 gestes sur 25 disponibles. SIC avait déjà préparé l’essai et pouvait le faire sans ce détour.

**Et si un seul motif restait ?** Dans deux variantes calculées à partir de l’image 8, on rétablit un seul des deux motifs de l’image 3. Avec celui en (7, 16), aucune route. Avec celui en (7, 15), le minimum avec la garde de voisinage est de 61 gestes, au-delà des 24 disponibles. En levant cette garde, ce second minimum revient à 13. La contrainte de voisinage compte donc dans le diagnostic. Ces retours hypothétiques ne sont pas observés.

**Limite de la preuve.** Le retour est nécessaire pour départager les deux suites sur ce trajet. Le calcul reste possible sans le champ `contactRef`, grâce au modèle de corps déjà acquis. Pour établir une nécessité dans le jeu, il manquerait une exploration complète des transitions publiques réellement possibles dans le budget, y compris les effets éventuels de la cinquième commande, les retours en arrière et les préparations différentes. Une seule solution vérifiée sans ce contact réfuterait la nécessité générale.

## Anglais · retour au lot 3 d’explicabilité

Les [textes hérités et composés][english] et les [six signatures qualifiées dans le rendu combiné][combined] ont été vérifiés. La qualification éditoriale est distincte de l’audit natif, qui porte encore `criterion_semantics_not_reviewed` sur les deux décisions. Les formulations ci-dessous sont des **propositions humaines**, sans changement d’admission.

| Champ | Lecture critique | Proposition humaine ou décision |
|---|---|---|
| A139 · Why | L’hérité rappelle la préparation. Le composé précise les positions et l’inconnue, mais laisse croire à une recherche de sortie à cet instant. | When planning these six moves, SIC found no route to the exit that avoided new contact. The pattern on the right is within reach. The one on the left is out of reach. Up should move the outlined piece to row 9, column 16 and bring the patterns side by side in row 7, columns 15 and 16. What happens when they touch is still unknown. |
| A139 · Check | Le composé localise les contrôles. « The pieces at » peut suggérer que les deux motifs sont déjà en ligne 7. | Check whether the outlined piece reaches row 9, column 16 and the pattern in row 8 moves up beside the other one. At the end, which patterns are still visible in row 7, columns 15 and 16? Check for changes elsewhere too. |
| A139 · Observed | Le composé documente le contact et l’absence finale. « Touched in frame 3 » peut être lu comme le premier contact. | The outlined piece reached row 9, column 16. The pattern in row 8 moved up. By frame 3 the two patterns were side by side in row 7, columns 15 and 16. Neither was visible there in frame 8. |
| A140 · Why | Le composé corrige la mention de support du [candidat antérieur][prior]. Il nomme la sortie, mais laisse au lecteur le lien entre les cases libérées et le trajet. | After action 139, SIC found no movable pieces. The two cells where the patterns met are now clear. The 13-step route goes up twice to row 7, column 16, then left eleven times to the exit in column 5. This first Up should take the outlined piece to row 8, column 16. |
| A140 · Check | L’hérité demande de surveiller des pièces absentes. Le composé donne le départ et l’arrivée du pas à vérifier. | Conserver le composé. |
| A140 · Observed | L’hérité affirme que les pièces ont gardé leur position. Le composé décrit uniquement le déplacement mesuré du contour. | Conserver le composé. |

<details>
<summary>Sources et reproduction des contrôles</summary>

- Branche documentaire vérifiée à `4e4e4ed0`. [Source native][src] de la [série 17][run], [archive][zip] vérifiée par le SHA-256 de la [revue figée][review] sur `1e48ce6c`. Lire dans `SS05/native.jsonl.audit.jsonl` les intervalles `(byteOffset, bytes)` d’[A139][a] et d’[A140][b], ainsi que les deux fichiers `SS05/action-139.json` et `SS05/action-140.json`. Les contrôles reprennent les empreintes du [vérificateur][verify] pour les résumés et les observations publiques. Les références de décision et de retour, les commandes proposées et les six paires de textes concordent. Même état public entre le retour d’A139 et la décision d’A140, révision 140, empreinte de grille `4f2411f567b38c9d`.
- [Paquet de série 16][packet] vérifié par son [manifeste][manifest]. Filtrer sur `action` 139 et 140. Images publiques identiques à la série 17. Les deux premiers niveaux comptent 36 et 65 gestes. A139 et A140 sont les gestes 38 et 39 du L3. Le reçu de série 17 donne 62 gestes et 104 000 ms de plafond, 4 961 ms comptabilisés pour le niveau entier. Il reste 25 puis 24 gestes avant décision. Pas de durée isolée attribuée à l’essai.
- Lire `availableDecision.proposal.fieldCarryPlan` avant chaque geste, puis `receipt.nativeCheck` et `acquiredState.trace`. Vérifier `admitFieldCarry` et `checkFieldCarryReturn` aux indices 5 et 0. Comparer les `steps` de [`planFieldCarry`][route] avec les cinq entrées publiques dans l’ordre, le retour comme référence courante, 24 gestes, marques vides et mode ordinaire. Conserver les directions en retirant un témoin de mémoire. La référence du retour sert également de preuve pour *Up*. L’anglais d’A140 s’appuie sur [le cas d’un déplacement sans pièce associée][solo].
- Pour la recherche indépendante, partir de `publicBefore.frame` d’A139. Lire [`picture`][scene], puis [`withMotifs`][motifs] avec la signature du plan. Le coin brut d’une case (ligne, colonne) est `(3 × colonne − 1, 3 × ligne − 1)`. Le sol potentiel obtenu est identique sur les images 3 et 8. En retirant séparément (7, 16) et (7, 15) du graphe de ce sol, on isole respectivement 18 et 17 cases du côté de la sortie.
- Parcourir en [largeur][frontier] les états `(acteur, liste ordonnée des motifs)` depuis `summary.choice.facts.before`. Pour chaque direction, appliquer [`project`][move], puis les [filtres][search] suivant la ligne du tableau. Tester le nouveau voisinage orthogonal des deux motifs avant de les retirer dans la dernière variante. Compter l’état initial, dédupliquer à l’insertion, poursuivre après la première sortie jusqu’à file vide. Pour les deux variantes à un motif, garder la pose du contour de l’image 8 et recopier seulement les neuf pixels de la case choisie depuis l’image 3. Un second calcul indépendant sur les centres des cases donne les mêmes distances et absences de route.

</details>

[a]: https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/docs/diagnostics/sic-clarity-lot-3/series-17-review.json#L711-L777
[b]: https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/docs/diagnostics/sic-clarity-lot-3/series-17-review.json#L778-L843
[english]: https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/docs/diagnostics/sic-clarity-lot-3/series-17.md#L120-L142
[combined]: https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/docs/diagnostics/sic-clarity-lot-3/series-17-combined.json#L377-L406
[prior]: https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/docs/diagnostics/sic-clarity-lot-3/series-17-before.json#L257-L317
[search]: https://github.com/yannick-fontan-1981/sra-playground/blob/ccbfd53b4b0bb89a143d19b712c9a47145eea5d0/src/sic/observed-field-carry.ts#L535-L598
[move]: https://github.com/yannick-fontan-1981/sra-playground/blob/ccbfd53b4b0bb89a143d19b712c9a47145eea5d0/src/sic/observed-field-carry.ts#L312-L339
[guard]: https://github.com/yannick-fontan-1981/sra-playground/blob/ccbfd53b4b0bb89a143d19b712c9a47145eea5d0/src/sic/observed-field-carry.ts#L855-L879
[check]: https://github.com/yannick-fontan-1981/sra-playground/blob/ccbfd53b4b0bb89a143d19b712c9a47145eea5d0/src/sic/observed-field-carry.ts#L882-L907
[seal]: https://github.com/yannick-fontan-1981/sra-playground/blob/ccbfd53b4b0bb89a143d19b712c9a47145eea5d0/src/sic/public-input-exploration.ts#L2009-L2020
[record]: https://github.com/yannick-fontan-1981/sra-playground/blob/ccbfd53b4b0bb89a143d19b712c9a47145eea5d0/src/sic/public-input-exploration.ts#L2237-L2255
[scene]: https://github.com/yannick-fontan-1981/sra-playground/blob/ccbfd53b4b0bb89a143d19b712c9a47145eea5d0/src/sic/observed-field-carry.ts#L107-L230
[route]: https://github.com/yannick-fontan-1981/sra-playground/blob/ccbfd53b4b0bb89a143d19b712c9a47145eea5d0/src/sic/observed-field-carry.ts#L759-L840
[motifs]: https://github.com/yannick-fontan-1981/sra-playground/blob/ccbfd53b4b0bb89a143d19b712c9a47145eea5d0/src/sic/observed-field-carry.ts#L504-L533
[frontier]: https://github.com/yannick-fontan-1981/sra-playground/blob/ccbfd53b4b0bb89a143d19b712c9a47145eea5d0/src/sic/composition-frontier.ts#L1-L35
[src]: https://github.com/yannick-fontan-1981/sra-playground/commit/ccbfd53b4b0bb89a143d19b712c9a47145eea5d0
[run]: https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48633893947
[zip]: https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48633893947/artifacts/16450288775
[review]: https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/docs/diagnostics/sic-clarity-lot-3/series-17-review.json
[verify]: https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/docs/diagnostics/sic-clarity-lot-3/verify-17.mjs#L21-L84
[packet]: https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/docs/diagnostics/sic-clarity-lot-3/series-16-SS05-12.json.gz
[manifest]: https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/docs/diagnostics/sic-clarity-lot-3/series-16-manifest.json#L1999-L2003
[priority]: https://github.com/yannick-fontan-1981/sra-playground/blob/ccbfd53b4b0bb89a143d19b712c9a47145eea5d0/src/sic/public-input-exploration.ts#L1095-L1108
[solo]: https://github.com/yannick-fontan-1981/sra-playground/blob/ccbfd53b4b0bb89a143d19b712c9a47145eea5d0/src/sic/choice-field-carry-step.ts#L107-L121
