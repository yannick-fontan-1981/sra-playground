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

## D et E · AN27 à AN40

Les deux bras expérimentaux peuvent maintenant générer localement des modèles de traction concurrents, recalculer les obligations de passage et comparer les plans par simulation. Le bras actif peut aussi départager des modèles sur une projection inter-familles. La procédure de décision considère le coût, les exigences satisfaites et les conséquences simulées du retrait de la première intention à suite inchangée. Le score conditionnel ne prédit pas la réaction à une commande mal calibrée. Le moteur de cohérences interroge ses 28 règles sur les faits fournis. L'absence de prémisses ne vaut pas réfutation. L'inférence d'objectifs est restreinte aux rôles et sites déjà identifiés.

Dans les scènes couplées, la conservation des deux empreintes au contact exige tous les pixels projetés et la libération des anciens sites. Les cases mixtes adjacentes au sol sont traitées comme incertaines. La recherche privilégie un trajet qui évite de supposer qu'une zone inconnue arrêtera sans danger une pièce. Les partitions infirmées et les discordances invalident les conclusions. La projection apprise utilise des axes normalisés par le pas et deux acteurs effectivement suivis. AN26 n'avait aucun ticket de ce type. Le contrôle de retrait plus fort retrouve déjà les crédits de DIM5 et DIM6 sur les sondes locales sans le nouveau transfert. Ne pas les présenter comme des victoires nécessairement dues à l'analogie.

### Mesure AN40

[Campagne 50729131630](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50729131630) sur f2a8ff178. [Résultats](AN40.json). 105 → 111 → 111, M0R0 L2 ajouté, aucune perte face à AN26. Aucun changement de commande dû au nouveau transfert sur les 137 jeux. La traction prouvée sur deux contacts ne procure plus de gain face au témoin capable de générer le même rival. Les 270 scores d'omission des rôles sont associés à C14, C21, C28, C10 et C27. Aucun arbitrage entre deux plans achevés n'a été observé. Aucune preuve d'utilité causale du classement à ce stade. Suite prioritaire aux 85 échecs entièrement exploratoires.

## F et G · AN41 à AN51

[Inventaire](AN51-inventory.json) des 121 identifiants intervenant dans au moins un niveau gagné du mixte. Ce compteur n'établit pas leur nécessité. an-distill.mjs combine les tickets par niveau, réduit 74 épisodes de 19 groupes à des statistiques de transition entre trois usages d'un contrôle anonyme, nouveau, répété ou repris. Les positions et les commandes ne sont pas transférées. Le pilote actif filtre les groupes avant agrégation, normalise chaque groupe et ne départage que des choix déjà équivalents pour le moteur local.

Une même recherche sur produit fini propose des expériences de couverture de configurations et des interventions sur les entrées d'un réseau de portes. Les cycles possibles, le couplage de plusieurs indicateurs, la composition de leurs bascules et le maintien des formes après changement d'échelle sont testés en jeu. Les capteurs de géométrie et l'estimation de l'activation viennent de modules communs. Les stratégies de couverture et d'évaluation sont encore programmées. La distillation reste partielle. J01 est désormais marqué seulement en présence du score par omission.


### Mesure AN51

[Campagne 50729958391](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50729958391) sur 95d502d77. [Résultats](AN51.json). 105 → 123 → 123. Les douze gains sur AN40 concernent les six niveaux de COMB et les six de LOGI. Le vote de procédure départage 38 égalités dont 23 modifient le premier choix local. Dans les parcours complets la première divergence est au geste 3 de COMB L2 et au geste 4 de LOGI L3. Le témoin est plus efficace sur ces jeux, respectivement 85 contre 96 gestes et 98 contre 100. Les 13 gestes supplémentaires sans gain de niveau écartent cette préférence comme amélioration démontrée. La garder sous ablation et tester un critère de coût. Les deux bras conservent encore les projections AN8.

## H · AN52 à AN56

Les silences de l'environnement et les prévisions explicitement infirmées sont distingués. Une réfutation réduit la priorité de la règle concernée. Un nouvel essai sur une forme répétée demande au moins quatre gestes sans effet, une réfutation et l'absence d'un spécialiste choisi. Une relaxation rétrograde teste l'affectation des charges à des buts distincts avant un essai de poussée. Si elle échoue ou si la recherche ne produit aucun trajet, une autre recherche regroupe appui et poussée dans une seule transition en comptabilisant chaque geste. Le quatrième bras préfère cette recherche et, sur les configurations, favorise les possibilités à faible nombre de sorties inédites en cas d'égalité.

Qualification AN56 en quatre bras à graines et budgets identiques. base réexécute AN8. observe utilise AN56 en retirant les projections AN8, la covariance et les préférences apprises AN. Les lecteurs, les modèles concurrents locaux et le mécanisme exploratoire GSA antérieur sont conservés. active les rétablit. off désigne le quatrième bras autonome à priorité alternative avec transferts actifs. Le bilan doit compter les parcours distincts seulement si les deux départs de niveau coïncident et si les deux crédits sont présents. Le moteur SIC reste exclu dans les quatre bras.
