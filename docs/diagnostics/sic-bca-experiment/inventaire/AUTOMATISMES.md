# Les 119 automatismes de décision observés dans F

Pour chaque famille appelée pendant la campagne, une lecture du code de référence relie un indice à une hypothèse, un essai et un retour. Le premier code C sert au rangement. Une même famille peut en mobiliser plusieurs. Dans la liste des jeux, le nombre entre parenthèses compte les gestes attribués à la famille dans F. Il ne mesure ni le nombre d’hypothèses vérifiées ni la fréquence du chemin de code cité.

[Données](automatismes.csv) · [Détail des 109 jeux](jeux.csv) · [Critères de choix](criteres.csv) · [Extraits et statut des lectures](preuves.csv) · [Nouveau mécanisme PRSM, hors F](../BILAN.md)

Les liens renvoient aux ancrages de la base de travail `e11361ea`. La campagne historique a employé `4f9d2632`. Une décision décrite dans le code peut ne pas avoir été prise dans tous les parcours. Les limites sont des questions de généralisation de l’analyste. La couverture porte sur les familles actives de F. Les mécanismes jamais sélectionnés, les autres solveurs et les ajouts postérieurs à F restent en dehors de cette liste.

| Piste | Familles associées | Dont piste principale |
| --- | ---: | ---: |
| C01 Correspondance | 37 | 36 |
| C02 Complétude | 7 | 7 |
| C03 Symétrie | 2 | 0 |
| C04 Conservation | 35 | 22 |
| C05 Continuité | 21 | 17 |
| C06 Exclusivité | 9 | 4 |
| C07 Complémentarité | 7 | 1 |
| C08 Dépendance | 30 | 12 |
| C09 Utilité fonctionnelle | 8 | 5 |
| C10 Progression | 14 | 6 |
| C11 Cohérence causale | 43 | 5 |
| C12 Cohérence temporelle | 22 | 3 |
| C13 Cohérence informationnelle | 16 | 1 |
| C14 Cohérence du but | 13 | 0 |

## C01 · Correspondance

### sic_test_prepared_effects

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/test-prepared-effects.ts#L890-L938) · C01 C08 C11 · CASC (2), CATR (12), CAVA (2), CGWL (3), COLM (3), CONN (5), CWSE (2), DC22 (14), ESCT (1), ETAG (2), G50T (6), GABA (2), GIGO (2), GLOB (6), GRIL (3), HOLE (1), LF52 (2), LKEY (3), PORT (6), PRTL (8), RECR (10), REGN (52), SC25 (2), SK48 (6), SPOR (6), SS01 (389), SS04 (10), TEQU (4), TICT (4), TN36 (4), TRIA (1), TU93 (1), WA30 (6), ZIPP (1)

**Indice** · Après un transfert, un repère ressemble à celui qu’une commande avait permis d’atteindre. **Attente** · Le même contrôle doit ramener le sujet sur ce repère dans le nouveau contexte.

**Test** · Rejouer le contrôle en localisant à nouveau son point d’application et comparer la position prévue au retour. **Retour** · La revue sépare contradiction et sujet introuvable. Si le sujet échappe au contrôle, elle cherche des indices dans l’animation.

**Limite** · Le centre du repère dans la boîte du sujet ne garantit ni la couverture des pixels ni la réussite.

### sic_cavity_access

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/cavity-access.ts#L677-L716) · C01 C12 C14 · AS66 (148), CN04 (1), DC22 (4), FITE (22), THER (4), TRIA (9), WA30 (7)

**Indice** · Plusieurs logements sont accessibles par glissement en présence d’un obstacle mobile. **Attente** · La position d’arrêt des pièces et la phase de l’obstacle doivent permettre une occupation simultanée.

**Test** · Essayer un glissement commun, quitte à libérer temporairement un logement. **Retour** · Le retour vérifie les arrêts et la phase. Une projection démentie écarte le modèle local, un contact sans progrès remet en cause sa suffisance.

**Limite** · Il reste à isoler la loi d’arrêt fautive de la condition de fin.

### sic_framed_contact

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/framed-contact.ts#L946-L963) · C01 C14 · LS19 (331), LS20 (392), TR87 (8), WA30 (3)

**Indice** · Un motif mobile et un cadre compatible sont reliés par une suite de pas. **Attente** · Le motif doit se déplacer intact et le dernier contact doit faire avancer le niveau.

**Test** · Comparer les pixels au départ et à l’arrivée de chaque pas, ainsi que la réserve éventuelle. **Retour** · Une translation divergente interrompt la marche. Sur le contact terminal prévu, l’absence de progression officielle suffit à invalider le trajet.

**Limite** · Le contrôle ne détermine pas quelle opération manquerait après le contact.

### sic_follow_stable_reference

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/framed-search.ts#L151-L178) · C01 C04 · CATR (1), REWI (31), UPST (3)

**Indice** · Un cadre contient un échantillon stable près d’une vue plus grande et variable. **Attente** · La vue peut révéler une fenêtre identique à l’échantillon pendant que celui-ci reste fixe.

**Test** · Changer la vue, vérifier la stabilité du cadre puis viser une occurrence exacte et unique. **Retour** · Le changement de vue est mémorisé. Une correspondance refusée interrompt cette recherche.

**Limite** · Des occurrences identiques exigeraient un indice de contexte supplémentaire.

### sic_verify_marker_placement

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/marker-coverage.ts#L532-L571) · C01 C04 C11 · RE86 (561)

**Indice** · Une pièce peut couvrir une marque mais sa couleur diffère de celle attendue. **Attente** · Toucher une source pourrait changer la couleur de cette pièce sans déplacer les autres.

**Test** · Projeter le contact et contrôler la teinte et la disposition des pièces au retour. **Retour** · La couleur observée et la source sont mémorisées. Si la position est correcte sans changement de couleur, ce contact est écarté.

**Limite** · La première transformation ne fixe pas les conditions de recoloration pour toutes les matières.

### sic_verify_contact_order

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/ordered-contact.ts#L706-L714) · C01 C10 · SK48 (341)

**Indice** · Une ligne de référence donne un ordre aux pièces disposées sur un support mobile. **Attente** · Les guides récepteurs pourraient reproduire cet ordre si les pièces sont libérées selon le bon trajet.

**Test** · Projeter le support, son extrémité et les pièces à chaque mouvement puis relire la ligne obtenue. **Retour** · Seule une projection confirmée autorise le pas suivant. Une commande encore sans prédiction demande une mesure.

**Limite** · Un ordre spatial reproduit ne prouve pas qu’il faille livrer les pièces dans le même ordre temporel.

### sic_reflected_placement

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/reflected-placement.ts#L646-L671) · C01 C03 · AR25 (255)

**Indice** · Une pièce et ses images réfléchies côtoient plusieurs cases marquées. **Attente** · Le déplacement de la pièce doit entraîner les images de façon symétrique et permettre une couverture collective.

**Test** · Sélectionner sans déplacer, puis comparer les positions directes et réfléchies après chaque geste. **Retour** · Une sélection ou une géométrie discordante coupe le trajet. La variante orthogonale réévalue aussi le plan si de nouvelles cibles apparaissent.

**Limite** · Les cellules encore cachées empêchent de déduire la complétude du seul ensemble visible.

### sic_match_observed_pattern_layout

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/observed-pattern-layout.ts#L491-L520) · C01 C14 · ELAS (235)

**Indice** · Un exemple miniature associe des couleurs à des cellules et des pièces peuvent se superposer. **Attente** · Les pièces visibles doivent reproduire l’exemple, éventuellement en recouvrant une autre pièce.

**Test** · Sélectionner une pièce, la déplacer puis vérifier la marque de sélection ou la cellule d’arrivée. **Retour** · Les piles sont mises à jour si le mouvement est reconnu. À la transition, une image concordante peut attester toutes les couleurs et positions visibles.

**Limite** · Une reproduction de surface laisse indéterminé l’ordre des pièces cachées.

### sic_verify_crossing_rows

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/crossing-rows.ts#L502-L535) · C01 C06 C11 · WEAV (199)

**Indice** · Une ligne et une colonne de couleurs différentes peuvent peindre le même croisement. **Attente** · La paire de commandes utilisée pourrait déterminer quel axe impose la couleur visible de la case.

**Test** · Faire avancer une contribution sur le croisement et comparer la teinte obtenue avec les deux encres et le modèle. **Retour** · La mesure relie axe, case, couleur précédente et cible. Les paires de commandes déjà départagées conditionnent les avancées suivantes.

**Limite** · La priorité d’un axe reste indécidable au croisement de deux encres identiques.

### sic_learn_reference_placement

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/population-placement.ts#L733-L752) · C01 C08 C14 · VOIS (195)

**Indice** · La population visible peut occuper les positions indiquées par une référence, mais le voisinage change avec chaque déplacement. **Attente** · La commande devrait déplacer la pièce choisie vers sa cible sans invalider les prochains placements.

**Test** · Vérifier la sélection puis comparer destination et voisins à chaque pas de l’ordre proposé. **Retour** · Un voisin modifié interrompt la suite. Dans la variante avec appui, une dernière arrivée sans progression réfute la suffisance de cet ordre.

**Limite** · Il reste à caractériser les voisinages inédits qui modifient la portée des commandes.

### sic_directional_reception

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/directional-reception.ts#L665-L694) · C01 C08 C11 · CWSE (193)

**Indice** · Un curseur orienté et un faisceau côtoient des pièces et des récepteurs colorés. **Attente** · Une pièce peut suivre le curseur à décalage fixe ou bouger sous le faisceau tandis que le curseur reste en place.

**Test** · Changer la direction et comparer séparément le curseur, la pièce et la couleur du récepteur visé. **Retour** · La trajectoire s’arrête si les projections divergent. Une image intermédiaire peut confirmer la correspondance avant changement du plateau.

**Limite** · Si la disposition change sans image exploitable, le rôle causal de l’orientation reste ouvert.

### sic_verify_sequence_edits

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/glyph-editing.ts#L481-L499) · C01 C12 C13 · TR87 (187)

**Indice** · Une suite de symboles éditables et un curseur accompagnent des mots fixes ou une règle visible. **Attente** · Une commande devrait changer le seul symbole visé selon un cycle, une autre déplacer le curseur sans réécrire le mot.

**Test** · Comparer la suite entière, la position du curseur et, dans l’éditeur de règle, ses deux côtés après l’entrée. **Retour** · Les transitions apprises alimentent le cycle. Une transition incompatible réinitialise la table de la commande, un cycle inverse cohérent peut la compléter.

**Limite** · Une table par symbole et commande ne distingue pas deux contextes exigeant des successeurs différents.

### sic_carry_to_frame

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/carry-to-frame.ts#L465-L478) · C01 C04 C11 · CGWL (164)

**Indice** · Un objet correspond à un cadre et la commande de prise a été tentée à son contact. **Attente** · Si l’objet est porté, il doit suivre le déplacement de l’acteur avant que la même interaction soit essayée près du cadre.

**Test** · Déplacer l’acteur après la prise et rechercher l’objet à sa position projetée avant la dépose. **Retour** · Un objet retrouvé active la mémoire du déplacement commun. La perte du suivi arrête le trajet et les franchissements mesurés peuvent être réutilisés.

**Limite** · La tolérance pour un objet rapproché du cadre ne démontre pas une translation rigide sur tout le trajet.

### sic_verify_inventory_transfer

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/inventory-access.ts#L581-L605) · C01 C04 C08 · KEYD (153)

**Indice** · Un passage et un objet d’inventaire ont été associés. La route distingue une clé réutilisable d’un objet à consommer. **Attente** · L’ouverture doit laisser la clé réutilisable dans l’inventaire ou restituer l’aspect vide de la case d’un objet consommé.

**Test** · Franchir la porte prévue, relire les cases et contrôler aussi la réserve de pas. **Retour** · SIC coupe la série si la possession attendue ou la position n’est pas vérifiée. Une réserve qui décroît autrement interrompt aussi la marche.

**Limite** · Établir l’identité de l’objet si deux clés de même apparence échangent leurs cases.

### sic_reproduce_cue

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/reproduce-cue.ts#L901-L937) · C01 C09 C11 · SC25 (151)

**Indice** · Une zone en retrait, un obstacle et une consigne visuelle suggèrent une interaction à distance. **Attente** · L’effet lancé en direction de la zone doit l’atteindre avant que sa barrière disparaisse.

**Test** · Appliquer le réglage puis lancer et examiner les images intermédiaires plutôt que la seule vue stabilisée. **Retour** · Le lancement reste en attente tant que les images manquent. La mesure actualise la route liée ou la suspend si aucun effet compatible n’est établi.

**Limite** · Distinguer le rôle de la liaison d’une disparition automatique au même instant.

### sic_verify_preview_placement

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/preview-placement.ts#L357-L435) · C01 C06 C11 · KATA (144)

**Indice** · Le contour sélectionné a une pose initiale et une place assignée dans une partition. **Attente** · Une commande doit translater le contour ou le transformer autour de son ancrage sans empiéter sur les autres pièces.

**Test** · Comparer position et forme après l’entrée, puis contrôler les pièces déjà posées. **Retour** · Une pose perdue ou incompatible arrête la route. Un effet mesurable enrichit la table des commandes, avec les deux observations à l’appui.

**Limite** · Reprendre le suivi de deux contours indiscernables après chevauchement au lieu de perdre toute la route.

### sic_verify_matching_slot_transfers

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/slot-transfer.ts#L154-L181) · C01 C14 · SB26 (124)

**Indice** · Des jetons de réserve et les emplacements d’une séquence reprennent les valeurs d’un modèle. **Attente** · Sélectionner un jeton doit préserver les cases. Le placer doit enlever le jeton de la réserve et inscrire la valeur voulue.

**Test** · Relire l’état après chacune des deux opérations puis soumettre la séquence si elle est complète. **Retour** · Les opérations conformes enrichissent les témoins. Un écart bloque la suite. Le crédit de soumission est rapproché de la séquence avant le geste.

**Limite** · Séparer la validation par commande de la simple coïncidence avec une transition automatique.

### sic_verify_profile_transfer

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/profile-transfer.ts#L634-L733) · C01 C11 C13 · LKEY (116)

**Indice** · Un profil comporte des dents ordonnées et un outil dont l’action sur leurs hauteurs reste ambiguë. **Attente** · L’outil pourrait permuter les rangs ou inverser les hauteurs.

**Test** · Relever le profil avant et après l’action, chercher d’abord une permutation puis une inversion si la comparaison des hauteurs est prévue. **Retour** · Un ordre observé conserve les rangs compatibles et les références des observations. L’inversion reconnue est conservée séparément.

**Limite** · Choisir un profil asymétrique quand permutation et inversion produisent exactement les mêmes dents.

### sic_surface_copy

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/surface-copy.ts#L349-L383) · C01 C11 C13 · CD82 (111)

**Indice** · Une surface de travail, un modèle de référence et plusieurs interprétations des commandes de tracé coexistent. **Attente** · Une même commande devrait produire le changement prévu par un sous-ensemble des modèles de masque.

**Test** · Comparer la surface effective à la projection puis recalculer les modèles capables d’expliquer le trait. **Retour** · La série s’arrête sur un écart. Les effets observés filtrent les modèles et les poses d’attache confirmées ou rejetées sont distinguées.

**Limite** · Provoquer un trait de bord qui sépare deux conventions de masque identiques sur tous les traits intérieurs.

### sic_paired_passage

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/paired-passage.ts#L605-L667) · C01 C10 C11 · PORT (110)

**Indice** · Deux cadres semblent former un passage et certaines cases peuvent en changer les liaisons. **Attente** · Entrer dans un cadre doit mener à la sortie appariée, éventuellement décalée selon son indicateur.

**Test** · Franchir le cadre et comparer l’arrivée, les indicateurs et la modification éventuelle des liaisons. **Retour** · Seules les traversées observées alimentent les paires visitées. Une modification constatée lors du déplacement efface les essais rejetés devenus caducs.

**Limite** · Conserver les refus encore valides si une seule paire a changé.

### sic_follow_and_verify_visible_instruction

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/symbol-contribution.ts#L212-L279) · C01 C08 C09 · CRAF (106)

**Indice** · Le diagramme d’une demande montre un symbole à fournir, parfois via un produit intermédiaire. **Attente** · Sélection, transformation puis livraison doivent alimenter la demande dans l’ordre prévu.

**Test** · Exécuter la prochaine opération du diagramme et vérifier son effet avant de passer à la suivante. **Retour** · Seuls les effets confirmés avancent la transaction ou ajoutent un exemple. La réussite permet de consolider les exemples avec l’apparence du poste.

**Limite** · Séparer deux recettes concurrentes qui produisent le même symbole intermédiaire.

### sic_verify_combined_marks

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/staged-marks.ts#L366-L418) · C01 C08 · TEQU (102)

**Indice** · Un gabarit de portée a une largeur réglable et un stock correspondant à cette largeur. **Attente** · La pièce doit pouvoir être redimensionnée et alignée avant la pose sur les appuis prévus.

**Test** · Relire le contour après réglage puis vérifier la portée posée et la variation du stock associé. **Retour** · Seule une pose confirmée augmente le compteur. Un contour aligné conserve sa référence et un écart peut produire un refus ou un arrêt du plan.

**Limite** · Départager deux supports de même largeur dont un seul peut réellement porter la charge.

### sic_layered_fit

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/layered-fit.ts#L485-L508) · C01 C07 · CLRS (84)

**Indice** · Des couches colorées se superposent et plusieurs décompositions peuvent expliquer une couleur mélangée. **Attente** · Sélectionner puis déplacer une couche doit révéler une forme compatible avec le modèle de référence.

**Test** · Distinguer marque de sélection, translation et couche effectivement conforme après le retour. **Retour** · Seule une progression de l’indice de couche satisfait le besoin local. Après réussite, les mélanges retenus sont communs aux décompositions encore possibles.

**Limite** · Choisir un déplacement qui distingue les mélanges concurrents au lieu de retenir uniquement leur intersection.

### sic_legend_recolor

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/legend-recolor.ts#L183-L229) · C01 C04 · HOLE (77)

**Indice** · Une légende attribue une couleur à une région, et plusieurs régions peuvent dépendre du même pigment. **Attente** · Sélectionner la couleur doit préserver le dessin. Peindre peut modifier d’autres régions seulement si elles ont la même valeur attendue.

**Test** · Comparer le bord de sélection, la zone peinte et les cellules hors des régions admissibles. **Retour** · Le verdict est relié au retour correspondant. La preuve de sélection reste valide seulement si le contexte du pigment est préservé. Un écart arrête la suite.

**Limite** · Distinguer deux règles d’appariement qui recommandent le même pigment dans les exemples disponibles.

### sic_catalogue_comparison

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/catalogue-comparison.ts#L302-L405) · C01 C13 · GRIL (71)

**Indice** · Plusieurs cartes du catalogue correspondent à une vue partiellement masquée. **Attente** · Un changement de vue comparable pourrait révéler le fond et réduire le nombre de cartes compatibles.

**Test** · Changer de vue, vérifier que le champ reste comparable puis recalculer les correspondances avec les valeurs révélées. **Retour** · Le moteur mémorise les vues et les fonds exposés pour mettre à jour les candidats. Une vue incompatible suspend la comparaison.

**Limite** · Comparer avant le geste les gains respectifs de deux vues lorsque toutes deux découvrent une zone de taille identique.

### sic_verify_occurrence_from_feedback

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/occurrence-recall.ts#L251-L401) · C01 C10 · MEMO (60)

**Indice** · Des figures marquées ou reconnues côtoient une bande de progression. **Attente** · Une occurrence désignée par les retours précédents doit faire varier un seul segment.

**Test** · Cliquer la candidate unique, éventuellement tournée ou redimensionnée, et comparer la bande sur une scène inédite. **Retour** · Une variation isolée alimente les règles de choix. Sans ce témoin ni crédit, la recherche locale cesse.

**Limite** · Une bande qui change après tout clic pourrait mesurer les essais et non la justesse.

### sic_labeled_sequence

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/labeled-sequence.ts#L73-L202) · C01 C10 · CATL (48)

**Indice** · Des exemples associent des suites à des étiquettes et une nouvelle suite attend un choix. **Attente** · Les règles compatibles avec les exemples devraient désigner la même commande.

**Test** · Soumettre la couleur commune aux modèles et vérifier la nouvelle suite ainsi que la marque de progression. **Retour** · SIC conserve les exemples et l’essai. Un changement d’image seul laisse l’acceptation ouverte.

**Limite** · Il reste à produire une suite qui départage les règles encore équivalentes.

### sic_adjust_observed_shared_relations

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/observed-shared-relations.ts#L382-L460) · C01 C11 · CATR (41)

**Indice** · Des couples de couleurs se retrouvent autour de commutateurs et dans plusieurs pièces. **Attente** · Le signe réglé pour un couple doit agir sur toutes ses occurrences et modifier l’occupation des cadres.

**Test** · Inverser un commutateur et comparer les déplacements dans les différentes pièces aux positions prévues. **Retour** · Les positions relues remplacent la scène locale. Une projection incompatible bloque la suite. Les cadres révélés tardivement restent hors comparaison.

**Limite** · Il faut dissocier une loi par paire de couleurs d’une interaction propre à chaque pièce.

### sic_compose_measured_supports

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/metric-composition.ts#L102-L200) · C01 C04 · ELAS (33)

**Indice** · Les couleurs visibles au sommet des piles correspondent aux cellules d’un modèle agrandi. **Attente** · Transférer la pièce supérieure devrait reproduire sa couleur à destination et découvrir le support attendu au départ.

**Test** · Sélectionner sans déplacer, puis déplacer en surveillant les deux cases et les contraintes du modèle. **Retour** · Le solveur enregistre la transition. Une image terminale peut confirmer toutes les cellules ou seulement l’effet du transfert.

**Limite** · Deux empilements de même surface peuvent cacher des supports différents.

### sic_settle_pieces_at_matching_edges

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/settle-matching-edges.ts#L363-L519) · C01 C08 · GRAV (32)

**Indice** · Des pièces glissent vers des bords assortis avec un indicateur d’attache. **Attente** · À mode d’attache donné, la pièce doit finir contre le bord prévu en respectant les autres contacts.

**Test** · Changer le mode si nécessaire puis contrôler chaque glissement et les positions finales. **Retour** · La confirmation alimente l’apprentissage. Une arête démentie est mémorisée pour le niveau, sinon le modèle peut être bloqué.

**Limite** · Une immobilisation par obstacle peut imiter une attache.

### sic_framed_reception

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/framed-reception.ts#L153-L268) · C01 C05 · GARE (16)

**Indice** · Deux bandes parallèles encadrent un point et un motif peut rejoindre un cadre récepteur. **Attente** · Le décalage mesuré depuis le support devrait le réaligner avec le cadre et permettre la réception.

**Test** · Cliquer entre les bandes puis chercher le motif au récepteur et contrôler son ancien emplacement. **Retour** · Déplacement et remplacement du cadre ont des preuves distinctes. Le décalage relatif est conservé pour le prochain essai.

**Limite** · Un support bien placé peut transporter un contenu incompatible.

### sic_verify_gauge_effect

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/marked-gauge.ts#L111-L233) · C01 C04 · S5I5 (13)

**Indice** · Une marque partage sa couleur avec une jauge encore incomplète. **Attente** · La commande devrait accroître cette seule jauge d’un pas reproductible.

**Test** · Cliquer la marque puis mesurer toutes les longueurs avant de répéter. **Retour** · SIC retient le delta par bouton, nul si une autre jauge varie. Un écart interrompt la série.

**Limite** · Une croissance plafonnée peut masquer un pas supérieur à la distance restante.

### sic_verify_linked_motion

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/linked-midpoint.ts#L117-L219) · C01 C11 · R11L (3)

**Indice** · Un mobile apparaît à mi-distance de deux repères dont un seul est actif. **Attente** · Après déplacement du repère actif, le mobile doit rejoindre le nouveau milieu et le repère passif rester fixe.

**Test** · Déplacer un repère ou changer la sélection et contrôler les trois positions. **Retour** · Le mobile et le repère actif conformes alimentent la mémoire du couplage. La vérification complète exige aussi le repère passif prévu.

**Limite** · Il faut distinguer une mémoire partielle du couplage d’une validation géométrique des trois positions.

### sic_align_opposing_faces

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/paired-reorientation.ts#L93-L179) · C01 C04 · POLA (2)

**Indice** · Deux faces orientées peuvent être alignées sur l’axe passant par une cible. **Attente** · La sélection puis la rotation doivent préparer l’alignement sans modifier l’autre pièce.

**Test** · Contrôler le marqueur de sélection puis la position et l’orientation des deux pièces à chaque rotation. **Retour** · Un état intermédiaire conforme autorise la suite. Une prédiction démentie ou une fin attendue sans crédit suspend cette stratégie pour le niveau.

**Limite** · Un alignement correct peut encore exiger une commande d’interaction.

### sic_cursor_role_memory

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/cursor-role-memory.ts#L148-L233) · C01 C11 · DC22 (2)

**Indice** · Plusieurs silhouettes peuvent correspondre au curseur dont un effet a été mémorisé. **Attente** · Une commande déjà éprouvée doit déplacer le curseur actif du décalage connu.

**Test** · Employer une direction compatible avec les arrivées possibles et identifier le seul déplacement mesurable. **Retour** · SIC rapproche silhouette, origine et arrivée des candidats prévus. Un écart clôt la série. Les gestes des autres familles alimentent aussi la mémoire.

**Limite** · Deux déplacements indiscernables ne permettent pas d’attribuer le rôle à une seule instance.

### sic_verify_reference_placement

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/population-placement.ts#L733-L786) · C01 C08 · VOIS (1)

**Indice** · Des pièces sélectionnables doivent occuper des emplacements de référence et leurs voisins peuvent réagir. **Attente** · Une commande mesurée doit amener la pièce choisie au site prévu tant que les relations de voisinage restent compatibles.

**Test** · Contrôler la sélection puis le déplacement, en recherchant aussi tout changement des voisins. **Retour** · Une réaction voisine interrompt la série. En cas de crédit avec couverture projetée et contrôles établis, SIC conserve commandes et dépendance observée.

**Limite** · Une dépendance connue ne prédit pas l’effet d’un voisinage inédit.

## C02 · Complétude

### sic_field_repair

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/field-repair.ts#L130-L165) · C02 C03 · DNOI (59), SYME (78), TRIA (1)

**Indice** · Une cellule déroge aux régularités périodiques ou symétriques d’un champ. **Attente** · Une réparation locale doit rétablir la valeur prédite en laissant le reste du champ intact.

**Test** · Choisir une correction non ambiguë, associée à un seul clic, hors des régions protégées. **Retour** · Les réécritures vérifiées alimentent la comparaison entre adresses indépendantes. Les tentatives déjà faites sont filtrées.

**Limite** · Des prédictions identiques ne départagent pas période et miroir. Un vide peut être intentionnel.

### sic_window_coverage

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/window-coverage.ts#L139-L274) · C02 C14 · HPDL (54)

**Indice** · Une suite défile devant des récepteurs dont les filtres et capacités sont réglables. **Attente** · Chaque unité devrait être traitée par au moins un récepteur dans la configuration calculée.

**Test** · Régler un champ à la fois puis lancer lorsque la projection couvre la suite entière. **Retour** · Le réglage relu autorise la suite. Un désaccord arrête les essais locaux. Le lancement victorieux est examiné dans les images.

**Limite** · Le crédit global ne distingue pas une couverture nécessaire d’une tolérance aux unités manquées.

### sic_prepare_line_from_observed_responses

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/observed-line-placement.ts#L286-L409) · C02 C11 · TICT (51)

**Indice** · Une marque posée sur une grille est suivie d’une seconde marque, parfois sur un autre tour de jeu. **Attente** · Un placement doit préparer une ligne malgré la réponse adverse modélisée.

**Test** · Choisir une case libre et comparer la marque locale puis la réplique à la prévision. **Retour** · Une réplique conforme renforce le modèle. Un retour au départ compte comme essai. Une autre grille exige confirmation des rôles.

**Limite** · Une réplique possible ne prouve pas que la même stratégie adverse se maintiendra.

### sic_facet_growth

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/facet-growth.ts#L137-L276) · C02 C04 · ISOS (33)

**Indice** · Une face supérieure ressemble à l’exemple, mais ses flancs sont plus courts que dans la référence. **Attente** · Un nouveau clic devrait relever le sommet du même pas en conservant bases et largeurs.

**Test** · Cliquer le dessus puis confronter le déplacement vertical et l’allongement des côtés. **Retour** · La hausse mesurée enrichit la règle de construction réutilisable. Une mesure incompatible arrête la répétition.

**Limite** · L’extension d’une branche latérale demande une preuve propre à cette face.

### sic_defend_or_complete_observed_line

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/column-alignment.ts#L188-L275) · C02 C06 · CONN (32)

**Indice** · Une case soutenue complète une ligne de même couleur pour un joueur. **Attente** · La chute dans cette colonne doit compléter sa ligne ou retirer à l’autre joueur cette possibilité.

**Test** · Choisir la colonne et contrôler la première case occupée avant la réplique. **Retour** · SIC apprend du dépôt et de la réplique vérifiés. Une incohérence arrête le calcul. La trame gagnante peut montrer la ligne.

**Limite** · Bloquer une ligne laisse éventuellement une seconde menace réalisable.

### sic_satisfy_observed_prefix_quotas

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/observed-prefix-quotas.ts#L106-L190) · C02 C14 · THER (22)

**Indice** · Des tubes se remplissent depuis une extrémité et des marques imposent des totaux par ligne et colonne. **Attente** · Une longueur unique par tube devrait rendre les deux séries de comptes compatibles.

**Test** · Modifier le premier tube en désaccord puis vérifier la nouvelle longueur et l’invariance des autres tubes et des quotas. **Retour** · Une divergence suspend la stratégie. Une trame de clôture peut vérifier les longueurs et tous les comptes.

**Limite** · Si plusieurs répartitions conviennent, les totaux seuls ne désignent pas le bon tube.

### sic_verify_pattern_choice

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/visual-pattern.ts#L114-L188) · C02 C04 · SERI (21)

**Indice** · Une suite de cartes comporte un vide et une seule option satisfait les lois retenues. **Attente** · Cette carte devrait remplir la lacune sans altérer les cartes déjà posées.

**Test** · Cliquer l’option et comparer la case manquante ainsi que toutes les cartes à préserver. **Retour** · L’insertion vérifiée fournit un appui aux sélections suivantes. Une différence arrête la règle locale.

**Limite** · L’option peut être unique même si plusieurs motifs expliquent la série.

## C04 · Conservation

### sic_verify_coupled_route

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/coupled-motion.ts#L665-L683) · C04 C08 · AS66 (13), CN04 (17), COLM (6), GMAP (4), LS19 (1), M0R0 (210), SS01 (1), SS04 (1), TR87 (4), TU93 (8)

**Indice** · Deux mobiles répondent à une commande près de plaques et d’un passage. **Attente** · Le passage doit rester ouvert tant qu’un mobile occupe la plaque associée.

**Test** · Déplacer les mobiles ensemble et prévoir leurs positions et l’état du passage. **Retour** · Les positions et ouvertures observées servent à confirmer les commandes et à recalculer le trajet.

**Limite** · Une fermeture retardée peut imiter le maintien par pression.

### sic_observed_actor_composition

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/observed-actor-composition.ts#L6998-L7020) · C04 C08 · SS06 (405), SS07 (549), SS08 (463), SS09 (739)

**Indice** · Un acteur occupe une commande et un réflecteur peut prendre sa place. **Attente** · Le passage doit rester praticable si l’objet maintient la commande pendant le départ de l’acteur.

**Test** · Remplacer l’occupant et contrôler l’état du passage à distance. **Retour** · Une transition démentie est écartée. Si le maintien est observé, le lien entre la charge et l’accès sert au trajet suivant.

**Limite** · Un second appui simultané ou une fermeture tardive peuvent produire le même indice.

### sic_test_observed_compositions

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/test-observed-compositions.ts#L415-L466) · C04 C11 · CATR (2), DC22 (1), GLOB (1), REGN (3)

**Indice** · Une transformation locale déjà observée paraît applicable à une autre position. **Attente** · Changer un nouvel opérande doit conserver les effets utiles de la composition précédente.

**Test** · Appliquer la transformation puis relire l’opérande et les sites à préserver. **Retour** · Le retour permet d’enchaîner la suite, de garder le rôle à reprendre ou de rejeter la composition.

**Limite** · Une erreur de cible et une condition de contexte manquante peuvent toutes deux interrompre la suite.

### sic_learn_transport_access

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/transport-contact.ts#L314-L340) · C04 C14 · SK48 (1), SKBN (2)

**Indice** · Des pièces déplaçables font face à des marques libres de forme compatible. **Attente** · L’acteur doit pouvoir pousser les pièces vers les marques tout en préservant les autres placements.

**Test** · Projeter le prochain pas et la position de chaque pièce après poussée. **Retour** · Tout écart géométrique arrête la séquence. Une réussite documentée peut transmettre les apparences et la référence de poussée.

**Limite** · La compatibilité de forme ne décide pas à elle seule de l’affectation entre marques interchangeables.

### sic_transport_and_reduce_visible_population

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/observed-carrier-reduction.ts#L769-L798) · C04 C12 · LF52 (701)

**Indice** · Des pièces voyagent sur des plateformes dont les rails se prolongent hors du champ. **Attente** · Un saut peut réduire la population, tandis qu’un déplacement de caméra ou une plateforme entrante modifie ce qui est visible.

**Test** · Choisir la pièce ou déplacer le porteur puis recaler les rails avant de recompter pièces et plateformes. **Retour** · La mise à jour sépare arrivées, sorties et découvertes. Un recalage ambigu interrompt le trajet et un changement hors champ laisse le verdict ouvert.

**Limite** · Le suivi ne garantit pas l’identité d’une plateforme sortie puis réapparue.

### sic_verify_oriented_delivery

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/oriented-delivery.ts#L1655-L1669) · C04 C08 C12 · WA30 (597)

**Indice** · Un porteur orienté fait face à une pièce et d’autres mobiles se déplacent pendant ses gestes. **Attente** · Une pièce accrochée doit suivre le porteur à décalage constant, puis rester sur la case de dépose après détachement.

**Test** · Comparer le contact frontal, un mouvement chargé et la libération, avec attente si une autre pièce doit arriver. **Retour** · Le trajet réutilise les déplacements solidaires attestés et se recalcule si les positions parallèles divergent.

**Limite** · Dans certaines attentes, seule la stabilité du porteur est vérifiée. Elle ne prouve pas le rendez-vous.

### sic_pivot_cargo

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/pivot-cargo.ts#L743-L768) · C04 C07 · GABA (445)

**Indice** · Des tuiles adjacentes sont proches du porteur et de cases de réception. **Attente** · Les tuiles attachées devraient se déplacer et pivoter ensemble jusqu’à pouvoir être déposées sur les cases compatibles.

**Test** · Tenter une prise puis confronter la position de chaque tuile à la rotation ou au déplacement projeté. **Retour** · Une séparation observée à la prise interrompt la suite pour distinguer deux charges. La dépose complète et créditée permet de transmettre le modèle.

**Limite** · La simple contiguïté ne suffit pas pour prévoir quels groupes seront solidaires.

### sic_translate_coupled_pieces

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/translate-coupled-pieces.ts#L842-L871) · C04 C08 C11 · KA59 (311)

**Indice** · Une pièce sélectionnée touche une autre pièce près d’un séparateur. **Attente** · Le contact dirigé peut transmettre une translation à la seconde pièce sans entraîner la première.

**Test** · Comparer les deux positions après sélection, mouvement libre ou contact. **Retour** · La branche de transport contrôle l’empreinte prévue. Le trajet est interrompu si le voisinage attendu stable a changé.

**Limite** · Dans la branche de contact simple, un changement différent de l’état initial peut suffire pour accepter l’essai. La destination exacte reste à vérifier.

### sic_route_by_measured_extensions

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/coupled-gauge-route.ts#L842-L866) · C04 C08 C11 · S5I5 (239)

**Indice** · Des commandes semblent liées à des barres qui portent un repère. **Attente** · Une extension ou une rotation peut déplacer plusieurs barres, et la commande associée pourrait en annuler l’effet.

**Test** · Mesurer les positions, actionner la commande complémentaire puis comparer barres et repère avec leur état initial. **Retour** · Un retour à la disposition de départ confirme cette inversion. Une rotation divergente impose de revoir les pressions suivantes.

**Limite** · L’inversion locale n’établit pas la réversibilité avec une autre longueur ou un obstacle.

### sic_verify_band_transfer

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/band-alignment.ts#L331-L343) · C04 C07 · VC33 (192)

**Indice** · Deux bandes partiellement remplies portent des marqueurs mobiles près d’une commande. **Attente** · La bande cliquée pourrait recevoir ou céder une quantité, tandis qu’une porte pourrait échanger les marqueurs.

**Test** · Cliquer puis comparer la répartition obtenue aux deux sens de transfert et contrôler les marqueurs. **Retour** · Le sens inverse est examiné en cas d’écart. Les échanges confirmés et les refus liés aux quantités et occupants sont retenus.

**Limite** · Un transfert refusé peut dépendre de la capacité, de l’occupant ou de la réserve du donneur.

### sic_verify_program_configuration

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/code-route.ts#L489-L511) · C04 C11 · TN36 (134)

**Indice** · Un panneau de démonstration et le programme effectivement édité coexistent avec la pièce mobile. **Attente** · Une démonstration doit laisser le programme réel intact. Une édition doit changer seulement les réglages prévus.

**Test** · Contrôler la pièce et les instructions après la démonstration puis relire chaque édition avant de poursuivre. **Retour** · Une perturbation du programme invalide l’isolement de la démonstration. Un écart pendant les éditions coupe la série restante.

**Limite** · Réviser les seules instructions affectées si les deux panneaux partagent certains réglages.

### sic_verify_slot_permutation

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/slot-permutation.ts#L471-L521) · C04 C11 C13 · LP85 (119)

**Indice** · Les mêmes emplacements contiennent des couleurs dont l’ordre peut changer sous une commande. **Attente** · Une permutation stable de ces positions doit expliquer la nouvelle distribution.

**Test** · Appliquer la commande et comparer toutes les positions à la permutation prévue, y compris celles qui devaient rester fixes. **Retour** · Le moteur interrompt la route sur écart et intersecte les permutations géométriquement compatibles avec celles déjà possibles pour cette commande.

**Limite** · Construire un état qui sépare deux permutations encore équivalentes à cause des couleurs dupliquées.

### sic_verify_trace_coverage

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/trace-coverage.ts#L243-L258) · C04 C05 · ZIPP (100)

**Indice** · La trace a une extrémité et des liaisons déjà posées sur le trajet de couverture. **Attente** · Une extension vers la prochaine case doit laisser intactes les liaisons précédentes.

**Test** · Comparer la trace avant et après chaque extension et chercher la trace complète dans l’animation finale. **Retour** · Une extension non confirmée arrête la série et bloque le parcours local. Les références des derniers retours restent enregistrées.

**Limite** · Distinguer un croisement autorisé d’une revisite interdite avant de prolonger la trace.

### sic_queued_placement

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/queued-placement.ts#L393-L422) · C04 C12 · COLM (94)

**Indice** · Une colonne de pièces actives et un aperçu de la suite accompagnent la grille. **Attente** · Le réglage préparatoire doit conserver l’ordre prévu du groupe et les alternatives visibles de la file.

**Test** · Relire la grille, la colonne, les valeurs du groupe et l’aperçu entre les commandes. **Retour** · Même si la grille concorde, une modification de l’aperçu empêche de prolonger la série. Le modèle de file est réactualisé si l’acquisition aboutit.

**Limite** · Distinguer un défilement prématuré d’un changement purement graphique de l’aperçu.

### sic_route_by_linked_groups

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/linked-group-route.ts#L658-L724) · C04 C11 · R11L (94)

**Indice** · Des repères liés entourent une pièce centrale susceptible de recueillir des couleurs. **Attente** · Déplacer un repère devrait déplacer le centre du groupe et permettre une acquisition sans perte des couleurs antérieures.

**Test** · Comparer le centre prévu, les couleurs de la pièce et la réaction de la destination au déplacement du repère. **Retour** · Une acquisition actualise la signature et retire le point de collecte. Si les repères sont toujours lisibles, un refus exclut la configuration essayée.

**Limite** · Départager une règle de centre géométrique et une pondération différente des repères.

### sic_verify_ordered_feedback

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/feedback-trial.ts#L214-L268) · C04 C13 · MIND (93)

**Indice** · Une ligne reçoit les tuiles d’un essai ordonné et des lignes de réponse conservent les retours. **Attente** · La soumission d’un essai doit produire une réponse qui lui soit attribuable sans ambiguïté.

**Test** · Vérifier le préfixe pendant la saisie, puis la remise à vide de la ligne active et l’unicité de la réponse correspondante. **Retour** · Une réponse unique rejoint l’historique avec les références avant et après. Une attribution ambiguë suspend le processus. La palette renseigne la possibilité de répéter une couleur.

**Limite** · Relier correctement les réponses à plusieurs essais simultanés ou retardés.

### sic_reconcile_observed_fields

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/window-relation.ts#L486-L543) · C04 C11 · FT09 (75)

**Indice** · Une case diffère du modèle et le clic peut réécrire la case seule ou modifier un groupe voisin. **Attente** · Un effet local doit conserver le reste du champ. Un effet groupé doit modifier l’ensemble exact des cellules prévues.

**Test** · Mesurer les valeurs modifiées et contrôler séparément toutes les autres cases du champ. **Retour** · Les réécritures isolées alimentent la table des effets. Les effets groupés confirmés reçoivent leur référence propre. Un écart bloque la série en cours.

**Limite** · Réviser la portée spatiale d’un effet sans perdre les correspondances de couleur déjà établies.

### sic_nested_passage

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/nested-passage.ts#L656-L674) · C04 C05 · GIGO (68)

**Indice** · Les murs de salles imbriquées déterminent la position relative des ouvertures et de leurs contenus. **Attente** · Un déplacement de salle devrait transporter ses parois jusqu’aux positions projetées.

**Test** · Vérifier la sélection de la salle puis la nouvelle géométrie des murs à chaque commande. **Retour** · La position interne avance seulement après confirmation. Un écart mémorise la tentative avec sa preuve et annule la suite de la route.

**Limite** · Séparer les éléments réellement solidaires de la salle de ceux qui glissent indépendamment de ses murs.

### sic_ordered_support_transfer

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/support-transfer.ts#L54-L148) · C04 C08 · HANO (60)

**Indice** · Des piles ordonnées possèdent une pièce exposée et un support marqué comme destination finale. **Attente** · Le transfert doit retirer le sommet d’une pile et l’ajouter à l’autre en préservant leur ordre.

**Test** · Sélectionner la source puis la destination en vérifiant la sélection avant le second clic et la configuration après celui-ci. **Retour** · Une configuration refusée est mémorisée. Seul le transfert confirmé au second geste fournit un témoin de réemploi dans le niveau.

**Limite** · Identifier la contrainte de largeur par un contre-exemple plutôt que la présupposer dans le parcours ordonné.

### sic_field_isolation

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/field-isolation.ts#L250-L361) · C04 C08 · VALV (57)

**Indice** · Une commande affecte plusieurs champs et un autre contrôle s’aligne sur l’un d’eux. **Attente** · Après isolement, la commande commune doit laisser intact le champ protégé.

**Test** · Répéter, inverser et restaurer les contenus, tourner le contrôle aligné puis réappliquer la commande. **Retour** · Le pivot seul doit préserver les champs. Un changement sélectif sert à calibrer l’alimentation, un écart interrompt la suite.

**Limite** · Un champ saturé pourrait rester fixe même sans isolement.

### sic_marked_collection

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/marked-collection.ts#L400-L439) · C04 C11 · STCK (52)

**Indice** · Une collection éditable représente des instructions et plusieurs piles occupent des sites proches. **Attente** · La modification du programme devrait produire la transformation des piles déjà observée.

**Test** · Contrôler d’abord les couches éditées, puis exécuter et repérer la pile voisine et le porteur dans les trames. **Retour** · La projection incompatible interrompt la séquence. Une exécution documentée peut fournir un programme conservé au tableau suivant.

**Limite** · La disparition d’une pile simple laisse ouverte la réduction des piles plus hautes.

### sic_verify_parallel_symbol_prefixes

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/parallel-symbol-prefixes.ts#L213-L306) · C04 C10 · SEQN (42)

**Indice** · Plusieurs bandes incomplètes attendent parfois le même symbole. **Attente** · Une commande peut avancer plusieurs préfixes et effacer ceux qui attendent un autre symbole.

**Test** · Produire le symbole partagé et relever le rang de chaque bande, y compris les bandes concurrentes. **Retour** · Une conservation inattendue permet de recalculer depuis les rangs observés. Une avance incompatible stoppe le plan.

**Limite** · Le maintien dans un conflit ne garantit pas la conservation de tous les autres préfixes.

## C05 · Continuité

### sic_animation_contact

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/animation-contact.ts#L315-L368) · C05 C12 · GORI (32), PIPE (1)

**Indice** · Un intervalle sépare deux pièces comparables et le geste produit une animation. **Attente** · La position visée doit infléchir la trajectoire jusqu’au contact avec la seconde pièce.

**Test** · Viser dans l’intervalle puis comparer l’étendue du mouvement à celle d’autres visées. **Retour** · Les images intermédiaires servent à suivre la pièce et à enregistrer la paire et les points déjà essayés.

**Limite** · Un contact transitoire ne garantit ni une liaison durable ni le passage du niveau.

### sic_remote_support_route

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/remote-support-route.ts#L1032-L1052) · C05 C08 · DC22 (372)

**Indice** · Des supports changent de phase et deux dalles éloignées se ressemblent. **Attente** · Le curseur peut rester soutenu malgré une bascule ou se retrouver sur la dalle jumelle sans modification du terrain.

**Test** · Actionner le changement de phase ou franchir la dalle et vérifier le lieu d’arrivée, le support et les commandes apparues. **Retour** · Une arrivée incohérente coupe la route. Un contact supposé donner une commande est jugé sur l’augmentation de leur nombre.

**Limite** · Un gain en nombre n’identifie pas à lui seul la fonction de la nouvelle commande.

### sic_protect_gravity_route

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/protect-gravity-route.ts#L521-L546) · C05 C11 C12 · BP35 (334)

**Indice** · Une pièce en ascension approche d’un danger sous une rangée de cellules modifiables. **Attente** · Solidifier une cellule doit arrêter la montée en dessous. Une inversion doit déplacer la pièce vers un autre appui.

**Test** · Modifier la cellule ou inverser la chute et recaler l’arrivée sur le terrain visible ou mémorisé. **Retour** · Le retour distingue la cellule solidifiée de l’arrêt effectivement observé. La direction n’est révisée qu’après une inversion confirmée.

**Limite** · Une propagation du changement de matière réclame une autre explication que l’inversion.

### sic_switched_surface

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/switched-surface.ts#L417-L438) · C05 C08 · ETAG (272)

**Indice** · Une ouverture apparaît sur une surface alors qu’une cible est repérée sur une autre. **Attente** · Le passage devrait changer de surface et placer l’acteur à une adresse déterminée.

**Test** · Traverser l’ouverture et comparer ensemble l’étage et la case d’arrivée avec la prévision. **Retour** · L’étage atteint et la position alimentent la carte des surfaces. Le trajet est réévalué si l’adresse diverge.

**Limite** · Deux configurations graphiquement identiques peuvent masquer des étages ou des états d’accès distincts.

### sic_verify_connected_route

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/material-route.ts#L450-L473) · C05 C11 C12 · TU93 (196)

**Indice** · Des patrouilles ou un gardien se trouvent sur un chemin de cases praticables. **Attente** · Une manœuvre de diversion pourrait libérer le passage et laisser réapparaître la case ordinaire.

**Test** · Observer une transition du gardien, tenter la diversion puis contrôler l’acteur et le sol libéré au départ. **Retour** · La comparaison des positions interrompt une prévision contredite. Lors d’un contact, la vérification du sol attend que la case soit dégagée.

**Limite** · Une patrouille autonome peut s’éloigner au même tour. La poursuite demande des trajectoires comparables.

### sic_verify_channel_access

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/paired-channels.ts#L676-L715) · C05 C06 C07 · TRCP (186)

**Indice** · Des extrémités colorées sont séparées par des cases fermées et des circuits voisins. **Attente** · Ouvrir la bonne case doit relier les extrémités en préservant les circuits distincts ou produire le mélange prévu.

**Test** · Ouvrir une cellule puis examiner sa teinte, les autres canaux et l’extrémité attendue en fin de trajet. **Retour** · Si le retour dément la séparation ou le mélange, la construction s’arrête. Les cases restées fermées sont écartées et les preuves de branchement s’accumulent.

**Limite** · Des couleurs identiques sur deux branches peuvent cacher des connexions différentes.

### sic_navigate_revealed_grid

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/navigate-revealed-grid.ts#L1067-L1096) · C05 C12 C13 · SNAR (163)

**Indice** · Une grille partiellement révélée comporte des portes, une réserve d’impulsions et des obstacles mobiles. **Attente** · Une impulsion payante devrait modifier une porte ou révéler des cases. Un trajet connu doit rester praticable au prochain tour.

**Test** · Mesurer les charges, les portes et les nouvelles cases après impulsion puis vérifier chaque arrivée et les risques futurs. **Retour** · La carte et les dangers sont actualisés. Une contradiction du terrain ou un changement de la route restante coupe la marche.

**Limite** · La dépense accompagnée d’une révélation ne dit pas si l’impulsion a aussi ouvert la porte visée.

### sic_verify_branch_alignment

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/branch-alignment.ts#L525-L555) · C05 C07 · SP80 (110)

**Indice** · Plusieurs éléments orientés ou superposés peuvent alimenter les ouvertures de branches. **Attente** · Les positions et la sélection prévues doivent préparer la circulation lors du lancement.

**Test** · Vérifier chaque placement orienté puis rechercher le remplissage des ouvertures dans les images de fin si le niveau est crédité. **Retour** · Un placement démenti ferme la série. La branche orientée conserve le plan et ses références après réussite, avec examen séparé du remplissage.

**Limite** · Distinguer l’apport de chaque source quand le même remplissage peut en masquer une autre.

### sic_link_openings

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/link-openings.ts#L1104-L1153) · C05 C11 · PRTL (100)

**Indice** · Des ouvertures reliées peuvent transporter un acteur, parfois avec relais, charge ou plaque. **Attente** · Une entrée compatible devrait produire une traversée identifiable, distincte d’une marche ou d’une prise de charge.

**Test** · Comparer l’acteur avant et après la liaison, et examiner la redirection dans les images pour une traversée en chute. **Retour** · SIC conserve les extrémités du franchissement, incrémente l’étape de relais uniquement sur traversée observée et garde les tentatives sans confirmation parmi les rejets.

**Limite** · Réviser les associations quand plusieurs ouvertures partagent la même sortie visible.

### sic_gated_cascade

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/gated-cascade.ts#L618-L679) · C05 C14 · CASC (93)

**Indice** · Une jonction, une commande de blocage et des cibles encore dressées composent une cascade. **Attente** · Le lancement préparé doit propager l’activation jusqu’aux cibles plutôt que seulement déplacer le curseur.

**Test** · Vérifier la propagation après le lancement puis chercher les cibles activées dans les images avant le changement de scène. **Retour** · Un blocage coupe la série. Le moteur conserve des rôles après crédit et distingue l’activation du groupe de la seule réaction d’une cible.

**Limite** · Identifier les cibles indispensables quand plusieurs activations surviennent à des tours différents.

### sic_radial_connection

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/radial-connection.ts#L179-L208) · C05 C11 · PIPE (83)

**Indice** · Les ouvertures d’une tuile ne correspondent pas au raccord visé. **Attente** · La rotation mesurée devrait réorienter les ouvertures de manière réutilisable sur les autres tuiles.

**Test** · Comparer le retour d’une rotation à celui attendu, puis examiner tous les ports dans les images du passage. **Retour** · Le premier sens de rotation établi reçoit une preuve. Une rotation illisible ou incompatible arrête les gestes restants.

**Limite** · Vérifier la continuité d’un flux effectif au-delà de la seule géométrie des raccords.

### sic_configure_observed_relay_route

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/observed-relay-route.ts#L219-L287) · C05 C11 · SELE (81)

**Indice** · Un fil visible relie une commande à un relais sur une route entre émetteur et récepteur. **Attente** · La sélection indiquée par le fil doit retrouver le bon relais et permettre d’en vérifier la direction.

**Test** · Pointer la commande reliée, relire le relais ou sa phase puis lancer la chaîne réglée. **Retour** · Les effets intermédiaires actualisent le modèle local rappelé. Le lancement crédité peut renouveler le témoin de la route et de ses directions.

**Limite** · Découvrir un changement de liaison sans supposer que la commande associée hier agit encore sur le même relais.

### sic_chart_route

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/chart-route.ts#L349-L409) · C05 C13 · GMAP (60)

**Indice** · Plusieurs salles peuvent rendre la même vue. Une couleur disparaît de l’inventaire pendant le déplacement. **Attente** · La liaison de même couleur visible dans l’animation pourrait identifier la salle atteinte.

**Test** · Confronter chaque position plausible à la perte d’inventaire et aux images montrant une ouverture compatible. **Retour** · La liste est réduite par ce test uniquement si une position unique subsiste. Le simple crédit de niveau ne fixe pas l’arrivée invisible.

**Limite** · Retrouver la provenance de deux consommations de même couleur sur des liaisons différentes.

### sic_arrange_turn_posts

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/arrange-turn-posts.ts#L327-L439) · C05 C11 · MOTO (57)

**Indice** · Un mobile quitte son origine et des plots orientés peuvent être déplacés. **Attente** · Chaque plot doit dévier le trajet à la position prévue sans déplacer ses voisins.

**Test** · Sélectionner puis placer le plot avant de lancer le mobile. Distinguer le déplacement filmé du changement de la case de départ. **Retour** · Une pose vérifiée actualise les positions. Un agencement démenti est écarté. Le lancement crédité conserve le pas et la silhouette.

**Limite** · La sortie atteinte ne valide pas isolément chaque angle supposé.

### sic_follow_visible_rail_transfers

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/observed-rail-transfers.ts#L456-L542) · C05 C04 · GARE (40)

**Indice** · Des trains circulent entre des bras de transfert et des emplacements de charge. **Attente** · Déplacer un train sur le rail choisi doit transférer une charge et la laisser dans la position projetée.

**Test** · Cliquer le rail et contrôler ensemble les trains, les charges et les places occupées après stabilisation. **Retour** · La suite est conservée sur confirmation du tableau entier avec le témoin actif. Une divergence arrête cette stratégie au niveau courant.

**Limite** · Une occupation intermédiaire pendant une vague ne garantit pas une réception durable.

### sic_indicated_jump

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/indicated-jump.ts#L140-L279) · C05 C11 · AMZE (34)

**Indice** · Une flèche désigne une position portant elle-même une orientation. **Attente** · Le saut devrait déplacer le contour actif sur cette position et rendre pertinente la flèche suivante.

**Test** · Cliquer la destination et contrôler l’arrivée avant d’accepter un saut terminal aligné. **Retour** · Le départ et l’arrivée distincts justifient une référence nouvelle. Une orientation différente oblige à revoir le trajet.

**Limite** · Une flèche peut changer de sens à l’atterrissage.

### sic_program_origin

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/program-origin.ts#L252-L424) · C05 C11 · GLOB (12)

**Indice** · Une suite d’instructions surplombe un réseau de nœuds reliés à une cible. **Attente** · Depuis la bonne origine, les instructions devraient emprunter les liaisons prévues, avec une éventuelle répétition au nœud marqué.

**Test** · Poser le mobile, vérifier l’origine puis lancer et relever la position à chaque instruction active. **Retour** · Une pose manquée suspend le lancement. Les trajets ordinaires instruisent les sorties, les essais de redirection gardent les règles acquises.

**Limite** · Une même arrivée peut masquer plusieurs détours ou une instruction sans effet.

## C06 · Exclusivité

### sic_subset_experiment

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/subset-experiment.ts#L179-L211) · C06 C13 · DICO (71), LP85 (35)

**Indice** · Plusieurs sites sont candidats pour expliquer une réaction collective. **Attente** · Un site déterminant suffirait à séparer les réponses locales et globales.

**Test** · Interroger un sous-ensemble et relever quels sites répondent en premier. **Retour** · La réponse restreint les candidats. Si tous sont contredits, le groupe précédent reste disponible et une propagation partielle demeure ambiguë.

**Limite** · Il faut encore tester si plusieurs sites peuvent être décisifs ensemble.

### sic_port_pairing

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/port-pairing.ts#L387-L418) · C06 C07 · CN04 (222)

**Indice** · Des pièces disjointes portent des connecteurs révélés ou modifiés par sélection. **Attente** · Une translation ou une rotation peut réunir des connecteurs compatibles en paires sans déformer les pièces voisines.

**Test** · Essayer la commande locale puis comparer les formes, orientations et positions de toutes les pièces. **Retour** · Une modification géométrique vérifiée met à jour la pièce active. Plusieurs dispositions ex æquo laissent le déplacement exact indéterminé.

**Limite** · Un recouvrement visuellement compatible ne suffit pas à prouver le couplage de connecteurs masqués.

### sic_verify_matching_panel_configuration

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/panel-matching.ts#L461-L546) · C06 C08 · RSWP (110)

**Indice** · Plusieurs panneaux assignent des activités à des travailleurs avec des stocks par salle. **Attente** · Réserver une matière doit préparer la tâche du panneau sans épuiser les stocks nécessaires aux autres.

**Test** · Relire les réglages après réservation et les quantités après le tour commun. **Retour** · Une édition confirmée conserve sa preuve. Si un tour change la scène de façon imprévue, SIC tente de reconstruire l’état de l’atelier avant de renoncer.

**Limite** · Déterminer quelle réservation concurrente a échoué lorsque plusieurs stocks évoluent ensemble.

### sic_preserve_room_to_survive

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/observed-survival.ts#L269-L389) · C06 C12 · FITE (34)

**Indice** · Deux trajectoires mesurées empruntent un couloir et un compteur décroît. **Attente** · Une case libre entre les pièces devrait permettre d’avancer sans rencontre.

**Test** · Projeter les deux positions à chaque pas et vérifier séparément le compteur en espace ouvert. **Retour** · Les deux arrivées conformes permettent le second pas. Un écart coupe l’approche et les positions sont réobservées.

**Limite** · Un changement de rythme adverse peut rendre insuffisante la distance finale.

## C07 · Complémentarité

### sic_merge_to_meet_visible_demand

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/merge-for-demand.ts#L1066-L1115) · C07 C11 · SU15 (115)

**Indice** · Deux pièces compatibles se rapprochent sous une commande et une forme de sortie est attendue. **Attente** · La fusion exige la consommation des deux entrées et l’apparition du produit prévu.

**Test** · Provoquer le rapprochement puis distinguer les deux déplacements d’une vraie substitution de la paire par le produit. **Retour** · Un rapprochement peut confirmer le trajet. Il ne valide pas une fusion attendue sans recette observée, qui clôt alors l’essai en échec.

**Limite** · Établir la contribution de chaque entrée si un résultat identique apparaît avec une seule pièce.

## C08 · Dépendance

### sic_public_input_exploration

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/public-input-exploration.ts#L1250-L1265) · C08 C09 · CATR (64), COMB (8), CONN (29), DC22 (237), FITE (8), GLOB (58), GMAP (5), GORI (14), GRAV (48), LF52 (2), LS20 (1), ONDE (23), RECR (86), REGN (66), SELE (36), SEQN (4), SERI (33), SMLP (28), SPOR (12), SS01 (54), SS02 (546), SS03 (491), SS04 (432), SS05 (393), THER (21), TRCP (54), TRIA (4), UPST (28)

**Indice** · Un bouton apparaît sur le panneau après un contact ou n’a provoqué qu’une animation. **Attente** · Le bouton pourrait agir sur la zone accessible depuis la nouvelle configuration.

**Test** · Vérifier son identité visuelle et essayer la commande encore inédite dans cet état. **Retour** · La mémoire distingue les configurations essayées et les retours animés. Elle permet de retester lorsque la zone change.

**Limite** · L’apparition du bouton ne dit pas quel acteur en bénéficie.

### sic_recheck_directional_controls

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/recheck-directional-controls.ts#L160-L194) · C08 C11 · GLOB (2), REGN (2)

**Indice** · Les commandes directionnelles sont restées sans effet dans la configuration observée. **Attente** · Une autre entrée pourrait rendre les déplacements actifs.

**Test** · Essayer cette entrée puis réexaminer les directions disponibles et la zone concernée. **Retour** · Un changement fournit une référence d’activation et autorise une nouvelle série bornée d’essais.

**Limite** · Une variation de phase indépendante de l’entrée peut aussi débloquer le mouvement.

### sic_verify_remote_replay

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/replay-access.ts#L671-L688) · C08 C12 · G50T (295)

**Indice** · Un déplacement antérieur a décalé à distance un bloc qui gênait l’accès. **Attente** · Le décalage pourrait persister après le départ puis se reproduire au même instant dans un parcours rejoué.

**Test** · Quitter l’appui, enregistrer le parcours, revenir à l’état initial puis contrôler le bloc au pas enregistré. **Retour** · Les événements de préparation sont conservés et confrontés au rejeu. Une activation brève dépend aussi des images intermédiaires.

**Limite** · Un effet synchronisé avec le trajet peut dépendre du pas écoulé ou de la présence sur une case.

### sic_verify_reactive_motion

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/reactive-target.ts#L779-L811) · C08 C11 C12 · FUIT (190)

**Indice** · Un autre mobile change de position au fil des gestes de l’acteur. **Attente** · Le mouvement choisi pourrait déclencher une fuite, une poursuite ou une capture au contact.

**Test** · Prédire le couple de positions après le pas et, au contact, vérifier si la population diminue. **Retour** · Une réaction hors des positions admissibles provoque un nouveau calcul. La branche de capture vérifie aussi l’arrivée de l’acteur sur la cible.

**Limite** · Une disparition dans un groupe de mobiles indiscernables ne garantit pas l’identité de la cible capturée.

### sic_reception_access

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/reception-access.ts#L457-L469) · C08 C10 C12 · FOGW (173)

**Indice** · Une demande reste affichée quand la pièce arrive sur un support de réception. **Attente** · Un tour supplémentaire sur le support pourrait faire évoluer l’indicateur de demande.

**Test** · Maintenir la position puis vérifier la case occupée, le changement d’indicateur et un éventuel retour au départ. **Retour** · Le contrôle immédiat juge la position. L’enregistrement séparé fait progresser la séquence des demandes et peut réinitialiser l’activation.

**Limite** · Une immobilité confirmée ne suffit pas à créditer le service. Un délai autonome peut produire le même changement.

### sic_transport_contact

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/transport-contact.ts#L314-L349) · C08 C14 · SKBN (107)

**Indice** · L’acteur, les pièces mobiles et les sites à occuper sont distingués sur une géométrie mesurée. **Attente** · Chaque déplacement ou poussée doit produire une occupation conjointe précise sur la même géométrie.

**Test** · Comparer la position de l’acteur et l’ensemble des positions mobiles après chaque commande, puis chercher la dernière occupation dans l’animation. **Retour** · Une occupation différente arrête la série. Au passage de niveau, l’apparence peut être retenue avec les références de poussée et de commande.

**Limite** · Réidentifier deux objets qui échangent leurs places sans changer l’ensemble des positions occupées.

### sic_intervene_on_observed_route

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/observed-route-intervention.ts#L767-L814) · C08 C12 · ESCT (101)

**Indice** · Les positions d’un porteur, d’un mobile et des obstacles évoluent pendant une intervention sur l’itinéraire. **Attente** · Une ouverture prévue doit être encore disponible quand l’acteur arrive pour intervenir.

**Test** · Reconstituer la scène après chaque mouvement et vérifier si l’ouverture peut encore attendre le prochain pas. **Retour** · Une interaction masquée par le mobile peut rester indécidable. Un retour non confirmé ou une occasion disparue empêche de poursuivre la série.

**Limite** · Récupérer une trajectoire occultée sans confondre perte de visibilité et disparition d’une possibilité.

### sic_verify_removable_support

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/excavate-descent.ts#L164-L320) · C08 C11 · BP35 (63)

**Indice** · Une tuile bloque la descente et une réserve peut diminuer même si le terrain ne change pas. **Attente** · Retirer le support devrait ouvrir la colonne ou déplacer la vue pendant la chute.

**Test** · Cliquer sur le bloc et distinguer disparition du motif, changement étendu de terrain et simple débit de réserve. **Retour** · Les preuves de retrait et de déplacement latéral sont conservées séparément. Un geste refusé est indexé par sa signature et coupe la série.

**Limite** · Départager une tuile détruite d’un changement de caméra qui la fait seulement sortir du champ.

### sic_verify_compartment_growth

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/compartment-growth.ts#L736-L840) · C08 C12 · UPST (41)

**Indice** · Des passages relient des compartiments avec ressources, pièces de tailles distinctes et réserve de tours. **Attente** · Ouvrir à distance peut laisser croître une pièce avant la rencontre avec la référence.

**Test** · Basculer une porte en préservant les connexions requises et relever tour dépensé, ressources et taille. **Retour** · SIC distingue porte actionnée, ressource consommée et croissance constatée. Seule une préparation vérifiée est poursuivie.

**Limite** · L’accès à une même pièce ne suffit pas à identifier qui a consommé la ressource.

### sic_ordered_replenishment

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/ordered-replenishment.ts#L94-L269) · C08 C10 · RECR (38)

**Indice** · Deux files ordonnées, une légende et un quota de recrutement précèdent plusieurs rencontres. **Attente** · Ajouter un type précis en queue devrait préserver l’ordre nécessaire aux rencontres suivantes.

**Test** · Recruter lorsque les meilleures suites concordent puis comparer ordre, quota et survivants à chaque étape. **Retour** · La rencontre confirmée laisse une référence de réemploi. Une configuration discordante ou illisible arrête la projection.

**Limite** · Le seul nombre de survivants ne discrimine pas deux files de composition différente.

### sic_outline_service

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/outline-service.ts#L207-L343) · C08 C05 · ESCT (16)

**Indice** · Un contour mobile s’insère dans un cadre et un corps marqué possède une contrepartie. **Attente** · L’ajustement devrait permettre l’ouverture, puis la jonction rendre pertinente la commande déjà testée.

**Test** · Tester la commande dans le cadre, conduire le corps sur sa marque et vérifier le contact une fois les silhouettes jointes. **Retour** · Ouverture et arrivée sont enregistrées séparément. Leur présence avec un crédit peut alimenter l’apprentissage du trajet.

**Limite** · Une seule composante visible peut résulter d’un recouvrement sans interaction.

### sic_verify_measured_point_access

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/point-reach.ts#L131-L241) · C08 C10 · SU15 (7)

**Indice** · Un carré, un cadre cible et une réserve visible permettent de comparer portée et coût. **Attente** · Un point à portée doit accueillir exactement le centre du carré pour le coût mesuré.

**Test** · Cliquer un point candidat puis mesurer indépendamment position finale et diminution de la barre. **Retour** · Une arrivée étend la portée connue. SIC retient les coûts positifs et mémorise les refus depuis leur origine.

**Limite** · Un refus payé ne sépare pas distance excessive, obstacle et défaut de suivi.

## C09 · Utilité fonctionnelle

### sic_material_assembly

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/material-assembly.ts#L511-L559) · C09 C04 · LIFE (139)

**Indice** · Une marque candidate jouxte des cadres cibles et ressemble à une source de matière. **Attente** · Son activation devrait produire deux pièces marquées tout en laissant les cadres en place.

**Test** · Cliquer sur la marque et rechercher les deux porteuses autour d’elle. **Retour** · Si la paire apparaît, la source utilisée quitte la liste et la construction peut reprendre. Sinon le test de cette source reste sans confirmation.

**Limite** · Séparer une source renouvelable d’un distributeur utilisable une seule fois.

### sic_move_masked_pieces

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/move-masked-pieces.ts#L279-L339) · C09 C11 C13 · KLOT (100)

**Indice** · Un contour rigide correspond à une ouverture, mais une sélection ne dit pas encore quelle pièce bougera. **Attente** · La commande de direction doit produire une configuration compatible avec au moins un modèle de contrôle de la pièce choisie.

**Test** · Après la sélection, envoyer une direction puis comparer toutes les poses observées aux variantes. **Retour** · La sélection seule reçoit un statut indéterminé. Le mouvement filtre les modèles et une scène devenue illisible vide la route et les modèles actifs.

**Limite** · Séparer l’échec de sélection d’un obstacle commun à tous les modèles de déplacement.

### sic_verify_capture_route

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/invited-capture.ts#L528-L556) · C09 C11 · DAME (65)

**Indice** · Une sélection peut faire apparaître des destinations accessibles de l’autre côté d’une pièce. **Attente** · Sélectionner doit conserver les positions. Sauter doit déplacer la pièce choisie et faire disparaître celle qui a été franchie.

**Test** · Comparer les invitations et les pièces fixes après la sélection, puis vérifier ensemble l’arrivée et la disparition au saut. **Retour** · L’absence de destination ou d’effet mesuré coupe le trajet. Les sauts déjà appris peuvent être retenus après crédit avec le pas de grille et le masque.

**Limite** · Écarter l’hypothèse d’une simple occultation lorsque la pièce franchie disparaît un instant.

### sic_probe_control_grid

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/contrast-controls.ts#L63-L186) · C09 C13 · TICT (1)

**Indice** · Au moins trois rangées alignées de cases uniformes ne révèlent pas laquelle commande les autres. **Attente** · La première rangée pourrait agir sur les suivantes malgré leur aspect identique.

**Test** · Tester une case dans la rangée supérieure et compter les réactions hors de cette rangée. **Retour** · Le premier essai fixe les groupes et les cases tentées. La mesure distingue modification locale et réaction distante pour la comparaison ultérieure.

**Limite** · La priorité donnée au haut de la grille demeure une convention à tester après permutation.

### sic_trial_repeated_linear_controls

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/trial-repeated-linear-controls.ts#L50-L141) · C09 C11 · CATR (1)

**Indice** · Des traits de même longueur se répètent dans une interface cliquable. **Attente** · Un trait peut changer l’interface et un trajet déjà mesuré devrait ramener vers un essai encore inédit.

**Test** · Cliquer un trait non testé ou reprendre une transition connue, puis comparer son état de destination. **Retour** · Le premier essai ouvert enrichit le graphe des transitions. Une destination connue différente contredit la prévision de retour.

**Limite** · La répétition graphique ne permet pas de conclure que tous les traits ont le même rôle.

## C10 · Progression

### sic_verify_marked_lattice

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/marked-lattice.ts#L326-L340) · C10 C12 · SIGN (271)

**Indice** · Un repère mobile suit un trajet récurrent près d’un curseur et d’un compteur. **Attente** · Un rendez-vous au bon tour pourrait remplir une case du compteur ou seulement préparer la prise.

**Test** · Attendre ou presser au contact puis relever la position suivante, l’indicateur de préparation et le compteur. **Retour** · Le retour distingue acquisition, préparation et contact sans effet concluant. Le cycle se consolide sur deux parcours ordonnés successifs.

**Limite** · Une période régulière observée ne prévoit pas ses éventuels changements après acquisition.

### sic_verify_frame_contact

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/seated-contact.ts#L475-L512) · C10 C14 · SWCH (198)

**Indice** · La pièce paraît jointe au cadre mais le niveau reste actif. **Attente** · Le contact visible peut n’être qu’une étape avant une nouvelle poussée vers l’intérieur.

**Test** · Conserver l’image du contact et essayer une fois la direction d’entrée. **Retour** · Le contact arrête la marche. La progression suivante peut être reliée à cette image, même si le dernier déplacement reste invisible.

**Limite** · La progression à ce tour ne départage pas une poussée nécessaire et une validation différée.

### sic_follow_observed_compartment_readiness

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/marked-compartment-flow.ts#L528-L595) · C10 C12 · SPOR (103)

**Indice** · Un compartiment marqué peut recevoir de la matière pendant qu’une autre chambre évolue en aval. **Attente** · Une entrée peut faire progresser simultanément le traitement en aval, ou laisser le traitement en attente.

**Test** · Mesurer la chambre visée et la région aval au même retour puis vérifier séparément la libération d’une sortie. **Retour** · Le suivi distingue source utilisée, traitement en attente, nombre d’attentes et livraison confirmée. L’origine du mélange conservée à part est diagnostique.

**Limite** · Départager une progression spontanée et une progression causée par la nouvelle entrée.

### sic_cover_visible_configurations

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/visible-configuration-coverage.ts#L297-L336) · C10 C12 · COMB (82)

**Indice** · Un catalogue affiche les configurations de plusieurs facteurs et les cartes restant à visiter. **Attente** · Changer un facteur doit mener à la configuration annoncée et inscrire la visite correspondante.

**Test** · Appliquer le réglage puis relire le catalogue et les bordures de visite. **Retour** · Le retour alimente l’observation publique. Une configuration ou une visite non vérifiable suspend cette stratégie pour le niveau.

**Limite** · Départager une visite enregistrée durablement d’un simple surlignage de la configuration courante.

### sic_highlighted_route

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/highlighted-route.ts#L594-L622) · C10 C12 · CAVA (81)

**Indice** · Un saut sur une case mise en évidence peut commuter les portes et consommer un appui marqué. **Attente** · La position d’arrivée, le groupe ouvert et les marques restantes doivent concorder ensemble.

**Test** · Comparer la position, la phase et les décalages des prochains sauts puis contrôler le support quitté. **Retour** · La réapparition d’une marque consommée invalide le retour de collecte. Une combinaison incompatible interrompt la route malgré une position correcte.

**Limite** · Isoler le changement de phase si la même arrivée produit tantôt une porte ouverte, tantôt une porte fermée.

### sic_compose_visible_reductions

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/visible-reduction.ts#L108-L219) · C10 C14 · LF52 (8)

**Indice** · Une pièce peut en franchir une autre vers une case libre. **Attente** · Chaque saut devrait retirer la pièce franchie et laisser un chemin vers une pièce unique.

**Test** · Sélectionner puis sauter en contrôlant ensemble le départ, la case franchie et l’arrivée. **Retour** · Une sélection ne réduit pas le groupe. La réduction conforme permet de poursuivre, un écart fait rejeter cette entrée.

**Limite** · Le dernier saut observé ne démontre pas que toute réduction locale mène au but.

## C11 · Cohérence causale

### sic_compose_observed_actuator_effects

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/observed-actuator-arrangement.ts#L343-L389) · C11 C13 · TRIA (104)

**Indice** · Une pièce et le repère d’un actionneur disposent chacun d’une position sur une grille. **Attente** · Un déplacement de commande devrait induire un gain reproductible sur l’axe mesuré pour cette paire pièce–commande.

**Test** · Déplacer le repère, mesurer le déplacement relatif de la pièce sélectionnée et ramener le résultat à la taille de la grille. **Retour** · Un essai concluant fixe le coefficient de cet axe avec sa preuve. Un placement démenti retire les gains de cette association et mémorise le rejet.

**Limite** · Conserver le gain de l’axe non contredit si une seule composante du déplacement change.

### sic_reorient_observed_coupled_pair

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/observed-pole-pair.ts#L446-L542) · C11 C04 · POLA (38)

**Indice** · Deux pièces orientées réagissent à la rotation de l’une et une position est marquée. **Attente** · Modifier les faces en regard devrait entraîner le déplacement conjoint prévu après une rotation initiale sans déplacement.

**Test** · Tourner la pièce choisie et distinguer dans les images orientation, passage sur la marque et position finale. **Retour** · Les quarts de tour lus alimentent le modèle. La suite couplée exige une projection conforme. Une tentative contredite est écartée.

**Limite** · Un passage transitoire peut suffire au crédit sans établir un maintien sur la marque.

### sic_display_coupling

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/display-coupling.ts#L293-L432) · C11 C01 · LOGI (30)

**Indice** · Une rangée de commutateurs est proche d’indicateurs distants dont une valeur est minoritaire. **Attente** · Basculer un commutateur devrait changer son état et celui d’au moins un indicateur distant.

**Test** · Actionner le contrôle aligné puis comparer les deux rangées pour séparer effet local et couplage. **Retour** · SIC conserve le premier couplage, classe les clics inertes et ne garde l’espacement que si le seul contrôle modifié est celui visé.

**Limite** · Un effet conjoint ne suffit pas à isoler la contribution de chaque interrupteur.

### sic_compare_available_controls

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/compare-available-controls.ts#L45-L125) · C11 C13 · REGN (9)

**Indice** · Deux directions sont disponibles et une translation diagonale distincte peut être observée. **Attente** · L’autre commande pourrait ramener la même silhouette au point de départ.

**Test** · Essayer une première direction sans effet connu puis l’autre après une seule translation diagonale lisible. **Retour** · SIC compare couleur et extrémités inversées puis clôt la comparaison pour le niveau. Hors crédit le verdict immédiat reste ouvert.

**Limite** · Une inversion ponctuelle ne garantit pas la réversibilité dans une autre configuration.

### sic_contrast_controls

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/contrast-controls.ts#L85-L186) · C11 C13 · TICT (2)

**Indice** · Le clic précédent a modifié la case visée dans une rangée de contrôles présumés. **Attente** · Une autre case encore intacte devrait provoquer un nombre vérifiable de changements dans les rangées distantes.

**Test** · Choisir une case non essayée et confronter les changements distants au minimum annoncé par le programme. **Retour** · La comparaison distingue effet distant confirmé, insuffisant ou illisible. Les sites déjà essayés restent enregistrés.

**Limite** · Le même nombre de changements peut correspondre à des ensembles de récepteurs différents.

## C12 · Cohérence temporelle

### sic_lit_route

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/lit-route.ts#L344-L398) · C12 C13 · EVAS (86)

**Indice** · La lumière et les patrouilles traversent des cases jusque-là sûres et leur phase peut être mesurée. **Attente** · Une arrivée doit coïncider avec la phase prévue de la patrouille pour valider le déplacement minuté.

**Test** · Attendre sur une case et échantillonner l’exposition au fil des images, puis vérifier position et phase après le mouvement. **Retour** · Une phase incompatible invalide le pas minuté. Une observation interrompue mémorise les sites en échec et les cases exposées pour rechercher un autre refuge.

**Limite** · Distinguer une boucle régulière d’un mouvement qui réagit à la trajectoire de l’acteur.

### sic_verify_shared_arrival_configuration

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/shared-arrival.ts#L181-L319) · C12 C14 · SMLP (31)

**Indice** · Des parcours de longueurs distinctes convergent vers un récepteur et certaines portes changent d’état. **Attente** · La rencontre exige des temps d’arrivée compatibles malgré les délais du parcours.

**Test** · Modifier la route ou une porte, vérifier le changement local puis lancer et comparer les approches image par image. **Retour** · Les arrivées servent à estimer les délais. Après crédit, les délais documentés peuvent être transférés.

**Limite** · Égalité des longueurs et simultanéité divergent dès qu’une porte impose une attente.

### sic_verify_periodic_profile_alignment

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/periodic-profile-alignment.ts#L410-L524) · C12 C11 · ONDE (21)

**Indice** · Des profils périodiques partagent des commandes et alimentent plusieurs jauges marquées. **Attente** · Un même décalage des profils devrait reproduire les variations conjointes des jauges.

**Test** · Déplacer un profil ou tester un bouton commun et comparer décalages, sélection et valeurs lues. **Retour** · Le premier vecteur de décalage est retenu. La commande inverse reçoit sa propre preuve. Une projection invalide arrête le plan.

**Limite** · Des phases séparées d’une période peuvent donner des mesures indiscernables.

## C13 · Cohérence informationnelle

### sic_learn_scope_effects

[Code](https://github.com/yannick-fontan-1981/sra-playground/blob/e11361eafc109901e2beeaf1a0eb017d51dd500e/src/sic/learn-scope-effects.ts#L119-L219) · C13 C06 · LP85 (35)

**Indice** · Un sous-ensemble réagit en premier, puis la réaction reste locale ou gagne toute la grille. **Attente** · Un seul membre expliquerait la propagation globale lorsque le groupe testé le contient.

**Test** · Tester un groupe qui réduit le pire effectif restant et suivre la propagation dès les premières trames. **Retour** · En cas de propagation, SIC garde les membres testés. Sinon il garde leur complément si la réponse locale est lisible. Un ensemble vide réfute le modèle.

**Limite** · Plusieurs déclencheurs ou une propagation retardée invalideraient cette élimination.
