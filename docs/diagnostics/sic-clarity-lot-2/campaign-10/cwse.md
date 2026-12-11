# CWSE · Contrôler les couleurs et le bilan

Lecture de CWSE L4 A50–53, puis L5 A112–115 dans le reçu 16460240699, source native bdb3c184. Comparaison des trois champs à C9, corpus 924d378a6bad66c06ddc407e73572605c764670e07ff4a42c8050c78101ccf13. Les propositions portent uniquement sur les quatre Check A51, A52, A113 et A114. Why et Observed, notamment les deux Why C8 et les quatre Observed C9, sont conservés.

Le Check C9 répète une phrase par déplacement et une autre par recoloration. En cas de réoccupation, ce découpage suit les identités du modèle plutôt que les couleurs que le lecteur doit contrôler sur l’écran. La nouvelle lecture donne le curseur, le rayon, chaque couleur attendue à sa case, la couleur encore exigée par les récepteurs non satisfaits, les sites à libérer et le bilan des correspondances. Les clauses source et les faits capturés restent identiques. Leur reconstruction exacte par receptionClarityChoice est obligatoire, avant toute proposition de texte.

## Lecture action par action

- A51. Après le réglage A50, Left garde le curseur en (2, 4), rayon à droite. Le vert est attendu en (6, 4), le cyan en (7, 4), (8, 4) et (10, 8). Seul (8, 4) gagne une correspondance. Le récepteur en (7, 4) exige encore du violet. Les anciennes occupations en (5, 4) et (9, 8) doivent disparaître. Bilan prévu : un sur six. Le Check passe de 90 à 67 mots.
- A52. Right place le curseur en (3, 4). Le vert en (7, 4) ne répond toujours pas au violet requis. Le cyan en (8, 4) conserve une correspondance, celui en (9, 4) en gagne une. Le cyan en (11, 8) ne répond pas au rouge requis. Les anciennes cases (6, 4) et (10, 8) se libèrent. Bilan : deux sur six. 92 à 72 mots. A53 cible ensuite la recoloration du vert : ce résultat ultérieur n’entre pas dans le Check A52.
- A113. A112 laisse quatre récepteurs satisfaits. Left prévoit le curseur en (13, 8), rayon vers le haut. Le violet en (13, 4) perd la correspondance verte ; le cyan en (10, 8) la compense. Le cyan en (11, 8) ne remplace pas le violet requis, tandis que le violet occupe (12, 8). Aucune pièce ne doit rester en (13, 8), où arrive le curseur. Les trois autres correspondances sont conservées : quatre sur huit. 124 à 71 mots. Le gain et la perte restent identifiables malgré le total inchangé.
- A114. Le clic garde le curseur, oriente le rayon à gauche et prévoit du cyan en (7, 4) et (9, 8), deux gains. Le cyan en (10, 8) préserve la correspondance existante : il ne fournit pas un troisième gain. Le vert en (11, 8) exige encore du violet. Les trois correspondances hors des sites changés restent requises. Bilan : six sur huit. 102 à 79 mots. La recoloration attendue par A115 ne justifie pas par avance ce Check.

Coordonnées ci-dessus : colonne puis ligne publiques. Les quatre textes passent de 408 à 289 mots, soit 119 mots retirés. La longueur ne décide pas de leur admission : chaque remplacement exige sa nouvelle signature et son avis individuel. A50, A53, A112 et A115 restent hors de cette grammaire, car leurs relations de sites ne présentent pas la réoccupation vérifiée.

Le lecteur n’accepte que les prédictions dont gains, pertes, arrivées et recolorations, recomptés par site, égalent les ensembles capturés. Il ne reçoit ni le résultat, ni une grille future. Il refuse les ambiguïtés, les décomptes contradictoires, les preuves détachées et les couleurs sans palette. Aucun identifiant de jeu, numéro de niveau, geste ou coordonnée fixe n’intervient dans la production.

## Témoins préservés

BP35 A5, A6, A28 et A47 conservent les quatre Observed C9. A5 distingue l’ouverture et le franchissement de l’animation, le retour du centre à l’écran et le décalage des voisins. Les autres trois textes conservent les centres publics et la réflexion du motif, sans les confondre avec le coin de la fenêtre native.

SS07 A347, A367 et A368 conservent leurs neuf textes. A347 ne certifie toujours pas l’identité de la charge. A367 distingue le passage nouvellement ouvert des trois passages déjà ouverts. A368 décrit uniquement le retour visible après relâchement ; il n’établit aucune loi de maintien permanent. Cette modification de Check n’intervient ni dans ces grammaires ni dans le rendu de leurs huit canevas supplémentaires.

[Lecture détaillée](checks/cwse.json), [reproduction](checks/cwse.mjs), [sélection](readings-cwse.json), [tests](balance.test.mjs). Les cinq tests locaux passent, avec deux transformations de positions et couleurs et des contre-épreuves de preuve absente ou contradictoire. La qualification complète, les signatures et le navigateur restent du ressort du bilan de campagne.
