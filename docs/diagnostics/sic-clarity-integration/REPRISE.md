# Intégration SIC

Les cinq branches sont réunies sur `c79c90de5e2708d7490cb26bfda8a51109fcb935`. Les [sources sont figées](sources.json) sur la base de la PR 318. Au [premier contrôle](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48572233138) de `daeb316132fba185ac4061c5e5aa11be13f89073`, le typage passe et 1070 des 1073 tests passent. Deux assertions utilisaient l’ancienne formulation. Le jeu de test de soumission doit fournir la liste des contrôles éligibles. Le test de lancement doit contrôler la prédiction et les deux vérifications indépendantes. La preuve KLOT est désormais un témoin de test, à l’écart des fichiers du site. Le registre exact reste vide jusqu’à la confrontation des verdicts avec la campagne.

Prochaine étape, vérifier les corrections avec les producteurs et la grammaire communs avant la campagne.
