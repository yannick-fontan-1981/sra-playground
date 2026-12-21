# GSA · AN9 à AN56 · Reprise

Branche feat/gsa-world-models. Ne pas fusionner ni déployer. Lire AGENTS.md. Reprendre le dernier SHA distant dans une copie propre, préserver les travaux étrangers. Les preuves AN8 sont archivées dans ce dossier. Les lecteurs et opérations sont réutilisables, aucune commande de SIC ne doit entrer dans la décision autonome. Aucune sélection par nom de jeu ou de niveau.

## A · AN9 à AN12

[Diagnostic calculé](AN8-audit.json) sur les 137 parties autonomes et les références I16b. Sur 126 arrêts, 85 uniquement en exploration, 26 avec retour à l'exploration sans réfutation, 15 avec réfutation. 104 premiers écarts avec un parcours gagnant au même état. Une divergence ne prouve pas qu'un geste est fatal. Les autres écarts restent indéterminés. Les 443 lignes rattachent les étiquettes d'opérations aux niveaux et aux retours. 20 sélectionnées, 17 sur une commande terminale. Les 423 autres restent sans mobilisation attestée par ce canal. Les étiquettes ne prouvent ni l'appel direct du module ni sa nécessité. Les 57 modules sont ceux de la bibliothèque I3B.

Reconstruction depuis la racine sous Node 24, lab désigne ce répertoire. Décompresser I16b-native.br et AN8-native.br via i1-evidence.mjs unpack dans deux dossiers. Exécuter an-audit.mjs avec dans l'ordre ces dossiers, le répertoire de rapport et AN8.

Priorité révisée aux situations sans proposition. B/C · AN13–26 apprendre les représentations et transferts sur les transitions observées en excluant la famille cible. D/E · AN27–40 induction, concurrence, simulation et pertinence des plans. F/G · AN41–51 composition et distillation. H · AN52–56 sélection, redondance, validation et bilan. Rejouer les 137 jeux par variante sur Actions, distinguer gain de couverture, gain du moteur et gain propre au transfert.

## B et C · AN13 à AN26

Réemploi des lecteurs de rôles, supports et paires. Extraire via an-mine.mjs depuis le dossier I16b décompressé vers src/gsa/covariance.json. Pour borner le coût, seuls les jeux avec au moins huit interventions de la famille de vérification des mouvements couplés sont inspectés. Seuls les états publics des niveaux gagnés et les transitions non terminales rejouées à hachage identique sont admis. 187 transitions concordantes regroupées en 20 témoins de CN04 et M0R0. La projection d'un axe inconnu demande l'unanimité des modèles compatibles après exclusion de la famille. Un mouvement contraire suspend la projection. Les motifs de translation et les supports géométriques sont encore fournis par les lecteurs.

La relation de traction observée dans une autre famille peut autoriser un second modèle d'un rôle après échec de la recherche initiale. Un acteur, son appui et la charge changent de noms. Le contact simulé doit vérifier les rôles projetés et son effet doit être testé dans la partie. Un échec de recherche bornée ne prouve pas l'absence de solution. La recherche à positions de contact, le calcul d'affectation et le retour aux positions de poussée sont communs aux deux nouveaux bras. Ces opérations anticipent D/E. Le bras local reste limité au modèle principal, le gain inclut donc l'accès au modèle rival. Prévoir une ablation supplémentaire avec génération locale du rival.

### Mesure AN26

[Campagne 50728028523](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50728028523) sur 65bca598a. [Résultats](AN26.json) · [Matrice](AN26-audit.json). 105 → 107 → 110 victoires, zéro perte. DIM2 L2 et DIM6 L1 sont gagnés localement. Le transfert ouvre DIM5 L1 et DIM6 L2, puis donne accès à DIM6 L3. Deux tests directs de traction confirmés et quatre préparations. Aucun ticket de covariance à ce stade. Le signal de l'observateur était en pixels et les axiomes en cases. Corriger les unités et donner au témoin le droit d'essayer les deux hypothèses avant de conclure. Reprise avec an-night-review.mjs, dossier des reçus décompressés, dossier de rapport, identifiant AN26 puis SHA complet du code testé. Le champ proofs et les colonnes projections comptent les anciennes projections AN8. Les nouvelles sont dans decisions. Les étiquettes "analogAdded" comparent le bras actif au bras local, sans attribution automatique.
