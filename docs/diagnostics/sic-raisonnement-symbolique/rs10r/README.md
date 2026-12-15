# RS-10R · Quelle commande vaut une première expérience ?

[Protocole](PROTOCOLE.md) · [Épreuve réservée](TRANSFERT.md) · [Parcours](parcours.json) · [Comparaisons et formulations](ablation.json) · [Traces](temoins.json.gz)

Le réglage des premiers essais de GARE se transfère aux deux reflets et aux deux premiers niveaux de la transposition. Le troisième niveau de la transposition reste ouvert. Les reflets ont servi à repérer l’erreur. Seule la transposition a été réservée après cette première mesure, moteur figé. Tous les parcours reviennent au L1 et conservent la mémoire.

| Présentation | [Référence 10Q](../rs10q/README.md) | Crédits et coût | Gestes par niveau | Première divergence |
|---|---|---|---|---|
| Ordinaire | 6 en 56 | 6 en 55 | 7, 8, 2, 16, 16, 6 | L2, premier geste |
| Gauche-droite | 0 en 80 | 6 en 55 | 7, 9, 2, 14, 17, 6 | L1, premier geste |
| Haut-bas | 0 en 80 | 6 en 54 | 7, 8, 2, 13, 17, 7 | L1, deuxième geste |
| Axes échangés | sans mesure | 2 en 95 | 7, 8, puis 80 sans crédit | sans référence |

## Quelle différence dans le raisonnement ?

P20 prépare deux prévisions sur un contrôle dont la réponse n’est pas encore connue. Une explication réserve le mouvement aux lignes où un mouvement a déjà été observé. La seconde l’étend aux contrôles de même structure. C13 signale le geste pour lequel ces prévisions diffèrent. P32 vérifie qu’une autre commande serait encore disponible dans le budget. En parallèle, la plus petite portée visible constitue une préférence pour limiter le déplacement. P02 recherche une recommandation commune avec C15. Seul un accord unique permet de changer le choix. P09 rattache l’intervention au point réellement cliqué et au retour.

Sur le reflet haut-bas, au deuxième geste du L1, les deux portées valent 35. La première ligne vient de bouger de cinq pixels. Les deux explications prévoient qu’elle pourrait encore bouger. Tester l’autre ligne permet de les distinguer. Le déplacement de vingt pixels est mesuré sur cette seconde ligne. Le moteur réutilise ensuite le motif de réception qu’il a vu. Les six réceptions de chaque parcours ont conservé une preuve antérieure du bon niveau, contrôlée ensuite par image ou par animation.

Sur le reflet gauche-droite, le premier geste n’a aucun antécédent. Trois essais ont la même valeur d’information dans ces deux modèles. La portée la plus petite vaut cinq pixels, le premier déplacement également. Le lecteur antérieur choisissait une portée de trente pixels et observait un mouvement de vingt.

## Portée de la preuve

- Le lecteur de 10Q est appliqué aux mêmes états sur 66 décisions de réception. Les huit changements de point concernent les 17 essais identifiés. Le préfixe de chaque ancien parcours est identique jusqu’à la première commande modifiée. Toutes les autres commandes de réception coïncident à état égal.
- En retirant C13 ou C15, en ne laissant qu’un geste de budget ou en injectant la réfutation de la borne, on retrouve l’ancien point sur les 17 essais. Les deux exigences sont solidaires dans le code. Le retrait de chacune modifie les mêmes huit décisions. On ne peut pas leur attribuer huit gains distincts chacune.
- La plus petite portée suffit à choisir dans treize cas. Dans les quatre autres, deux contrôles ont la même portée et l’information tranche seule. Supprimer les mesures antérieures rend ces quatre cas ambigus. La comparaison conjointe reste à éprouver sur une scène où chacun des critères garde plusieurs candidats et où leur intersection est unique.
- Les 17 déplacements observés sont compatibles avec la seconde explication et restent sous la borne ou à égalité. Cela ne démontre pas qu’une réponse de tout autre contrôle sera contenue dans sa portée. Une absence de mesure ne vaut pas immobilité. Une contradiction retire la préférence de portée dans le contexte courant.
- Au troisième niveau transposé, le premier essai déplace une pièce de cinq pixels. Aucune des 80 commandes n’est issue du lecteur de rails. Dans la vue ordinaire, il exécute les deux commandes du L3. C’est la première différence à étudier en 10S.
- Les formulations vérifiées composent la portée, le lieu et le nombre de modèles à partir des faits disponibles. La phrase sur la discrimination ne dit pas encore quelles prédictions s’opposent. Aucun gain de crédit ne lui est attribué.

## Contrôle reproductible

Moteur `f91301c5a54becdb31fc4f616cd5aca9bb15654a`, un travailleur, SIC actif, [observation](observer.mjs) depuis L1 en modes `native`, `mirror`, `vertical` et `transpose`. L’[archive](archive.mjs) utilise le lecteur de `51c474734` sur les mêmes observations. Le [contrôle hors ligne](verify.mjs) se lance depuis la racine par `node docs/diagnostics/sic-raisonnement-symbolique/rs10r/verify.mjs`. Typage, 1 299 tests sur 228 fichiers, 30 entrées du contrôle de continuité et parcours archivés réussis. Les essais d’information restent unitaires. Les tests incluent l’ambiguïté, le conflit entre recommandations, la contradiction et les observations incomplètes.
