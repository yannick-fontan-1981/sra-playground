# AS66 — matrice complète de la portée F relue

**25 actions, 75 décisions de champ : 0 proposition blanche, 75 maintiens en orange. Note inchangée : 1,4/5 sur cette seule portée.**

Le JSON `AS66-field-review-F.json` contient un jugement distinct pour chacun des trois champs de chaque action, les textes exacts, les faits conservés, les références de preuve et les offsets/SHA256 des trois enregistrements natifs. Il complète les anciens exemples et ne les remplace pas.

## Portée et attribution

Source native **F `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`**, run **48395000648**. Ces résultats ne sont pas attribués au HEAD du lot.

La projection en lecture seule `317f13628e4b0f74bcfb005d0f81a5d75990ff23`, run **48486931521**, a restauré les textes, clauses, faits et journaux originaux. Elle n’a exécuté aucun jeu. Les anciens/composés sont conservés littéralement dans le JSON ; leurs empreintes ont été recomparées à celles de la projection. Les objets volumineux `model`/`route` restent dans l’artefact complet, avec empreinte et renvoi dans chaque entrée où ils sont omis du log.

Artefact de restauration : [16372332825](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48486931521/artifacts/16372332825), SHA256 `5c03ff20433a66b3b83661d1cfc2a28692fd3372a0e8b355ce69608b42799515`.

Périmètre : **A1 ; A13–A16 ; A32–A36 ; L9 A147–A161**. Le niveau 9 est intégralement relu dans l’ordre ; aucun autre niveau n’est présenté comme intégral. Les 25 actions et les trois champs avaient été relus avant l’interruption de l’exécuteur. La restauration ramène leurs textes et preuves depuis les mêmes archives F, sans les recréer de mémoire.

| Champ | Relus | Propositions blanches | Orange | Texte composé absent |
| --- | ---: | ---: | ---: | ---: |
| Why | 25 | 0 | 25 | 0 |
| Check | 25 | 0 | 25 | 25 |
| Observed | 25 | 0 | 25 | 0 |

## Ce qui empêche encore un lecteur de suivre le plan

A1 ne doit pas présupposer que la pièce contrôlée est identifiée. A14–A16 et A32 doivent distinguer les deux pièces et le résultat du dernier essai. A33–A36 doivent garder les ouvertures candidates localisables et préserver l’incertitude d’entrée pendant l’animation.

Sur L9, le plan a plusieurs horizons. A147 ne déplace aucune des deux pièces : l’obstacle avance, l’arrivée commune est prévue dans **15 commandes**, et les faits prévoient un premier placement dans **7**. Ce dernier nombre est un fait supplémentaire disponible, pas une phrase déjà présente dans le Why hérité A147. A153 n’occupe encore qu’une ouverture ; A157 abandonne provisoirement un acquis ; A160 place seulement la seconde pièce ; A161 est l’arrivée commune prévue sur le geste courant. Les nombres `beforeOccupied`/`afterOccupied` comptent les ouvertures **occupées**, pas l’existence des deux ouvertures sur le plateau.

### L9 · A147 globale · action locale 1 · Why

**Hérité**

> This command keeps both pieces in place while the obstacle advances or turns. The projected route reaches the two openings at row 4, column 4 and row 12, column 12 in 15 commands, including this one.

**Composé F**

> 2 pieces stay in place while the obstacle may change the position and the orientation. 2 pieces may occupy 2 openings on the same return. 1 modeled obstacle advances before the slide.

**Décision : orange.** The stationary move is linked to obstacle motion, but the legacy horizon of 15 commands including this one and the two opening locations disappear. 'On the same return' leaves the simultaneous future goal undated. The retained first placement in 7 commands is an additional source fact for clarifying the intermediate stage; it was not stated in this legacy Why either.

Preuve native : `candidate.jsonl.audit.jsonl`, offset `146710798`, `420687` octets, SHA256 `b6ae84581b67315e10bcd76010f9a7301cb649f7c41d3ee6a9f661f0d90ea461`. Les faits, références chronologiques et le retour acquis sont conservés dans l’entrée A147 du JSON.

### L9 · A157 globale · action locale 11 · Why

**Hérité**

> One piece is already in its opening. The route moves it aside so the other piece can approach, then puts both in place within 5 commands. The next projected placement is at row 12, column 12 in 4 commands, counting this one.

**Composé F**

> The placed piece may leave the occupied opening because the approach of the other piece needs the free opening. 2 pieces may occupy 2 openings on the same return. 1 modeled obstacle advances before the slide.

**Décision : orange.** Leaving a placed piece to free the other piece's approach is a useful causal link. It still loses the subsequent restoration of both placements within 5 commands, next placement in 4, and the locations that let a novice follow the maneuver.

Preuve native : `candidate.jsonl.audit.jsonl`, offset `150660225`, `472539` octets, SHA256 `b49639279df921aaadfde3b8baedd4ff26730cfa1d198ba03f8852a1232d3850`. Les faits, références chronologiques et le retour acquis sont conservés dans l’entrée A157 du JSON.

### L9 · A161 globale · action locale 15 · Observed

**Hérité**

> Both pieces are visible in their compatible openings in the same animation frame. The game recorded another completed level.

**Composé F**

> SIC completed level 9.

**Décision : orange.** Official completion is present, but the separate visual evidence that both pieces occupy compatible openings in the same animation frame disappears.

Preuve native : `candidate.jsonl.audit.jsonl`, offset `152170090`, `482692` octets, SHA256 `c4b4f92875571162998a6f75e166e3030dcdb1798dc7cf3de5c2ce577545612e`. Les faits, références chronologiques et le retour acquis sont conservés dans l’entrée A161 du JSON.

## Matrice des décisions

Chaque ligne ci-dessous renvoie à l’entrée du même numéro global dans le JSON. Le Check absent reste orange indépendamment du verdict sur Why et Observed.

| Niveau · A globale · locale | Why | Check | Observed |
| --- | --- | --- | --- |
| L1 · A1 · 1 | Orange — The composed wording keeps an ordering among four trials, but removes the named Up trial, the question of which shape (if any) responds, and the stop to measure. Saying 'the matching piece' presupposes an identification the legacy text explicitly leaves open. | Orange — No composed Check is present. Preserve the comparison that identifies which matching piece moved and where it stopped. | Orange — A changed-pixel count does not preserve the measured strip location or the explicit failure to identify which matching piece/direction responded. |
| L2 · A13 · 9 | Orange — The added one-command horizon is useful, but the measured stop is recast as an abstract 'projected landing'. The piece/opening still cannot be located from the composed Why, although the retained geometry contains a fitted body, core and recalled stopping evidence. Keep orange until that stopping mechanism and its visible subject are clear. | Orange — No composed Check is present. Preserve the piece's stopping point and compare it with the route to the fitting opening. | Orange — Official level completion is retained, but the piece overlapping the opening during animation is a separate physical observation and disappears. |
| L3 · A14 · 1 | Orange — The experiment is motivated, but the two same-looking pieces and their two locations are lost. The reader cannot identify the pair or keep the unknown command-response relationship separate from the future meeting. | Orange — No composed Check is present. Track both identified pieces separately, including movement or stationarity, direction and stop; changed pixels alone do not answer that check. | Orange — Changed pixels are reported while the retained return says both pieces stayed in place; the object-specific stationary result disappears. |
| L3 · A15 · 2 | Orange — The ordered next direction is useful, but the previous Up trial moving neither piece, the pair's locations, and the remaining trial order are not retained. | Orange — No composed Check is present. Track both identified pieces separately, including movement or stationarity, direction and stop; changed pixels alone do not answer that check. | Orange — The pixel total loses the observation that both tracked pieces stayed in place. |
| L3 · A16 · 3 | Orange — The next unmeasured direction is stated, but the last Down trial moving neither piece and the identities/locations of the two test subjects disappear. | Orange — No composed Check is present. Track both identified pieces separately, including movement or stationarity, direction and stop; changed pixels alone do not answer that check. | Orange — The changed-pixel total is not a substitute for the two tracked pieces both staying still. |
| L4 · A32 · 3 | Orange — The two subjects' locations and the latest Up trial producing no measured movement are lost. The ranked direction alone does not reconnect this trial to its previous evidence. | Orange — No composed Check is present. Track both identified pieces separately, including movement or stationarity, direction and stop; changed pixels alone do not answer that check. | Orange — The legacy result explicitly cannot establish a unique correspondence for both pieces; the pixel count omits that uncertainty. |
| L4 · A33 · 4 | Orange — The two candidate openings lose their locations. The composed test of whether 'the piece enters' also narrows the still-open question of which visible shape, if any, the command controls. | Orange — No composed Check is present. Preserve the test of the candidate openings across the returned animation and settled board; an uncertain entry or unestablished control must remain open. | Orange — An unchanged settled board does not establish that no opening was crossed in the animation. The legacy uncertainty about entry disappears. |
| L4 · A34 · 5 | Orange — The retry/ranking information is useful, but both opening locations and the unresolved identity/control of the moving shape remain missing. | Orange — No composed Check is present. Preserve the test of the candidate openings across the returned animation and settled board; an uncertain entry or unestablished control must remain open. | Orange — The pixel count omits that both openings stayed unchanged and animation did not settle whether entry occurred. |
| L4 · A35 · 6 | Orange — The ranking and unknown effect do not identify the two candidate openings or preserve the test of which visible shape the command controls. | Orange — No composed Check is present. Preserve the test of the candidate openings across the returned animation and settled board; an uncertain entry or unestablished control must remain open. | Orange — The legacy identifies a green shape moving 57 pixels right while direct control remains unestablished; the aggregate pixel count loses the movement and that qualification. |
| L4 · A36 · 7 | Orange — The equality '1 test equals 1 test' lacks a clear binding to the compared commands. Both candidate-opening locations and the unresolved shape-control question are also lost. | Orange — No composed Check is present. Preserve the test of the candidate openings across the returned animation and settled board; an uncertain entry or unestablished control must remain open. | Orange — The changed pixels omit the two unchanged openings and the still-unresolved animation entry. |
| L9 · A147 · 1 | Orange — The stationary move is linked to obstacle motion, but the legacy horizon of 15 commands including this one and the two opening locations disappear. 'On the same return' leaves the simultaneous future goal undated. The retained first placement in 7 commands is an additional source fact for clarifying the intermediate stage; it was not stated in this legacy Why either. | Orange — No composed Check is present. Preserve the two separately located piece positions and the obstacle's projected center and heading for this command. Do not substitute the future joint goal for the immediate expected state. | Orange — The changed-pixel count and prediction support do not preserve the two stationary tracked pieces and the obstacle's measured position and heading. |
| L9 · A148 · 2 | Orange — The zero counts are occupied-opening counts, not a count of openings. The 14-command joint route, first placement in 6 commands, and opening locations disappear. | Orange — No composed Check is present. Preserve the two separately located piece positions and the obstacle's projected center and heading for this command. Do not substitute the future joint goal for the immediate expected state. | Orange — The generic pixel effect loses the two separate piece stops and the obstacle's measured position/heading. |
| L9 · A149 · 3 | Orange — Calling both occupied-opening counts 'openings' obscures their role; two openings exist. The remaining 13-command route and first placement in 5 commands are lost. | Orange — No composed Check is present. Preserve the two separately located piece positions and the obstacle's projected center and heading for this command. Do not substitute the future joint goal for the immediate expected state. | Orange — The aggregate effect no longer identifies each piece's actual stop and the obstacle state. |
| L9 · A150 · 4 | Orange — The zero counts describe occupancy rather than the existence of openings. The remaining 12 commands and first placement in 4 commands are missing. | Orange — No composed Check is present. Preserve the two separately located piece positions and the obstacle's projected center and heading for this command. Do not substitute the future joint goal for the immediate expected state. | Orange — The composed effect loses the separate moving/stationary piece outcomes and the obstacle state. |
| L9 · A151 · 5 | Orange — The occupancy comparison is mislabeled as openings. The remaining 11-command joint route and first placement in 3 commands are not retained. | Orange — No composed Check is present. Preserve the two separately located piece positions and the obstacle's projected center and heading for this command. Do not substitute the future joint goal for the immediate expected state. | Orange — The observed aggregate does not retain the two object-specific stops and obstacle heading. |
| L9 · A152 · 6 | Orange — The zero counts refer to occupied openings, not to the two openings on the board. The 10-command route and first placement in 2 commands disappear. | Orange — No composed Check is present. Preserve the two separately located piece positions and the obstacle's projected center and heading for this command. Do not substitute the future joint goal for the immediate expected state. | Orange — The actual piece stops and obstacle position/heading are omitted from the generic effect. |
| L9 · A153 · 7 | Orange — The opposite-border crossing remains a hypothesis, which is useful, but the two opening locations are lost. The source projects only the first placement now (afterOccupied=1), with joint arrival still 9 commands away; neither generic goal sentence stages that distinction clearly. The reader needs the first placement and the eventual joint goal separated. | Orange — No composed Check is present. Preserve the two separately located piece positions and the obstacle's projected center and heading for this command. Do not substitute the future joint goal for the immediate expected state. | Orange — The pixel count and prediction support omit the animation's boundary crossing and the separately measured settled stops/obstacle state. |
| L9 · A154 · 8 | Orange — Keeping both pieces still is explained, but the legacy 8-command joint horizon and opening locations disappear. The retained nextPlacement=7 is a further source fact for staging the other piece's arrival; it was not stated in this legacy Why. | Orange — No composed Check is present. Preserve the two separately located piece positions and the obstacle's projected center and heading for this command. Do not substitute the future joint goal for the immediate expected state. | Orange — The two unchanged piece positions and the moving obstacle's actual state disappear from the aggregate effect. |
| L9 · A155 · 9 | Orange — Waiting for the obstacle is meaningful, but the legacy 7-command joint horizon and opening locations are lost. The next other-piece placement in 6 commands is a retained source fact still not explained by either Why. | Orange — No composed Check is present. Preserve the two separately located piece positions and the obstacle's projected center and heading for this command. Do not substitute the future joint goal for the immediate expected state. | Orange — A generic pattern effect does not preserve that both pieces stayed still while the obstacle advanced. |
| L9 · A156 · 10 | Orange — The equality of one projected/observed occupied opening is not identified as occupancy. The 6-command route, next placement in 5, and useful destinations disappear. | Orange — No composed Check is present. Preserve the two separately located piece positions and the obstacle's projected center and heading for this command. Do not substitute the future joint goal for the immediate expected state. | Orange — The separate piece movement/stationarity and obstacle state disappear. |
| L9 · A157 · 11 | Orange — Leaving a placed piece to free the other piece's approach is a useful causal link. It still loses the subsequent restoration of both placements within 5 commands, next placement in 4, and the locations that let a novice follow the maneuver. | Orange — No composed Check is present. Preserve the two separately located piece positions and the obstacle's projected center and heading for this command. Do not substitute the future joint goal for the immediate expected state. | Orange — The actual wrap animation, distinct settled piece stops, and obstacle state are reduced to pixels and prediction support. |
| L9 · A158 · 12 | Orange — The stationary step is connected to obstacle motion, but the legacy joint arrival in 4 commands and the two opening locations are missing. The source also records the next placement in 3 commands, a useful intermediate stage not stated by this legacy Why. | Orange — No composed Check is present. Preserve the two separately located piece positions and the obstacle's projected center and heading for this command. Do not substitute the future joint goal for the immediate expected state. | Orange — The obstacle's turn to the right and the two stationary pieces are not identified in the composed return. |
| L9 · A159 · 13 | Orange — The wait loses its legacy 3-command joint route and opening locations, so the reason to wait now cannot be placed on the plan. The source's next placement in 2 commands can clarify the intermediate stage, but was not explicit in this legacy Why. | Orange — No composed Check is present. Preserve the two separately located piece positions and the obstacle's projected center and heading for this command. Do not substitute the future joint goal for the immediate expected state. | Orange — The two stationary pieces and measured obstacle advance are not retained as separate outcomes. |
| L9 · A160 · 14 | Orange — The increase from zero to one is occupied-opening count. The next placement is immediate but the joint goal still needs 2 commands; this timing and the destinations disappear. | Orange — No composed Check is present. Preserve the two separately located piece positions and the obstacle's projected center and heading for this command. Do not substitute the future joint goal for the immediate expected state. | Orange — The actual newly placed piece and other piece/obstacle positions are lost in the changed-pixel total. |
| L9 · A161 · 15 | Orange — The boundary-crossing hypothesis is retained, but the exact two compatible openings and the final piece's identity are lost at the one-command joint arrival. | Orange — No composed Check is present. Preserve the two separately located piece positions and the obstacle's projected center and heading for this command. Do not substitute the future joint goal for the immediate expected state. | Orange — Official completion is present, but the separate visual evidence that both pieces occupy compatible openings in the same animation frame disappears. |

## Note sur les cinq axes

| Axe | /5 | Justification sur les 25 actions |
| --- | ---: | --- |
| Clarté | 2 | Les sujets et lieux restent trop abstraits aux décisions utiles. |
| Fidélité | 2 | Occupation des ouvertures, attente et arrivée future sont insuffisamment distinguées. |
| Enchaînement | 1 | Les horizons de plan et les étapes intermédiaires disparaissent. |
| Preuves utiles | 2 | Les faits et références existent, mais la phrase ne les rend pas suffisamment retrouvables. |
| Couverture décisive Why/Check/Observed | 0 | Aucun des 25 Check composés n’est présent. |

Moyenne **1,4/5**, inchangée. La note historique **1,7/5 sur cinq actions** reste un échantillon distinct. Aucun point n’est attribué à une correction future, à des actions non relues ou à un nouveau parcours.

## Remise à l’intégration commune

Les producteurs concernés sont `jointSlideChoice`, `cavityAccessChoice` et `coupledChoiceRationale`, selon le dossier commun existant. Aucun producteur, grammaire, rendu ou registre d’admission n’est modifié par cette matrice.

Contre-épreuves proposées :

1. Comparer les faits exacts A147/A153/A161 : attente, premier placement et arrivée commune doivent garder leurs horizons distincts.
2. Vérifier A148–A152/A156/A160 : le nom du nombre doit désigner les ouvertures occupées ; zéro ne doit pas faire disparaître les deux ouvertures connues.
3. Vérifier A157 avec ses voisins : quitter l’ouverture prépare l’autre pièce, puis le plan restitue les deux placements dans cinq commandes.
4. Vérifier A33/A35 : plateau stabilisé, animation ambiguë et contrôle direct non établi doivent rester des faits séparés.
5. Au résultat A161, conserver séparément l’occupation simultanée visible dans l’animation et le progrès officiel.

Images déjà examinées dans la revue F : **A147 et A161**. Aucune nouvelle inspection d’image n’est revendiquée dans cette restauration ; toutes les frames des 25 actions restent dans l’artefact source. Le reste de la revue porte sur les textes, faits et références.

## Prochaine action exacte et ancres Playground

Lors du rapprochement commun, reprendre **AS66 L9, actions locales 1–15 (globales A147–A161)**, en particulier **A147/local1 → A153/local7 → A157/local11 → A160/local14 → A161/local15**. Pour les essais initiaux : **L3 A14–A16/locales1–3**, puis **L4 A32–A36/locales3–7**. Corriger les producteurs communs et les contre-épreuves avant un futur rejeu depuis L1 ; comparer alors les neuf préfixes à F. Cette matrice ne déclenche ni intégration sur main, ni campagne commune, ni publication.
