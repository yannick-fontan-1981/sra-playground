# Lot 2 — SNAR : rattacher le prochain geste au trajet, à la réserve et à la preuve

## Reprise avant rejeu

- Branche : `codex/sic-clarity-lot-2`.
- Source de la famille relue : main `966661d1a2537918c5bb9be20f980efafdabd2ef`, `src/sic/navigate-revealed-grid.ts`, blob `26cded87692a4d5a3f92b2937a553da11b274c04` (CRLF conservé).
- Reçu et notes F relus avant modification : `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run `48395000648`, [reçu SNAR](../sic-choice-rationale-109/candidate-f-native-receipts/SNAR.json), [revue échantillonnée](../sic-choice-rationale-109/candidate-f-sampled-quality-review.md), échantillons A1/A2/A135/A159/A163.
- Parcours F : **six niveaux, 163 actions**, réparties **16/24/23/36/35/29**. La famille propre `sic_navigate_revealed_grid` porte les 163 gestes (82 P05, 81 P07). `eventTrace` F : `ba14098182c440405f0260fcf61497f57e4f62bfcb108fa7916f5d188c4c473f`.
- **Résultat vérifié de ce checkpoint : 12 tests locaux réussis** (neuf variations de clarté et trois tests existants de la famille), import de la famille réussi. Pas encore de rejeu natif du nouveau SHA ; aucune image du nouveau producteur n'est déclarée inspectée.
- **Prochaine action exacte :** figer les trois blobs ci-dessous, exécuter le typecheck et les tests, puis `node scripts/check-sic-choice-rationale.mjs SNAR 6 <artefact>/native.jsonl 1 sic`. Comparer les 163 commandes et six frontières à F. Relire ensuite les 163 Why/Check/Observed dans l'ordre ; commencer par A1/A8/A135/A139/A159/A162/A163 pour les cas de réserve, attente, menace et sortie.

Aucune note nouvelle n'est attribuée sur les tests. La note F reste attachée à ses trois ancres éditoriales A1/A159/A163, et non à une relecture de 163 actions. Aucune admission, grammaire, garde, stratégie commune, branche ou ref n'est modifiée par cet agent.

## Le premier lien perdu

Le début A1 sait que la prochaine entrée n'est pas vérifiée et lit deux pulses disponibles. Le composé F donne un total abstrait d'une case inconnue, la réserve, puis « Check whether Space reveals the layout ». Le novice doit encore relier Space à la case qu'il envisage d'entrer et trouver la réserve sur l'image. Check est absent ; Observed perd les 25 nouvelles cases et la réserve réduite à un pulse.

À la fin A163, le problème est plus précis : le certificat conserve **le chemin entier de deux pas** produit avant A162. Sa première case était inconnue lors de cette décision ; A162 la teste, puis A163 atteint la sortie déjà mesurée. Le composé F recycle le compte `unknown=1` du chemin entier, alors que `uncertain=false` pour le geste courant. Le lecteur peut croire qu'il reste une inconnue avant l'arrivée.

Le producteur propre conserve le chemin source pour l'audit, mais compose à partir du **suffixe encore à parcourir**. À A163, il ne reste qu'une case : la sortie. La phrase de choix commence donc par ce fait, puis Check distingue présence de la pièce à la sortie et progression officielle.

## Faits réellement utilisés et capture ajoutée

La sélection n'est pas réécrite. La famille choisit toujours son chemin, son entrée, son attente ou son pulse avec les mêmes fonctions et les mêmes gardes. Le nouveau producteur reçoit les faits déjà disponibles au moment de ce choix :

- cellule courante, entrée immédiate, arrivée projetée, destination courante et sortie du niveau ;
- état connu/inconnu de l'entrée et de la prochaine arrivée ; chemin retenu avec coût, suffixe restant et nombre de ses cellules non vérifiées ;
- commande, branche réellement prise, obstacle évité, dangers projetés et mesures d'ouverture ;
- nombre et positions des témoins de réserve ; porte fermée visée, scans proches et passages déjà franchis quand la politique conserve les pulses ;
- marque directionnelle, orientation lue et arrivée mesurée lorsqu'elle existe ;
- mur adjacent réellement visé pour attendre sans pulse ; période et nombre de commandes restantes seulement quand l'attente possède déjà un témoin mesuré.

Les faits source entiers restent dans la capture. `remainingUnknown` ne remplace pas le `unknown` historique et ne le falsifie pas ; il indique ce qui appartient encore au trajet courant. Aucune connaissance issue du retour à venir n'est ajoutée.

Les deux émetteurs propres de cette famille utilisent le même producteur détaillé, avec retour au producteur générique si les témoins sont incohérents. Aucune sélection de producteur par code de jeu n'est introduite.

## Comparaisons sur les mêmes actions F

### A163 — la sortie connue est le prochain pas

**Why hérité :**

> The exit is the next tile on the measured route.

**Why composé F :**

> The return of action 162 supported the prediction. The selected route minimizes the cost of the movement and the missing knowledge and the recorded risk. The selected route contains 1 unverified cell. The measured opening at row 2, column 15 allows the access of the destination.

Les faits F sont `from=[13,1]`, `target=destination=[14,1]`, `uncertain=false`, `unknown=1`, `path=[{target:[13,1],cost:2},{target:[14,1],cost:3}]`. Le dernier pas est `Right`, avec un pulse restant. La première cellule du tableau appartient déjà au pas précédent.

**Candidat construit avec ces mêmes cellules et le suffixe restant (test, pas encore reçu natif) :**

> The marked exit at row 2, column 15 is the next tile of the measured route. Right can reach the marked exit at row 2, column 15 from row 2, column 14.

**Check hérité :**

> Check the piece at the marked exit and whether the game advances.

**Nouveau Check :**

> Check whether the controlled piece occupies the marked exit at row 2, column 15. Check whether the game completes this level.

Il n'annonce pas la réussite. Il ne répète pas l'ancienne case inconnue comme une incertitude restante.

**Observed hérité :**

> The winning animation shows the controlled piece reach the marked exit. The game recorded another completed level.

**Observed composé F :** « SIC completed level 6. » Le nouveau producteur ne modifie pas ce résultat commun : la phrase doit conserver l'hérité tant que l'arrivée physique attestée est perdue.

Preuve F : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:163:frame:aa3770e7ee734a85`. Choix source SHA256 `eeb6b410913f5def3c588871bc2efdae8c7bf34d2b0aa5a3c4748666f7992fa1`. Artefact `choice-rationale-lot-20-4f9d2632957dfafcb9752a870435ca91d6ac4bc4-attempt-1`, membre `candidate.jsonl.audit.jsonl`, offset `239365620`, 639155 octets, ligne SHA256 `1af0a7f44a7bb8bbff3a88e5c0d0d1120c19307da6fff3e1c3569ccdefabaa12`.

### A1 — scanner avant une entrée non vérifiée

**Hérité :** le prochain tronçon vers la sortie n'est pas vérifié et la réserve montre deux pulses. Check demande de comparer les cellules proches et de compter les pulses restants. Le retour décrit 25 nouvelles cases et un pulse restant.

**Composé F :** « The selected route contains 1 unverified cell. The reserve has 2 pulses. Check whether Space reveals the layout. » Check absent ; le résultat n'est plus que 927 pixels modifiés ou le soutien générique.

Le candidat décrit l'entrée à la **ligne 5, colonne 2**, le trajet vers la sortie, les deux pulses et **l'emplacement de leur affichage mesuré**. Space peut révéler la zone proche pour préparer cette entrée. Check demande ce qui est révélé et le compte restant. Il n'invente ni rayon de scan, ni 25 nouvelles cases, ni consommation exacte d'un pulse avant de l'avoir constatée.

Les coordonnées de réserve du test sont synthétiques et ne sont pas présentées comme celles de F. Les coordonnées natives sont capturées depuis `grid.charges` au rejeu.

Preuve F : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:1:frame:23a18f323d2571f2`. Choix SHA256 `ce2f0e598f41be0481e2517460dcdea680629856ac5a5a940c390c69a60e6f47`. Même artefact, offset `165346958`, 296355 octets, SHA256 `56ec1ac93bb182f58f0b992bb7359320d48bd8a6df101fb174deb9ac5ceda4cc`.

### A159 — une menace évitée ne rend pas la prochaine case inconnue

Le choix F garde l'alternative menacée **ligne 4, colonne 12** et la prochaine ouverture mesurée **ligne 4, colonne 11**. Il s'agit d'une continuation : le premier mouvement du détour a déjà été exécuté à A158. Le candidat rattache donc l'évitement au **mouvement initial du trajet retenu**, avec la menace projetée au passé pour une continuation, puis nomme l'arrivée courante. Il n'affirme pas que tout le trajet est sûr ni que la position courante est sûre (`currentSafe=false` dans les faits F).

Check demande la pièce sur la bonne cellule puis la comparaison de la suite du trajet. L'hérité « The piece reached the projected tile » reste utile ; les candidats de pixels/soutien ne récupèrent pas cette arrivée par leur simple présence dans le même panneau.

Preuve F : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:159:frame:aac2d39538aa5525`. Ouverture issue de la révision143, cadre `c0e08e92fe10a4f4`. Choix SHA256 `0f77163a0c9a7cf7742626882a93d0faaaff7331c219af7bab47864d71a1ed1f`. Offset natif `237303012`, 502232 octets, SHA256 `521ff9b61cec07686dd54ea2601bfab3b192bb6556f7920605bdda93978f4d84`.

## Cas propres et contrôles distincts

Une porte fermée motive un **essai d'ouverture**, pas une promesse de révéler de nouvelles cases. Une marque directionnelle non mesurée garde les deux possibilités : la pièce reste sur la marque ou continue dans la direction indiquée ; une arrivée déjà mesurée est nommée précisément. Une attente dans un mur connu préserve la réserve comme attente à vérifier et compare les anciennes/nouvelles positions des obstacles. Space avec réserve épuisée est un cas séparé ; aucun coût nul n'est prétendu quand des pulses restent disponibles.

Le modèle de réserve possède ses propres faits. À l'approche d'une porte fermée servant de destination actuelle, le texte peut expliquer que le mouvement conserve les pulses pour tester cette porte. Un scan proche déjà enregistré est nommé seulement quand il existe dans l'état effectivement consulté.

Les cadrages propres comprennent au plus quatre régions : pièce avant le geste, prochaine entrée/croisement, destination marquée et carte avec réserve. Cela évite que la limite de quatre foyers masque l'objet décisif. Les retours ordinaires disposent aussi d'une comparaison des régions réelles ou du plateau final. Les preuves spécifiques de glissade et d'arrivée finale déjà présentes restent utilisées ; elles ne sont pas remplacées par une image hypothétique.

## Tests locaux exécutés

```bash
node --test tests/sic-revealed-grid-clarity.test.ts tests/sic-navigate-revealed-grid.test.ts
```

Douze tests réussissent, dont les cas suivants :

1. sortie immédiate A163 malgré `unknown=1` dans l'ancien chemin complet ;
2. ouverture immédiate connue, cellule inconnue seulement plus loin ;
3. pulse avec réserve et entrée inconnue, sans taille de scan ni consommation inventée ;
4. pulse de porte fermée : Check d'ouverture distinct ;
5. attente dans un mur, période mesurée, commandes restantes et préservation de réserve ; Space épuisé séparé ;
6. marqueur inconnu : rester ou glisser ; marqueur connu : arrivée mesurée ;
7. détour poursuivi : menace initiale et arrivée courante distinguées ;
8. réserve conservée pour la porte visée pendant l'essai d'une entrée ;
9. incohérences de connaissance, de compte inconnu ou de réserve rejetées et capture immuable ;
10. les trois tests existants vérifient encore l'ouverture de porte sans nouvelle carte, le témoin d'entrée avant glissade et l'absence de fausse passabilité après un déplacement bloqué.

Les tests utilisent l'AST de grammaire existant et sa frontière de capture ; aucune phrase libre héritée n'est placée dans les faits pour contourner la composition.

| Chemin | Blob à intégrer |
| --- | --- |
| `src/sic/choice-revealed-grid-rationale.ts` | `ad765c1f47a5914e75c98d6b3cad7267b1ca5a63` |
| `src/sic/navigate-revealed-grid.ts` | `56bc0bbed825cc4e73ef52008059aa04ac4304ef` |
| `tests/sic-revealed-grid-clarity.test.ts` | `f891dd837c330f7a66c46ac96a569f558f6a33e3` |

## Transmission commune et limites

Observed doit conserver le nombre de nouvelles cellules réellement acquis, le nouveau compte de pulses, les positions effectives de la pièce et des obstacles, et l'arrivée à la sortie dans l'animation. Tests proposés : A1 conserve **25 nouvelles cases/1 pulse restant** ; A159 conserve l'arrivée mesurée ; A163 conserve l'arrivée à la sortie **et** le verdict officiel. Contre-exemples : un pulse ouvre une porte sans révéler de cellule, une marque redirige vers une autre arrivée, ou une direction bloquée laisse la pièce en place. Les sorties génériques de pixels ou de soutien ne suffisent à aucun de ces énoncés.

Le schéma des faits communs et son rendu ne sont pas modifiés. La qualité des 163 textes natifs, leurs risques de suraffirmation et les images devront être vérifiés après le rejeu. Les échantillons F et les tests ne remplacent pas cette revue.

## Actions exactes à ouvrir après rejeu

Dans Playground, sélectionner **SNAR**, lancer **SIC depuis L1**, ouvrir **Resolution Summary** :

| Niveau | Geste du niveau | Action globale F | Point décisif |
| --- | ---: | ---: | --- |
| L1 | 1, 2, 8 | A1, A2, A8 | Scan/réserve, première ouverture, attente d'obstacle. |
| L6 | 1, 5 | A135, A139 | Approche d'une porte avec réserve conservée, puis pulse au passage fermé. |
| L6 | 25 | A159 | Menace évitée par le détour et prochaine ouverture connue. |
| L6 | 28, 29 | A162, A163 | Entrée encore inconnue testée, puis sortie connue immédiatement suivante. |

Vérifier d'abord que les numéros et commandes restent identiques au reçu F ; si le parcours diverge, ne pas réutiliser les anciens numéros comme preuves du nouveau comportement. Après ces ancres, relire le parcours complet dans l'ordre avant de réviser la note. Main et publication du site attendent le rapprochement des cinq lots.
