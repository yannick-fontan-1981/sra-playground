# Série ONDE / REWI / RSWP — reprise et intégration

## État exact

- Branche prévue : `codex/sic-clarity-lot-5`. Base relue : `966661d1a2537918c5bb9be20f980efafdabd2ef`.
- Reçus et notes F relus avant toute nouvelle exécution : `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run `48395000648`.
- Aucun replay de cette série effectué ici ; aucune nouvelle qualification blanche. Les exemples sont des constructions vérifiées, pas un reçu de victoire de la nouvelle source.
- **15 tests ciblés passent.** ONDE + REWI : typage terminé code 0. Le dernier typage global, après ajout du helper RSWP, a été tué code 137 sans diagnostic TypeScript. Le coordinateur doit appliquer son gate de typage au SHA figé. Aucune répétition concurrente supplémentaire.
- Journaux locaux conservés : `/tmp/sic-series-onde-rewi-rswp-tests.log`, `/tmp/sic-series-onde-rewi-rswp-typecheck.log`, `/tmp/sic-onde-rewi-tests.log`, `/tmp/sic-onde-rewi-typecheck.log`. Ils sont à joindre aux artefacts du replay, pas au chat.

| Jeu | Périmètre historique | Note conservée | Modification livrée |
|---|---|---|---|
| ONDE | 3 actions relues : 3, 41, 44 ; 44 actions / 6 niveaux | 2,3/5 provisoire | Producteur periodic-profile propre au lot, 21 actions F. Les 23 actions du producteur public-input partagé restent hors correction. |
| REWI | 2 actions relues : 2, 31 ; 31 actions / 6 niveaux | 2/5 provisoire | Helper, six tests et patch différé seulement. `sic_follow_stable_reference` sert aussi UPST et CATR. |
| RSWP | 2 actions relues : 67, 110 ; 110 actions / 6 niveaux | 1,5/5 provisoire | Helper de faits et quatre tests seulement. `panel-matching.ts` et la grammaire commune ne sont pas modifiés. |

## ONDE : rendre le détour compréhensible

À 41, Right augmente l’écart total de 10 à 12. Le résultat utile est pourtant conforme à cette étape : le premier motif correspond à un décalage d’une colonne vers la droite et les jauges deviennent 3/7, 1/2, 10/3. La suite retenue est Right puis deux clics sur le bouton gauche. À cet instant, cette suite dépend encore de l’hypothèse que le bouton gauche inverse les décalages mesurés. Le texte doit distinguer la confirmation du geste courant de cette hypothèse ultérieure.

Le nouveau producteur conserve les sélecteurs, couleurs, boutons et repères de jauge mesurés dans le certificat du choix. Le retour stocke les profils avant/après, les décalages observés, les lectures et le statut de l’inversion. Son lecteur recalcule les décalages et vérifie les sommes : remplacer les lectures obtenues par des cibles ne passe pas. À la fin, seul un échantillon relu sur une image publique ayant la même disposition permet de décrire les jauges ; sans lui, le résultat garde le compteur officiel et dit que les hauteurs ne sont pas confirmées.

Les textes ONDE ci-dessous utilisent les vecteurs F avec des **repères de test synthétiques**. Les abscisses de jauges satisfont les deux séries de contraintes F41/F44 ; les rectangles des contrôles, les couleurs et les ordonnées ne sont pas présentés comme une mesure du film F. Le replay doit fournir leurs véritables repères avant qualification.

### ONDE niveau 6, action 41

**Why hérité**

> The gauges read 3 of 7, 1 of 2, 8 of 3 pixels from left to right. Reuse Right to shift pattern 1 from the left. The shortest route the model found takes 4 commands if the left control reverses the measured shifts. Search order breaks the tie with another shortest route. The total gap to the marks grows from 10 to 12 pixels on this step. Then press Right → click the left shared button → click the left shared button. The gauges should reach 7 of 7, 2 of 2, 3 of 3 pixels.

**Why composé proposé**

> The gauge at pixel (12, 62) shows 3 of 7 pixels. The gauge at pixel (34, 62) shows 1 of 2 pixels. The gauge at pixel (55, 62) shows 8 of 3 pixels. The earlier returns supported the shift of Right. The pattern at pixel (4, 4) would match a rightward shift of 1 column. The current step would increase the total gap from 10 pixels to 12 pixels. The search found the shortest route of 4 commands to the match of all targets if the leftmost button at pixel (48, 4) reverses the measured shifts. The remaining sequence uses Right, Click at pixel (48, 4), and Click at pixel (48, 4). The order of the search resolves the tie of the shortest routes.

**Check hérité**

> After this move the gauges should read 3 of 7, 1 of 2, 10 of 3 pixels, from left to right.

**Check composé séparé**

> The gauge at pixel (12, 62) should show 3 of 7 pixels. The gauge at pixel (34, 62) should show 1 of 2 pixels. The gauge at pixel (55, 62) should show 10 of 3 pixels.

**Observed F**

> 93 pixels changed. The return supported the prediction after Right.

**Détail hérité utile**

> Pattern 1 shifted 1 column right. Gauge heights are now 3 of 7, 1 of 2, 10 of 3 pixels, from left to right.

**Observed composé sur les mesures de test, avant qualification sur replay**

> The pattern at pixel (4, 4) matched a rightward shift of 1 column. The gauge at pixel (12, 62) shows 3 of 7 pixels. The gauge at pixel (34, 62) shows 1 of 2 pixels. The gauge at pixel (55, 62) shows 10 of 3 pixels. The return supports the prediction of the current step. The reverse shift of the leftmost button at pixel (48, 4) remains unconfirmed.

Preuve : `choice-rationale-lot-17-4f9d2632957dfafcb9752a870435ca91d6ac4bc4-attempt-1` ; détail `candidate.jsonl.audit.jsonl` offset `267434021`, SHA-256 `68d13f389f1f530dc2e28b70b1031c4b6f9f340b18e7b97d4fcd4a4be8254714` ; retour `candidate.jsonl.audit-events.jsonl` offset `513901132`, SHA-256 `0a669e4e4b4432044f9103827acfeb88d822de7b1846fc2d54dcc11b2093e3d9`. Les références complètes et tailles restent dans le JSON de cette série.

### ONDE niveau 6, action 44

**Why hérité**

> The gauges read 3 of 7, 3 of 2, 8 of 3 pixels from left to right. Reuse the observed response to the left button. The patterns shifted 1, 2, and 3 columns left, in the order of their selectors. This measured move reaches every target.

**Why composé proposé**

> The gauge at pixel (12, 62) shows 3 of 7 pixels. The gauge at pixel (34, 62) shows 3 of 2 pixels. The gauge at pixel (55, 62) shows 8 of 3 pixels. The earlier returns supported the shift of Click at pixel (48, 4). The pattern at pixel (4, 4) would match a leftward shift of 1 column. The pattern at pixel (11, 4) would match a leftward shift of 2 columns. The pattern at pixel (18, 4) would match a leftward shift of 3 columns. The search found the shortest route of 1 command to the match of all targets.

**Check hérité**

> After this move the gauges should read 7 of 7, 2 of 2, 3 of 3 pixels, from left to right.

**Check composé séparé**

> The gauge at pixel (12, 62) should show all 7 pixels. The gauge at pixel (34, 62) should show both pixels. The gauge at pixel (55, 62) should show all 3 pixels.

**Observed F**

> SIC completed level 6.

**Détail hérité utile**

> The patterns shifted 1, 2, and 3 columns left, in the order of their selectors. The winning animation shows every gauge reaching its marked height. From left to right, the readings are 7 of 7, 2 of 2, 3 of 3 pixels. The game recorded another completed level.

**Observed composé sur les mesures de test, avant qualification sur replay**

> The pattern at pixel (4, 4) matched a leftward shift of 1 column. The pattern at pixel (11, 4) matched a leftward shift of 2 columns. The pattern at pixel (18, 4) matched a leftward shift of 3 columns. The gauge at pixel (12, 62) shows all 7 pixels. The gauge at pixel (34, 62) shows both pixels. The gauge at pixel (55, 62) shows all 3 pixels. The return supports the prediction of the current step. The return supports the reverse shift of the leftmost button at pixel (48, 4). The game recorded the completion of level 6.

Preuve : `choice-rationale-lot-17-4f9d2632957dfafcb9752a870435ca91d6ac4bc4-attempt-1` ; détail `candidate.jsonl.audit.jsonl` offset `268359143`, SHA-256 `a41771332ca6a75628b89658699e370ad1634702f6583c5b063976e2077bcd77` ; retour `candidate.jsonl.audit-events.jsonl` offset `514960573`, SHA-256 `7bc654125a883f910a8c49e4bf8a48fc639190312baad29e2f92f7758494925a`. Les références complètes et tailles restent dans le JSON de cette série.

## REWI : proposition commune, producteur inchangé

Le changement de vue à 2 révèle une seule fenêtre exacte parmi 1749. Ce fait autorise la sélection suivante ; une quantité de pixels modifiés ne le dit pas. À 31, l’égalité du motif dans l’image précédant le clic et l’avance officielle doivent rester deux preuves distinctes. Le helper gère aussi zéro ou plusieurs correspondances, une référence modifiée, une vue déjà rencontrée et un clic qui n’avance pas.

Le raccord initial a été retiré après vérification des consommateurs F : UPST et CATR partagent la famille. Le diff proposé est conservé dans `shared-integration/rewi-producer.patch`. Il ne doit être appliqué qu’au rapprochement commun. Les Why/Check ci-dessous composent les faits F exacts ; les tests de mesure d’image utilisent des rasters synthétiques explicitement identifiés.

### REWI niveau 1, action 2

**Why hérité**

> SIC checked 1749 positions in the current image and found zero exact matches for the 8 × 8 sample. The 2 distinct views searched for this sample yielded zero exact matches. A new view could expose the matching part. Left already changed the larger view while the sample stayed fixed. SIC repeats that direction to bring a different view into comparison.

**Why composé proposé**

> 0 of 1749 windows match the reference sample of 8 horizontal pixels and 8 vertical pixels. Left changed the larger view while the reference sample remained unchanged. Left may reveal the new view to find the exact match of the reference sample. 2 searched views do not contain the exact match.

**Check hérité**

> Check whether the larger view changes while the framed sample stays fixed. Compare the new view for an exact match if it does.

**Check composé séparé**

> Check whether the larger view changes while the reference sample remains unchanged. Compare the returned view with the reference sample to find the exact match.

**Observed F**

> 192 pixels changed. The return supported the prediction after Left.

**Détail hérité utile**

> The larger view changed and the framed sample stayed in place. Of 1749 positions checked, only the area starting at row 21, column 30 matches the sample pixel for pixel.

**Cible de retour vérifiée par les tests du helper.** La grande vue a changé, l’échantillon est conservé, 1 fenêtre sur 1749 correspond, début au pixel (30,21). SIC peut tester cette sélection ; aucune acceptation du jeu n’est encore déduite.

Preuve : `choice-rationale-lot-10-4f9d2632957dfafcb9752a870435ca91d6ac4bc4-attempt-1` ; détail `candidate.jsonl.audit.jsonl` offset `236711573`, SHA-256 `516cf5e73ab4d2ed244a48cca71b21dfd17697bf0d9c840865baf6317560e396` ; retour `candidate.jsonl.audit-events.jsonl` offset `471512818`, SHA-256 `8623e9bba87334482aad8667c89a8ce1bd4ba1a0b186fbf7243998cd568d381c`. Les références complètes et tailles restent dans le JSON de cette série.

### REWI niveau 6, action 31

**Why hérité**

> The area beginning at row 6, column 8 is the only one of 1749 positions that matches the 8 × 8 sample pixel for pixel. Selecting it tests whether an exact match is the level condition. The 4 earlier views searched for this sample yielded zero exact matches.

**Why composé proposé**

> 1 of 1749 windows matches the reference sample of 8 horizontal pixels and 8 vertical pixels. The selection at pixel (8, 6) tests the condition of the level. 4 searched views do not contain the exact match.

**Check hérité**

> If the game accepts this match, the level counter should advance.

**Check composé séparé**

> Check whether the game records level completion after the selection at pixel (8, 6).

**Observed F**

> SIC completed level 6.

**Détail hérité utile**

> The board at submission shows the framed sample and the same pixel pattern at the clicked position. The game accepted the selection. The game recorded another completed level.

**Cible de retour vérifiée par les tests du helper.** La fenêtre soumise au pixel (8,6) reproduit le motif avant le clic. L’avance officielle est rapportée séparément. Supprimer la première image, choisir une autre zone ou créer deux correspondances supprime le certificat enrichi.

Preuve : `choice-rationale-lot-10-4f9d2632957dfafcb9752a870435ca91d6ac4bc4-attempt-1` ; détail `candidate.jsonl.audit.jsonl` offset `243053835`, SHA-256 `d980ee8247c388523213fb0839210442681073d2419985b1aebd705ecac34fdf` ; retour `candidate.jsonl.audit-events.jsonl` offset `477227252`, SHA-256 `812d0b3e69199475df954e8ec811b038cccc0d142dd40ae805e6d408cbcd25fc`. Les références complètes et tailles restent dans le JSON de cette série.

## RSWP : nommer les activités et conserver le refroidissement

À 67, le plan réserve trois travaux concrets : le panneau 1 transforme du violet en orange dans la salle cyan ; le panneau 2 transforme de l’orange en brun dans la salle jaune ; le panneau 3 utilise le récepteur de la salle magenta pour une pièce brune. Ces identités proviennent du layout et des emplois retenus ; le seul nombre «3 activities» les supprime.

Le retour hérité donne ensuite le stock mesuré de chaque salle et l’état des récepteurs. Le helper proposé sépare la projection du stock des valeurs relues dans les pixels. Son test contrefactuel change la projection en zéro pièce sans changer le raster : le résultat conserve le stock réel et marque la prédiction contredite. Un plateau suivant, un raster absent ou une région tronquée ne produit pas de stock observé.

### Contradiction à résoudre à 110

> The winning animation shows the predicted material counts, worker positions and ready stations. The game recorded another completed level.

Le choix F110 prédit des stocks tous vides et `hot=[true,true,true]`. Dans le producteur, le témoin gagnant atelier doit satisfaire `observedWorkshop`, qui compare aussi ces trois indicateurs. La formule héritée «ready stations» paraît donc incompatible avec le contrat de son propre témoin. Il faut relire les images effectivement retenues avant d’affirmer les états de refroidissement. Le cas reste pour l’intégration commune ; aucune correction implicite du producteur partagé n’est appliquée.

Le helper conserve exactement `receiver="ready"|"cooling"`, les matières, les salles, les panneaux, les comptes et les coordonnées du récepteur. Aucun compositeur anglais incomplet n’est branché : la grammaire actuelle n’exprime pas ces deux états avec un contrat dédié. La proposition commune doit ajouter les formes «receiver is ready» / «receiver is cooling», tester le rendu séparément et empêcher une lecture projetée de devenir Observed.

Tests à conserver au rapprochement : stock réel différent de la projection ; récepteur en refroidissement ; contre-exemple terminal sans image de l’ancien plateau ; transfert de palette / positions ; variantes local/chain/transfer du producteur partagé intactes. Le test existant `tests/sic-stocked-service-turn.test.ts` vérifie déjà qu’un récepteur en refroidissement reste indisponible avant de consommer au plus une pièce quand il redevient prêt.

## Décision par canal et prochaine action

| Canal | Décision de cette préparation |
|---|---|
| Why | ONDE41/44 : directions, détour, parcours conditionnel et repères composés ; REWI2/31 : dimensions et dénombrement conservés, répétitions réduites ; RSWP : faits des emplois exposés mais proposition commune sans rendu admis. |
| Check | ONDE : lectures attendues distinctes du résultat ; REWI : changement de vue / référence préservée et compteur après sélection ; RSWP : comparaison par salle et état de récepteur à intégrer ensemble. |
| Observed | Les mesures de tests et les contre-exemples passent. Aucun test synthétique n’est une validation éditoriale d’un retour F. Aucun canal ne passe automatiquement en blanc. |

Ordre de reprise :

1. Geler ONDE sur un SHA dédié, rejouer depuis L1, vérifier le parcours de 44 actions puis lire L6 actions 39–44 sans saut. Réévaluer seulement les actions réellement relues.
2. À l’intégration commune, appliquer ou réviser le patch REWI avec UPST et CATR ; lire REWI L1 actions 1–3, puis L6 action 31.
3. À l’intégration commune, lire RSWP L6 actions 61–68 puis 109–110 avec les stocks et témoins d’animation ; corriger la contradiction ready/cooling et qualifier les trois canaux séparément.
4. Reporter le SHA effectivement rejoué, le résultat vérifié et la prochaine action dans `REPRISE.md`. Ne pas remplacer ces notes provisoires par un score global du jeu.
