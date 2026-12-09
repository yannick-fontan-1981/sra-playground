# Attentes restantes — inventaire des cibles et des gardes natifs de C

## Périmètre et résultat

L’inventaire porte sur les opérations effectivement exécutées par C, SHA `71ad8b32e1f0f18529e4221438ab02c45392f625`, run `48314867800`. Il ne couvre pas les actions nouvelles des niveaux 6 et 7 de KA59 après correction. Il ne constitue ni une qualification des phrases, ni une nouvelle campagne.

Sur les **19 610 actions et cinq récupérations** de C :

- 285 opérations possèdent une attente structurée dans le résumé ;
- 75 ont directement un `choice.expected` ; les 210 autres sont des clauses d’acteurs conservées dans `summary.reasoning.expected` ;
- **19 325 actions et cinq récupérations** restent sans attente composée ;
- ces 19 325 actions relèvent de **118 producteurs natifs**.

Le relevé a relié chaque action à son événement natif par le reçu, l’offset, la longueur et le SHA-256. Il distingue le garde avant commande de la vérification enregistrée au retour. Le rapport compact conserve les critères, les champs natifs, les variantes, les indicateurs de connaissance, les exemples et leurs reçus.

| Valeur de `step.expected_after` parmi les 19 325 actions | Nombre |
| --- | ---: |
| Tableau ou objet | 13 339 |
| Valeur scalaire | 271 |
| `null` | 5 715 |

**Ces nombres décrivent un format, pas une couverture sémantique.** Un objet peut ne prévoir qu’une partie de l’effet, contenir des champs nuls ou utiliser un repère différent de celui de l’écran. À l’inverse, une valeur `null` peut accompagner une projection complète stockée ailleurs. `port-pairing.ts` en fournit un exemple net : ses 222 actions ont `expected_after: null`, mais `proposal.choices[index].expected` est utilisé par `portAgreement` quand une pose est prédite.

Le lot d’attentes d’acteurs préparé pour E traite le critère `actors.follow_required_route` à part. Ses 903 opérations C comprennent une expérience explicitement indécise, SS09 niveau 4 action 223. Son potentiel de structuration est donc au plus 902 opérations ; aucune n’est admise en blanc par ce seul inventaire. Le complément du producteur d’acteurs reste à revoir.

## Prochaines familles et faits déjà disponibles

Les lignes suivantes décrivent les sources relues. Le nombre « cible exposée » compte seulement les `expected_after` non nuls, sauf indication contraire. Il n’est pas un engagement de qualification.

| Priorité de revue | Producteur et volume C restant | Faits disponibles avant la commande | Contrat de retour et distinction à préserver |
| --- | --- | --- | --- |
| 1 | **Cargo : 445**, tous avec cible exposée | `facts.at`, `facts.next`, groupe tenu, empreinte de chaque cargaison, intention, prochaine interaction, placement et pivot ; `proposal.local.steps[index].next` est la projection native complète. | `witnessed` compare le porteur, les groupes et leur apparence de prise/libération. 441 cas ont `known: true`, quatre `false`. Séparer mouvement, attache, rotation et dépose ; conserver le cas où une attache distingue deux charges qui se touchaient. |
| 2 | **Contact ordonné : 341**, dont **334** avec projection et **sept** mesures ouvertes | `route[index].prediction` ou `crossed.path[index].pose` : support, pointe, positions des pièces, ordre et support actif ; les faits actuels donnent déjà racine, portée, préfixe et commandes mesurées. | Comparaison de la ligne physique ou `crossedOutcome`. `predicted` distingue exactement les 334 projections et les sept questions ouvertes. Deux retours C contredisent la projection : ils doivent rester dans la revue. |
| 3 | **Livraison orientée : 597**, dont **511** cibles exposées | `walk[index].before/after`, pose, orientation, charge, boîtes des pièces, contact, placement sur récepteur, fenêtres de rendez-vous et protections des pièces tierces. | Plusieurs contrats : marche complète, attache/libération, relais, attente d’un transport, interception. Les 530 mouvements, 36 attaches et 31 libérations ne doivent pas être confondus. Il y a 497 cas `measured: true` et 100 `false` ; `knownInteraction` est un autre fait, pas un synonyme. |
| 4 | **Poussée, traction, échange et portage dans l’exploration publique : 1 747** des 2 785 actions de ce producteur | `pushAccessPlan.steps[index].after` (506), `pullCircuitPlan` (444), `exchangeSeries`/plan lié (404), `fieldCarryPlan` (393). Ces états comprennent les autres objets et les barrières, au-delà de la seule boîte du personnage. | `matchesPushAccess`, `witnessedPullCircuitReturn`, `matchesExchangeSeries`/`witnessedExchangeStep`, `checkFieldCarryReturn`. Le portage a aussi des sondes (`observe`) : elles restent des questions et ne peuvent annoncer une transition confirmée. |
| 5 | **Placement de marqueurs : 561**, dont **503** cibles exposées | Positions ancrées de chaque corps, sélection active, empreintes, contact matériel éventuel et projection de forme/couleur. | Le garde distingue pose, supports et changement matériel. Les 58 actions sans position prédite correspondent ici à acquisition, calibration ou changement de sélection ; elles demandent leur contrat propre. |
| 6 | **Contact encadré : 734**, dont **688** cibles exposées | Landing, glyphe, forme, couleur, orientation, réserve et effets des stations dans les sous-modèles `cycle`, `composite`, `fogGlyph`, `glyphRoute` et `glyphWorkshop`. | Plusieurs vérificateurs préservent certaines propriétés pendant qu’une autre change. Une phrase sur la position seule omettrait ces invariants et le coût en réserve. Les cas initiaux sans effet mesuré restent ouverts. |
| 7 | **Porteurs et population : 701**, dont **693** cibles exposées | `choice.effect` ou `directionalSeries[index].effect`, positions sur rails, pièces transportées, sélection et carte locale. | `reconcileCarrierTraffic` ou comparaison d’état compact. Huit sondes attendent une mesure. Les changements de caméra, les entrées depuis une zone non observée et les projections hors écran demandent une attente partielle explicite. |
| 8 | **Effets préparés : 581**, dont **284** cibles exposées | 239 prévisions spatiales et 45 marches ; positions des participants, pousseur/passager, contact et effet préparé. Les autres 297 relèvent d’expériences. | `spatialStance`, `preparedStance` et `walkingReturn` pour les déplacements ; retour indécis pour les mesures préparées. Les 218 cibles scalaires sont des indices de cellules : il faut les décoder avec leur grille, jamais les afficher comme un nombre sans unité. |
| 9 | **Pièces à connecteurs : 222**, toutes avec `expected_after: null` | La véritable projection est `choices[index].expected` : orientation et position des pièces. D’autres branches testent une commande ou la géométrie d’un contrôle attaché. | `portAgreement`, changement de sélection et `observeGeometryControl`. Utiliser ce modèle réel plutôt que prendre `expected_after` pour un indicateur de disponibilité universel. |

Sources de ces contrats : `src/sic/pivot-cargo.ts`, `ordered-contact.ts`, `oriented-delivery.ts`, `public-input-exploration.ts`, `marker-coverage.ts`, `marker-stop-planning.ts`, `framed-contact.ts`, `observed-carrier-reduction.ts`, `test-prepared-effects.ts` et `port-pairing.ts`. Les clauses Why existantes restent distinctes de cette couche d’attentes.

## Autres projections concrètes à exploiter

Le relevé signale également des familles avec des cibles qui peuvent être reliées à des observables précis. Une revue de chaque contrat doit précéder la composition.

| Famille | Actions restantes | Cibles non nulles | Ce que l’adaptateur doit nommer |
| --- | ---: | ---: | --- |
| Route sous gravité | 334 | 334 | Position protégée, support et danger concerné ; distinguer déplacement et inversion. |
| Rejeu à distance | 295 | 288 | Porteur, objets déplacés par le rejeu, support maintenu et terme du préfixe. |
| Surfaces commutées | 272 | 233 | Position et état de la surface ou ouverture qui rend l’arrivée possible. |
| Réseau de marques | 271 | 207 | Marque/zone visée, support et état du contact ; conserver les changements d’occupants. |
| Route de pièces couplées | 265 | 194 | Positions de toutes les pièces et phase des portes, pas seulement celle qui reçoit l’ordre. |
| Placement réfléchi | 255 | 235 | Pièce, position et orientation après réflexion, couverture conservée. |
| Extensions mesurées | 239 | 228 | Position du marqueur, longueur/orientation des barres et dégagement commun. |
| Disposition de motifs | 235 | 173 | Pièce visée, emplacement et éléments empilés ou laissés en place. |
| Contact avec cadre | 198 | 198 | Contact/entrée dans le cadre, réserve et fin de la marche. |
| Route connectée | 196 | 180 | Position, obstacles, groupe mobile et fenêtre de passage. |
| Placement d’après référence | 195 | 147 | Objet, case, sélection et contenu des autres cases. |
| Réception directionnelle | 193 | 187 | Récepteur, position, couleur et état de libération. |
| Transfert de bandes | 192 | 190 | Bande, position, seuil de passage et limites mesurées. |
| Mouvement réactif | 190 | 190 | Les deux participants, prise, réactions prévues et sorties encore libres. |
| Édition de séquence | 187 | 117 | Curseur, symbole modifié, mots avant/après et règle appliquée. |

Les familles de couleur, remplissage de cases, profils et configurations ne sont pas à exclure parce que `expected_after` est nul. Beaucoup conservent une cible sémantique dans `choice`, dans un état de plan ou dans une expérience. La liste exhaustive ci-dessous conserve ces familles pour poursuivre la revue sans leur inventer une prédiction.

## Règles de composition et de revue

Une bibliothèque de clauses peut être commune, mais chaque producteur doit fournir un adaptateur explicite vers ses propres observables : déplacement/empreinte, sélection, attache, libération, porte/support, couleur/forme, ressource ou séquence. Une phrase telle que « the guard should match » ne décrit pas ce que la personne peut vérifier et ne constitue pas une attente.

Les distinctions suivantes sont nécessaires :

1. **Effet déjà mesuré dans la condition utilisée.** Retenir la source de la mesure, l’objet, la commande et la condition qui autorise sa réutilisation. Un indicateur général `known` ne remplace pas cette portée.
2. **Projection du modèle.** Retenir les positions et propriétés prévues, avec leur repère et les invariants conservés. Le retour peut les contredire ; cela ne permet jamais de réécrire l’attente initiale.
3. **Hypothèse à tester.** Nommer la relation que le moteur teste à partir de son expérience structurée. Ne pas inventer une direction, une couleur future ou une liste d’issues que le moteur n’a pas représentées.
4. **Prévision partielle.** Délimiter ce qui est visible ou identifiable. Une partie hors écran, un objet occulté ou une pose ambiguë ne devient pas confirmé parce que le reste concorde.
5. **Frontière officielle.** Traiter la progression du jeu séparément de la comparaison d’une position sur l’ancien plateau. Le niveau suivant ne montre pas nécessairement l’état terminal prévu.

Le canal Why doit, de son côté, rendre le choix lisible : objet ou zone spécifique, condition requise ou maintenue, effet utile de ce mouvement, durée d’un maintien et suite autorisée par le retour. La présence de coordonnées ou d’un compteur dans l’attente ne répond pas à ces questions. Aucun score d’explicabilité ne doit progresser sur la seule base de l’ajout d’un champ structuré.

Pour chaque variante admise, la revue doit inclure le certificat avant commande, le fait déterminant utilisé à la source, son changement contrôlé, un retour réel et un retour contradictoire. Le texte composé doit évoluer avec le fait prédit et rester inchangé quand on modifie seulement le retour courant. Les preuves peuvent être exhaustives ; la phrase principale doit regrouper les éléments en objets et zones lisibles lorsqu’un tel regroupement est justifié par le modèle.

## Reproduction et pièces conservées

L’inventaire détaillé est `expectation-native-inventory-c.json.gz`. Le script utilise uniquement la bibliothèque standard Python et les artefacts déjà acquis :

```sh
python scripts/inventory-sic-expectation-guards.py \
  --archives /chemin/archives-c \
  --extracted /chemin/extraction-compacte-c \
  --output /chemin/inventaire-c
```

Il vérifie les index par jeu, les archives et les événements lus contre leurs SHA-256. Les noms des gardes avant commande sont conservés comme repères techniques de revue ; ils ne sont pas destinés à être affichés comme des explications.

## Inventaire exhaustif des producteurs

`Objet/tableau`, `Scalaire` et `Null` décrivent `expected_after` parmi les seules actions sans attente composée. Ce tableau ne déclare aucune variante qualifiée.

| Producteur natif | Actions | Objet/tableau | Scalaire | Null |
| --- | ---: | ---: | ---: | ---: |
| `sic_public_input_exploration` | 2785 | 2000 | 0 | 785 |
| `sic_observed_actor_composition` | 1946 | 1589 | 0 | 357 |
| `sic_framed_contact` | 734 | 688 | 0 | 46 |
| `sic_transport_and_reduce_visible_population` | 701 | 693 | 0 | 8 |
| `sic_verify_oriented_delivery` | 597 | 511 | 0 | 86 |
| `sic_test_prepared_effects` | 581 | 66 | 218 | 297 |
| `sic_verify_marker_placement` | 561 | 503 | 0 | 58 |
| `sic_pivot_cargo` | 445 | 445 | 0 | 0 |
| `sic_remote_support_route` | 372 | 264 | 0 | 108 |
| `sic_verify_contact_order` | 341 | 334 | 0 | 7 |
| `sic_protect_gravity_route` | 334 | 334 | 0 | 0 |
| `sic_verify_remote_replay` | 295 | 288 | 0 | 7 |
| `sic_switched_surface` | 272 | 233 | 0 | 39 |
| `sic_verify_marked_lattice` | 271 | 207 | 0 | 64 |
| `sic_verify_coupled_route` | 265 | 194 | 0 | 71 |
| `sic_reflected_placement` | 255 | 235 | 0 | 20 |
| `sic_route_by_measured_extensions` | 239 | 228 | 0 | 11 |
| `sic_match_observed_pattern_layout` | 235 | 173 | 0 | 62 |
| `sic_port_pairing` | 222 | 0 | 0 | 222 |
| `sic_verify_crossing_rows` | 199 | 16 | 0 | 183 |
| `sic_verify_frame_contact` | 198 | 198 | 0 | 0 |
| `sic_verify_connected_route` | 196 | 180 | 0 | 16 |
| `sic_cavity_access` | 195 | 58 | 0 | 137 |
| `sic_learn_reference_placement` | 195 | 147 | 0 | 48 |
| `sic_directional_reception` | 193 | 187 | 0 | 6 |
| `sic_verify_band_transfer` | 192 | 190 | 0 | 2 |
| `sic_verify_reactive_motion` | 190 | 190 | 0 | 0 |
| `sic_verify_sequence_edits` | 187 | 117 | 0 | 70 |
| `sic_verify_channel_access` | 186 | 0 | 0 | 186 |
| `sic_reception_access` | 173 | 157 | 0 | 16 |
| `sic_carry_to_frame` | 164 | 155 | 0 | 9 |
| `sic_navigate_revealed_grid` | 163 | 124 | 0 | 39 |
| `sic_translate_coupled_pieces` | 153 | 149 | 0 | 4 |
| `sic_verify_inventory_transfer` | 153 | 149 | 0 | 4 |
| `sic_reproduce_cue` | 151 | 85 | 0 | 66 |
| `sic_verify_preview_placement` | 144 | 108 | 0 | 36 |
| `sic_material_assembly` | 139 | 24 | 0 | 115 |
| `sic_field_repair` | 138 | 138 | 0 | 0 |
| `sic_verify_program_configuration` | 134 | 99 | 0 | 35 |
| `sic_verify_matching_slot_transfers` | 124 | 0 | 0 | 124 |
| `sic_verify_slot_permutation` | 119 | 89 | 0 | 30 |
| `sic_verify_profile_transfer` | 116 | 0 | 0 | 116 |
| `sic_merge_to_meet_visible_demand` | 115 | 23 | 0 | 92 |
| `sic_surface_copy` | 111 | 9 | 0 | 102 |
| `sic_paired_passage` | 110 | 110 | 0 | 0 |
| `sic_verify_branch_alignment` | 110 | 68 | 0 | 42 |
| `sic_verify_matching_panel_configuration` | 110 | 0 | 0 | 110 |
| `sic_transport_contact` | 107 | 107 | 0 | 0 |
| `sic_follow_and_verify_visible_instruction` | 106 | 0 | 0 | 106 |
| `sic_subset_experiment` | 106 | 0 | 0 | 106 |
| `sic_compose_observed_actuator_effects` | 104 | 38 | 0 | 66 |
| `sic_follow_observed_compartment_readiness` | 103 | 0 | 0 | 103 |
| `sic_verify_combined_marks` | 102 | 102 | 0 | 0 |
| `sic_intervene_on_observed_route` | 101 | 101 | 0 | 0 |
| `sic_link_openings` | 100 | 100 | 0 | 0 |
| `sic_move_masked_pieces` | 100 | 54 | 0 | 46 |
| `sic_verify_trace_coverage` | 100 | 88 | 0 | 12 |
| `sic_queued_placement` | 94 | 0 | 0 | 94 |
| `sic_route_by_linked_groups` | 94 | 94 | 0 | 0 |
| `sic_gated_cascade` | 93 | 71 | 0 | 22 |
| `sic_verify_ordered_feedback` | 93 | 0 | 0 | 93 |
| `sic_lit_route` | 86 | 86 | 0 | 0 |
| `sic_layered_fit` | 84 | 0 | 0 | 84 |
| `sic_radial_connection` | 83 | 0 | 0 | 83 |
| `sic_cover_visible_configurations` | 82 | 82 | 0 | 0 |
| `sic_configure_observed_relay_route` | 81 | 0 | 42 | 39 |
| `sic_highlighted_route` | 81 | 81 | 0 | 0 |
| `sic_legend_recolor` | 77 | 0 | 0 | 77 |
| `sic_catalogue_comparison` | 71 | 0 | 0 | 71 |
| `sic_nested_passage` | 68 | 68 | 0 | 0 |
| `sic_verify_capture_route` | 65 | 0 | 0 | 65 |
| `sic_verify_removable_support` | 63 | 63 | 0 | 0 |
| `sic_chart_route` | 60 | 0 | 0 | 60 |
| `sic_ordered_support_transfer` | 60 | 60 | 0 | 0 |
| `sic_verify_occurrence_from_feedback` | 60 | 0 | 0 | 60 |
| `sic_arrange_turn_posts` | 57 | 50 | 0 | 7 |
| `sic_field_isolation` | 57 | 0 | 0 | 57 |
| `sic_window_coverage` | 54 | 0 | 0 | 54 |
| `sic_marked_collection` | 52 | 12 | 0 | 40 |
| `sic_prepare_line_from_observed_responses` | 51 | 0 | 0 | 51 |
| `sic_labeled_sequence` | 48 | 0 | 0 | 48 |
| `sic_verify_parallel_symbol_prefixes` | 42 | 42 | 0 | 0 |
| `sic_adjust_observed_shared_relations` | 41 | 41 | 0 | 0 |
| `sic_verify_compartment_growth` | 41 | 0 | 0 | 41 |
| `sic_follow_visible_rail_transfers` | 40 | 0 | 0 | 40 |
| `sic_ordered_replenishment` | 38 | 0 | 0 | 38 |
| `sic_reorient_observed_coupled_pair` | 38 | 1 | 0 | 37 |
| `sic_follow_stable_reference` | 35 | 0 | 0 | 35 |
| `sic_learn_scope_effects` | 35 | 0 | 0 | 35 |
| `sic_indicated_jump` | 34 | 28 | 0 | 6 |
| `sic_preserve_room_to_survive` | 34 | 34 | 0 | 0 |
| `sic_animation_contact` | 33 | 0 | 0 | 33 |
| `sic_compose_measured_supports` | 33 | 33 | 0 | 0 |
| `sic_facet_growth` | 33 | 0 | 0 | 33 |
| `sic_defend_or_complete_observed_line` | 32 | 32 | 0 | 0 |
| `sic_settle_pieces_at_matching_edges` | 32 | 32 | 0 | 0 |
| `sic_verify_shared_arrival_configuration` | 31 | 0 | 0 | 31 |
| `sic_display_coupling` | 30 | 23 | 0 | 7 |
| `sic_satisfy_observed_prefix_quotas` | 22 | 22 | 0 | 0 |
| `sic_verify_pattern_choice` | 21 | 0 | 0 | 21 |
| `sic_verify_periodic_profile_alignment` | 21 | 0 | 0 | 21 |
| `sic_framed_reception` | 16 | 0 | 0 | 16 |
| `sic_outline_service` | 16 | 13 | 0 | 3 |
| `sic_verify_gauge_effect` | 13 | 0 | 11 | 2 |
| `sic_program_origin` | 12 | 0 | 0 | 12 |
| `sic_compare_available_controls` | 9 | 0 | 0 | 9 |
| `sic_compose_visible_reductions` | 8 | 8 | 0 | 0 |
| `sic_test_observed_compositions` | 7 | 2 | 0 | 5 |
| `sic_verify_measured_point_access` | 7 | 7 | 0 | 0 |
| `sic_recheck_directional_controls` | 4 | 0 | 0 | 4 |
| `sic_learn_transport_access` | 3 | 3 | 0 | 0 |
| `sic_verify_linked_motion` | 3 | 3 | 0 | 0 |
| `sic_align_opposing_faces` | 2 | 1 | 0 | 1 |
| `sic_contrast_controls` | 2 | 0 | 0 | 2 |
| `sic_cursor_role_memory` | 2 | 2 | 0 | 0 |
| `sic_probe_control_grid` | 1 | 0 | 0 | 1 |
| `sic_trial_repeated_linear_controls` | 1 | 0 | 0 | 1 |
| `sic_verify_reference_placement` | 1 | 0 | 0 | 1 |

Les cinq récupérations hors de ce tableau sont SS01 après l’action 279, SS04 après 130, SS08 après 379, et SS09 après 398 puis 648. Leur qualification précommande et leur résultat restent une revue distincte de celle des 19 325 actions.
