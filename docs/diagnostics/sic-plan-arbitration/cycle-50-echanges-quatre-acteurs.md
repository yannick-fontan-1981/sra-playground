# Cycle 50 — Deux échanges de charge puis passage d’un partenaire

Référence du moteur `d42716035c6dea19d2a0456e4c95669ca8650038`. Candidat `58446cc61b4b3486c5e829126bf6a65f7529ae56`. Le banc charge les noyaux de règles de SS23, SS24 et SS25 sur trois cartes synthétiques. Les sources des niveaux officiels ne sont pas chargées par le lanceur. Zéro exécution des niveaux scellés.

## Dépendance physique

Le Magicien doit franchir la première caisse par échange pour atteindre l’axe de la deuxième, puis déplacer cette deuxième caisse. Le partenaire ne peut pas passer avant l’échange. Il est encore bloqué tant que le Magicien occupe la case libérée. Le partenaire est le Marchand dans le premier cas et le Voleur dans les deux autres. Le Marchand est retenu par le mur derrière l’obstacle, le Voleur par le contact frontal. Les deux autres acteurs rejoignent leurs buts dans une autre zone.

Un parcours joué par le noyau confirme les deux échanges et la victoire des quatre acteurs. La contre-épreuve énumère tous les mouvements, activations et sélections qui laissent au plus un échange de caisse. Elle épuise 46 784 états par carte sans victoire. Les trois arènes ont donc une solution physique et requièrent au moins deux échanges. Le compteur de SIC reste distinct de cette recherche de vérification.

## Essai proposé par SIC

La référence peut apprendre un échange de caisse quand elle l’observe. Sur ces cartes, les essais de contact et les retours au point de comparaison occupent le budget avant de faire tester le bon alignement. Le candidat examine les commandes directionnelles déjà mesurées. Une caisse au bout d’un axe libre permet de poser une question si l’échange hypothétique ouvre un trajet vers un but inaccessible. Après un premier échange mesuré, un partenaire bloqué au voisinage de la caisse peut justifier l’essai suivant, si l’acteur peut quitter la case d’arrivée. La sélection est jouée puis la vue est relue. Le ticket de l’essai revalide la case de départ, l’axe et le motif de la caisse. Le retour doit montrer la réciprocité avant d’établir l’acquisition.

L’essai utilise les acquis existants sur la sélection, le mouvement, la matière et l’accès. Aucun identifiant de jeu ni rôle nommé n’entre dans le choix. Le cas traité concerne les axes directs sans circuit de pression. La variante qui retient aussi les déplacements unitaires découverts pendant un essai ordinaire donne les trois mêmes trajectoires. Elle n’a pas été retenue.

## Mesures

| Noyau et effectif | Référence | Candidat |
| --- | --- | --- |
| SS23, Barde, Marchand, Guerrier, Magicien | Plafond à 96 | Plafond à 96 |
| SS24, Barde, Marchand, Voleur, Magicien | Plafond à 96 | Victoire en 87 |
| SS25, Barde, Voleur, Guerrier, Magicien | Plafond à 96 | Victoire en 87 |

Les budgets sont de 96 opérations et 85 secondes actives, avec undo et reset. Le nouveau préfixe réalise aussi les deux échanges dans la troisième arène. Un rejeu de cette arène retrouve le même arrêt et des échanges répétés ensuite. Le déficit est donc situé après le premier passage ouvert. Les quatre N1 SS01, SS05, SS06 et SS07, ainsi que les deux témoins d’appui du cycle 49, conservent leurs trajectoires et leurs victoires exactes. TypeScript et les neuf tests ciblés passent.

L’audit cumulatif conserve toutes les anciennes cohortes. Il passe de 10 à **18 paires strictes sur 831**, avec les **8 premières sur 245 à quatre acteurs**. Les signatures concernent quatre paires de SS24 et quatre de SS25. L’audit compare l’ordre des effets et l’effectif observé. Aucun parcours complet des 128 niveaux cibles n’est encore attesté. [Reçus comparatifs](cycle-50-recu-echanges-quatre-acteurs.json) · [Registre de transfert](cycle-50-frontiere-transfert.json)

## Reproduction

```powershell
node scripts/measure-sic-quartet-cargo-handoff.mjs 24 <recu.json> <revision> <profil-local.json>
node scripts/measure-sic-quartet-cargo-handoff.mjs 24 <contre-epreuve.json> physical
```
