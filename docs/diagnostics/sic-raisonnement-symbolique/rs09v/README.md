# RS-09V · Une affectation qui tient pour le groupe entier

[Protocole](PROTOCOLE.md) · [Parcours et affectations](parcours.json) · [Contrôles](mesures.json) · [Énumération](enumeration.json) · [Tableau des 28 cohérences et 32 principes](../rs09j/INVENTAIRE.md)

**P11 devient le vingt-deuxième calcul partagé.** Pour trois places à occuper en même temps, deux personnes suffisent à former chaque paire de places. Elles ne peuvent pas tenir les trois. Le [calcul de groupe](../../../../src/sic/inner-voice-group-viability.ts) exige une affectation qui respecte toutes les offres ainsi que les paires réellement justifiées. Le lecteur précise que chaque ressource ne peut servir qu’une fois dans cette configuration. Ce contrôle ne doit pas être appliqué à deux usages successifs.

C14 permet d’envisager un but commun dès deux critères. C07 propose la combinaison de deux contributions distinctes. La [vérification du groupe](../../../../src/sic/composed-questions.ts) réexamine les prémisses à leur source et cherche une affectation commune. Deux orientations d’une même paire ne valent qu’un témoin. Une même ressource délimitée visée par deux candidats ouvre C06. Cette question ne suffit pas à établir l’exclusivité physique.

Le coût d’affectation écarte les combinaisons sans places distinctes. La recherche vérifie ensuite que les rôles conservés sont compatibles par paire. Un témoin indique qui couvre quoi. Une offre manquante, un conflit prouvé dans la projection finie et une limite de recherche ont trois statuts distincts. Les étapes internes affectent des rôles. Elles ne sont pas comptées comme gestes du jeu.

## Parties natives depuis L1

| Jeu | Niveaux | Gestes | Groupes examinés | Rôles affectés |
| --- | ---: | ---: | ---: | ---: |
| SMLP | 6 | 59 | 31 | 121 |
| HDLE | 3 | 208 | 34 | 79 |

Au total 267 gestes. Commandes et effets publics identiques aux références 06M et 08N. La vérification inclut les empreintes de tickets de HDLE, en 82, 56 et 70 gestes. Le banc monte le même jeu HDLE que 08N, pour une cible de trois niveaux. Aucun crédit supplémentaire revendiqué.

**SMLP** · Les arrivées requièrent aussi la compatibilité temporelle C23. Quatre lancements préparés, gestes 3, 44, 50 et 59, emploient respectivement 2, 4, 4 et 5 rôles. Les autres propositions ne sont pas des lancements préparés. La recherche d’un horaire est conservée.

**HDLE** · Les prises d’un objet utilisent le même calcul. Sur les 26 déplacements collectifs attestés dans les trois niveaux, 15 correspondent exactement à une équipe et aux prises de la même série examinée. Six déplacements sont à deux et neuf à trois. Pour le geste terminal 208, il manque une observation de l’objet dans le même niveau. Les autres déplacements collectifs ne sont pas attribués à cette vérification.

Le choix des destinations réemploie le calcul commun à la place du test local d’affectation. Sur 89 contrôles distincts, 53 admettent une affectation et 36 manquent d’une offre. Douze contrôles font apparaître une concurrence C06. Au L2, gestes 13, 17, 29 et 30, un corps a trois destinations apparentes. Les deux autres n’en ont qu’une chacun. Les deux mauvaises affectations imposées au premier corps empêchent de placer les deux autres. La seule qui admet une suite correspond à l’intention du plan envoyé dans les quatre décisions. Les mêmes objets et les mêmes contraintes interviennent plusieurs fois. Le calcul antérieur choisissait déjà cette solution.

## Contrôles indépendants

Sur les 65 groupes, 200 retraits d’une offre C07, 200 retraits d’un critère C14 et 121 retraits d’un indice de variabilité C23 suspendent chacun la justification correspondante et préservent les autres. Ce sont des retraits locaux. Aucun conflit global caché par des paires satisfaisables n’a été observé dans ces groupes.

Sur les 66 066 graphes d’affectation carrés de un à quatre rôles, le calcul retrouve les 38 078 cas qui possèdent une solution. Sur les 262 144 ensembles de compatibilités de trois rôles et trois contributeurs, 250 047 couvrent toutes les paires, mais seulement 144 495 admettent une solution commune. Les 105 552 faux positifs potentiels sont des cas construits combinant des preuves de paires. Cette proportion ne mesure aucune fréquence en jeu.

## Relecture

Moteur `6f198262d81a442b861640665c522366f013fb0b`. [Observation passive](observer.mjs) et [contrôles des journaux](archive.mjs). Typage et 815 tests ciblés réussis. Continuité sur les 202 niveaux archivés de 31 jeux. Avec Node 24, sans relancer SIC.

```powershell
node docs/diagnostics/sic-raisonnement-symbolique/rs09v/verifier.mjs
node docs/diagnostics/sic-raisonnement-symbolique/rs09v/enumerer.mjs
node --test tests/sic-inner-voice-group-viability.test.ts tests/sic-goal-coverage.test.ts
```
