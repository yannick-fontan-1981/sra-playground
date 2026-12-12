# Intégrer les avis de la quatrième campagne

Le lecteur de la PR #319 conserve le dernier mot sur la correspondance entre un reçu et son texte. Les avis portent sur un champ précis. Les critères du solveur, les limites d’action et les règles de couleur restent inchangés. L’import conserve les autres lots, notamment SS01 et SS05 issus de la PR #320.

## Reproduire les contrôles

1. Le [workflow de contrôle](../../../../../.github/workflows/sic-lot2-fourth-release.yml) relit les deux générations d’archives avec leurs empreintes. [Le comparateur](../compare.mjs) emploie la grammaire de `59d8700b` pour la première et celle de la branche pour la seconde. Il examine chaque commande, son image avant, son image après, ses animations et la chronologie des preuves. Les trois textes et la signature figurent dans `reviewed.json` dans l’artefact du navigateur. Les variantes non retenues figurent dans `candidates.json`.
2. [Le catalogue](catalogue.json) contient les empreintes des textes comparés, la source du reçu, les références de décision et du retour et les preuves citées. [Les décisions](../admissions.json) lient ces enregistrements au texte exact. Pour une phrase déjà blanche, `renewals` exige l’ancien et le nouveau certificat. Seul un avis explicite peut aussi changer son texte.
3. Dans le rapprochement des lots, appliquer `withFourthCampaign(readFieldReviews())` depuis [l’adaptateur](import-reviews.mjs) pour assembler les avis successifs. Alimenter le projecteur commun avec ces enregistrements. Appeler ensuite `checkLotTwoProjection(catalogue, {proof, summaries})` sur les preuves recalculées. Le branchement est optionnel et reste à faire dans la campagne commune. Le lancer sur les résultats natifs du code combiné avant d’intégrer les signatures.
4. Comparer à nouveau les 22 lignes de [l’index](../review-index.json). Une modification commune du certificat sans changement de texte demande un renouvellement vérifié. Une nouvelle phrase ou une preuve absente demande une autre lecture.

## Points à rapprocher

| Source | Preuve nécessaire | Cas qui doit échouer |
|---|---|---|
| Décisions de relais et observations de paires | Même acteur pendant l’approche, deux bras de même longueur, positions des deux pièces sur la même trame | Un transfert ultérieur du partenaire, une porte masquée ou une frontière officielle seule |
| Couplage, gravité et transport | Prévision avant commande puis positions et silhouettes mesurées | Proximité confondue avec un déplacement, contact différé déjà déclaré atteint |
| Navigation, réception et séquences | Décompte des extrémités et des cases exposées, preuve du retour ou trame de fin | Déduire un effet de la seule victoire ou du plateau suivant |
| Essais, ordre, révision et contrôles | Comparaison réellement disponible, compte des cadres, coûts et priorités conservés | Modifier le résultat d’un départage par arrondi ou présenter un premier essai comme une loi |

Les tests de ce dossier vérifient aussi le refus d’un autre retour et l’absence de perte lors d’un remplacement. [La lecture des positions](check-framed-centres.mjs) et [les contrôles des interactions](recheck-interactions.mjs) utilisent les images publiques indépendamment du texte choisi. Au rapprochement, contrôler aussi les usages des mêmes critères hors du lot, en particulier les essais de commandes et le rendu des relais.
