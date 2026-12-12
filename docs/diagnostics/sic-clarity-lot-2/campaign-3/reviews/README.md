# Lecture des avis par action

Chaque fichier porte le code du jeu et les références de son exécution native depuis le niveau 1. Le numéro d’action est continu entre niveaux. Les avis sont ordonnés et séparés par champ.

* `prior` est l’observation disponible au choix. `dependencies` liste les pièces utilisées par SIC. `facts` identifie les faits typés du certificat dans le journal natif.
* Pour Observed, `after` identifie par SHA-256 l’image publique obtenue et `check` rapporte le verdict du contrôle natif. Une même décision peut produire une prévision correcte sur une partie de la scène et un retour inattendu sur une autre.
* `inherited` est le repli orange. `previous` est la composition antérieure, déjà affichée si `wasWhite` vaut vrai, sinon une possibilité examinée. `current` est le texte retenu pour la revue. Lorsque les deux compositions sont identiques, l’admission reconnaît une formulation existante en la comparant à l’hérité.
* `unchangedText` énumère, dans l’ordre action, champ, ancienne signature et nouvelle signature, les phrases déjà blanches et inchangées dont le certificat est renouvelé. Chaque `signature` d’admission lie la clause à la preuve et à l’hérité. Aucune de ces listes n’intervient dans le choix des commandes.
* Les champs sans avis explicite conservent leur état de départ. Les variantes examinées avec l’intégralité du contexte figurent dans les artefacts de comparaison. La preuve finale est le recalcul des signatures par [compare.mjs](../compare.mjs) et le contrôle de la phrase affichée.

Le dossier sert de pièce d’intégration. Le registre effectif est `src/sic/exact-field-reviews.json`.
