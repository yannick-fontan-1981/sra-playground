# Lot 5 — inventaire du reste du périmètre

## État vérifiable

- Branche de travail : `codex/sic-clarity-lot-5`.
- Base de lecture du code : `966661d1a2537918c5bb9be20f980efafdabd2ef` (main après PR #318).
- Preuves réutilisées : candidate F, source `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run [48395000648](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48395000648).
- Périmètre : les 18 jeux suivants, après les priorités MOTO, VALV et GLOB. **55 comparaisons éditoriales existantes** relues, plus les instantanés composés disponibles et les reçus natifs F. Les reçus couvrent 3 696 commandes et 3 resets, soit 3 699 opérations.
- Cette passe est un inventaire de lacunes. Aucun rejeu, aucune admission en blanc, aucune note modifiée et aucune intégration sur main. Les variantes non échantillonnées et les liens entre actions manquantes restent à relire.
- Les exemples ci-dessous ont trois états distincts : formulation héritée, candidat F réellement enregistré, **cible de correction proposée**. Cette dernière n’est ni une sortie du moteur ni une formulation admise.

Le fichier [remaining-inventory.json](remaining-inventory.json) conserve pour chaque échantillon l’archive source, le membre JSONL, l’offset, la longueur, le SHA-256, la référence de décision, la preuve d’exécution et la preuve acquise. Il contient aussi les revues séparées de Why, Check et Observed. Ces ancres appartiennent à F ; elles ne sont pas réattribuées au main courant.

## Séries à traiter après les trois priorités

| Série | Jeux | Notes F sur 5, inchangées | Actions à ouvrir en premier |
|---|---|---|---|
| 2 | CASC, DICO, GMAP | CASC 1.9 ; DICO 3.5 ; GMAP 2.2 | CASC L1 A1 ; DICO L1 A1 ; GMAP L6 A67 |
| 3 | GRAV, KATA, LS20 | GRAV 2.8 ; KATA 1.7 ; LS20 2.2 | GRAV L6 A80 ; KATA L6 A106 ; LS20 L7 A346 |
| 4 | ONDE, REWI, RSWP | ONDE 2.3 ; REWI 2.0 ; RSWP 1.5 | ONDE L6 A41 ; REWI L1 A2 ; RSWP L6 A67 |
| 5 | SS06, SS08, SS09 | SS06 2.2 ; SS08 2.7 ; SS09 2.4 | SS06 L3 A104 ; SS08 L6 A335 ; SS09 L6 A449 |
| 6 | TEQU, TR87, TRCP | TEQU 2.0 ; TR87 2.1 ; TRCP 1.9 | TEQU L1 A1 ; TR87 L6 A197 ; TRCP L5 A143 |
| 7 | TRIA, VC33, VOIS | TRIA 2.0 ; VC33 1.7 ; VOIS 2.0 | TRIA L1 A1 ; VC33 L3 A16 ; VOIS L6 A152 |

Ces notes sont provisoires et restent limitées aux échantillons déjà évalués dans [candidate-f-sampled-quality-ratings.json](../sic-choice-rationale-109/candidate-f-sampled-quality-ratings.json). Relire les instantanés supplémentaires ne suffit pas à requalifier un jeu entier.

## Première rupture connue et ordre de lecture

Pour les jeux dont A1 est présent, une lacune dans ce premier résumé peut être constatée sans supposer les actions suivantes. Pour ONDE, REWI et RSWP, A1 existe comme instantané composé mais la première comparaison héritée disponible porte respectivement sur A3, A2 et A67. La comparaison échantillonnée ne permet pas d’affirmer que le premier échec sémantique se produit à ces numéros. La lecture intégrale des intervalles indiqués ci-dessous doit précéder le rejeu du cas modifié.

Les `sequence` sont les numéros d’action de toute la session commencée au niveau 1. Les resets sont des événements distincts : SS08 L7 reset 379 ; SS09 L6 reset 398 et L8 reset 648.

## CASC — 1.9/5 sur le périmètre F conservé

Producteur(s) : `src/sic/gated-cascade.ts`. Périmètre éditorial antérieur : 4 échantillons sur 95 opérations, 6 niveaux dans le reçu. Les points déjà relus sont `CASC:L1:action:1`, `CASC:L6:action:74`, `CASC:L6:action:95`, `CASC:L5:action:67`.

**Lacune.** Why décrit la concurrence sans localiser la jonction ni la garde. Check manque. Observed dit seulement qu’un pattern a bougé ; cela ne confirme pas la première étape vers la case de garde.

**Même action : CASC:L1:action:1.**

- Hérité, Observed : “The cursor reached column 13, row 14.”
- Candidat F, Observed : “A pattern moved from pixel (13, 18) to pixel (13, 14). The return supported the prediction after Up.”
- Cible proposée, à composer depuis les faits et à valider : “The cursor reached column 13, row 14. This confirms the first step toward the guard square at column 21, row 14.”

**Faits à exposer.** `scene.cursor`, `scene.layout.gate`, `scene.layout.junction`, `scene.layout.target`, `selectedStep.at`, `competingLength=3`, `branchLength=4`, `routeLength=3`. Retrouver ces valeurs dans le reçu et la mesure publique du retour, puis lier chaque assertion au champ réellement utilisé par le producteur. La phrase proposée ne suffit pas à prouver que cette mesure existe sur le nouveau SHA.

**Preuve de l’action.** `choice-rationale-lot-05-4f9d2632957dfafcb9752a870435ca91d6ac4bc4-attempt-1`, membre `candidate.jsonl.audit.jsonl`, offset 168522063, 71737 octets, SHA-256 `54b9a2f2eae38586cc4c81c46d508f406ed64e3ad2b107a02a40bd3bd733f702`. Les autres ancres, dont le retour acquis, sont dans l’entrée `CASC` du JSON joint.

**Validation séparée.** Why : 4/4 Why présents ; motif de concurrence utile, mais jonction/cible non identifiées ; 67 donne une vraie préparation de contact. Check : 0/4 Check composés ; les anciens champs localisaient le curseur et demandaient la progression de la chaîne. Observed : 4/4 Observed présents ; trois déplacements de pattern et une complétion générique. La cible activée et la réserve sur la condition de victoire disparaissent.

**Test proposé.** Retain cursor arrival, guard site and unresolved blocking hypothesis at A1; at A95 distinguish newly activated targets from targets already activated before the command. Do not infer three targets still pending from the total target count.

**Prochaine action exacte.** Relire CASC L1 actions 1–6 intégralement, puis L6 74–95 ; vérifier targetStates à A95 avant toute admission.

## DICO — 3.5/5 sur le périmètre F conservé

Producteur(s) : `src/sic/subset-experiment.ts`, `src/sic/learn-scope-effects.ts`. Périmètre éditorial antérieur : 3 échantillons sur 71 opérations, 6 niveaux dans le reçu. Les points déjà relus sont `DICO:L1:action:1`, `DICO:L6:action:71`, `DICO:L5:action:29`.

**Lacune.** Why et Check distinguent correctement navigation et test ; Observed perd la distinction qui doit justifier la suite. Un simple nombre de pixels ne dit pas pourquoi les huit candidats restent possibles.

**Même action : DICO:L1:action:1.**

- Hérité, Observed : “The click narrowed the visible group from 8 to 6 cells. This supports using this control to change the view. All 8 possible answers stay in consideration.”
- Candidat F, Observed : “168 pixels changed. The return supported the prediction after Click.”
- Cible proposée, à composer depuis les faits et à valider : “The visible group narrowed from 8 to 6 cells. The click changed the view, so SIC keeps all 8 possible answer cells and can use this control to inspect a different group.”

**Faits à exposer.** `scene.focus.length=8`, `next.focus.length=6`, `memory.possible.length=8`, `memory.navigation[shape]`, `after.observation_ref`. Retrouver ces valeurs dans le reçu et la mesure publique du retour, puis lier chaque assertion au champ réellement utilisé par le producteur. La phrase proposée ne suffit pas à prouver que cette mesure existe sur le nouveau SHA.

**Preuve de l’action.** `choice-rationale-lot-23-4f9d2632957dfafcb9752a870435ca91d6ac4bc4-attempt-1`, membre `candidate.jsonl.audit.jsonl`, offset 121540282, 98917 octets, SHA-256 `3431315e8597a3fc63cc8fde033a14eb15efe95370c568fc2f67c85855e2cad0`. Les autres ancres, dont le retour acquis, sont dans l’entrée `DICO` du JSON joint.

**Validation séparée.** Why : Three complete reasons read: first unknown group probe, learned navigation and final direct candidate. They preserve uncertainty and actual order. Check : All three sampled checks are composed and distinguish view change, local response, global response and official advance. A1 is dense because it explains all outcomes at once. Observed : A1/A29 give pixel counts plus generic support; A71 gives completion plus generic support instead of the observed propagation and final candidate.

**Test proposé.** Navigation 8→6 and 128→120 must preserve the candidate count. Local/global response must update only the observed tested group. A71 must cite frame 2 onset and frame 8 full spread; a partial spread must not eliminate candidates.

**Prochaine action exacte.** Récupérer les lignes complètes DICO L1 actions 1–4 et L5 28–30 ; relier la réponse de chaque clic au calcul du clic suivant.

## GMAP — 2.2/5 sur le périmètre F conservé

Producteur(s) : `src/sic/chart-route.ts`. Périmètre éditorial antérieur : 3 échantillons sur 69 opérations, 6 niveaux dans le reçu. Les points déjà relus sont `GMAP:L1:action:1`, `GMAP:L6:action:69`, `GMAP:L6:action:67`.

**Lacune.** À A1 une transition sans marque de position devient un nombre de pixels. À A67 le retour ne dit plus que le créneau orange a été acquis. Le lecteur ignore ce qui autorise le prochain lien.

**Même action : GMAP:L6:action:67.**

- Hérité, Observed : “A visible slot gained orange, the color predicted from the chosen marker.”
- Candidat F, Observed : “1101 pixels changed. The return supported the prediction after Up.”
- Cible proposée, à composer depuis les faits et à valider : “A visible slot gained orange, matching the marker reached by Up. This supports using the orange connection next; the room location still needs its own position-mark evidence.”

**Faits à exposer.** `targetInk=12`, `held`, `chart`, `after.observation_ref`, `local.unlocatedView`, `provisional=true`, `distance=1`. Retrouver ces valeurs dans le reçu et la mesure publique du retour, puis lier chaque assertion au champ réellement utilisé par le producteur. La phrase proposée ne suffit pas à prouver que cette mesure existe sur le nouveau SHA.

**Preuve de l’action.** `choice-rationale-lot-14-4f9d2632957dfafcb9752a870435ca91d6ac4bc4-attempt-1`, membre `candidate.jsonl.audit.jsonl`, offset 208290632, 381030 octets, SHA-256 `e9bb20b5a4869fc38fea05132fc4015b874b774a0e5e1a56ee7540b438c13133`. Les autres ancres, dont le retour acquis, sont dans l’entrée `GMAP` du JSON joint.

**Validation séparée.** Why : The missing-link-color family expresses its purpose, while A69 needs to say which marked start/destination the final Right should reach. Check : All three composed checks are absent; the old checks ask for position confirmation and a color added to a visible slot. Observed : A1 and A67 become large pixel counts, with a generic supported label on A67. A69 is completion without the surviving uncertainty about the landing.

**Test proposé.** Separate acquired-color proof from room-location proof. Exercise slot gain with absent position mark and final level advance without a visible landing; do not invent an observed room.

**Prochaine action exacte.** Lire GMAP L1 1–4 puis L6 67–69 avec les créneaux et la carte. Retrouver le lien précis que l’orange ouvre.

## GRAV — 2.8/5 sur le périmètre F conservé

Producteur(s) : `src/sic/settle-matching-edges.ts`, `src/sic/public-input-exploration.ts`. Périmètre éditorial antérieur : 3 échantillons sur 80 opérations, 6 niveaux dans le reçu. Les points déjà relus sont `GRAV:L1:action:1`, `GRAV:L6:action:80`, `GRAV:L2:action:19`.

**Lacune.** A1 perd le repère bleu et la réserve sur le contrôle direct. A80 donne le bon calcul 7→8 dans Why, mais aucun Check et aucune observation des huit contacts.

**Même action : GRAV:L6:action:80.**

- Hérité, Observed : “The winning animation shows every piece settled against an edge of its own color. The game recorded another completed level.”
- Candidat F, Observed : “SIC completed level 6.”
- Cible proposée, à composer depuis les faits et à valider : “The blue piece reached the right edge while the seven existing matching contacts stayed in place. All 8 pieces now touch an edge of their own color.”

**Faits à exposer.** `beforeContacts=7`, `afterContacts=8`, `total=8`, `fixed=7`, `moved=1`, `before`, `after`, `edges`, `completion frame`. Retrouver ces valeurs dans le reçu et la mesure publique du retour, puis lier chaque assertion au champ réellement utilisé par le producteur. La phrase proposée ne suffit pas à prouver que cette mesure existe sur le nouveau SHA.

**Preuve de l’action.** `choice-rationale-lot-10-4f9d2632957dfafcb9752a870435ca91d6ac4bc4-attempt-1`, membre `candidate.jsonl.audit.jsonl`, offset 236118113, 413848 octets, SHA-256 `a2991508d584ef57a60755b4e520202bba4cd7cb53e0ba3eec20706c3c9aac94`. Les autres ancres, dont le retour acquis, sont dans l’entrée `GRAV` du JSON joint.

**Validation séparée.** Why : Three reasons read, including a concrete final contribution that preserves seven prior contacts. The current piece and edge still need a visual name. Check : Two exploratory checks present; A80's eight-of-eight matching-edge check is absent from composed text. Observed : A1 gives the 32-pixel upward displacement without the blue cue. A19 accurately bounds no visible response. A80 is completion-only.

**Test proposé.** Composition must preserve seven contacts and identify the eighth blue/right-edge contact. Completion wording requires a frame showing all eight contacts. The exploratory motion cannot establish direct control merely from a displacement.

**Prochaine action exacte.** Récupérer GRAV L1 1–5 puis L6 71–80 ; conserver la bonne description du clic sans effet A19.

## KATA — 1.7/5 sur le périmètre F conservé

Producteur(s) : `src/sic/preview-placement.ts`. Périmètre éditorial antérieur : 3 échantillons sur 144 opérations, 6 niveaux dans le reçu. Les points déjà relus sont `KATA:L1:action:1`, `KATA:L6:action:144`, `KATA:L6:action:106`.

**Lacune.** La sélection, le remplissage d’une région et le remplissage final se confondent. Le coût initial de 41 commandes remplace l’utilité du geste courant ; A106 et A144 ont des rôles différents mais presque la même raison.

**Même action : KATA:L6:action:106.**

- Hérité, Observed : “The outline moved one cell up. Its shape stayed the same. The outline now fills its assigned space.”
- Candidat F, Observed : “250 pixels changed. The return supported the prediction after Up.”
- Cible proposée, à composer depuis les faits et à valider : “The 5-cell outline moved one cell up without changing shape and now fills its assigned space. Four pieces still need placement, so SIC can keep this fitted piece in place and select the next one.”

**Faits à exposer.** `phase=move_preview_into_partition`, `cells=5`, `remainingPieces=4`, `predictedFits=true`, `stepsLeft=0`, `assignedCells`, `selectedCells`, `packing`. Retrouver ces valeurs dans le reçu et la mesure publique du retour, puis lier chaque assertion au champ réellement utilisé par le producteur. La phrase proposée ne suffit pas à prouver que cette mesure existe sur le nouveau SHA.

**Preuve de l’action.** `choice-rationale-lot-21-4f9d2632957dfafcb9752a870435ca91d6ac4bc4-attempt-1`, membre `candidate.jsonl.audit.jsonl`, offset 349836496, 250302 octets, SHA-256 `8a444b6ae55e01a234dfb659cc06675d6e0d6bd0efd6fd1e41e54dfcda7e4667`. Les autres ancres, dont le retour acquis, sont dans l’entrée `KATA` du JSON joint.

**Validation séparée.** Why : Three sampled reasons present; repeated model/cost language hides the contribution of the current placement. Check : All three absent; old checks describe selection color, fitting the assigned space and preserving already placed pieces. Observed : A1 loses selection color, A106 loses one-cell Up and actual fit, A144 loses the last open frame region and stable earlier pieces.

**Test proposé.** Selection must mention a selection-color change without moving the outline; A106 reports a local fit with four pending pieces, A144 the last open frame region. Distinguish original partition cost from remaining work.

**Prochaine action exacte.** Lire KATA L1 1–3 puis L6 104–107 et 143–144, avec la pièce et la région assignée.

## LS20 — 2.2/5 sur le périmètre F conservé

Producteur(s) : `src/sic/framed-contact.ts`. Périmètre éditorial antérieur : 3 échantillons sur 393 opérations, 7 niveaux dans le reçu. Les points déjà relus sont `LS20:L1:action:1`, `LS20:L7:action:393`, `LS20:L7:action:346`.

**Lacune.** La décision de recharge repose sur une réserve précise et un trajet vers une station connue. Observed perd à la fois la réserve 15→14 et le motif préservé ; la cible de rotation et la recharge sont absentes de Why.

**Même action : LS20:L7:action:346.**

- Hérité, Observed : “The piece reached row 36, column 10. The displayed motif stayed the same. The gauge showed 14 moves available after the command.”
- Candidat F, Observed : “A pattern moved from pixel (10, 41) to pixel (10, 36). The return supported the prediction after Up.”
- Cible proposée, à composer depuis les faits et à valider : “The piece reached row 36, column 10 with the same displayed motif. The gauge fell from 15 to 14 moves, so the planned refill is still needed before completing the route to the rotation station.”

**Faits à exposer.** `purpose=rotation`, `reserve=15`, `distance=20`, `rotationContacts=2`, `target`, `step`, `model`, `observed.state`, `gauge`. Retrouver ces valeurs dans le reçu et la mesure publique du retour, puis lier chaque assertion au champ réellement utilisé par le producteur. La phrase proposée ne suffit pas à prouver que cette mesure existe sur le nouveau SHA.

**Preuve de l’action.** `choice-rationale-lot-17-4f9d2632957dfafcb9752a870435ca91d6ac4bc4-attempt-1`, membre `candidate.jsonl.audit.jsonl`, offset 116644525, 348802 octets, SHA-256 `8dc84d0d02966a3e26aaf67c5daaee8a5770cedcd70bd9c2ed3b995f5b4dd45d`. Les autres ancres, dont le retour acquis, sont dans l’entrée `LS20` du JSON joint.

**Validation séparée.** Why : Three reasons read: control measurement, orientation preparation with budget constraint, and final preserved-motif route. Check : All three absent; legacy text specifies current next cell, map and movement reserve. Observed : Initial and midroute results show a translated pattern, omitting secondary gauge changes; the final result drops the physical exit/motif condition for completion.

**Test proposé.** Keep current position, motif preservation and measured reserve separate. No promised refill unless a route/refill proof exists. Final arrival must show remembered exit occupancy and matching motif, not only official progress.

**Prochaine action exacte.** Lire LS20 L7 actions 345–347, retrouver la preuve de station et recharge puis vérifier la fin 392–393.

## ONDE — 2.3/5 sur le périmètre F conservé

Producteur(s) : `src/sic/periodic-profile-alignment.ts`, `src/sic/public-input-exploration.ts`. Périmètre éditorial antérieur : 3 échantillons sur 44 opérations, 6 niveaux dans le reçu. Les points déjà relus sont `ONDE:L1:action:3`, `ONDE:L6:action:41`, `ONDE:L6:action:44`.

**Lacune.** A41 accepte une dégradation intermédiaire de l’écart 10→12 mais ne montre ni le motif déplacé ni les jauges obtenues ni la suite conditionnelle qui explique ce choix maintenant.

**Même action : ONDE:L6:action:41.**

- Hérité, Observed : “Pattern 1 shifted 1 column right. Gauge heights are now 3 of 7, 1 of 2, 10 of 3 pixels, from left to right.”
- Candidat F, Observed : “93 pixels changed. The return supported the prediction after Right.”
- Cible proposée, à composer depuis les faits et à valider : “Pattern 1 shifted one column right. The gauges now read 3 of 7, 1 of 2 and 10 of 3 from left to right, as predicted. This confirms the first step; the remaining route still depends on the left button reversing the measured shifts.”

**Faits à exposer.** `selected=0`, `beforeGap=10`, `afterGap=12`, `routeLength=4`, `conditionalReverse=true`, `totals`, `targets`, `predicted`, `followUp`, `shiftReturn`. Retrouver ces valeurs dans le reçu et la mesure publique du retour, puis lier chaque assertion au champ réellement utilisé par le producteur. La phrase proposée ne suffit pas à prouver que cette mesure existe sur le nouveau SHA.

**Preuve de l’action.** `choice-rationale-lot-17-4f9d2632957dfafcb9752a870435ca91d6ac4bc4-attempt-1`, membre `candidate.jsonl.audit.jsonl`, offset 267434021, 307238 octets, SHA-256 `68d13f389f1f530dc2e28b70b1031c4b6f9f340b18e7b97d4fcd4a4be8254714`. Les autres ancres, dont le retour acquis, sont dans l’entrée `ONDE` du JSON joint.

**Validation séparée.** Why : The sampled profile reasons retain uncertainty and route cost but omit button and gauge landmarks. Check : A3 has a direct observation test; A41/A44 have no composed expectation despite exact predicted gauge values. Observed : A3 describes an unchanged shape, board and commands; A41 is a pixel count and A44 is completion without readings.

**Test proposé.** A41 must distinguish verified current shift from unverified reverse-button assumption. A44 may state all targets met only with measured 7/7,2/2,3/3 and the observed shared shifts 1,2,3 columns left.

**Prochaine action exacte.** Lire ONDE L6 39–44 sans saut pour trouver quand l’hypothèse inverse devient mesurée.

## REWI — 2.0/5 sur le périmètre F conservé

Producteur(s) : `src/sic/framed-search.ts`. Périmètre éditorial antérieur : 2 échantillons sur 31 opérations, 6 niveaux dans le reçu. Les points déjà relus sont `REWI:L1:action:2`, `REWI:L6:action:31`.

**Lacune.** Le changement de vue omet le résultat utile de la recherche : la découverte d’un seul emplacement exact. La prochaine sélection ne peut pas se déduire de « 192 pixels changed ».

**Même action : REWI:L1:action:2.**

- Hérité, Observed : “The larger view changed and the framed sample stayed in place. Of 1749 positions checked, only the area starting at row 21, column 30 matches the sample pixel for pixel.”
- Candidat F, Observed : “192 pixels changed. The return supported the prediction after Left.”
- Cible proposée, à composer depuis les faits et à valider : “The larger view changed while the 8 × 8 framed sample stayed unchanged. Exactly one of the 1,749 checked positions matches it: the area starting at row 21, column 30. SIC can now test that location.”

**Faits à exposer.** `compareView.preserved`, `compareView.changed`, `measured.examined_windows=1749`, `measured.matches.length=1`, `matchedWindow`, `reference`, `checkedViews`. Retrouver ces valeurs dans le reçu et la mesure publique du retour, puis lier chaque assertion au champ réellement utilisé par le producteur. La phrase proposée ne suffit pas à prouver que cette mesure existe sur le nouveau SHA.

**Preuve de l’action.** `choice-rationale-lot-10-4f9d2632957dfafcb9752a870435ca91d6ac4bc4-attempt-1`, membre `candidate.jsonl.audit.jsonl`, offset 236711573, 93227 octets, SHA-256 `516cf5e73ab4d2ed244a48cca71b21dfd17697bf0d9c840865baf6317560e396`. Les autres ancres, dont le retour acquis, sont dans l’entrée `REWI` du JSON joint.

**Validation séparée.** Why : Exact-match reasoning is present and bounded to searched views but repetitive. Check : Both reviewed expectations are absent. Observed : A2 reduces a new matching window to a pixel count; A31 omits the matching sample at submission.

**Test proposé.** Cover zero, one and multiple exact matches; unchanged or changed reference; revisited view. A unique-match result must name its window and must remain a submission hypothesis until accepted.

**Prochaine action exacte.** Lire REWI L1 actions 1–3, avec les deux régions comparées, puis la sélection finale L6 A31.

## RSWP — 1.5/5 sur le périmètre F conservé

Producteur(s) : `src/sic/panel-matching.ts`. Périmètre éditorial antérieur : 2 échantillons sur 110 opérations, 6 niveaux dans le reçu. Les points déjà relus sont `RSWP:L6:action:67`, `RSWP:L6:action:110`.

**Lacune.** Trois « activités » et dix « tours » n’identifient aucun travail concret. Observed supprime les stocks et le refroidissement qui contraignent le tour suivant.

**Même action : RSWP:L6:action:67.**

- Hérité, Observed : “Panel 1 shows the cyan room. Panel 2 shows the yellow room. Panel 3 shows the magenta room. The cyan room contains 1 purple piece and 2 orange pieces. Its receiver is ready. The yellow room contains 1 orange piece and 2 brown pieces. The magenta room contains 1 orange piece and 1 brown piece. Its receiver is cooling.”
- Candidat F, Observed : “121 pixels changed. The return supported the prediction after Space.”
- Cible proposée, à composer depuis les faits et à valider : “The cyan room now has 1 purple and 2 orange pieces; its receiver is ready. The yellow room has 1 orange and 2 brown pieces. The magenta room has 1 orange and 1 brown piece, and its receiver is cooling. These returned stocks constrain the next assignments.”

**Faits à exposer.** `workshopAction.expected`, `workshop.rooms`, `workshopTurn.jobs`, `stock.workers`, `observedWorkshop`, `receiver ready/cooling`. Retrouver ces valeurs dans le reçu et la mesure publique du retour, puis lier chaque assertion au champ réellement utilisé par le producteur. La phrase proposée ne suffit pas à prouver que cette mesure existe sur le nouveau SHA.

**Preuve de l’action.** `choice-rationale-lot-20-4f9d2632957dfafcb9752a870435ca91d6ac4bc4-attempt-1`, membre `candidate.jsonl.audit.jsonl`, offset 266539026, 640832 octets, SHA-256 `b2139bb690bb60f113c444c6194f36e71ee8afbc8d79b2f2fff61c2b156490aa`. Les autres ancres, dont le retour acquis, sont dans l’entrée `RSWP` du JSON joint.

**Validation séparée.** Why : Schedule-level rationale is present, but all three useful activity identities are missing. Check : Neither reviewed schedule has a composed expectation. Observed : The new text discards material counts, panel assignments and receiver state.

**Test proposé.** Check each panel/room/material conversion and receiver state separately. Never use the projected expected stock as Observed unless observedWorkshop verified it. A cooldown must prevent a next job that requires readiness.

**Prochaine action exacte.** Lire RSWP L6 actions 61–68, puis 109–110 ; inclure les éditions avant le tour et les retours qui autorisent le suivant.

## SS06 — 2.2/5 sur le périmètre F conservé

Producteur(s) : `src/sic/observed-actor-composition.ts`. Périmètre éditorial antérieur : 3 échantillons sur 405 opérations, 8 niveaux dans le reçu. Les points déjà relus sont `SS06:L1:action:1`, `SS06:L8:action:405`, `SS06:L3:action:104`.

**Lacune.** A104 raconte un transfert Space alors que le geste est un clic de sélection. Le retour de deux pixels ne dit pas que le contrôle a passé d’orange à rouge sans mouvement.

**Même action : SS06:L3:action:104.**

- Hérité, Observed : “The selection mark is on the red piece at row 6, column 4. It left the orange piece. The pieces stayed on their squares.”
- Candidat F, Observed : “2 pixels changed. The return supported the prediction after Click.”
- Cible proposée, à composer depuis les faits et à valider : “The selection mark moved from the orange piece to the red piece at row 6, column 4. Both pieces stayed on their squares. SIC can now issue the planned Space test with the red piece selected.”

**Faits à exposer.** `kind=select_actor_for_relay_plan`, `select=8`, `actor=12`, `knownSelection`, `next`, `actors`, `from`, `relay`. Retrouver ces valeurs dans le reçu et la mesure publique du retour, puis lier chaque assertion au champ réellement utilisé par le producteur. La phrase proposée ne suffit pas à prouver que cette mesure existe sur le nouveau SHA.

**Preuve de l’action.** `choice-rationale-lot-13-4f9d2632957dfafcb9752a870435ca91d6ac4bc4-attempt-1`, membre `candidate.jsonl.audit.jsonl`, offset 31428903, 310838 octets, SHA-256 `d54df5706af76d30fae79f6cbab793ef13b9db7133e0daac030ea18a87032331`. Les autres ancres, dont le retour acquis, sont dans l’entrée `SS06` du JSON joint.

**Validation séparée.** Why : Three reasons read: input calibration, relay actor selection and final conditional-access step. The selection reason is disproportionately long and temporally confusing. Check : All absent; the old fields distinguish orange calibration, selecting red without movement and final red arrival. Observed : A1/A104 report two pixels instead of which mark moved; A405 reports only completion.

**Test proposé.** Shared actor test: click changes selected recipient only; following Space performs the transfer. Do not assert a landing or support release at the selection step. Cover differing before/after active colors.

**Prochaine action exacte.** À proposer à l’intégration commune : lire SS06 L3 actions 103–105 et relier explicitement sélection puis Space.

## SS08 — 2.7/5 sur le périmètre F conservé

Producteur(s) : `src/sic/observed-actor-composition.ts`. Périmètre éditorial antérieur : 4 échantillons sur 464 opérations, 8 niveaux dans le reçu. Les points déjà relus sont `SS08:L1:action:1`, `SS08:L8:action:463`, `SS08:L6:action:335`, `SS08:L7:reset:379`.

**Lacune.** La sélection de violet à A335 est racontée par ses conséquences futures sur l’appui et l’objet. Le lecteur ne sait pas si le clic libère déjà l’appui. La reprise après reset doit conserver les règles mesurées.

**Même action : SS08:L6:action:335.**

- Hérité, Observed : “The selection mark is on the purple piece at row 14, column 14. It left the orange piece. The pieces stayed on their squares.”
- Candidat F, Observed : “2 pixels changed. The return supported the prediction after Click.”
- Cible proposée, à composer depuis les faits et à valider : “The selection mark moved from orange to the purple piece at row 14, column 14; both pieces stayed in place. Purple is selected for the next Up move, which will test whether leaving the control preserves the loaded footholds.”

**Faits à exposer.** `kind=select_actor_for_relay_plan`, `select=15`, `actor=12`, `knownSelection`, `next`, `relay`, `control row14 col14`. Retrouver ces valeurs dans le reçu et la mesure publique du retour, puis lier chaque assertion au champ réellement utilisé par le producteur. La phrase proposée ne suffit pas à prouver que cette mesure existe sur le nouveau SHA.

**Preuve de l’action.** `choice-rationale-lot-05-4f9d2632957dfafcb9752a870435ca91d6ac4bc4-attempt-1`, membre `candidate.jsonl.audit.jsonl`, offset 118116855, 327318 octets, SHA-256 `d3da4543a8faeabc4954a7809f189247fd4ee346b3fd759a40d41de208baff34`. Les autres ancres, dont le retour acquis, sont dans l’entrée `SS08` du JSON joint.

**Validation séparée.** Why : The reset account is a substantive improvement. A335 should lead with selecting purple for the next move, then reveal the later access dependency when relevant. Check : A463 checks both actor positions and reset379 checks the initial arrangement. A1 and A335 have no composed Check. Observed : A1 identifies orange movement; reset379 verifies restoration. A335 gives two pixels, and A463 only completion instead of simultaneous occupancy.

**Test proposé.** Selection must not count as release. Next Up must independently verify footholds. Retain reset379 initial-arrangement proof and rules; final A463 must close both-actor Check with a simultaneous occupancy frame.

**Prochaine action exacte.** Intégration commune : SS08 L6 334–336, reset L7 379 et première décision reprise, puis L8 462–463.

## SS09 — 2.4/5 sur le périmètre F conservé

Producteur(s) : `src/sic/observed-actor-composition.ts`. Périmètre éditorial antérieur : 5 échantillons sur 741 opérations, 8 niveaux dans le reçu. Les points déjà relus sont `SS09:L1:action:1`, `SS09:L8:action:739`, `SS09:L6:action:449`, `SS09:L6:reset:398`, `SS09:L8:reset:648`.

**Lacune.** A449 ne sépare pas sélectionner orange, quitter l’appui et pousser l’objet plus tard. Les resets conservent des preuves propres mais leurs liens vers le plan repris restent à relire.

**Même action : SS09:L6:action:449.**

- Hérité, Observed : “The selection mark is on the orange piece at row 12, column 7. It left the magenta piece. The pieces stayed on their squares.”
- Candidat F, Observed : “30 pixels changed. The return supported the prediction after Click.”
- Cible proposée, à composer depuis les faits et à valider : “The selection mark moved from magenta to the orange piece at row 12, column 7. Neither piece moved. Orange is now selected for the next Up move; that later move will test the effect of leaving the occupied control.”

**Faits à exposer.** `kind=select_actor_for_relay_plan`, `select=12`, `actor=6`, `knownSelection`, `next`, `relay`, `control row12 col7`. Retrouver ces valeurs dans le reçu et la mesure publique du retour, puis lier chaque assertion au champ réellement utilisé par le producteur. La phrase proposée ne suffit pas à prouver que cette mesure existe sur le nouveau SHA.

**Preuve de l’action.** `choice-rationale-lot-06-4f9d2632957dfafcb9752a870435ca91d6ac4bc4-attempt-1`, membre `candidate.jsonl.audit.jsonl`, offset 154348156, 343402 octets, SHA-256 `f0627a9874572fe744105b5e33fe3a5117bb09744d52c9439e16c526db1e0116`. Les autres ancres, dont le retour acquis, sont dans l’entrée `SS09` du JSON joint.

**Validation séparée.** Why : Three action reasons plus two recovery reasons read. Neither recovery is admitted by this sample review; the previously documented field-specific decisions remain separate. Check : A1/A449 checks absent; A739 has a terse reach instruction. Both resets independently compare the board with the initial arrangement. Observed : A1 names the orange movement; A449 is a pixel count and A739 completion-only. Both resets correctly report restored initial arrangements with their independent evidence.

**Test proposé.** Shared selector test from SS06/SS08 plus reset398 budget 70 moves+8 clicks≤102 commands and reset648 no-plan account. A739 requires actor identity, projected landing and same-frame destination occupancy.

**Prochaine action exacte.** Intégration commune : SS09 L6 448–450 ; relire séparément reset398 et reset648 avec leurs décisions immédiatement suivantes.

## TEQU — 2.0/5 sur le périmètre F conservé

Producteur(s) : `src/sic/staged-marks.ts`, `src/sic/test-prepared-effects.ts`. Périmètre éditorial antérieur : 2 échantillons sur 106 opérations, 6 niveaux dans le reçu. Les points déjà relus sont `TEQU:L1:action:1`, `TEQU:L6:action:106`.

**Lacune.** La première dépose est une expérience d’acquisition de contribution ; le résultat ne dit plus que la nouvelle couche porte le bleu de la source, ce qui permet de chercher la contribution manquante suivante.

**Même action : TEQU:L1:action:1.**

- Hérité, Observed : “The new layer below the source mark at row 30, column 5 carries a blue mark at row 47, column 3.”
- Candidat F, Observed : “333 pixels changed. The return supported the prediction after Space.”
- Cible proposée, à composer depuis les faits et à valider : “A new layer appeared below the source at row 30, column 5 with a blue mark at row 47, column 3. This supports the deposit effect for that source, so the remaining source can be aligned for the next test.”

**Faits à exposer.** `kind=deposit`, `missing=2`, `coveredMissing=1`, `target`, `preview`, `layers`, `returned layer/source mark`. Retrouver ces valeurs dans le reçu et la mesure publique du retour, puis lier chaque assertion au champ réellement utilisé par le producteur. La phrase proposée ne suffit pas à prouver que cette mesure existe sur le nouveau SHA.

**Preuve de l’action.** `choice-rationale-lot-13-4f9d2632957dfafcb9752a870435ca91d6ac4bc4-attempt-1`, membre `candidate.jsonl.audit.jsonl`, offset 146367371, 73841 octets, SHA-256 `377d1752c97f8e0259f7628dd75a5f79f0995ba12f824d88a2ab27d3c42553f2`. Les autres ancres, dont le retour acquis, sont dans l’entrée `TEQU` du JSON joint.

**Validation séparée.** Why : The preparation avoided and load-sharing purpose are useful; identify the source mark, receiving layer and two bearings. Check : Both sampled composed expectations are absent. Observed : 333 pixels replaces the new blue-marked layer. Completion omits the new span and stock1 to 0.

**Test proposé.** Bind deposited mark to measured new layer and source, not just global changes. For A106 require new span at row8 col47 and stock for width3 falling1→0. No claim of generic deposit effect from a missing/ambiguous mark.

**Prochaine action exacte.** Lire TEQU L1 1–3, puis L6 105–106 en distinguant transfert de marque et support partagé.

## TR87 — 2.1/5 sur le périmètre F conservé

Producteur(s) : `src/sic/glyph-editing.ts`, `src/sic/framed-contact.ts`, `src/sic/coupled-motion.ts`. Périmètre éditorial antérieur : 3 échantillons sur 199 opérations, 6 niveaux dans le reçu. Les points déjà relus sont `TR87:L1:action:1`, `TR87:L6:action:199`, `TR87:L6:action:197`.

**Lacune.** Le déplacement du curseur vers la sortie à éditer perd l’identité de la règle et le fait que les symboles n’ont pas encore changé. Le lecteur ne voit plus l’approche puis l’édition.

**Même action : TR87:L6:action:197.**

- Hérité, Observed : “The cursor moved from rule 5’s input to rule 4’s output. The symbols stayed the same.”
- Candidat F, Observed : “28 pixels changed. The return supported the prediction after Left.”
- Cible proposée, à composer depuis les faits et à valider : “The cursor moved from rule 5’s input to rule 4’s output, while every symbol stayed unchanged. The cursor is now at the output slot that still differs from the selected target table.”

**Faits à exposer.** `mode=rule`, `focus=8`, `nextFocus=7`, `nextEdit=7`, `routeLength=3`, `before`, `expected`, `goal`, `derivation`. Retrouver ces valeurs dans le reçu et la mesure publique du retour, puis lier chaque assertion au champ réellement utilisé par le producteur. La phrase proposée ne suffit pas à prouver que cette mesure existe sur le nouveau SHA.

**Preuve de l’action.** `choice-rationale-lot-10-4f9d2632957dfafcb9752a870435ca91d6ac4bc4-attempt-1`, membre `candidate.jsonl.audit.jsonl`, offset 207034037, 335421 octets, SHA-256 `cfff65b51ade05d101f92833a8199ce3fb194be4e3c9f200ed71ff9872ffaaec`. Les autres ancres, dont le retour acquis, sont dans l’entrée `TR87` du JSON joint.

**Validation séparée.** Why : The selection of a minimum-cost compatible route is stated, but the concrete purpose of the current command should precede it. Check : All three selected dynamic Check fields are absent, including the cursor-only move and the final output-symbol change. Observed : A1 and A197 are pixel counts; A197 adds supported prediction without the cursor identity. A199 drops the completed rule table and unchanged source/target examples for completion alone.

**Test proposé.** Selection-only move versus output edit. A197 must preserve symbols; A199 must show final rule4 output edit and unchanged source/target examples. Preserve measured derivation and distinguish unknown control from measured edit.

**Prochaine action exacte.** Lire TR87 L6 196–199 intégralement, en incluant A198 actuellement absent de la comparaison échantillonnée.

## TRCP — 1.9/5 sur le périmètre F conservé

Producteur(s) : `src/sic/paired-channels.ts`. Périmètre éditorial antérieur : 3 échantillons sur 240 opérations, 6 niveaux dans le reçu. Les points déjà relus sont `TRCP:L1:action:1`, `TRCP:L6:action:240`, `TRCP:L5:action:143`.

**Lacune.** Le retour perd la cellule ouverte, la recette cyan observée, les autres exutoires préservés et la prochaine ouverture. Un nombre de pixels ne justifie pas la poursuite du chemin.

**Même action : TRCP:L5:action:143.**

- Hérité, Observed : “The selected cell at column 30, row 35 opened. The opened cell shows cyan, the predicted mixture. The other 5 outlets kept their dominant colors. The planned route has 1 closed cell left. The next one is at column 30, row 23.”
- Candidat F, Observed : “73 pixels changed. The return supported the prediction after Click.”
- Cible proposée, à composer depuis les faits et à valider : “The cell at column 30, row 35 opened and shows the predicted cyan mixture. The other five outlets kept their colors. One closed cell remains on this route, at column 30, row 23, so that opening is the next step.”

**Faits à exposer.** `point`, `sources`, `outlets`, `recipe`, `remaining=2`, `total=7`, `merging=true`, `result=10`, `separatedReturn`, `measureTile`. Retrouver ces valeurs dans le reçu et la mesure publique du retour, puis lier chaque assertion au champ réellement utilisé par le producteur. La phrase proposée ne suffit pas à prouver que cette mesure existe sur le nouveau SHA.

**Preuve de l’action.** `choice-rationale-lot-15-4f9d2632957dfafcb9752a870435ca91d6ac4bc4-attempt-1`, membre `candidate.jsonl.audit.jsonl`, offset 41673628, 367303 octets, SHA-256 `58ea30b220cd083ffccf02dc2c33409943f5ef1adf06769bbef5e16144ff4f6e`. Les autres ancres, dont le retour acquis, sont dans l’entrée `TRCP` du JSON joint.

**Validation séparée.** Why : Current-route progress should lead; whole-layout cost should not be repeated as if it were the remaining work. A143 needs an explicit distinction between the measured recipe and its application to the current sources. Check : All three composed checks are absent, including the cyan mixture with preserved other outlets and the final yellow outlet. Observed : A1/A143 become pixel counts and supported labels. A240 is completion without all seven marked outlets in their planned colors.

**Test proposé.** Confirm palette names against actual source values and observed recipe; separate open-cell proof from mixture and preserved-outlet proof. Last opening requires endpoint recolor, not merely a global match boolean.

**Prochaine action exacte.** Lire TRCP L1 1–2, L5 142–144 puis L6 239–240, avec les exutoires et la cellule suivante.

## TRIA — 2.0/5 sur le périmètre F conservé

Producteur(s) : `src/sic/observed-actuator-arrangement.ts`, `src/sic/field-repair.ts`, `src/sic/cavity-access.ts`, `src/sic/test-prepared-effects.ts`. Périmètre éditorial antérieur : 3 échantillons sur 119 opérations, 6 niveaux dans le reçu. Les points déjà relus sont `TRIA:L1:action:1`, `TRIA:L6:action:119`, `TRIA:L6:action:97`.

**Lacune.** La contradiction initiale ne dit plus ce qui réfute l’hypothèse de réparation : cellule multicolore, absence de noir prévu, changement hors motif. La prochaine famille apparaît sans motivation lisible.

**Même action : TRIA:L1:action:1.**

- Hérité, Observed : “The selected cell at (27, 19) is no longer a single color. The predicted black fill did not appear. The rest of the pattern stayed unchanged. The area outside the pattern also changed.”
- Candidat F, Observed : “39 pixels changed. The return contradicted the prediction after Click.”
- Cible proposée, à composer depuis les faits et à valider : “The selected cell became multicolored instead of turning black. The rest of the pattern stayed unchanged, and a region outside it changed. This contradicts the proposed in-place repair, so SIC must investigate the new response before reusing that rule.”

**Faits à exposer.** `point`, `before=9`, `expected=5`, `fits=12`, `support=68`, `unchangedSources=true`, `modelInputs`, `observed returned cell`. Retrouver ces valeurs dans le reçu et la mesure publique du retour, puis lier chaque assertion au champ réellement utilisé par le producteur. La phrase proposée ne suffit pas à prouver que cette mesure existe sur le nouveau SHA.

**Preuve de l’action.** `choice-rationale-lot-15-4f9d2632957dfafcb9752a870435ca91d6ac4bc4-attempt-1`, membre `candidate.jsonl.audit.jsonl`, offset 73675114, 91939 octets, SHA-256 `fb2eeab6d124f2c3a5a8c76e74c6f517874549c6df3104dbbfd9c432b4990522`. Les autres ancres, dont le retour acquis, sont dans l’entrée `TRIA` du JSON joint.

**Validation séparée.** Why : Keep consensus and route comparisons, but identify the cell/control mark and state the immediate step before total arrangement cost. Check : All three composed expectations are absent. Observed : 39 pixels plus contradiction omit the failed black fill;58 pixels omit the actual landing; completion omits the pieces' reference relation.

**Test proposé.** Do not turn a mixed-color cell into a successful rewrite. Preserve unchanged pattern versus changed outside region. Later A97 verify selected-piece landing and other pieces stationary, separately from total arrangement cost.

**Prochaine action exacte.** Lire TRIA L1 1–3 pour relier l’échec de réparation à l’enquête suivante, puis L6 96–98.

## VC33 — 1.7/5 sur le périmètre F conservé

Producteur(s) : `src/sic/band-alignment.ts`. Périmètre éditorial antérieur : 3 échantillons sur 192 opérations, 7 niveaux dans le reçu. Les points déjà relus sont `VC33:L1:action:1`, `VC33:L7:action:192`, `VC33:L3:action:16`.

**Lacune.** Les quantités 16/18/10 apparaissent sans bandes identifiées. Le résultat perd le transfert immédiat de deux pixels, sa direction et donc la preuve que le plan de 22 mouvements peut continuer.

**Même action : VC33:L3:action:16.**

- Hérité, Observed : “The return transferred 2 pixels of filled length from band 5 to band 4, counted from the left.”
- Candidat F, Observed : “51 pixels changed. The return supported the prediction after Click.”
- Cible proposée, à composer depuis les faits et à valider : “Two pixels of filled length moved from band 5 to band 4, counted from the left. Band 4 increased from 8 to 10 and band 5 decreased from 26 to 24, matching the planned transfer; their target fills remain 18 and 10.”

**Faits à exposer.** `before`, `projected`, `targets`, `routeLength=22`, `markerCount=3`, `bandChange`, `bandQuantities`, `local.layout.view.axis`. Retrouver ces valeurs dans le reçu et la mesure publique du retour, puis lier chaque assertion au champ réellement utilisé par le producteur. La phrase proposée ne suffit pas à prouver que cette mesure existe sur le nouveau SHA.

**Preuve de l’action.** `choice-rationale-lot-18-4f9d2632957dfafcb9752a870435ca91d6ac4bc4-attempt-1`, membre `candidate.jsonl.audit.jsonl`, offset 91231813, 184453 octets, SHA-256 `4d2ed4bd730b2af2620fac11a7dd020d5c0fc311770c789f3910e680da2dab74`. Les autres ancres, dont le retour acquis, sont dans l’entrée `VC33` du JSON joint.

**Validation séparée.** Why : Name the source band, receiving band and changed fill first; put the longer alignment plan after that. Check : All three selected dynamic Check fields are absent. The old transfer amount/direction and marker-reference comparisons remain needed. Observed : 265/51 changed pixels and completion do not answer how much material transferred or whether every marker reached its reference height.

**Test proposé.** Name donor/receiver bands with orientation and amount; unchanged/reversed transfers must yield distinct results. For final A192 require all three markers at their matching reference heights in one frame.

**Prochaine action exacte.** Lire VC33 L3 15–17 puis L7 191–192 ; comparer les quantités de chaque bande et les marqueurs.

## VOIS — 2.0/5 sur le périmètre F conservé

Producteur(s) : `src/sic/population-placement.ts`. Périmètre éditorial antérieur : 3 échantillons sur 196 opérations, 6 niveaux dans le reçu. Les points déjà relus sont `VOIS:L1:action:1`, `VOIS:L6:action:196`, `VOIS:L6:action:152`.

**Lacune.** La sélection initiale disparaît dans un pixel changé. A152 cache les deux recolorations voisines qui changent les conditions de la disposition de référence.

**Même action : VOIS:L6:action:152.**

- Hérité, Observed : “The blue piece moved from row 6, column 10 to row 6, column 11. The piece at row 5, column 10 stayed there and changed from orange to blue. The piece at row 6, column 12 stayed there and changed from brown to green.”
- Candidat F, Observed : “36 pixels changed. The return supported the prediction after Right.”
- Cible proposée, à composer depuis les faits et à valider : “The blue piece moved to row 6, column 11. Its stationary neighbor at row 5, column 10 changed from orange to blue, and the neighbor at row 6, column 12 changed from brown to green. SIC must use these returned colors when preparing the remaining reference positions.”

**Faits à exposer.** `cell`, `expected`, `slot`, `changedNeighbors=2`, `measured.destination`, `measured.next`, `neighborEffectRef`, `remainingSlots=4`. Retrouver ces valeurs dans le reçu et la mesure publique du retour, puis lier chaque assertion au champ réellement utilisé par le producteur. La phrase proposée ne suffit pas à prouver que cette mesure existe sur le nouveau SHA.

**Preuve de l’action.** `choice-rationale-lot-07-4f9d2632957dfafcb9752a870435ca91d6ac4bc4-attempt-1`, membre `candidate.jsonl.audit.jsonl`, offset 228963554, 271322 octets, SHA-256 `29636fc5b7f331d20e62e6c8060c03e95fe9a274382366974b1d93cf08bf48e2`. Les autres ancres, dont le retour acquis, sont dans l’entrée `VOIS` du JSON joint.

**Validation séparée.** Why : The route and remaining slots are named, but selection versus movement and the role of neighbor recoloring need to lead. Check : All three composed checks are absent; the old checks separate a stationary selection from movement and neighboring-color changes. Observed : A1 is one changed pixel; A152 is 36 changed pixels with support. A196 is completion without all eight reference positions occupied in matching colors.

**Test proposé.** Separate selection mark from movement and neighbor-only recoloring. Do not claim a learned response for an unseen neighborhood. Final A196 requires all eight positions and their matching colors, not occupancy alone.

**Prochaine action exacte.** Lire VOIS L1 1–2 puis L6 151–153 ; mettre en regard la référence et les deux voisins modifiés.

## Demandes à rapprocher dans l’intégration commune

### 1. Le retour structuré doit porter le fait qui ferme le test

Le code courant de plusieurs familles mesure déjà le retour pertinent : `subset-experiment.ts` distingue navigation et propagation ; `framed-search.ts` calcule les fenêtres exactes ; `periodic-profile-alignment.ts` calcule les décalages et les jauges ; `paired-channels.ts` vérifie ouverture, mélange et séparation ; `population-placement.ts` distingue sélection, mouvement et voisins recolorés. Le remplacement composé F dégrade ces mesures en comptes de pixels. Chaque producteur doit transmettre des faits typés au composeur ; le composeur commun doit conserver leur portée et leur preuve. Réutiliser une phrase héritée en tant que « nouveau fait » ne constitue pas une composition.

Cas et tests : DICO A1 (vue 8→6, huit candidats conservés), REWI A2 (unique fenêtre exacte), ONDE A41 (un décalage et trois jauges), TRCP A143 (ouverture, mélange, autres exutoires préservés), VOIS A152 (mouvement et deux voisins fixes recolorés). Une réponse contradictoire ou partielle doit produire son propre constat ; aucun booléen global « supported » ne suffit.

### 2. Sélection maintenant, déplacement ou libération ensuite

Producteur commun `observed-actor-composition.ts` : SS06 A104, SS08 A335, SS09 A449. Les faits de clic et le prochain effet planifié doivent être représentés séparément. Test commun : le clic change seulement le destinataire des commandes ; les positions et l’appui occupé restent identiques. La phrase de Why explique le besoin de ce destinataire, Check cherche la marque de sélection, Observed confirme son transfert. Le Space ou le Up suivant a sa propre vérification.

La même distinction concerne KATA A1 et VOIS A1, ainsi que le curseur de TR87 A197. Ces familles restent propriétaires de leurs faits ; la grammaire et le rendu peuvent partager une forme sans effacer les rôles.

### 3. Une complétion officielle n’établit pas à elle seule le détail physique

Tests communs : CASC A95 (cible activée et condition collective encore ouverte), GMAP A69 (lieu d’arrivée non visible), GRAV A80 (huit contacts dans le même retour), SS08 A463 et SS09 A739 (destinations occupées simultanément), VC33 A192 (trois marqueurs alignés), VOIS A196 (positions **et** couleurs). Conserver le compteur officiel comme fait distinct ; n’ajouter l’état physique qu’avec une image de complétion vérifiée. Le texte hérité reste orange lorsque le composé perd un détail utile ou une réserve.

### 4. Grammaire et unités à corriger en commun

Cas observés dans les candidats F : ONDE A41 « to the modeled sums match all targets » ; VC33 A16 répète « the selected region » pour trois bandes différentes ; CASC A1 enchaîne un constat et un impératif dans une seule coordination ; SS06 A104 juxtapose deux atterrissages qui peuvent être lus comme le même transfert. Ajouter des tests de réalisation depuis des structures distinctes, avec un sujet explicite, le rôle de chaque région et les temps qui séparent prédiction et retour. Les coordonnées en pixels `(x, y)` et les coordonnées « row, column » doivent être légendées et transformées une seule fois.

### 5. Portée du coût et des quantités

KATA A106/A144 : coût original de partition 41 versus geste courant et pièces restantes. TRCP A143 : coût de l’ensemble 54 ouvertures versus une ouverture restant sur ce chemin après l’action. VC33 A16 : 22 transferts du trajet versus un transfert de deux pixels maintenant. Test : la phrase principale décrit l’effet du geste courant ; les coûts globaux portent explicitement leur périmètre.

## Reprise

Après sauvegarde des trois priorités, traiter CASC, DICO et GMAP en série. Récupérer d’abord leurs lignes complètes aux ancres du JSON et les intervalles chronologiques ci-dessus ; réutiliser les reçus F pour la référence. Corriger uniquement les producteurs propres au lot, réserver les changements communs au registre d’intégration, figer le SHA, puis rejouer chaque jeu modifié depuis L1 avec un seul worker. Comparer commandes, retours publics, nombre d’actions et événements de reprise. Ensuite qualifier chaque champ à part, consigner les actions exactes à ouvrir dans Playground et mettre à jour seulement la note du périmètre effectivement relu.

L’exécuteur local est devenu indisponible pendant cette passe. Le code et les preuves ont ensuite été lus par le connecteur GitHub ; aucun rejeu local n’est déclaré. Les présents fichiers sont préparés pour un commit atomique de la branche par le coordinateur du lot.
