# M01 — Audit et protocole avant mesure

Base GSA 084465e, branche isolée feat/gsa-meta-principles. HID-13 intégré à cette base, branche HID indépendante b44d502 non fusionnée. Références publiées et non rejouées ici. HID-13 rapporte 30 jeux sur 137 et 259 niveaux, U198p 57 jeux et 424 niveaux avec cadre, 49 et 376 sans. U207 interdit d’additionner ces retraits conditionnels. U204e signale une solution de remplacement selon les axes dans LP85. Une réussite ne prouve donc pas l’usage du mécanisme attendu.

## Cartographie de la décision

Inventaire Git de src/gsa, 502 fichiers à la racine et 253 dans factors. Audit transversal des chemins ci-dessous, sans certification individuelle des 755 fichiers. Les chemins courts partent de src/gsa. Chaque ligne sépare la connaissance conçue, sa forme manipulée, son effet et ce qui reste hors de portée.

|Mécanisme et source|Choix du concepteur et représentation|Mobilisation et révision|Limite implicite|
|---|---|---|---|
|Concepts, world-schema, ontology, world-ontology.json|Types hérités et rôles liés à un contexte|WorldGraph instancie des relations, le rôle peut changer|La hiérarchie installée reste fixe|
|Perception, factors/scene, tiling, grounds|Composantes, période, origines, cellules, sol et centre|survey classe plusieurs découpages, surveys permet une nouvelle lecture|Seuils de forme, trois tailles et score de cadre écrits dans le code|
|Monde, world-model, unified|Une session lie perception, prévision et observation|withWorld associe le modèle au comité si world est actif|Un écouteur qui reçoit un retour peut n’avoir proposé aucun geste|
|Relations et rôles, semantic-world, role-inquiry, strategy|Enveloppe, proximité et affectations rivales|Attribution et essai de rôles selon le mode|Le passage de la proximité au rôle reste une hypothèse|
|Connaissance, knowledge, revisable-world|Conclusion située, contraire, preuves conjointes et alternatives|justify, contest, restore, fork permettent rétractation et rejeu|Le choix des prémisses dépend du producteur|
|Causalité, branch-contrast, delayed-model|Contraste entre interventions, événements décalés|fitDelayed et predictDelayed confrontent un retard donné, contrast exige un témoin lisible|Le retard considéré et les causes cachées restent externes|
|Prédiction, motion-tree, motion-inquiry|Pistes, repère fixe et déplacement relatif|readBranch suspend sur perte, revisedMotion restreint après réfutation|Identité continue, orientation et invariance du pilote supposées|
|Exploration, investigation-choice, investigation|Budget, retour, contrôle et séparation simulée|experimentChoice filtre, Inquiry.suggest ordonne et review vérifie|Les poids 8 et 2 de selectTrial et le seuil de six tours restent procéduraux|
|Résolution, expectations, controller|Candidats, P07, préparation, itinéraire et contraste|La proposition peut céder à un trajet, un rôle ou un modèle|Priorité écrite dans choose, seul issue établit le geste retenu|
|Analogie, action-contrast, transfer-arbiter|Distance invariante aux axes, exemples hors pli et arbre de garde|arbitrate peut revenir au local|Cinq voisins, attributs et critère de gain imposés|
|Coopération, unified, collaboration|Canal, comité, monde, session et alignement configurables|Les exemples de déplacement sont isolés de la recommandation|Topologie de coopération fixée par construction|
|Transmission, docs/hid/HID-13, taught-inquiry|Exemples et hypothèses de rôles issus de traces|Réexamen par l’expérience, contrôles de retrait HID|Le transfert à une autre famille demande un test séparé|

### Statut des principes

Le catalogue SIC coherence-patterns.json donne à C13 deux prévisions distinctes sur la même action disponible. expected-coherences.ts joint les témoins d’une même source. Expectations.activate distingue par P01 déclenchement et commande accessible. compile et Inquiry.review évaluent un indicateur. Dans le chemin ordinaire, les faits « prévoit » de choose portent surtout sur la commande courante que suggest exclut. Une commande ajoutée par un autre producteur peut modifier cette conclusion. alternative-probes.poseQuestions invoque C11 et C24. Le champ C13 de factors/field-study décrit une distinction calculée localement. Ni ce champ ni les listes coherences de charted-passage ne prouvent une exécution du patron C13. U204c contrôle des invariants après les parcours. Un retrait à observation identique est nécessaire pour attribuer une décision.

## Architecture et ordre des expériences

1. Composer sur une même scène les faits perceptifs de U205c, des lois concurrentes de déplacement et le vrai patron C13. Mesurer si le premier geste légal départage les modèles, puis si la révision améliore les autres prédictions de cette ouverture. Contrôles par retrait de la médiation et de C13, substitution de loi et premier geste fixe. Le pilote historique reste inchangé par défaut.
2. Exploiter les erreurs conjointes pour comparer centre, contour et identité avant d’attribuer au mouvement un échec de lecture. Réserver les univers hors U205c. Comparer un retour par ouverture puis les présentations appariées. Une transformation ne crée pas un univers.
3. Relier les preuves locales à Knowledge avec dépendances et rétraction. Étendre aux effets différés et à deux entités. Transmettre via HID une règle avec origine, portée, contre-exemple et coût, puis la retirer dans une famille exclue de la conception.
4. Avant promotion, rejouer à version fixe le panel U207, première divergence, actions, niveaux, jeux, temps et pertes par univers. Séparer les contributions conçues, transmises, induites et les compositions inédites.

Langage cible commun à la perception et aux connaissances enseignées ou acquises. Un fait porte sujet, relation, valeur, référentiel, temps et provenance. Un événement relie deux états. Une action lie rôle, contrainte de disponibilité et coût. Un objectif est un prédicat recherché, un sous-objectif une prémisse manquante. Les invariants sont des attentes testables sous transformation. Chaque principe relie variables, déclencheur, conditions, conclusion, alternatives, test et portée. Une contradiction logique impose de revoir les prémisses, une loi empirique exige répétition, une causalité des interventions contrôlées, une heuristique et une stratégie une utilité comparée. Le premier fragment se limite à une ouverture, une entité et une direction par liaison. Aucun échec isolé ne réécrit le catalogue global.
