# Lot 02 · LP85 L8 · Pourquoi interrompre la route après A182 ?

**Le clic (50, 25) devait mettre du jaune en (19, 19). La case reste gris clair.** Les quinze gestes suivants devaient porter sa couleur à la marque de droite. Le retour réfute donc une prémisse de la route. Le nouveau plan prévoit d’alimenter cette même marque avec le jaune apparu en (22, 13).

## Cinq gestes, un même but

SIC cherche à placer du jaune simultanément sur les marques (25, 52), (31, 52) et (37, 52), puis à constater la progression officielle. Même `receipt.decision.composition` sur les cinq gestes. Pixels (colonne, ligne) à partir de 1, coin supérieur gauche des cases de 2 × 2. Ajouter 1 aux coordonnées brutes. L’anglais hérité donne d’abord la ligne et compte depuis 0.

| Geste | Avant le clic, retour masqué | Retour mesuré | Conséquence |
|---|---|---|---|
| [A181][a] · (32, 58) | 17 clics, celui-ci compris. Jaune de (19, 28) vers (16, 25), encore 0/3. | Bleu → jaune au point prévu. 34 cases changent, 69/69 conformes. | Continuer le même ticket. |
| [A182][b] · (50, 25) | 16 clics, celui-ci compris. Jaune de (19, 10) vers (19, 19), encore 0/3. | Les deux changements touchent (19, 10) et (22, 13). La case (19, 19) reste gris clair et (22, 13) devient jaune au lieu du gris clair prévu. Bilan de 67 cases conformes sur 69. | Une permutation compatible avant, zéro après. Suspendre le prochain clic en (37, 58). |
| [A183][c] · (50, 30) | Aucune route trouvée. Mesurer la redistribution, sans couleur prédite. | 6 cases changent. Un seul modèle testé convient. Jaune de (16, 16) à (13, 13). | Toujours aucune route dans le budget. |
| [A184][d] · (50, 35) | Parmi les quatre commandes sans mesure, tester celle de gauche. | 7 cases changent. Un seul modèle testé convient. Jaune de (16, 25) à (13, 22). | Une route de cinq clics devient disponible. |
| [A185][e] · (50, 35) | Réutiliser aussitôt l’effet mesuré. Jaune de (13, 22) vers (10, 19), encore 0/3. | Bleu → jaune au point prévu. 7 cases changent, 69/69 conformes. | Premier clic confirmé. Quatre restent projetés. |

**0/3 avant et après chaque geste.** Ce total attendu est exact même à A182. SIC vérifie les 69 cases. Les trajets du jaune sont des correspondances calculées entre images, sans identité individuelle visible.

## Ce qui justifiait la suite et ce qui l’invalide

**Composer.** Pour chaque commande dont une seule permutation est retenue, SIC peut retrouver la source de la couleur de chaque marque. Il [remonte les trois marques ensemble][bfs] par recherche en largeur jusqu’à trouver trois sources jaunes [dans le budget][plan]. À A181, aucun départ en (37, 58) ou (50, 25) ne donne de route en 17 clics ou moins. Pourtant (50, 25) intervient au deuxième clic. Les modèles des clics (32, 58) puis (50, 25) renvoient aux mesures A178 et A180 (`modelReturnAction`). Le ticket engage 16 gestes sur 17. A181 et A182 relèvent du même plan (`planRevision = 181`, indices 0 et 1). Le retour d’A181 autorise la continuation.

**Remonter la dépendance.** Le jalon affiché (25, 52) diffère de la marque (37, 52) qui justifie A182. Le [calcul sans ce clic][skip] conserve les quinze gestes suivants. Leurs trois sources, juste après A182, sont (16, 25), (16, 16) et **(19, 19)**. Avec le retour prévu, on projette trois jaunes. En omettant le clic ou en partant du retour réel, on projette jaune, jaune, gris clair. Les deux états diffèrent ailleurs. Même en accordant au modèle contesté ses huit utilisations ultérieures, le calcul échoue. Cette suite n’a pas été exécutée dans la fenêtre.

**Réviser.** Une route toujours compatible peut perdre sa priorité au profit d’une route moins coûteuse. Ici, le [contrôle][check] signale `slot_permutation_contradicted` avant toute solution de remplacement. En réajustant le modèle sur ce seul retour, nous trouvons trois permutations candidates. Aucune ne correspond à celle que SIC retenait pour (50, 25). L’[intersection][keep] est vide. La cause physique demeure inconnue.

**Conserver.** La disposition, le but, les couleurs effectivement lues et les modèles de (32, 58) et (37, 58) subsistent. Le premier vient d’être confirmé. Le second reste disponible sans nouvelle validation. L’[historique][rev] `facts.revision` explique la rupture. Les modèles compatibles et le plateau courant alimentent la recherche.

## De la première mesure à la reprise

A183 est le premier essai utile après la rupture. SIC passe de l’application d’effets connus (P07) à la mesure (P05). Il ne lui reste aucun modèle compatible pour (50, 25). Il compare donc les couleurs juste avant et après le clic sur une autre commande pour identifier sa permutation. Parmi cinq commandes sans mesure dans cette disposition, aucune n’offre d’alignement inédit. L’[ordre de sélection][trial] retient la colonne de gauche puis (50, 30) au-dessus de (50, 35). A184 applique le même ordre. Chaque essai coûte un clic et modifie le plateau. A183 donne un premier effet utilisable. Rien ne démontre un gain d’information maximal.

À A185, SIC revient à P07. Les départs en (50, 35), (50, 30) et (32, 58) se valent en cinq clics. La recherche trouve d’abord le premier. (37, 58) reste évalué, sans route aussi courte. Le plan utilise **(50, 35) deux fois, (50, 30) une fois, puis (32, 58) deux fois**.

| Source avant A185 | Après les trois clics préparatoires prévus | Après le quatrième | Marque au cinquième |
|---|---|---|---|
| (13, 22), jaune lu après A184 | (7, 16) | (4, 13) | (25, 52) |
| (13, 13), jaune lu après A183 | (10, 10) | (7, 7) | (31, 52) |
| (22, 13), jaune inattendu d’A182 | (22, 13) | (19, 10) | (37, 52) |

**Condition de poursuite.** Le prochain geste reste justifié si l’époque et la disposition sont inchangées, la commande toujours identifiée, les couleurs conformes et le coût admissible. Si une prémisse cède, suspendre la suite dépendante et recalculer depuis le retour. À défaut de route abordable, mesurer un effet inconnu accessible. Pour rétablir l’ancienne suite, il faudrait justifier à nouveau ses opérateurs et retrouver les couleurs exigées à leurs sources dans le budget. Le jaune en (19, 19) était nécessaire à cette suite précise. A185 montre comment un autre ordre peut s’en dispenser dans le modèle.

## Que vaut chaque mesure à état fixe ?

**Calcul de l’analyste sur les images archivées.** Avant A183, les deux permutations conservées ne donnent aucune solution, même en épuisant les triplets accessibles. Avant A184, avec la mesure d’A183, la plus courte route demanderait 51 clics. SIC limite sa recherche au minimum du budget restant et de 32 moins son compteur local.

| Avant A185, même image et même but | Tous les modèles valides | Sans le modèle d’A183 | Sans le modèle d’A184 | Sans (32, 58) | Sans (37, 58) |
|---|---|---|---|---|---|
| Minimum calculé en clics | **5** | 16 | 35 | 16 | 5 |

Sans le modèle d’A183, il reste une route plus longue. Sans celui d’A184, le minimum dépasse même le plafond de 32. Ces contrôles conservent les conséquences visibles des deux clics. Ils ne disent pas ce qui se serait passé en sautant physiquement un essai. Le budget global exact restant et les temps par décision restent inconnus.

<details>
<summary>Reproduire le contrôle sans rejouer le niveau</summary>

Source native [26a616e9][src], [exécution 48562912677][run]. [Revue figée][review] sur `1e48ce6c`, L8 gestes 74–78. Pour les cinq [paquets][pack] `action-181.json.gz` à `action-185.json.gz`, SHA-256 décompressés, empreintes `proof` des images et résumés, 15 paires de textes et quatre raccords image/référence vérifiés. Les prévisions proviennent de `proposal.route` et `choice.facts`, les observations de `before.frame`, `after.frame` et `receipt.nativeCheck`. `facts.revision` conserve le retour d’A182, puis zéro, une et deux mesures à A183, A184 et A185.

1. Lire les 69 carrés uniformes avec [orbitValues][read] dans l’ordre de `JSON.parse(facts.revision.layout)[1]` d’A183. Cibles d’indices 25, 38 et 53, encre 11.
2. Pour chaque commande du préfixe d’A181, [ajuster][fit] les couples `values → prediction` de cette proposition et intersecter par commande. Il reste une seule permutation par commande. Pour les deux mesures, ajuster exclusivement les couples d’images réelles d’A183 et A184. Les projections d’A185 servent de contrôle. La géométrie fournit deux cycles coudés candidats et aucun radial.
3. Cycles reconstruits, indices à partir de 0. Chaque position envoie sa couleur à la suivante, la dernière à la première. Les autres restent fixes.

| Commande | Cycles |
|---|---|
| u · (32, 58) | `(0 25 24 23 22 21 20 19 14 11 8 6 4 2) (1 38 37 36 35 34 33 32 31 27 18 13 10 7 5 3) (9 53 52 51 50 49 48 47 46 45 39 30 26 17 12)` |
| v · (37, 58) | Inverse de u |
| x · (50, 25) | `(9 10 12)`, réfuté à A182 |
| p · (50, 30) | `(1 13 10 7 5 3)` |
| q · (50, 35) | `(0 14 11 8 6 4 2)` |

4. Refaire [orbitRoute][bfs] avec u, v, x avant A181. On retrouve `uxvxuxuxxuxxuxxuu`, dont les 16 premiers clics correspondent au ticket. Supprimer x après A182. Pour le contrôle, porter la borne à 69³, qui couvre tous les triplets. Chercher jusqu’à la première solution ou épuisement. Les quatre modèles donnent `qqpuu` avant A185. Les départs concurrents et les projections des deux tickets concordent.
5. Contre-vérification indépendante en sens direct. Partir des trois indices portant 11. Appliquer chaque commande admissible au triplet, trier celui-ci et ne visiter chaque triplet qu’une fois, en largeur. S’arrêter au triplet `(25, 38, 53)` ou à file vide. Les distances et les absences de route concordent. Seules les permutations reconstruites sont évaluées.

</details>

## Anglais · retour au lot 3 d’explicabilité

La [revue][review] propose six champs sur quinze, *Why* A183–185 et *Check* A181, A182 et A185. Les neuf autres restent à l’hérité, dont les cinq *Observed*. Les candidats comptent 137, 9, 25, 29 et 28 pixels modifiés mais perdent les cases utiles. À A183–184, “The return supported the prediction” attribue une prévision à des essais où `prediction` et `matched` valent `null`. Seul `experimentVerdict` vaut `supported`.

**Propositions humaines pour les lacunes.** Conserver les trois *Check* proposés, qui nomment la case, le jaune et le total attendu. Pour les deux autres, remplacer “earlier position” par “Compare each slot’s color immediately before and after this click.” Aucun changement d’admission.

| Geste | Why · avant le clic | Observed · après le clic |
|---|---|---|
| A181 | The shortest route SIC found to all three marks takes 17 clicks. It uses the control we just measured at (50, 25) on the second click. Starting at (37, 58) or (50, 25) gave no route that short. Clicking (32, 58) should move yellow from (19, 28) to (16, 25) on the way to (25, 52). | The slot at (16, 25) turned from blue to yellow. All 34 changes matched the prediction. None of the three marks matched. |
| A182 | The first click worked. With 16 clicks left on this route, (50, 25) should move yellow from (19, 10) to (19, 19). If we skip this click and keep the next 15 unchanged, the model leaves the right mark at (37, 52) light gray. | The slot at (19, 19) stayed light gray. Yellow appeared at (22, 13) instead. Two slots changed. The count of matching marks stayed at zero as expected. |
| A183 | The model for (50, 25) predicted yellow at (19, 19), but the slot stayed light gray. SIC found no route within budget using the remaining models. Of five unmeasured controls, (50, 30) is the upper one in the leftmost column. Test how it moves the colors. | Six slots changed color. Only one of the rearrangements tested fits all 69 slots. |
| A184 | Even with the effect of (50, 30) measured, SIC found no route within budget. Test (50, 35), the leftmost of the four unmeasured controls. | Seven slots changed color. Only one of the rearrangements tested fits all 69 slots. |
| A185 | Three different first moves lead to a five-click plan for all three marks. SIC found this one first. Use the control we just tested at (50, 35) twice, then (50, 30) once and (32, 58) twice. The first click should move yellow from (13, 22) to (10, 19) on the way to (25, 52). | The slot at (10, 19) turned from blue to yellow. All seven changes matched the prediction. None of the three marks matched. |

**Portée.** Aucun rejeu du niveau. Aucun verdict sur les gestes exécutés après A185 ou sur un transfert. La comparaison interjeux reste réservée au lot 04.

[a]: https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/docs/diagnostics/sic-clarity-lot-3/lp85-native-review-26a616.json#L3362-L3500
[b]: https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/docs/diagnostics/sic-clarity-lot-3/lp85-native-review-26a616.json#L3501-L3647
[c]: https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/docs/diagnostics/sic-clarity-lot-3/lp85-native-review-26a616.json#L3648-L3783
[d]: https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/docs/diagnostics/sic-clarity-lot-3/lp85-native-review-26a616.json#L3784-L3923
[e]: https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/docs/diagnostics/sic-clarity-lot-3/lp85-native-review-26a616.json#L3924-L4080
[bfs]: https://github.com/yannick-fontan-1981/sra-playground/blob/26a616e971b3258216a4489f9d7b485e8073df65/src/logos-engine/v6-orbit-constraints.ts#L175-L207
[plan]: https://github.com/yannick-fontan-1981/sra-playground/blob/26a616e971b3258216a4489f9d7b485e8073df65/src/sic/slot-permutation.ts#L343-L381
[skip]: https://github.com/yannick-fontan-1981/sra-playground/blob/26a616e971b3258216a4489f9d7b485e8073df65/src/sic/slot-permutation.ts#L86-L96
[check]: https://github.com/yannick-fontan-1981/sra-playground/blob/26a616e971b3258216a4489f9d7b485e8073df65/src/sic/slot-permutation.ts#L462-L478
[keep]: https://github.com/yannick-fontan-1981/sra-playground/blob/26a616e971b3258216a4489f9d7b485e8073df65/src/sic/slot-permutation.ts#L504-L521
[rev]: https://github.com/yannick-fontan-1981/sra-playground/blob/26a616e971b3258216a4489f9d7b485e8073df65/src/sic/slot-permutation.ts#L39-L70
[trial]: https://github.com/yannick-fontan-1981/sra-playground/blob/26a616e971b3258216a4489f9d7b485e8073df65/src/sic/slot-permutation.ts#L297-L328
[src]: https://github.com/yannick-fontan-1981/sra-playground/commit/26a616e971b3258216a4489f9d7b485e8073df65
[run]: https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48562912677
[review]: https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/docs/diagnostics/sic-clarity-lot-3/lp85-native-review-26a616.json#L3362-L4080
[pack]: https://github.com/yannick-fontan-1981/sra-playground/tree/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/docs/diagnostics/sic-clarity-lot-3/evidence-26a616/LP85
[read]: https://github.com/yannick-fontan-1981/sra-playground/blob/26a616e971b3258216a4489f9d7b485e8073df65/src/logos-engine/v6-orbit-constraints.ts#L144-L156
[fit]: https://github.com/yannick-fontan-1981/sra-playground/blob/26a616e971b3258216a4489f9d7b485e8073df65/src/sic/slot-permutation.ts#L278-L295
