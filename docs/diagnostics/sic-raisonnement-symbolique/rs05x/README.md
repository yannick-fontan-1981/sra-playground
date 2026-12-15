# RS-05X · De la ressemblance à la question décisive

[Protocole](PROTOCOLE.md) · [Observations et prédictions compatibles](reading.json) · [Calcul des relations](../../../../src/sic/inner-voice-control-table.ts) · [Conditions visuelles](relations.mjs)

Les deux parcours sont reconstruits depuis L1 avec les [commandes archivées](orders.json) après les derniers crédits de V. Les empreintes cumulées coïncident, y compris les animations et la reprise après le geste 166 de SS13. Les deux suites de 240 commandes donnent 115 et 155 images distinctes. Cette étape relit des décisions déjà prises. Elle ne fournit aucun crédit supplémentaire.

## Preuves et limites

- **SS13 L5** · Une seule paire de destinations de même apparence, déjà présente sur les quatre entrées précédentes. Un motif non reconnu comme porte partage des couleurs avec deux contrôles. Son dessin reste identique lorsqu’aucun des deux ou qu’un seul est occupé. Les deux tables booléennes compatibles divergent uniquement quand les deux sont occupés. Rien ne permet encore de qualifier ce dessin de passage.
- **SS15 L4** · Trois paires possibles. Une seule présente des contours identiques déjà vus ensemble sur les trois entrées précédentes. À la commande 101, un motif de l’autre type échange ses positions avec une charge. La lecture garde les trois groupes et leur provenance. Ce déplacement ne démontre pas qu’un but mobile est impossible.
- **Première porte de SS15** · Les retours aux instants 0, 4, 8 et 61 montrent les quatre occupations possibles. La porte est visible ouverte uniquement avec les deux contrôles occupés. Une règle fondée sur un seul des deux, y compris inversée, ne rend pas compte de ces quatre images. La table décrit les observations sous l’hypothèse d’un effet immédiat et stable de ces deux seules entrées. L’expérience appariée à état comparable reste à réaliser.
- **Seconde porte de SS15** · Deux contrôles sont libres et un troisième masqué par une charge dès le départ. Deux configurations sur huit sont mesurées. Parmi les 256 fonctions possibles, 64 restent compatibles. Une nouvelle configuration lisible en écarterait 32. Les choix 011 et 110 ne demandent chacun de changer qu’une occupation depuis le dernier état. Leur coût et leur faisabilité restent à établir.

Le calcul reprend le [partage des hypothèses](../../../../src/sic/discriminating-experiment.ts). Il conserve la première observation de chaque état et renvoie les deux sources en cas de contradiction. L’absence de lecture ne vaut jamais une fermeture. Les [tests](../../../../tests/inner-voice-control-table.test.ts) comparent 6 651 tables partielles de une à trois entrées à l’énumération exhaustive. Une permutation des couleurs des images et de la mémoire conserve les résultats des deux parcours. Ces tests contrôlent la logique et la lecture. Le transfert à un jeu indépendant et la décision active restent ouverts.

```powershell
node docs/diagnostics/sic-raisonnement-symbolique/rs05x/audit.mjs
node --test tests/inner-voice-control-table.test.ts
```

La suite consiste à atteindre volontairement une configuration qui distingue les tables, consigner les prédictions avant la commande et observer son effet sur le plan. Sur SS13, le premier essai recherché est l’occupation simultanée des deux emplacements.
