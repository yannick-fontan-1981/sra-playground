# RS-06T · Envisager une cohérence avant de savoir si elle est vraie

[Lots pour les 28 cohérences](LOTS.md) · [Protocole](PROTOCOLE.md) · [Détail par geste](resultats.jsonl) · [Bilan commun](../BILAN-COHERENCES-PRINCIPES.md)

Le [mécanisme commun](../../../../src/sic/expected-coherences.ts) reçoit des relations liées à une observation. Il cherche les arguments communs, contrôle les rôles distincts et ouvre des hypothèses avec leurs prémisses, un essai et une ou plusieurs attentes. Leur statut initial est `possible`. Plusieurs hypothèses incompatibles peuvent s’ouvrir en même temps. Le résultat du geste n’intervient pas dans cette ouverture.

Le [catalogue opérationnel](../../../../src/sic/coherence-patterns.json) reprend les 28 conditions, essais et attentes de [RS-04](../rs04/catalogue.json). Les [tests](../../../../tests/sic-expected-coherences.test.ts) vérifient leur identité, les retraits de faits et le changement de source. Les 28 exemples indépendants de [RS-04](../rs04/verifier.mjs) donnent les mêmes attentes et les 75 retraits unitaires ferment les questions correspondantes.

Cela vérifie le raisonnement à partir de relations déjà extraites. L’observation des pixels, des commandes et des transitions doit encore fournir ces relations. Cette étape relie trois conditions au [lecteur de correction](../../../../src/sic/field-repair.ts). Elle ne mesure aucune couverture supplémentaire sur les autres familles.

## Trois déclenchements

- **C03**. La géométrie régulière suggère un axe et un élément situé hors axe. La présupposition de correspondance se forme avant la lecture des couleurs correspondantes. Un demi-tour seul ne compte pas comme axe. Sur la première grille de TRIA, les deux axes envisagés sont écartés à la comparaison.
- **C27**. Dans une proposition de motif, un témoin intact et une autre case en désaccord font présumer qu’il faut conserver le premier en corrigeant la seconde. Le lecteur utilise cette attente pour appliquer la préférence existante entre corrections concurrentes. Le retrait conserve les options plus coûteuses. Cette expérience ne démontre pas une minimalité globale du plan.
- **C10**. Avant un geste de continuation, une correction acquise encore visible et une obligation ouverte du même but font attendre le maintien de l’acquis. Le nouveau contrôle relit tous les acquis du groupe avant d’autoriser le geste. Le retour contrôle la conservation du reste du champ.

## Effets locaux

Les journaux M recensent 138 commandes de cette famille sur trois jeux. Les deux parcours complets de T couvrent 137 gestes. La proposition initiale de TRIA est étudiée isolément. Parmi les 138 comparaisons, 106 portent sur l’observation courante, 32 sur une suite projetée dont l’exécution a ensuite été contrôlée. Les lignes ne s’additionnent pas.

| Cohérence | Situations ouvrant la question | Suite de la comparaison | Retrait à contexte égal |
|---|---:|---|---|
| C03 | 138 | 66 avec au moins une réflexion retenue | 1 autre clic sur DNOI, 63 propositions suspendues sur SYME |
| C27 | 138 | 22 avec au moins une explication écartée | 3 propositions suspendues sur DNOI aux gestes 8, 13 et 47 |
| C10 | 32 | 32 continuations autorisées sur acquis relus | Masquer le premier acquis suspend 22 continuations de SYME et 10 de DNOI |

Le deuxième geste de DNOI L1 vise **(49, 11)**. Sans les réflexions, le lecteur vise **(31, 35)**. Sur les autres cas affectés, une suspension laisse la possibilité d’une nouvelle planification. Aucun crédit supplémentaire ou perdu ne se déduit d’un retrait local. Le regroupement des trois règles dans un même diagnostic évite de rejouer une partie par retrait.

## Contrôle des parcours

| Jeu | Contrôle de T | Résultat |
|---|---|---|
| SYME | Depuis L1 | 6 niveaux, 78 gestes, commandes, effets et empreintes identiques à M |
| DNOI | Depuis L1 | 6 niveaux, 59 gestes, même contrôle |
| TRIA | Deux tentatives depuis L1 | L1 crédité en 15 gestes à chaque fois. Le délai de 31 s expire pendant la transition. L2 à L6 non vérifiés. |

Pour TRIA, seul le geste 1 relève de ce lecteur dans M. Le [contrôle initial](initial.mjs) mesure à nouveau la grille, sans effectuer de geste, et compare la proposition (28, 20) et ses retraits à la première commande archivée. Le journal de la tentative interrompue reste distinct. L’essai isolé ne certifie pas le choix de l’arbitre global.

Le [chargeur](native.mjs) recueille les variantes locales avant retour, avec les mêmes commandes disponibles et protections. Le [vérificateur](verify.mjs) relit les journaux de T et les 111 références M. Le typage et 1 148 tests ciblés passent.

```powershell
$dir='docs/diagnostics/sic-raisonnement-symbolique/rs06t'
node docs/diagnostics/sic-raisonnement-symbolique/rs04/verifier.mjs
node "$dir/verify.mjs" .sic-iv08/06M/catalogue .sic-iv08/06T
```
