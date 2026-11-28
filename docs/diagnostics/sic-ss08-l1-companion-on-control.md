# SS08 L1 · reconnaître le compagnon sur une commande occupée

La dernière [campagne du groupe SS08–SS25](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46141922351) a donné 0/144. À la demande de Yannick, SS08 L1 devient un cas de développement avec une comparaison ciblée. SS09–SS25 demeurent en réserve. Un nouveau taux de groupe exige un rejeu de groupe.

## Première cause mesurée

Sur `552e1c62`, le service SIC depuis L1 joue 80 commandes autorisées sous le plafond de 80 gestes et 90 secondes actives, avec un worker. Il propose 13 réflexions et n’émet aucune sélection. L’analyse locale du vrai retour montre que le second personnage ne quitte jamais sa plaque. À la première prise en charge par la famille de composition des acteurs, le registre lit l’aperçu de réflexion comme un acteur. Lorsque l’aperçu disparaît, le registre devient un registre à un seul acteur. La forme du vrai compagnon est visible, mais la plaque occupée laisse quatre pigments de coin qui rendent son arrière-plan hétérogène.

Le raccord expérimental P05 → P14 → P07 avec P09 possède ses propres témoins V6. À ce SHA, ses appelants sont des tests et le pack strict de cette partie n’appelle pas le raccord. Le premier verrou physique de SS08 est l’identité et la sélection du second sujet, en amont de l’ordonnancement des effets. Prolonger l’exploration du seul acteur reconnu laisse cette condition manquante.

## Comportement corrigé

La perception garde le motif du corps distinct de sa surface. Elle ne lie la couche de coin à une commande que si sa combinaison cadre et accent correspond à une porte observée sur la même grille. Elle maintient l’unicité du candidat et récupère les deux corps dès le départ. La règle exploite des motifs et des pigments relatifs. Les coordonnées, identifiants de jeu et commandes d’une solution n’entrent pas dans sa décision.

Sur le moteur `8b66fe19`, le rejeu local strict gagne officiellement L1 en 32 commandes autorisées, au même plafond. Le premier changement de famille est visible dès le geste 1. La commande 1 reste identique et le fournisseur devient la composition des acteurs. Au geste 21, le moteur sélectionne le compagnon. Le geste 22 obtient un échange. Depuis les mêmes positions au geste 20, jouer directement cette commande directionnelle sans sélectionner pendant le contrôle donne une marche du marchand. Le second changement de contrôle est joué au geste 28. Le rejeu physique indépendant des 32 commandes retrouve trois réflexions, deux échanges et les deux destinations occupées au retour officiel.

Les deux bras GitHub reproduisent sous Linux les commandes, les effets ordonnés et les empreintes de préfixe obtenus sous Windows. Le figé `552e1c62aca9ec620365ac73449ededc33ae582b` reste à 0/1 en 80 gestes et le candidat `8b66fe19898e37855e5e7488381d6d29a52f9a82` passe à 1/1 en 32 gestes. Le préfixe gagnant est `c559f787c367fb88624c494d76c555d9e71f5bdb9728420ba8364b0cc28a71ab`.

## Besoins et campagne d’amélioration

| Besoin | Contrôle exécuté dans ce lot | Extension à mesurer |
| --- | --- | --- |
| P01 · Attribuer un corps sur un contrôle occupé | Trois permutations de palette conservent les deux corps. Retirer seulement l’accent correspondant de la porte retire l’attribution du compagnon. | Faire varier le motif du corps, la position des couches et la présence de plusieurs décorations candidates. Vérifier l’abstention en cas de liaison ambiguë. |
| P05 · Attribuer le contrôle au receveur sélectionné | À positions égales, la même commande produit une marche ou un échange suivant la sélection réellement confirmée. | Varier l’alphabet, le receveur, la portée du trajet coudé et les échanges qui échouent après confirmation de la sélection. |
| P07 · Franchir à la suite de l’échange ou de la réflexion | Le vrai retour enregistre deux échanges et trois réflexions avant l’occupation conjointe des destinations. | Tester le maintien de l’ouverture, les reflets sur l’autre aile et la révocation de la route après un changement de surface. |
| P09 · Conserver la première destination pendant la préparation de la seconde | Le retour terminal rejoint les deux destinations dans le vrai moteur. | Rejouer la composition sur des familles nouvelles avec plusieurs ordres possibles et comparer le coût de sélection et de reprise. |

La campagne ciblée repart du L1 sur les deux SHA et vérifie la couverture des commandes par SIC, le plafond commun et le score observé. Les contrôles sources de continuité sont séparés. [Comparatif SS08 L1](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46157307879) · [Continuité des sources](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46157308304)

## Récupération du L2 sur le moteur actif

Le rejeu autonome en SIC strict atteint le L3 depuis le L1. Il gagne le L1 en 32 commandes et le L2 en 66, avec le plafond ordinaire de 80 par niveau. Pour le L2, c’est une récupération sur le moteur actif depuis le L1. Le précédent v95 gagnait en 70 commandes en entrée directe avec le pack expérimental de transport par régions. [Qualification v95](./sic-plan-arbitration/transports-par-region-v95.md)

Le premier rejeu actif apprend un échange au T51 et crée un appui au T55. Il atteint le plafond sans gain. Dans le nouveau trajet, P07 prépare une expérience de contact depuis une case atteignable. Le retour T26 établit l’échange avec la charge. À partir du T27, P09 compose les préfixes de transport sous contrôle de la position des deux acteurs, de la charge et des appuis. Le T41 crée un appui sur le trajet utile. Le premier acteur l’utilise au T49, le second au T62. L’occupation conjointe donne le score officiel au T66.

## Chantiers récursifs pour Custom 4

Le même trajet gagne le L3 en 59 commandes. Le moteur retrouve la forme de l’appui et le rôle d’échange appris au L2. Une transition contredite est exclue pour la disposition exacte des acteurs, charges, miroirs et appuis. La suite crée l’appui par réflexion au T54, y reçoit un acteur au T57 et obtient les deux occupations au T59.

Le premier rejeu du L4 s’arrête à 80 gestes d’exploration. Le moteur apprend ensuite à distinguer une presse d’une charge et à suivre la création d’un appui lors de la fermeture. Il mesure la réouverture et la persistance de l’appui au relâchement. Pendant la traversée, le plan laisse le rôle de poussée libre et maintient l’autre acteur sur la commande hydraulique. Une projection publique départage les deux lois de réflexion lorsque les distances diffèrent. Le L4 est gagné en 66 commandes. Le L5 réutilise les effets d’échange et de poussée avec deux miroirs et une plateforme temporaire, puis gagne en 33 commandes.

| Niveau | Commandes | Empreinte des effets |
| --- | ---: | --- |
| 1 | 32 | `c559f787c367` |
| 2 | 66 | `7d87cdcad145` |
| 3 | 59 | `baede65969ef` |
| 4 | 66 | `f53059c133e3` |
| 5 | 33 | `523b7fabe4f1` |

Le rejeu chronologique unique autorise les 256 commandes en SIC strict, sans reset ni undo. Chaque niveau conserve le plafond de 80 commandes. Ces cinq niveaux sont protégés par le contrôle de continuité, qui vérifie les tickets et les effets physiques, dont l’utilisation des appuis et la traversée d’une plateforme active. SS09–SS25 restent sous scellés. Le résultat mesure SS08 L1–L5.

1. **Identité et effets par rôle.** Réutiliser une marche, un échange ou une poussée seulement après rattachement au bon acteur et à la bonne cible. Entraîner les cas où un objet masque la marque de sélection, où un déplacement est causé à distance, et où une même commande change d’effet selon le rôle. Une contradiction retire le lien local et conserve les autres acquis.
2. **Accès et choix d’une expérience utile.** Partir des destinations et remonter aux appuis, aux relais et aux positions qui permettraient de les atteindre. Départager deux expériences par le chemin qu’elles peuvent ouvrir et le coût pour obtenir leur retour. Un appui est créé, puis traversé, et chaque étape a sa preuve.
3. **Composition avec conditions à maintenir.** Faire consommer à P09 les accès P07 et les conditions de phase P14. Conserver une occupation, une charge ou un passage pendant qu’un autre rôle agit. Exiger une nouvelle observation quand un effet retardé, un miroir ou une porte change les conditions de la suite.
4. **Diversification guidée par le premier échec.** Construire des contrastes où une seule condition change, puis combiner ces contrastes entre familles. Pour chaque nouvelle règle, varier les acteurs, les commandes et l’ordre des acquisitions, avec des cas ambigus et contradictoires. Mesurer les victoires officielles, le premier choix divergent, les gestes dépensés et les preuves réemployées. SS09–SS25 restent sous scellés pour ce cycle.

```powershell
node scripts/check-sic-chronological.mjs SS08 5 "$env:TEMP/sic-ss08-l1-l5.jsonl" 1 sic
node --test --test-name-pattern "covered control" tests/sic-observed-actor-composition.test.ts
```
