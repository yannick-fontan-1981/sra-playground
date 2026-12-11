# SWCH — Le sol est-il accessible et quand la lumière est-elle testée ?

[198 commandes](../native-7deb0a6a/SWCH-receipt.json) · [preuve](../native-7deb0a6a/SWCH-source-proof.json.gz) · [594 comparaisons](SWCH-editorial-7deb0a6a.json) · [run 48574670714](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48574670714) sur `7deb0a6a133a1f3c46a687d790820b761a2ea9c2`. 14 Why et 170 Check blancs. Les 198 Observed et 212 autres champs restent orange.

- **L1 A1–25.** À A7 Down laisse la pièce en (40,23). A8 écarte cette liaison. D’autres essais échouent à A9, A12, A19 et A21. À A24 la pièce touche enfin le cadre. Le niveau reste le même. A25 teste l’entrée. La seule image reçue montre le niveau suivant. Conserver l’incertitude sur la présence dans le cadre.
- **L2 A26–45.** A26 libère une place sans perdre le plan. A28 teste la lumière pour voir une salle. A34 vise une ouverture en conservant la capacité. « Slot of the light » ne rend pas la distinction entre lumière locale et capacité partagée.
- **L3 A46–75, L4 A76–103, L5 A104–151.** Les recharges A50, A57, A82, A89 et A112 requièrent deux observations, disparition et hausse de la réserve. Les Checks situent les recharges. Le Why perd le calcul du détour. Les essais A48, A59, A77, A80, A104, A113 et A141 nomment la direction du contact et la salle encore hypothétique.

## L6 A152–198

À A158 le passage s’ouvre en (20,28), sans changement de capacité. Le fait `entryEvidence` d’A160 désigne ce retour. A159 emprunte l’ouverture. À **A160**, la réserve vaut 39 et la lumière en (10,38) est à quatre commandes selon le trajet envisagé. `darkProbe` vaut vrai, `contact` vaut faux. Down teste seulement le sol en (20,33). Le Why répète trois fois la lumière. Le Check situe les deux issues. Les 25 pixels de la pièce passent de (20,28) à (20,33). Le retour hérité explique pourquoi cette case est réutilisable.

A161 atteint (20,38). À **A162**, Left ne déplace pas la pièce. La différence de trois pixels ne suffit pas à distinguer cette immobilité du déplacement précédent. A163–164 passent plus bas par (20,43) puis (15,43). A165 fait passer la réserve de 34 à 40. A166–167 gagnent (10,43). À **A168**, Up teste enfin la lumière. La pièce reste en place et la salle devient visible. Au choix suivant deux salles sont connues et aucune place n’est libre. A169 libère la capacité en conservant la carte. A197 touche le cadre. A198 teste l’entrée en (45,18). Cette fois le motif apparaît dedans.

[Note dynamique](../../sic-choice-rationale-109/explainability-rubric.md) **3,0/5**. Clarté 2,5 pour les formulations de contact et de réserve. Fidélité 3,5 pour les étapes et la distinction entre test et déplacement. Enchaînement 1,5 pour les refus et la carte perdus dans le retour. Preuves 2,5 pour les positions mais peu d’effets explicités. Couverture 5 sur [48/48 puis 61/61 moments](../cross-check-07-08/verified.json). Priorité à la différence entre trajet proposé, liaison vérifiée et effet du contact.
