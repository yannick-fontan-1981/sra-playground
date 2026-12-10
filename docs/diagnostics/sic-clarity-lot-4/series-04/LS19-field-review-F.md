# LS19 — matrice complète de la portée F relue

**59 actions, 177 décisions de champ : 0 proposition blanche, 177 maintiens en orange. Note inchangée : 1,9/5 sur cette seule portée.**

Le JSON `LS19-field-review-F.json` conserve les textes exacts et une décision indépendante pour Why, Check et Observed sur chaque action, avec faits, références et offsets/SHA256 natifs. Les anciens exemples ne tenaient pas lieu d’une matrice exhaustive ; celle-ci formalise désormais les 177 jugements.

## Portée et attribution

Source native **F `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`**, run **48395000648**. Ces résultats ne sont pas attribués au HEAD du lot.

La projection en lecture seule `317f13628e4b0f74bcfb005d0f81a5d75990ff23`, run **48486931521**, a restauré les textes, clauses, faits et journaux originaux. Elle n’a exécuté aucun jeu. Les anciens/composés sont conservés littéralement dans le JSON ; leurs empreintes ont été recomparées à celles de la projection. Les objets volumineux `model`/`route` restent dans l’artefact complet, avec empreinte et renvoi dans chaque entrée où ils sont omis du log.

Artefact de restauration : [16372332825](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48486931521/artifacts/16372332825), SHA256 `5c03ff20433a66b3b83661d1cfc2a28692fd3372a0e8b355ce69608b42799515`.

Périmètre : **L1 A1–A5 et L8 A279–A332**, lus intégralement dans l’ordre. L2–L7 ne sont pas déclarés relus. Les trois champs de A1–A5/A279–A288 avaient été relus avant l’interruption ; A289–A332 ont été lus dans l’ordre après récupération exacte des archives F.

| Champ | Relus | Propositions blanches | Orange | Texte composé absent |
| --- | ---: | ---: | ---: | ---: |
| Why | 59 | 0 | 59 | 0 |
| Check | 59 | 0 | 59 | 59 |
| Observed | 59 | 0 | 59 | 0 |

## La chaîne que le lecteur doit pouvoir suivre

A279–A285 explorent vers un objectif de visibilité futur. A286–A295 essaient puis répètent des contacts qui changent l’outline. Atteindre cinq carrés ne suffit pas : A291 garde une disposition différente, A293 la réarrange encore, puis A295 obtient enfin l’outline mémorisé. A296 recharge de 5 à 22. Après la recherche A297–A309, les contacts de couleur mènent de cyan à rouge à A312, puis à l’orange cible à A314. Viennent ensuite la recharge nécessaire au trajet de rotation et trois contacts de rotation. A324 obtient le motif complet ; A325 peut donc commencer son retour vers la sortie en préservant cet acquis.

Le Why composé donne souvent la bonne classe de but, mais perd le lieu et la phase immédiate. L’Observed générique qui ne dit qu’« A pattern moved… » efface les résultats qui rendent la phase suivante compréhensible. Ce sont deux défauts évalués séparément.

### Réserves : garder les instants distincts

| Action globale · locale L8 | Réserve avant, fait retenu | Retour hérité de cette action | Prévision encore future |
| --- | ---: | --- | --- |
| A315 · 37 | 4 | 3 moves available after the command | 19 à la station de rotation, après 6 déplacements comprenant la recharge |
| A316 · 38 | 3 | 2 moves available after the command | 19 à la même station, après 5 déplacements |
| A317 · 39 | 2 | hausse mesurée 2 → 22 au refill | 19 à la station de rotation, après les 4 déplacements du plan comptant le geste courant |
| A318 · 40 | 22 | 21 moves available after the command | 19 après les 3 déplacements vers la station |
| A320 · 42 | 20 | tour mesuré, réserve 19 | le motif a encore besoin de contacts de rotation |
| A324 · 46 | 16 | tour mesuré, motif maintenant compatible, réserve 15 | retour à la sortie ensuite |
| A325 · 47 | 15 | motif inchangé, réserve 14 | 7 à la sortie après 8 déplacements |

**Le 3 après A315 est une réserve restante, jamais un coût.** `step.units=19` dans A315–A318 est la réserve projetée à la destination du plan. A317 a `step.effect='charge'` et un `nativeCheck.reason='fog_reserve_restored'` : le geste courant recharge ; le test de rotation est ultérieur. Les valeurs et les libellés natifs ne sont pas réécrits.

### L8 · A295 globale · action locale 17 · Observed

**Hérité**

> The piece reached row 37, column 53. The displayed outline rearranged its 5 filled squares. The outline now matches the remembered exit. The gauge showed 5 moves available after the command.

**Composé F**

> A pattern moved from pixel (53, 33) to pixel (53, 37). The return supported the prediction after Down.

**Décision : orange.** The composed movement/support text omits that the outline finally matches the remembered exit after rearranging five squares, and the gauge is now 5. This loses the achieved subgoal that explains the next phase.

Preuve native : `candidate.jsonl.audit.jsonl`, offset `79851769`, `302721` octets, SHA256 `130576471e937b1a57fe8e3ec75fa62009d35657938fb02618bbbd11ddb70cbd`. Les faits, références chronologiques et le retour acquis sont conservés dans l’entrée A295 du JSON.

### L8 · A315 globale · action locale 37 · Why

**Hérité**

> The exit needs a different orientation. If the station repeats the observed turn, 3 contacts would align the motif. The route to row 21, column 25 takes 6 moves. The gauge shows 4 moves available. The route includes the refill at row 21, column 13. The plan projects 19 moves left on arrival.

**Composé F**

> The current orientation does not match the orientation of the exit so check whether the selected contact may change the orientation to preserve the shape and the modeled alignment requires 3 contacts and 6 required moves exceed 4 available moves so the complete route requires the refill.

**Décision : orange.** The reserve shortfall and three modeled contacts are retained. However, the refill at row 21, column 13, rotation station at row 21, column 25, and projected reserve 19 on arrival are lost. The repeat-turn assumption and the distinction between this approach step and the later rotation contact need to remain explicit.

Preuve native : `candidate.jsonl.audit.jsonl`, offset `86056156`, `323163` octets, SHA256 `daa726abdef5c1a7a276dd15a8be4c4a3f06d997bf822bb55817265e8a70eb7d`. Les faits, références chronologiques et le retour acquis sont conservés dans l’entrée A315 du JSON.

### L8 · A317 globale · action locale 39 · Observed

**Hérité**

> The piece reached row 21, column 13. The gauge rose from 2 moves to 22 moves at the refill. The gauge showed 22 moves available after the command.

**Composé F**

> A pattern moved from pixel (13, 25) to pixel (13, 21). The return supported the prediction after Up.

**Décision : orange.** The actual reserve restoration from 2 to 22 is omitted even though nativeCheck specifically reports fog_reserve_restored. The generic movement/support sentence does not report the purpose achieved now.

Preuve native : `candidate.jsonl.audit.jsonl`, offset `86702297`, `323155` octets, SHA256 `66665d5eb39bf17543f0bde9eb2314fa5cd6e13b2cb813a57d73cad309769a3b`. Les faits, références chronologiques et le retour acquis sont conservés dans l’entrée A317 du JSON.

### L8 · A324 globale · action locale 46 · Observed

**Hérité**

> The piece reached row 21, column 25. The display made the same turn measured earlier. The resulting motif matches the remembered exit. The gauge showed 15 moves available after the command.

**Composé F**

> A pattern moved from pixel (25, 25) to pixel (25, 21). The return supported the prediction after Up.

**Décision : orange.** The displayed motif's measured turn and full match with the remembered exit are omitted, as is reserve 15. This hides the acquired result that justifies changing from station work to exit travel.

Preuve native : `candidate.jsonl.audit.jsonl`, offset `88967100`, `325753` octets, SHA256 `8f26160474fea667ac1e5b19413ad351dda97044b224f46a32c7bd42cd474715`. Les faits, références chronologiques et le retour acquis sont conservés dans l’entrée A324 du JSON.

### L8 · A332 globale · action locale 54 · Observed

**Hérité**

> The winning animation shows the piece at the exit found on the partial map, with the matching motif on the display. The game recorded another completed level.

**Composé F**

> SIC completed level 8.

**Décision : orange.** Official completion is retained, but the winning animation's piece at the partially mapped exit with the matching displayed motif is omitted. The official boundary alone does not restate that physical observation.

Preuve native : `candidate.jsonl.audit.jsonl`, offset `91546610`, `319375` octets, SHA256 `07300d5e4dffcb5706ab6ad4a85aedf01ac4f9022c5fdd3333e3b5eb73dc01c4`. Les faits, références chronologiques et le retour acquis sont conservés dans l’entrée A332 du JSON.

## Matrice des décisions

Les nombres globaux et locaux sont conservés par ligne ; les textes et preuves complets de chaque décision sont dans l’entrée homonyme du JSON. Aucun verdict sur un champ n’est déduit de celui d’un autre.

| Niveau · A globale · locale | Why | Check | Observed |
| --- | --- | --- | --- |
| L1 · A1 · 1 | Orange — The composed text names Up and the first untested command, but no longer asks which visible shape responds. 'The piece' and translation imply an already identified subject while the retained current-piece fact is still null. | Orange — No composed Check is present. Compare the visible shapes to identify the one moving by a regular step; the moving subject is not known in advance. | Orange — The separate one-pixel change at row 3, column 3 disappears. The main movement uses a different coordinate convention (legacy raw board pixels versus rendered 1-based pixels); their correspondence is a shared presentation contract, not evidence of a different physical movement. |
| L1 · A2 · 2 | Orange — Matching dimensions and uncertain access are useful, but the small motif at row 33, column 33 is no longer locatable. The current approach step is not distinguished from the later contact test. | Orange — No composed Check is present. Preserve the immediate approach position and check whether the route remains open, rather than treating this step as contact with the motif. | Orange — The measured piece movement is reduced to a generic pattern movement and prediction support, losing that the motif stayed unchanged. |
| L1 · A3 · 3 | Orange — The contact hypothesis is retained, but the target motif's location and the distinction between this contact and the preceding approach are not retained. | Orange — No composed Check is present. Preserve the comparison at the motif contact and the still-open access test. | Orange — Prediction support and pattern movement lose the independently observed unchanged motif. |
| L1 · A4 · 4 | Orange — The same generic dimension-match phrase is reused after the target changes to row 17, column 33. The new target and why the route changes here disappear. | Orange — No composed Check is present. Preserve the next position on the approach to the newly selected motif, distinct from the earlier target. | Orange — The pattern movement does not retain that the target motif stayed unchanged. |
| L1 · A5 · 5 | Orange — The previous return's support is acknowledged, but the route's final contact at the newly selected target is not located or separated from its prior approach. | Orange — No composed Check is present. Preserve the contact comparison at the new motif, including uncertainty about what contact would establish. | Orange — Completion alone omits the local pixel patch, the nearby unchanged shape, and the explicit uncertainty that contact was not verified. |
| L8 · A279 · 1 | Orange — The 24-tile gain belongs to the projected route endpoint, not necessarily the immediate landing. The future target, three-step horizon's arrival reserve of 19, and its relation to the current gauge value 22 are lost. | Orange — No composed Check is present. Preserve the immediate piece location, map change and movement reserve for this command; the discovery target and its forecast are later in the route. | Orange — The actual six newly revealed tiles, a new floor location, unchanged motif, and reserve of 21 are not preserved by a generic movement/support sentence. |
| L8 · A280 · 2 | Orange — The 24-tile forecast is attached ambiguously to 'selected landing'; the three-command endpoint and reserve 21 now versus 18 on arrival are not retained. | Orange — No composed Check is present. Preserve the immediate piece location, map change and movement reserve for this command; the discovery target and its forecast are later in the route. | Orange — The map discovery, unchanged motif, and measured reserve of 20 are omitted. |
| L8 · A281 · 3 | Orange — The projected 24-tile endpoint gain is not dated to the three-command route. The endpoint and reserve 20 now versus 17 on arrival disappear. | Orange — No composed Check is present. Preserve the immediate piece location, map change and movement reserve for this command; the discovery target and its forecast are later in the route. | Orange — The actual six-tile discovery, unchanged motif, and post-command reserve of 19 disappear. |
| L8 · A282 · 4 | Orange — The composed text does not distinguish the next step from the three-command discovery target. The target location and reserve 19 now versus 16 on arrival are lost. | Orange — No composed Check is present. Preserve the immediate piece location, map change and movement reserve for this command; the discovery target and its forecast are later in the route. | Orange — The actual newly mapped tiles, unchanged motif, and measured reserve of 18 are missing. |
| L8 · A283 · 5 | Orange — The 24 unknown tiles describe the forecast endpoint, but 'selected landing' leaves this timing unclear. The target and reserve 18 now versus 15 on arrival are omitted. | Orange — No composed Check is present. Preserve the immediate piece location, map change and movement reserve for this command; the discovery target and its forecast are later in the route. | Orange — The map discovery, unchanged motif, and remaining reserve of 17 disappear. |
| L8 · A284 · 6 | Orange — The route endpoint forecast is conflated with the selected landing. The target and reserve 17 now versus 14 at the three-step endpoint are lost. | Orange — No composed Check is present. Preserve the immediate piece location, map change and movement reserve for this command; the discovery target and its forecast are later in the route. | Orange — The newly revealed floor, unchanged motif, and actual reserve of 16 are omitted. |
| L8 · A285 · 7 | Orange — The 24-tile forecast lacks its future endpoint and the distinction between reserve 16 now and 13 on arrival after three commands. | Orange — No composed Check is present. Preserve the immediate piece location, map change and movement reserve for this command; the discovery target and its forecast are later in the route. | Orange — The actual six new tiles, unchanged motif, and remaining reserve of 15 are lost. |
| L8 · A286 · 8 | Orange — The mismatch is stated, but the current seven filled squares versus the exit's five and the station at row 37, column 53 are omitted. The four-step approach and reserve 15 now versus 11 on arrival are not fully retained; 'preserve the color' does not locate or stage the shape test. | Orange — No composed Check is present. Preserve the next piece location and map/reserve checks on the approach; the displayed outline is tested at the later station contact. | Orange — The actual piece position, unchanged motif, and reserve of 14 are not all preserved by a generic pattern/support sentence. |
| L8 · A287 · 9 | Orange — The generic shape test omits seven-versus-five filled squares and the station location. It also loses the three-step approach's arrival reserve of 11 against 14 currently available. | Orange — No composed Check is present. Preserve the next piece location and map/reserve checks on the approach; the displayed outline is tested at the later station contact. | Orange — The unchanged motif and actual reserve of 13 are omitted from the reported movement/support. |
| L8 · A288 · 10 | Orange — The motif mismatch loses its seven-versus-five measurement and the station location. The remaining two-step approach and reserve 13 now versus 11 at the station are not completely retained. | Orange — No composed Check is present. Preserve the next piece location and map/reserve checks on the approach; the displayed outline is tested at the later station contact. | Orange — The actual piece stop, unchanged motif, and reserve of 12 lose their separate roles in the aggregate pattern/support text. |
| L8 · A289 · 11 | Orange — The count mismatch (seven filled squares versus five at the exit), the station at row 37, column 53, and the projected arrival reserve of 11 are lost. The supported-change clause does not tell a newcomer which visible outline to compare at this contact. | Orange — No composed Check is present. This contact specifically requires comparing the displayed outline at the station, not only confirming the moving piece's location. | Orange — The generic pattern movement and prediction support omit the measured outline change from seven to six filled squares, the remaining mismatch, and the reserve of 11. |
| L8 · A290 · 12 | Orange — The selected Up step leaves the station so that a later Down contact can test another outline. The composed contact test does not stage this two-move return, locate the station, or preserve the six-versus-five mismatch and projected arrival reserve of 9. | Orange — No composed Check is present. Preserve the immediate piece location at row 33, column 53 and the map/reserve check, while the station remains one step later. | Orange — The observed motif staying unchanged and the actual reserve of 10 are omitted from the generic movement/support sentence. |
| L8 · A291 · 13 | Orange — The six-versus-five mismatch, exact station location and projected reserve of 9 at this one-move contact disappear from the generic supported-change phrase. | Orange — No composed Check is present. Preserve the immediate station location and compare the displayed outline before and after this contact. | Orange — The measured change from six to five squares is omitted, as is the crucial qualification that the outline still differs from the exit and the gauge is 9. |
| L8 · A292 · 14 | Orange — The reader has just seen the square count reach five. The legacy explains that the two arrangements still differ despite equal counts; the generic shape mismatch does not retain this link. It also drops the station location and the two-move return's projected reserve of 7. | Orange — No composed Check is present. Preserve the upward departure location and the map/reserve check without treating this step as the later station contact. | Orange — The unchanged motif and reserve of 8 are lost; movement alone does not explain why the next station test is still needed. |
| L8 · A293 · 15 | Orange — The equal count but different arrangement of five squares, the station location, and the reserve of 7 expected at this contact disappear. These are needed to connect the repeated contact to the unresolved fit. | Orange — No composed Check is present. Compare the displayed outline at the identified station, since equal square count did not settle the fit. | Orange — The rearrangement of five filled squares, the continuing outline mismatch, and the measured reserve of 7 disappear from the generic movement/support output. |
| L8 · A294 · 16 | Orange — The equal-count arrangement mismatch and the two-step departure/return to the same station are no longer concrete. The station location and forecast reserve of 5 on arrival are lost. | Orange — No composed Check is present. Preserve the immediate row-33 position and map/reserve check, separate from the return to row 37. | Orange — The motif remaining unchanged and reserve falling to 6 are not retained. |
| L8 · A295 · 17 | Orange — The equal-count arrangement mismatch, station location and projected reserve of 5 are lost at the final outline-changing contact. These concrete details connect this retry to the previous rearrangements. | Orange — No composed Check is present. Preserve the station location and compare the displayed outline with its pre-contact state. | Orange — The composed movement/support text omits that the outline finally matches the remembered exit after rearranging five squares, and the gauge is now 5. This loses the achieved subgoal that explains the next phase. |
| L8 · A296 · 18 | Orange — The reason to restore reserve is present, but the named refill at row 37, column 57 and the projected 22 moves after arrival are missing. '1 required move is at most 5 available moves' describes reaching the refill, not the reserve needed for later contacts; that distinction remains unexplained. | Orange — No composed Check is present. Preserve the refill location and the separate checks that reserve increases and the refill disappears. | Orange — The actual reserve increase from 5 to 22 is omitted from the generic pattern movement/support text, losing the result of the action's main purpose. |
| L8 · A297 · 19 | Orange — Twenty unmapped tiles is a forecast for the endpoint nine moves away, not a measured gain or necessarily this immediate landing. The endpoint at row 41, column 33 and projected arrival reserve of 13 disappear. | Orange — No composed Check is present. Preserve the immediate row-33/column-57 stop, map change and movement reserve, distinct from the nine-step discovery target. | Orange — The actual gain of one mapped tile, unchanged motif and reserve of 21 are omitted; the reader cannot compare the future forecast with this return. |
| L8 · A298 · 20 | Orange — The 20-tile forecast is still for the eight-step endpoint. The endpoint location and reserve 21 now versus 13 there are lost, while 'selected landing' can be read as the immediate stop. | Orange — No composed Check is present. Preserve the immediate stop at row 33, column 53 plus map and reserve checks. | Orange — The return added no fully revealed tile; that observation, the unchanged motif and reserve of 20 disappear. |
| L8 · A299 · 21 | Orange — The seven-step endpoint, its position and projected reserve of 13 are lost. The 20-tile forecast is not dated clearly enough to distinguish it from this movement. | Orange — No composed Check is present. Preserve the immediate stop at row 33, column 49, map change and reserve. | Orange — The lack of newly fully revealed tiles, unchanged motif and reserve of 19 are omitted. |
| L8 · A300 · 22 | Orange — The discovery endpoint remains six moves away. The composed sentence loses its location and projected reserve of 13, leaving the 20-tile forecast ambiguously attached to the current landing. | Orange — No composed Check is present. Preserve the immediate row-37/column-49 stop and map/reserve checks. | Orange — The return added no fully revealed tile and left the motif unchanged with reserve 18; those measured results disappear. |
| L8 · A301 · 23 | Orange — The search target changes from row 41, column 33 to row 37, column 33, but the composed text gives no location to explain that change. The 18-tile forecast belongs to the four-step endpoint, whose projected reserve of 14 is also lost. | Orange — No composed Check is present. Preserve the immediate row-37/column-45 position and the map/reserve checks. | Orange — The absence of newly fully revealed tiles, unchanged motif and reserve of 17 are omitted. |
| L8 · A302 · 24 | Orange — The three-step endpoint and projected reserve of 14 disappear. The 18-tile forecast remains ambiguously tied to the immediate landing instead of the located discovery target. | Orange — No composed Check is present. Preserve the immediate stop at row 37, column 41 and map/reserve checks. | Orange — The lack of newly fully revealed tiles, unchanged motif and reserve of 16 disappear. |
| L8 · A303 · 25 | Orange — The two-step discovery target at row 37, column 33 and projected reserve of 14 are lost. 'Selected landing' does not separate the immediate stop from the endpoint of the 18-tile forecast. | Orange — No composed Check is present. Preserve the immediate row-37/column-37 stop and compare map and reserve. | Orange — The measured five new mapped tiles, the located open floor at row 45, column 33, unchanged motif and reserve of 15 are omitted. This also hides the observation preceding the next forecast update. |
| L8 · A304 · 26 | Orange — The forecast is now for the immediate endpoint, but its location at row 37, column 33 and projected reserve of 14 are omitted. The text does not give the reader a concrete target for the updated 13-tile estimate. | Orange — No composed Check is present. Preserve the discovery target's immediate location and map/reserve checks. | Orange — The six mapped tiles, open floor at row 29, column 29, unchanged motif and actual reserve of 14 are not retained. |
| L8 · A305 · 27 | Orange — A new discovery target at row 29, column 29 is selected, three moves away. Its location and projected reserve of 11 are lost, so the 15-tile estimate is not clearly linked to that future endpoint. | Orange — No composed Check is present. Preserve the immediate row-33/column-33 stop and compare the map and movement reserve. | Orange — The two new mapped tiles, open floor at row 25, column 29, unchanged motif and reserve of 13 disappear. |
| L8 · A306 · 28 | Orange — The discovery target changes again to row 29, column 25, three moves away. Omitting this location and arrival reserve of 10 leaves the 20-tile estimate attached ambiguously to the current landing. | Orange — No composed Check is present. Preserve the immediate row-29/column-33 position and map/reserve checks. | Orange — The two new mapped tiles, located open floor at row 21, column 29, unchanged motif and actual reserve of 12 are omitted. |
| L8 · A307 · 29 | Orange — The 18-tile estimate is for the two-step target at row 29, column 25. Omitting that target and the projected reserve of 10 leaves the current landing and the forecast endpoint insufficiently distinguished. | Orange — No composed Check is present. Preserve the immediate row-29/column-29 stop and map/reserve checks. | Orange — The measured five mapped tiles, open floor at row 17, column 29, unchanged motif and reserve of 11 are lost. |
| L8 · A308 · 30 | Orange — The discovery target moves to row 29, column 21, two steps away. Its location and forecast reserve of 9 disappear, so the new 20-tile estimate has no concrete endpoint for the reader. | Orange — No composed Check is present. Preserve the immediate row-29/column-25 stop and map/reserve checks. | Orange — The six mapped tiles, open floor at row 21, column 21, unchanged motif and reserve of 10 are omitted. |
| L8 · A309 · 31 | Orange — The target at row 29, column 17, two-step horizon's projected reserve of 8, and the endpoint role of the 21-tile estimate are not fully retained. | Orange — No composed Check is present. Preserve the immediate row-29/column-21 stop and map/reserve checks. | Orange — The seven mapped tiles, open floor at row 17, column 21, unchanged motif and reserve of 9 are omitted; this hides the discovery immediately before the color-station phase. |
| L8 · A310 · 32 | Orange — The cyan-to-orange mismatch and preserving the achieved shape are useful. The color station at row 33, column 13 and reserve of 6 projected there are still lost, and this three-step approach is phrased as a contact test without locating its later contact. | Orange — No composed Check is present. Preserve the immediate row-33/column-21 stop, map and reserve, separate from the later color-station contact. | Orange — The unchanged motif and actual reserve of 8 disappear from the generic movement/support text. |
| L8 · A311 · 33 | Orange — The named color mismatch and shape-preservation motive are retained, but the station location and projected reserve of 6 after the two-step approach disappear. | Orange — No composed Check is present. Preserve the immediate row-33/column-17 stop and map/reserve checks. | Orange — The unchanged motif and reserve of 7 are not retained. |
| L8 · A312 · 34 | Orange — The earlier support for changing color is useful, but the station location and reserve of 6 projected at this contact are lost. The reader still cannot locate the object to use now from Why alone. | Orange — No composed Check is present. Preserve the station location and the separate comparison of the displayed color and outline after contact. | Orange — The actual cyan-to-red change, the remaining orange target and reserve of 6 are omitted; generic movement and prediction support cannot explain why another color contact is needed. |
| L8 · A313 · 35 | Orange — The red-to-orange mismatch and preservation of the outline are useful, but the named color station and projected reserve of 4 are lost. This Up departure is one step of a two-step return, not itself the selected color contact. | Orange — No composed Check is present. Preserve the immediate row-29/column-13 stop and map/reserve checks before returning to the color station. | Orange — The unchanged motif and actual reserve of 5 are lost. |
| L8 · A314 · 36 | Orange — The color-change hypothesis remains appropriately open, but the exact color-station location and projected reserve of 4 disappear at the immediate contact. | Orange — No composed Check is present. Preserve the station location and comparison of displayed color and outline after contact. | Orange — The red-to-orange change and the achieved color match with the remembered exit are omitted, as is reserve 4. This hides the acquired color result before the rotation phase. |
| L8 · A315 · 37 | Orange — The reserve shortfall and three modeled contacts are retained. However, the refill at row 21, column 13, rotation station at row 21, column 25, and projected reserve 19 on arrival are lost. The repeat-turn assumption and the distinction between this approach step and the later rotation contact need to remain explicit. | Orange — No composed Check is present. Preserve the immediate row-29/column-13 stop and reserve check. The gauge is 4 before this command and 3 after it; 3 is remaining reserve, not a movement cost. The 19 in step.units belongs to future station arrival. | Orange — The unchanged motif and measured reserve of 3 after this Up command are omitted. The future 19 must not be substituted for this return. |
| L8 · A316 · 38 | Orange — The five-move route exceeding reserve 3 explains the refill need, but both refill/station locations and the projected 19 at station arrival disappear. The current Up step remains an approach, not an orientation-changing contact. | Orange — No composed Check is present. Preserve the immediate row-25/column-13 stop and reserve check; reserve 3 before becomes 2 after this command. | Orange — The motif stayed unchanged and actual reserve became 2; both facts are omitted. |
| L8 · A317 · 39 | Orange — The current contact has step.effect='charge'; the generic 'selected contact may change the orientation' wrongly blurs this refill with the later rotation test. The refill and station locations and the distinction between restoration now and projected reserve 19 after the remaining route are lost. | Orange — No composed Check is present. This immediate contact requires checking the refill at row 21, column 13, the increase in reserve and the refill's disappearance. | Orange — The actual reserve restoration from 2 to 22 is omitted even though nativeCheck specifically reports fog_reserve_restored. The generic movement/support sentence does not report the purpose achieved now. |
| L8 · A318 · 40 | Orange — The three contacts remain modeled, but the destination at row 21, column 25 and reserve 19 expected there disappear. The route now uses the restored 22-move reserve; the selected Right step is still an approach, not the rotation contact. | Orange — No composed Check is present. Preserve the immediate row-21/column-17 stop and map/reserve checks. | Orange — The unchanged motif and actual reserve of 21 are omitted. |
| L8 · A319 · 41 | Orange — The two-step approach lacks the rotation-station location and projected arrival reserve of 19. The three modeled contacts remain, but their repeat-turn assumption is less explicit than the legacy conditional. | Orange — No composed Check is present. Preserve the immediate row-21/column-21 stop and map/reserve checks before the station. | Orange — The unchanged motif and actual reserve of 20 are omitted. |
| L8 · A320 · 42 | Orange — The immediate rotation test and three modeled contacts are visible, but the station location, arrival reserve of 19, and explicit condition that the previously observed turn repeats are lost. | Orange — No composed Check is present. Preserve the located contact and check both how the motif turns and whether its already matched color and shape stay the same. | Orange — The measured repeat of the earlier turn and actual reserve of 19 are omitted; a translated generic pattern is not the displayed motif's rotation. |
| L8 · A321 · 43 | Orange — The remaining two modeled contacts are stated, but this Down command is a departure in a two-step return to the station. The location and projected reserve of 17 are lost, leaving that link to be guessed. | Orange — No composed Check is present. Preserve the immediate row-25/column-25 departure and map/reserve checks, not a rotation at this step. | Orange — The unchanged motif and reserve of 18 are lost. |
| L8 · A322 · 44 | Orange — The second rotation contact lacks the station location and projected reserve of 17. The condition that the known turn repeats is not as explicit as in the legacy text. | Orange — No composed Check is present. Compare the displayed rotation at row 21, column 25 and verify preservation of both color and outline. | Orange — The measured repeat of the earlier turn and reserve of 17 are omitted from the pattern-movement result. |
| L8 · A323 · 45 | Orange — One modeled contact remains, but this Down step only leaves the station before returning. The station's location and projected reserve of 15 are lost; the two-step detour is not explained. | Orange — No composed Check is present. Preserve the immediate departure position at row 25, column 25 and the map/reserve check. | Orange — The motif remaining unchanged and reserve of 16 disappear. |
| L8 · A324 · 46 | Orange — The final modeled contact is identified numerically, but the station location and projected reserve of 15 are omitted. The observed-turn repetition remains a condition to verify, not a completed fact at choice time. | Orange — No composed Check is present. At the station, compare the turn and preserve the already achieved color and outline. | Orange — The displayed motif's measured turn and full match with the remembered exit are omitted, as is reserve 15. This hides the acquired result that justifies changing from station work to exit travel. |
| L8 · A325 · 47 | Orange — Preserving the now-matching motif is a useful added purpose. The remembered exit at row 13, column 49, reuse of previously learned cells, and projected reserve 7 after the eight-move return are lost. The destination must remain concrete when the plan changes from station work to exit travel. | Orange — No composed Check is present. Preserve the immediate row-21/column-29 stop and map/reserve checks while keeping the achieved motif unchanged. | Orange — The unchanged, now-correct motif and measured reserve of 14 are omitted; a movement alone does not confirm preservation of the acquired state. |
| L8 · A326 · 48 | Orange — Preserving the motif is useful, but the exit's location, use of learned cells and projected reserve of 7 at the end of the seven-move route are omitted. | Orange — No composed Check is present. Preserve the immediate row-17/column-29 stop and map/reserve checks. | Orange — The motif remaining unchanged and reserve of 13 are omitted. |
| L8 · A327 · 49 | Orange — The exit at row 13, column 49, previously learned route and projected arrival reserve of 7 disappear from the six-move return description. | Orange — No composed Check is present. Preserve the immediate row-13/column-29 stop and map/reserve checks. | Orange — The unchanged motif and actual reserve of 12 are omitted. |
| L8 · A328 · 50 | Orange — The preservation purpose is retained, but the located exit, learned-cell route and projected reserve of 7 after the remaining five moves are lost. | Orange — No composed Check is present. Preserve the immediate row-13/column-33 stop and map/reserve checks. | Orange — The unchanged motif and reserve of 11 are omitted. |
| L8 · A329 · 51 | Orange — The composed preservation clause lacks the exit's coordinates, route through learned cells and projected reserve of 7 after the four remaining moves. | Orange — No composed Check is present. Preserve the immediate row-13/column-37 stop and map/reserve checks. | Orange — The motif staying unchanged and reserve of 10 disappear. |
| L8 · A330 · 52 | Orange — The exit's location and use of learned cells are missing, as is the projected reserve of 7 after the three remaining moves, despite the useful preservation purpose. | Orange — No composed Check is present. Preserve the immediate row-13/column-41 stop and map/reserve checks. | Orange — The unchanged motif and actual reserve of 9 are omitted. |
| L8 · A331 · 53 | Orange — The preservation purpose is useful, but the exit at row 13, column 49, reuse of learned cells and projected reserve of 7 after the two remaining moves are lost. | Orange — No composed Check is present. Preserve the immediate row-13/column-45 stop and map/reserve checks. | Orange — The unchanged motif and actual reserve of 8 disappear. |
| L8 · A332 · 54 | Orange — The final one-move arrival is feasible and preservation is stated, but the remembered exit's location, learned-route basis and projected reserve of 7 are omitted at the decisive final command. | Orange — No composed Check is present. Preserve the exit location at row 13, column 49 and the expected map/reserve checks; physical arrival and official completion must be evaluated separately. | Orange — Official completion is retained, but the winning animation's piece at the partially mapped exit with the matching displayed motif is omitted. The official boundary alone does not restate that physical observation. |

## Note sur les cinq axes

| Axe | /5 | Justification sur les 59 actions |
| --- | ---: | --- |
| Clarté | 2 | La pièce, le motif affiché, les stations et la sortie ne sont pas assez distingués ou situés. |
| Fidélité | 3 | Les motifs de sélection sont présents, mais phases, réserves et qualifications perdent des détails utiles. |
| Enchaînement | 2 | Les changements acquis du motif ne sont pas rapportés avant la phase suivante. |
| Preuves utiles | 2,5 | Les faits retenus permettent de reconstruire le lien, que le texte doit rendre explicite. |
| Couverture décisive Why/Check/Observed | 0 | Les 59 Check composés sont absents. |

Moyenne **1,9/5**, inchangée. La note historique antérieure **2,1/5** reste attachée à son échantillon antérieur. Aucun point n’est transféré à un HEAD non rejoué ni à L2–L7.

## Remise à l’intégration commune

`framedChoiceRationale` est réellement partagé : le recensement natif F conserve **331 usages LS19, 392 LS20, 3 WA30 et 8 TR87**. Le dossier `LS19-ownership-and-integration.json` documente cette propriété ; la simple cohabitation dans un fichier n’est pas le motif du classement. Aucun isolement par nom de jeu n’est ajouté.

Contre-épreuves proposées :

1. Passer A290/A291 puis A321/A322 : distinguer départ de la station, approche et contact effectif, même lorsque le but à deux gestes reste identique.
2. Passer A315/A316/A317/A318 : conserver lieu du refill et de la station, réserve actuelle, retour de chaque geste et réserve future. Ne jamais rendre `step.units=19` comme le résultat actuel de A315 ou A317.
3. A317 doit annoncer le rôle immédiat `charge` avant le but ultérieur `rotation`; le Check doit porter sur l’augmentation de réserve et la disparition du refill.
4. Les Observed A289/A291/A293/A295, A312/A314 et A320/A322/A324 doivent garder les changements du motif, l’acquis obtenu et les incertitudes. Le déplacement de la pièce ne remplace pas ces mesures.
5. A325 doit rattacher la préservation du motif au match constaté à A324 et localiser la sortie. A332 doit séparer animation de contact compatible et progression officielle.
6. Les prévisions de visibilité doivent nommer leur destination et horizon : par exemple A303 prévoit 18 tuiles à un endpoint distant, en acquiert 5, puis A304 porte un nouvel estimé de 13 sur ce même endpoint. Ne pas transformer cette prévision en gain déjà observé.

Images déjà examinées dans la revue F : **A315/A317/A324/A332**. Aucune nouvelle inspection pixel par pixel des 59 actions n’est revendiquée dans cette restauration. Les plateaux et frames complets sont conservés dans l’artefact.

## Prochaine action exacte et ancres Playground

Au rapprochement commun, ouvrir **LS19 L8, actions locales 37–47 (globales A315–A325)**, puis **locale54/A332**. Chaîne à comparer : **A315/local37 → A316/38 → A317/39 → A318/40 → A320/42 → A322/44 → A324/46 → A325/47 → A332/54**. Pour le premier acquis, ouvrir **A289/local11 → A291/13 → A293/15 → A295/17**, puis **A296/18**. Corriger et tester les producteurs partagés avant le futur rejeu LS19 depuis L1 et le contrôle des huit préfixes, dans le plan commun couvrant leurs autres usages. Cette revue n’est ni ce rejeu, ni une campagne commune.
