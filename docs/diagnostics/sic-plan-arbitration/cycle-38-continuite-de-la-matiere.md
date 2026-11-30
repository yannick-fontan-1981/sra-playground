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

### Ce que ces arènes imposent

La comparaison statique porte sur les 128 plans archivés, les 73 compositions mixtes admises au cycle 34, les six appuis collectifs et les huit charges de ce cycle. Après alignement des masques de terrain sur les translations, les rotations et les miroirs, aucun des 87 masques synthétiques ne coïncide avec un plan archivé. Les murs et les blancs sont seuls exclus du masque. Cette distance géométrique ne mesure pas la nouveauté du raisonnement.

| Lot | Arènes | Masques géométriques distincts | Cases hors murs | Composantes de terrain par arène |
| --- | ---: | ---: | ---: | ---: |
| Plans archivés SS10–SS25 | 128 | 128 | 30–399 | 1–3, dont 113 plans d'un seul tenant |
| Compositions mixtes admises | 73 | 23 | 8–19 | 2–3 |
| Appuis collectifs | 6 | 6 | 27–60 | 7–16 |
| Charge présentée comme réutilisée | 6 | 2 | 12–13 | 3 |
| Charges distinctes | 2 | 1 | 14 | 2 |

Le témoin scellé rejoue un déplacement prématuré de la caisse et montre un premier franchissement manqué dans ce préfixe. Le nouvel audit parcourt les états physiques des six arènes synthétiques en interdisant une classe de transitions à la fois. Aucun chemin gagnant ne subsiste quand l'arrivée du partenaire au milieu avec le premier circuit actif est interdite. Les graphes restants s'épuisent entre 528 et 1 020 états. Quand seule l'arrivée sous une caisse restée en place est interdite, les six arènes gardent le même minimum physique de 10 à 12 commandes. Le contrôleur peut tenir la première plaque à la place de la caisse. Les six arènes admettent aussi une victoire après activation du second circuit avant la première arrivée au milieu, en 11 à 15 commandes. Dans les deux arènes à charges distinctes, interdire le passage avec la caisse maintenue rend le but inaccessible dans le graphe exploré.

Les deux victoires SIC suivent bien le trajet avec la caisse. Elles attestent le trajet effectivement trouvé. Pour compter la réutilisation sous un ordre obligatoire, il faudra rejeter les arènes qui admettent une victoire après retrait de cette relation ou après inversion de l'ordre. Ces contre-épreuves utilisent le noyau physique, donc leurs minima ne mesurent pas une politique jouée à l'aveugle. Le graphe couvre les actions physiques depuis le départ synthétique. Undo et reset reviennent à des états déjà atteignables dans ce graphe.

TypeScript et quatre tests ciblés passent. La continuité du cycle 36 s’arrête sur SS06 N2. Le rejeu chronologique depuis N1 reproduit le même résultat sur la référence `443108f7`, le cycle 36, le cycle 37 et le candidat pondéré. N1 finit en 42 gestes. N2 s’arrête à 125 gestes, dont 90 retours réitérés, avec la même empreinte de trajectoire. Cette suite protégée reste ouverte. Le correctif pondéré est publié sur une branche expérimentale distincte. Le moteur de la branche suivie conserve l’arbre d’exécution de `dfa30589`.

Les niveaux officiels SS10–SS25 restent sous scellés. Les effets à piston, la plateforme et l’enchaînement avec d’autres familles demeurent des bornes à lever avant la preuve des 128 résolutions. [Reçus des contrastes natifs](cycle-38-recu-charge-reutilisee.json)

## Reproduction

```sh
node scripts/audit-sic-material-continuities.mjs continuite.json
node scripts/measure-sic-staged-loads.mjs seal charge.json
node scripts/measure-sic-staged-loads.mjs seal-independent distinctes.json
node scripts/measure-sic-staged-loads.mjs audit-necessity necessite.json charge.json
node scripts/measure-sic-staged-loads.mjs audit-necessity necessite-distinctes.json distinctes.json
node scripts/measure-sic-staged-loads.mjs native porte.json charge.json gate-near a3d0aba204dfa24712b1ef636fb15913c16ac6bb
```
