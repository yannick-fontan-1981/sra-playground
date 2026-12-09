# Lot E — absences de raisons et expérience de portée

## Périmètre figé et statut

Analyse historique : candidate C `71ad8b32e1f0f18529e4221438ab02c45392f625`, run `48314867800`. Développement isolé sur la source `c570fb3a5caaaf46a426182c676dadf97d4abff4`, sans modifier D ni les notes historiques C.

Le lot compose une raison et une attente à partir des choix natifs des producteurs `subset-experiment.ts` et `learn-scope-effects.ts`. Il couvre **141 décisions C auparavant sans raison composée**, appartenant à deux jeux et deux producteurs. Les **141 commandes et les 141 objets de choix natifs sont inchangés** lorsque les producteurs sont réexécutés avec leurs observations publiques et leur mémoire antérieures. Cela ne constitue pas encore un rejeu chronologique de la candidate E.

**Qualification ouverte.** Aucun registre d'admission n'est modifié. Les anciennes phrases restent des replis orange lorsqu'une explication qualifiée manque. Les résultats composés restent à qualifier séparément. La continuité officielle de la candidate E combinée et le rejeu sur une source propre doivent précéder son intégration ; le coordinateur organise cette gate après D.

## Inventaire des 972 absences C

Le script [`sic-missing-reasons-audit.py`](../../../scripts/sic-missing-reasons-audit.py) relit les 109 index par jeu, vérifie leurs empreintes, puis retrouve chaque ligne de détail et chaque événement exécuté dans les archives vérifiées. Il vérifie l'empreinte de chaque archive et de chaque ligne. Les textes hérités ne sont pas utilisés pour déterminer une cause.

Le fichier [`candidate-e-missing-reasons.json.gz`](candidate-e-missing-reasons.json.gz) conserve les 972 opérations, le producteur, la branche réellement sélectionnée, les faits du choix natif disponibles, les références préalables et les positions exactes dans les archives.

- **971 opérations** n'ont pas de certificat de choix structuré conservé. Un objet natif nommé `choice` peut néanmoins exister : il sert à sélectionner ou exécuter la commande et n'est pas encore un `sic.choice.v1`.
- **1 opération**, KA59 action globale **153**, dispose d'un certificat, mais son retour n'a pas été acquis par l'instrumentation C ; la raison composée manque dans le résumé. Ce cas ne doit pas être confondu avec un producteur sans certificat.
- Pour les **972 opérations**, toutes les références `route_refs` du producteur sont présentes dans le registre de preuves de l'événement antérieur à la commande. Cette présence prouve leur disponibilité temporelle, pas que chaque référence justifie chaque clause.

| Producteur | Absences C | Jeux | Branche de sélection conservée ; travail causal restant |
| --- | ---: | --- | --- |
| `sic_subset_experiment` | 106 | DICO 71, LP85 35 | 25 mesures de contrôle, 16 divisions connues, 24 accès, 41 confirmations individuelles. Traité dans ce lot. |
| `sic_follow_observed_compartment_readiness` | 103 | SPOR | 82 usages de compartiment marqué, 10 avances du processus, 11 livraisons depuis une sortie confirmée. Prochain lot : relier disponibilité, comparaison et preuve de sortie. |
| `sic_intervene_on_observed_route` | 101 | ESCT | Confinement, diversion, ouverture, accompagnement, écran, rendez-vous, maintien, préparation, libération, fermeture et interventions sur l'intercepteur. Chaque prérequis doit être lié au conflit effectivement prédit. |
| `sic_move_masked_pieces` | 100 | KLOT | 34 sélections, 12 mesures, 54 déplacements. Le choix natif conserve le chemin et la pièce requise ; il manque le certificat du prérequis de mouvement. |
| `sic_link_openings` | 100 | PRTL | 17 placements, 13 sélections, 39 marches, 23 attentes/stabilisations, 4 prises et 4 dépôts. Distinguer effet mesuré, raccordement supposé et accès préparatoire. |
| `sic_route_by_linked_groups` | 94 | R11L | 53 branches P05 et 41 P07. Conserver la relation mesurée entre groupes, l'ancre à déplacer et le dégagement requis, plutôt que le seul nom de primitive. |
| `sic_catalogue_comparison` | 71 | GRIL | 28 changements de vue, 19 correspondances uniques et 24 changements de sujet. Expliquer les cartes éliminées et le fond effectivement établi. |
| `sic_arrange_turn_posts` | 57 | MOTO | 1 observation, 25 sélections, 25 placements et 6 lancements. Relier le virage mesuré à la disposition choisie. |
| `sic_field_isolation` | 57 | VALV | Mesures de contrôle et d'inversion, isolation, relais, réception, protection, stockage et libération. Plusieurs mécanismes sont présents ; un seul texte générique ne suffira pas. |
| `sic_verify_compartment_growth` | 41 | UPST | Rencontre, accès à la ressource, réunion, préparation, croissance et avance. Relier les tailles, passages acquis et calendrier à chaque décision. |
| `sic_follow_visible_rail_transfers` | 40 | GARE | 5 mesures et 35 accès. Le déplacement prévu et le transfert exposant la réception sont conservés hors certificat. |
| `sic_learn_scope_effects` | 35 | LP85 | 23 mesures choisies par densité, 12 confirmations de sites. Traité dans ce lot. |
| `sic_animation_contact` | 33 | GORI 32, PIPE 1 | Observation, contact, réglage de trajectoire, dégagement, contact réglé, relocalisation et obstacle. Les retours animés sont une preuve nécessaire. |
| `sic_framed_reception` | 16 | GARE | 5 tests de bandes, 2 réemplois de décalage, 6 essais par analogie, 3 préparations uniformes. Séparer analogie et effet acquis. |
| `sic_compose_visible_reductions` | 8 | LF52 | Branche P07 avec route de réductions. Certifier le saut préparé et la possibilité de poursuivre jusqu'à une pièce. |
| `sic_recheck_directional_controls` | 4 | GLOB 2, REGN 2 | 3 comparaisons et 1 clic. Récupérer le vrai départage entre commandes non mesurées. |
| `sic_verify_linked_motion` | 3 | R11L | Mesure, sélection et alignement. Certifier la relation géométrique mesurée et sa réutilisation. |
| `sic_translate_coupled_pieces` | 2 | KA59 | Action 145 sans certificat de dépendance ; action 153 avec certificat mais retour non acquis dans C. |
| `sic_trial_repeated_linear_controls` | 1 | CATR | Test d'un élément linéaire répété. Expliquer la comparaison d'essais et le départage source. |

Les libellés de branche viennent des propositions avant commande. Le tableau n'affirme pas que les autres producteurs ont déjà reçu une revue sémantique complète. Leurs clauses et contre-exemples restent à construire à partir de leurs propres comparaisons.

## Critères de portée composés à la source

Le compositeur commun [`choice-scope-rationale.ts`](../../../src/sic/choice-scope-rationale.ts) reçoit la sélection et l'ordre effectivement calculés. Il ne choisit aucune commande. Les producteurs conservent leurs décisions, gardes, transitions et mémoire ; seules les métadonnées d'explication sont ajoutées.

| Critère | Fait déterminant | Preuve antérieure retenue | Variation qui doit modifier l'explication |
| --- | --- | --- | --- |
| `scope.known_split` | Le contrôle a déjà produit un test de groupe ; sa partition minimise le nombre restant dans le pire résultat. | Reçu du test sélectionné, reçus des tests comparés, observation courante et état postérieur des candidats. | Retirer le reçu connu enlève l'affirmation de test appris ; changer la partition change les effectifs et le classement. |
| `scope.dense_probe` | Aucune expérience de groupe n'est encore acquise ; parmi les groupes qui divisent les candidats, la marque a la plus forte densité de pixels par colonne. | Pixels publics de la marque, groupement coloré observé, liste des candidats et ordre des offres. | Retirer un pixel rempli de la marque choisie peut faire passer l'autre contrôle devant elle ; la commande et la raison changent. |
| `scope.known_navigation` | Le contrôle a déjà changé la vue et aucun test connu admissible ne divise les candidats. | Reçu de changement de vue, candidats conservés, offres admissibles et leur ordre. | Sans ce reçu, le contrôle redevient un essai d'effet non mesuré. |
| `scope.unknown_access` | Le premier contrôle admissible peut permettre un accès, mais son effet n'est pas encore établi. | Observation courante, exclusions d'essais déjà faits et absence de partition connue admissible. | Un effet mesuré change le statut de l'essai et sa phrase ; un ordre différent change le départage. |
| `scope.single_candidate` | Un seul candidat reste sous l'hypothèse courante. | État des candidats, reçu de réduction lorsqu'il existe, site actuellement visible. | Une contradiction de l'hypothèse interdit la proposition ; plusieurs candidats changent le motif de confirmation. |
| `scope.first_candidate` | Aucun test de groupe admissible ne sépare les candidats ; le premier site non testé est retenu. | Ensemble des candidats, essais déjà faits et ordre réellement parcouru. | Changer l'ensemble des sites possibles ou des essais faits change le site et la raison. |

Les attentes distinguent explicitement un changement de vue, une réponse locale et une réponse qui atteint toutes les cellules. Les conséquences sur l'ensemble des candidats sont formulées sous le modèle conditionnel, pas comme une règle vraie indépendamment de l'expérience. Une absence de reçu pour une branche dite connue laisse une lacune diagnostique ; elle ne fabrique pas de preuve.

Les comparaisons retiennent aussi les reçus des contrôles concurrents, pas seulement le contrôle choisi. Les six critères ne sont pas admis par leur seule forme. Certaines variantes, notamment les rôles connus du producteur `learn-scope-effects`, ne sont pas représentées par ces 35 décisions historiques ; elles nécessitent encore leur revue dédiée.

## Revue de clarté : phrases exactes, avant et après

La formulation héritée est relue **uniquement pour comparer la compréhension**, jamais comme preuve du mécanisme. Les exemples ci-dessous sont les chaînes exactes recomposées sur les observations C. La revue vérifie le fil « pourquoi ce choix, quel contrôle/cellule, quel retour, quelle conséquence ». Les coordonnées sont des pixels publics en base 1, avec la couleur mesurée ; aucun emplacement n’est fixé dans le producteur.

Les premières formulations E (« 0 supported partitions », répétition d’un classement parmi un seul candidat, inventaire de densités concurrentes) ont été rejetées comme moins compréhensibles que l’hérité. La version ci-dessous utilise des groupes/cellules possibles, les effets acquis et les résultats qui changent l’essai suivant. Les extensions anglaises sont lexicales ou grammaticales : noms, « with », « containing », « no », « at most », « either » et verbe « respond ». Elles n’ajoutent pas de phrases complètes à trous.

### scope.dense_probe — DICO, action globale 1

**Raison héritée**

> SIC is looking for the cell that could trigger a response across the board. The mark at row 4, column 17 is linked by color to a group containing 4 of 8 possible answers. SIC tries this mark first because it has the most filled pixels per column among the untested marks linked to groups that divide the possibilities.

**Raison composée**

> The selected cyan control at pixel (17, 4) shares the same color with a group containing 4 of 8 possible answer cells. SIC tests the unmeasured control first because the selected mark has the highest number of filled pixels per column among 6 untested controls. The selected mark has 22 filled pixels over 6 columns. The current test order resolves the tie.

**Attente composée**

> Check whether the click changes the visible group or the selected group responds. SIC keeps all 8 possible answer cells when the click changes the view. The current hypothesis keeps 4 possible answer cells within the selected group when the response reaches all 8 cells. The current hypothesis keeps 4 possible answer cells outside the selected group when the response stays within the selected group.

Le lien entre couleur, groupe, contrôle localisé et nombre de cellules est lisible. La raison donne le critère réellement classant, puis explique que l’égalité est départagée par l’ordre courant ; elle ne prétend pas qu’une forte densité prouve un meilleur effet. L’attente indique comment distinguer un changement de vue d’une réponse et quelles cellules conserver. L’ancien texte donne plus directement le but général de recherche ; le panneau doit conserver ce but à proximité. Les mesures détaillées peuvent être présentées en appui, mais elles ne remplacent pas le lien causal.

### scope.known_split — DICO, action globale 3

**Raison héritée**

> The previous animation stayed within the responding group. Under the current rule, 6 of 8 candidates remain. SIC has seen this kind of control test a group. This group contains 2 of the 6 possible answers. Under the current rule, this test leaves the fewest possibilities in the less favorable outcome, at most 4.

**Raison composée**

> The earlier response stayed within the tested group so SIC keeps 6 of 8 possible answer cells under the current hypothesis. The selected purple control at pixel (28, 4) shares the same color with a group containing 2 of 6 possible answer cells. A control with the same shape tested a group. SIC found 1 available group test in the current view. Either response leaves at most 4 possible answer cells under the current hypothesis.

**Attente composée**

> Check whether the response reaches all 8 cells or the response stays within the selected group. The current hypothesis keeps 2 possible answer cells within the selected group when the response reaches all 8 cells. The current hypothesis keeps 4 possible answer cells outside the selected group when the response stays within the selected group.

Le lecteur voit pourquoi le test est réutilisable (même forme déjà observée), quelles possibilités le groupe partage et ce que chaque réponse laisse. Le cas n’a qu’un test connu admissible : la phrase ne lui attribue pas une victoire sur des concurrents inexistants. La forme et son reçu sont conservés dans les faits. Le raisonnement demeure conditionnel ; il ne transforme pas l’hypothèse sur la cellule décisive en règle définitivement prouvée.

### scope.first_candidate — DICO, action globale 4

**Raison héritée**

> The previous animation spread across the board. Under the current rule, 2 of 6 candidates remain. No verified group test can split these candidates in the current view. SIC tests row 27, column 26, the first untested cell in row and column order.

**Raison composée**

> The earlier response reached all 8 cells so SIC keeps 2 of 6 possible answer cells under the current hypothesis. No available group tests divide the remaining possible answer cells in the current view. The selected cell at pixel (26, 27) ranks first in the current test order so SIC tests the selected cell.

**Attente composée**

> Check whether the response reaches all 8 cells or the response stays within the selected cell. The current hypothesis excludes the selected cell when the response stays within the selected cell. Check whether the game advances.

La raison relie la réponse précédente, les deux cellules encore possibles et l’absence de test connu capable de les séparer. Le départage est présenté comme l’ordre courant des essais. Les positions de toutes les offres restent ouvrables dans les faits ; le texte ne réinvente pas un ordre géométrique que le compositeur n’a pas vérifié. L’attente dit quel retour exclut la cellule et demande le progrès officiel.

### scope.single_candidate — DICO, action globale 5

**Raison héritée**

> One candidate remains under the current hypothesis. Its cell at row 39, column 26 can now be tested directly.

**Raison composée**

> The earlier response stayed within the tested group so SIC keeps 1 of 2 possible answer cells under the current hypothesis. SIC tests the selected cell at pixel (26, 39) to confirm the remaining possible answer cell.

**Attente composée**

> Check whether the response reaches all 8 cells or the response stays within the selected cell. The current hypothesis excludes the selected cell when the response stays within the selected cell. Check whether the game advances.

La nouvelle formulation inclut la cause de la réduction à une cellule et la localisation du clic, puis annonce la confirmation. L’hérité est plus court et reste naturel. Le gain recherché est le lien avec la réponse précédente, non la longueur. Une réponse locale contredirait cette dernière possibilité sous l’hypothèse courante : il faut encore qualifier le résultat et la récupération au lieu de poursuivre cette hypothèse silencieusement.

### scope.known_navigation — DICO, action globale 7

**Raison héritée**

> The previous animation spread across the board. Under the current rule, 8 of 16 candidates remain. This kind of control previously changed which cells were visible. Showing a smaller group could expose a test that rules out more possibilities.

**Raison composée**

> The earlier response reached all 16 cells so SIC keeps 8 of 16 possible answer cells under the current hypothesis. The selected cyan control at pixel (17, 4) shares the same color with a group containing all 8 possible answer cells. No available group tests divide the remaining possible answer cells in the current view. A control with the same shape changed the view so SIC uses the selected control to reveal a different group. The selected control ranks first in the current test order.

**Attente composée**

> Check whether the click reveals a different group. SIC keeps all 8 possible answer cells when the click changes the view.

La transition a un motif visible : aucun test de groupe connu ne sépare les réponses restantes, et la même forme a déjà changé la vue. L’attente précise qu’une nouvelle vue ne supprime aucune possibilité. Le texte composé est plus long que l’hérité ; l’antécédent est utile lorsqu’on ouvre l’action seule, mais peut être présenté comme une révision reliée dans le panneau.

### scope.unknown_access — DICO, action globale 36

**Raison héritée**

> The previous animation stayed within the responding group. Under the current rule, 180 of 360 candidates remain. A group test needs a verified control that splits the remaining candidates. SIC tries the first eligible control whose testing effect is still open.

**Raison composée**

> The earlier response stayed within the tested group so SIC keeps 180 of 360 possible answer cells under the current hypothesis. The selected purple control at pixel (38, 4) shares the same color with a group containing all 180 possible answer cells. No available group tests divide the remaining possible answer cells in the current view. SIC tests the unmeasured control to measure the effect. The selected control ranks first in the current test order.

**Attente composée**

> Check whether the click reveals a different group or the selected group responds. SIC keeps all 180 possible answer cells when the click changes the view.

Le statut non mesuré reste explicite. Aucun test connu ne divise les possibilités, le premier contrôle admissible est donc essayé pour mesurer son effet. La phrase ne lui attribue pas une navigation déjà prouvée. L’attente envisage la vue ou une réponse. Si le retour ne permet pas de les distinguer, la qualification du résultat doit maintenir la question ouverte ; aucune issue non observée n’est inventée.

### Ce que cette revue n’admet pas encore

Ces six exemples sont une revue de formulations par critère, pas une admission de toutes les variantes et de tous les retours. Les 141 préconditions peuvent toutes produire une phrase valide sans que la phrase soit pour autant claire, fidèle et complète dans chaque enchaînement. La qualification reste ouverte pour les raisons et attentes non relues individuellement et pour **tous les résultats de ce nouveau lot**. Les formes inconnues, réponses non tranchées et variantes du second producteur absentes de C demandent leur propre preuve. Aucune phrase n’est rendue blanche sur la seule réussite de ces tests.

## Vérification du premier lot E

La fixture [`sic-scope-choice-public.json.gz`](../../../tests/fixtures/sic-scope-choice-public.json.gz) conserve exactement les **141 observations publiques**, mémoires de sélection, commandes C et registres de preuves antérieurs. Elle n'inclut aucune ancienne phrase explicative.

Le test [`sic-scope-choice-rationale.test.ts`](../../../tests/sic-scope-choice-rationale.test.ts) passe ses **sept cas** :

1. Recomposition des 141 décisions : même commande et même choix natif, capture temporelle et grammaticale du certificat, raison et attente présentes. Chaque reçu du nouveau certificat figurait déjà dans le registre avant la commande.
2. Modification d'un pixel déterminant : la densité diminue, le contrôle choisi change réellement, sa raison change. Le cas initial contient un départage entre densités égales.
3. Hypothèse de portée réfutée : aucune nouvelle proposition ni certificat n'est émis.
4. Suppression du reçu de test appris : la branche ne prétend plus réutiliser un test connu.
5. Reçu daté après la commande : capture refusée, sans modifier la commande native. Une mutation ultérieure de la source ne réécrit pas une cause déjà capturée.
6. Deux géométries publiques différentes avec déplacement des positions et permutation des couleurs : recomposition sans identifiant de jeu ni coordonnées fixes en production.
7. Les quantificateurs composés restent fidèles aux valeurs : « no » est refusé pour un nombre non nul, une forme mal structurée est refusée et la borne « at most » reste explicite.

Les quatre fichiers de tests ciblés passent **24/24** cas, dont les anciens critères field/input et le préfixe FT09. `npm run typecheck` passe après restauration des dépendances du checkout sparse. Le contrôle de continuité n'est **pas déclaré passé pour E** : D exécute sa gate officielle et le coordinateur figera E combinée avant sa propre gate et son intégration. La source de ce lot n'a pas été publiée sur le Site.

## Les onze raisons KA59 du rejeu local suivant

Le journal local accepté porte l'en-tête source `0ca02038aabdb99708f95fb95558181d6b6987f4`. Il est traité séparément du corpus C et de D figée.

Les onze cas sont **L7, actions 220–223, 225–229, 288–289**, tous issus de `sic_translate_coupled_pieces`, branche P07. Pour chacun, le modèle retenu contient **deux porteurs et une charge**. Les déplacements manquants concernent le porteur sélectionné d'indice 1. Le fichier d'inventaire conserve l'index effectif du geste dans le préfixe, le modèle périodique et les mouvements projetés.

La cause immédiate de l'absence est délimitée : aucune dépendance admise par `contactChoiceRationale` n'est disponible pour ces gestes ; le certificat de détour ajouté pour le cas simple n'admet volontairement pas ce modèle à plusieurs porteurs et charge. Étendre son domaine sans prouver la conservation des autres pièces serait incorrect.

Ces onze cas ne sont pas modifiés par le lot scope. Il faut certifier, à chaque index du préfixe, quel accès ou contact ultérieur le déplacement prépare, quels occupants sont préservés et pourquoi le pas direct échoue dans l'état complet. Estimation : 2–4 heures pour cette analyse et ses tests de variation, puis rejeu KA59 L1–L7 et gate de continuité. Cette durée dépend de l'existence d'un certificat de route déjà exploitable ; elle n'est pas un délai de qualification garanti.

## Reprise et potentiel de réduction

Les 141 cas représentent **14,5 %** des 972 absences composées C. Si la candidate suivante conserve exactement les mêmes parcours, cette instrumentation devrait réduire ce sous-ensemble à zéro ; **831 autres cas historiques** restent à traiter. Ce calcul n'est pas un résultat de campagne E.

Prochain lot prioritaire : **103 décisions du flux de compartiments**, puis **101 décisions d'intervention sur route**. Le premier groupe a trois branches source ; estimation initiale 1–2 heures pour instrumenter et vérifier ses faits déterminants, hors revue exhaustive des canaux et campagne. Les interventions sur route ont davantage de mécanismes : prévoir 3–6 heures d'analyse et de tests avant leur revue exhaustive.

Reproduction de l'inventaire et de la fixture :

```bash
python scripts/sic-missing-reasons-audit.py EXTRACTED ARCHIVES INVENTORY_GZ FIXTURE_GZ KA59_ACCEPTED_AUDIT
node --test tests/sic-scope-choice-rationale.test.ts
npm run typecheck
```

Le travail est isolé ; le commit doit être repris sur la branche E combinée par le coordinateur, puis poussé avant toute intégration ou publication. Les fichiers de notation C restent figés.
