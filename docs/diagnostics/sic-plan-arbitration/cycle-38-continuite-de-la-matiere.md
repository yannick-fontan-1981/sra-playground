# Cycle 38 — Passer avant de réutiliser le poids qui tient la porte

Le banc de ce cycle couvre une obligation différente de l’appui collectif. Un objet ouvre le premier passage. Le partenaire doit franchir la porte pendant que l’objet reste sur la commande. Ensuite, le même objet doit être déplacé pour ouvrir un second passage. Le moteur doit vérifier chaque retour pour déterminer quand le poids peut être réutilisé.

## Les jalons publiés discriminent des compositions différentes

L’audit rapproche les empreintes des 128 définitions sourcées et de leurs témoins existants. Il lit uniquement les archives. Parmi les 831 couples de jalons successifs, 279 comportent une variation de caisses aux deux intervalles. Dans 169 cas, une caisse apparaît et une autre case se libère à chacun des deux intervalles. Dans **124 cas**, la case d’arrivée du premier intervalle est la case libérée au second. Dans **45**, ces deux cases diffèrent. L’occupation du point de jonction est vérifiée. Les trajectoires et identités entre deux clichés restent à établir quand plusieurs objets sont présents. [Registre des jonctions](cycle-38-registre-continuite-matiere.json)

## Contrôle du banc mixte

Le moteur `dfa30589` donne neuf victoires sur vingt au réglage historique de 96 opérations et 90 secondes actives. Les sept anciennes victoires conservent leurs traces. Le Magicien et le Barde gagnent chacun une arène supplémentaire par rapport à l’archive du cycle 34. Dans le rejeu comparatif à 180 secondes et 96 opérations, les anciens et nouveaux moteurs gagnent les deux arènes en **72 et 75 gestes** avec des empreintes identiques. L’écart des victoires au réglage historique est donc lié à l’arrêt au temps dans les anciennes mesures.

Les nouvelles traces permettent de raccorder **14/831 couples exacts**. Quatre couples satisfont le contrôle distinct qui observe l’activation du relais en masquant son interface de laboratoire. Aucune séquence complète des 128 niveaux n’est certifiée. [Rejeu et raccordement](cycle-38-registre-compositions.json)

## Rejeu de l’articulation native

Six arènes inédites font passer la même caisse par deux commandes. Le contrefactuel joue la seconde commande trop tôt et vérifie physiquement que le partenaire ne franchit plus le premier passage. Une autre caisse reste sur un îlot sans accès. Deux arènes supplémentaires exigent au contraire deux poids distincts, dont le premier reste sur place. [Scellement du poids réutilisé](cycle-38-scellement-charge-reutilisee.json) · [Scellement des poids distincts](cycle-38-scellement-charges-distinctes.json)

La référence `dfa30589` active la première commande dans les six arènes et ne gagne aucune. Une tentative testée en cours de cycle choisit le franchissement, puis perd la liaison à la porte sous la silhouette de l’acteur. Le correctif expérimental garde la liaison quand c’est précisément l’acteur attendu qui occupe la porte dans le préfixe autorisé, et que l’empreinte du poids à la commande correspond toujours. Une porte visiblement fermée ou un poids différent invalide la suite.

| Arènes synthétiques à 80 opérations et 70 secondes actives | Référence | Candidat |
| --- | ---: | ---: |
| Même poids et porte | 0/2 | **2/2**, en 71 et 38 gestes |
| Même poids et piston | 0/2 | 0/2 |
| Même poids et plateforme | 0/2 | 0/2 |
| Poids distincts | 2/2, en 22 et 23 gestes | 2/2, en 25 et 28 gestes |

Dans les deux victoires nouvelles, le partenaire sort du premier passage alors qu’il est encore ouvert. La caisse de service tient ensuite la seconde commande. La caisse témoin reste sur son îlot dans toutes les observations de l’historique gagnant. Les deux variantes à poids distincts conservent leurs deux charges aux deux commandes à l’issue du jeu. Le coût augmente de trois et cinq gestes. Un quartet et un parcours de deux salles du cycle précédent reproduisent leurs traces.

## Continuité et portée

TypeScript et quatre tests ciblés passent. La continuité du cycle 36 s’arrête sur SS06 N2. Le rejeu chronologique depuis N1 reproduit le même résultat sur la référence `443108f7`, le cycle 36, le cycle 37 et le candidat pondéré. N1 finit en 42 gestes. N2 s’arrête à 125 gestes, dont 90 retours réitérés, avec la même empreinte de trajectoire. Cette suite protégée reste ouverte. Le correctif pondéré est publié sur une branche expérimentale distincte. Le moteur de la branche suivie conserve l’arbre d’exécution de `dfa30589`.

Les niveaux officiels SS10–SS25 restent sous scellés. Les effets à piston, la plateforme et l’enchaînement avec d’autres familles demeurent des bornes à lever avant la preuve des 128 résolutions. [Reçus des contrastes natifs](cycle-38-recu-charge-reutilisee.json)

## Reproduction

```sh
node scripts/audit-sic-material-continuities.mjs continuite.json
node scripts/measure-sic-staged-loads.mjs seal charge.json
node scripts/measure-sic-staged-loads.mjs seal-independent distinctes.json
node scripts/measure-sic-staged-loads.mjs native porte.json charge.json gate-near a3d0aba204dfa24712b1ef636fb15913c16ac6bb
```
