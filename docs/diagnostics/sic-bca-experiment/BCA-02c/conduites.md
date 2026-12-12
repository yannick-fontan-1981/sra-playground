# Les deux conduites · Ce que coûte la seconde lecture

[Observateur expérimental](observateur.mjs) · [Copies à préfixe égal](conduites.mjs) · [Reçu](conduites.json)

La goutte est visible au bandeau avant toute mesure. Le lecteur gauche a déjà montré ses disques et le retour a effacé la mesure. Le lecteur de droite vise encore le soleil. L’observateur peut proposer cet essai pour étendre la couverture et tester l’accès. À cet instant la nécessité du geste est inconnue. Le banc essaie séparément d’ouvrir les choix.

| Après lecture et retour imposés | Coût jusqu’au constat | Accès sur les quatre préfixes |
| --- | ---: | --- |
| Tenter directement l’ouverture | 1 | 0/4 |
| Relire le même sujet, revenir, tenter l’ouverture | 3 | 0/4 |
| Lire l’autre sujet, revenir, tenter l’ouverture | 3 | 4/4 |
| Même suite, observateur privé de toute rétention | 3 | 4/4, aucune réponse |

Les quatre préfixes croisent deux variantes avec les deux ordres. Dans deux cas, la goutte est déjà lue. Le soleil coûte alors **deux gestes supplémentaires** de lecture et de retour avant l’ouverture. Le [contrôle exhaustif du jeu](../BCA-02/reserve/controle.mjs) vérifie qu’omettre l’une ou l’autre lecture interdit l’accès. L’expérience de retrait de mémoire montre qu’aucune inscription par l’observateur n’est requise. Ici, le jeu présente toujours un motif lors de la visite. Ces résultats seuls ne séparent donc pas la visite physique de la production du motif par le jeu.

## Réponse sur quatre copies

Après les cinq gestes imposés, les quatre copies affichent la même grille. La goutte est le premier ou le deuxième fait. En A son motif vertical conduit à (16,39). En B le motif horizontal conduit à (47,39). Le contrôle opposé donne GAME_OVER dans les quatre cas.

| Informations admises par le comparateur à cette vue | BCA-02b | Sujet demandé seul |
| --- | ---: | ---: |
| Deux faits | 4 WIN | 4 WIN |
| Retrait du fait du soleil | 4 refus | 4 WIN |
| Retrait du fait de la goutte | — | 4 refus |
| Retrait de la comparaison | — | 4 refus |

Chaque proposition effective est vérifiée par un clic sur sa propre copie. Les douze WIN répètent quatre conditions, sans nouveaux parcours. Les retraits ciblés opèrent à l’entrée du calcul de réponse. Ils ne changent ni les gestes passés ni la perception. Même quand les disques sont identiques en B, supprimer la preuve de la goutte bloque le choix. Le fait du soleil ne la remplace pas.

## Un contre-exemple à l’exclusion des affichages

Dans les quatre archives, soit deux histoires distinctes, 252 pixels du lecteur droit viennent de changer à A6 parce que l’on revient d’une autre page. Le [garde étudié sur Prismes](panneaux.md) refuse donc le centre (52,51). Son essai sur copie confirme le soleil avec un motif. Le même indice confond un panneau mis à jour à distance et la réapparition d’une commande. Le refus est trop large.

Le banc relit aussi les 220 envois. Il retrouve le premier choix de réponse à A53 et vérifie les deux résultats opposés en position sur copies. Les retours et les ouvertures restent fournis. Une duplication d’emblème extérieure aux sources est un indice de demande. Les copies nouvellement produites par la lecture sont mises à part. Le sujet est relu sur la banque à l’ouverture. Une correspondance unique y autorise une proposition conditionnelle de reproduction. Le jugement sur le crédit vient du jeu après le geste.

Depuis BCA-02c, `node conduites.mjs | cmp - conduites.json`.
