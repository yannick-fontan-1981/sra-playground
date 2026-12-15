# RS-10U · Réexaminer une cadence au moment de choisir

[Protocole antérieur aux changements](PROTOCOLE.md) · [décisions observées](decisions.json) · [variations des preuves](variations.json).

Le calcul commun a été figé en [5c5b468ed](https://github.com/yannick-fontan-1981/sra-playground/commit/5c5b468edaaf9f39a8d2fa41e3ab37bb989d7907) après SIGN. L’adaptation au second lecteur et les résultats sont en [4ae31aa96](https://github.com/yannick-fontan-1981/sra-playground/commit/4ae31aa9676d6350512ffc8f6d7434543b49d239). La version de développement réemploie les relations de succession à deux observations distinctes, en vérifiant l’unité de mesure, la source et le rôle visible avant le calcul de la trajectoire. P07 filtre la relation et C12 remet en question sa validité au moment du choix. Ni l’ancienne phase ni le geste antérieur ne constituent une lecture.

## Résultats

| Parcours depuis le L1 | Crédits | Gestes | Effet d’un retrait local de C12 ou de P07 |
| --- | ---: | ---: | --- |
| SIGN | 6 | 271 | À la décision 132 du L4, ACTION2 devient ACTION5. Aux décisions 187 et 227 le premier geste reste identique, la proposition passe d’un geste à trois et quatre gestes. |
| SMLP | 6 | 34 | Aux sept sources mesurées, le lecteur cesse de proposer l’intervention temporelle. Le choix éventuel d’une autre famille reste inconnu. |

Une seule nouvelle partie par jeu. Les 305 commandes et effets mesurés et les empreintes de trajectoire sont identiques à RS-10T. Les fichiers de livraison ont été produits pendant ces parties. Le contrôle de SIGN a retrouvé 271 gestes, celui de SMLP n’exige pas de preuve physique. Le reste du catalogue n’a pas été relancé sur cette branche.

Sur dix décisions réexaminées, le calcul complet restitue la commande et le critère archivés. Chaque retrait porte sur le calcul de la proposition de la famille, sans avancer le jeu. Une seconde mesure complète contrôle le rétablissement. Les deux retraits ont ici le même effet, les deux opérations sont en série. On ne peut pas en déduire deux gains indépendants, ni une variation de crédits. Les traces données à la mesure ont été sélectionnées pour la présence de C12, elles ne mesurent donc pas sa fréquence dans le catalogue.

Les variations sur les observations sources contrôlent l’occultation, le changement de repère, le doublon, le recouvrement des intervalles, la contradiction et la portée. Un changement de coordonnées est accepté lorsque la série de rôles est retrouvée. Un changement d’identité est testé à la frontière du calcul de cadence. Ceci ne démontre pas une trajectoire complète dans un jeu inédit.

Pour relire sans jouer avec Node 24, exécuter depuis la racine `node docs/diagnostics/sic-raisonnement-symbolique/rs10u/decisions.mjs SIGN SMLP` puis `node docs/diagnostics/sic-raisonnement-symbolique/rs10u/variations.mjs`. Les deux mesures de livraison jointes au dépôt portent uniquement sur ces jeux. Une qualification générale de cette branche reste ouverte.

La question suivante [RS-10V](../rs10v/README.md) concerne un mécanisme appris qui cesse de répondre quand plusieurs effets se rencontrent dans une même configuration.
