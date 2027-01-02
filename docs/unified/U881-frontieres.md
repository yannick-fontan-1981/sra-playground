# U881c · Lorsqu’une ancienne équivalence cesse d’être vraie

**Un seul apport double à la même obligation sépare deux règles invisibles jusque-là. Une quatrième personne rend possible le premier relais entre deux équipes disjointes.** Les deux limites ont été proposées dans [U881b](U881-resultats.md) avant extension. Le code des deux services reste celui de `a59e362d4d9012c8a051a0b94d57252799399906`. Les différences mesurent la portée du contrôle. Elles ne représentent aucune hausse des performances natives.

| Domaine commun et extension | Situations anciennes | Nouvelles | Classes sur le noyau | Classes sur l’union |
|---|---:|---:|---:|---:|
| Affectation, 24 règles | 51 840 | 71 040 | 22 | 24 |
| Maintien, 28 règles | 16 896 | 155 136 | 16 | 20 |

Le premier domaine ajoute deux vecteurs `[0,0]` et `[1,1]`. Il conserve uniquement les listes de trois offres contenant au moins un vecteur nouveau. Les cinq partitions des origines, les deux bornes de 0 à 3 et les trois scénarios de disponibilité restent identiques. Le second ajoute un quatrième porteur, avec les mêmes présences initiales, les mêmes arcs de délégation et au plus une observation élémentaire masquée. Les histoires où ce quatrième porteur est toujours absent de façon certaine restent dans le noyau. On compare les réponses de chaque règle dans chaque nouvelle situation, puis on raffine les partitions antérieures en conservant les deux historiques.

## Affectation · Retour vers le parent de L03

Une seule offre utilisable apporte deux unités à la première obligation, rien à la deuxième. L’exclusivité entre obligations n’intervient plus. Pour atteindre **exactement une unité**, le décompte par offre accepte, celui par occurrence refuse. Pour exiger **au moins deux**, les conclusions s’inversent. Ce contraste apparaît respectivement 7 840 et 5 398 fois pour les deux anciennes paires. L’ancien regroupement ne doit donc jamais produire une fusion définitive du compte par offre et du compte par occurrence.

Le contrôle indépendant des 1 704 960 requêtes vérifie également tous les plans, avec 19 branches au plus, 8 027 960 développements et 330 196 080 transitions cumulées. [Affectation et plans](evidence/U881c-allocate.json.gz).

## Maintien · Limite de l’analogie de groupe

A et B assurent les trois premiers instants. C et D assurent le dernier. Un contrat de deux personnes à chaque instant accepte ce relais. Un contrat qui requiert un témoin commun le refuse. L’autorisation explicite de B vers C permet au régime de délégation de l’accepter, sans rendre le chevauchement vrai. Si le titulaire A était indispensable jusqu’au bout, ces trois voies refuseraient toutes la substitution.

Six des dix-huit paires provisoirement équivalentes se séparent. Les douze paires restantes correspondent toutes à l’identité initiale imposée. Leur équivalence est justifiée pour ces conditions, même avec plus de porteurs. Le même original doit en effet figurer aux deux extrémités d’un relais entre prestations. Elle n’autorise pas à retirer la condition d’identité.

Pour 4 343 808 requêtes, 323 234 indécisions sur informations incomplètes, six branches au plus, 13 142 536 développements et 295 502 016 transitions. [Maintien et relations de relais](evidence/U881c-maintain.json.gz).

## Accessibilité à éprouver

Ces spécialisations sont exécutées sur demande explicite. L’épreuve suivante devra construire la demande depuis les garanties attendues et des observations antérieures. Les partenaires doivent être recherchés par propriétés et préconditions. Préserver la possibilité d’utiliser une autre méthode et celle de s’abstenir lorsque deux affectations ou relais ne peuvent pas être départagés. Les cas suggérés par la conception ne serviront pas de confirmations indépendantes.

[Comparaison](../../scripts/unified/relational/service-frontiers.mjs) · [Point initial U880b](U880-inventaire.md) · [Contrôles de U878](U878-fecondite.md).

```sh
node --max-old-space-size=2400 scripts/unified/relational/service-frontiers.mjs
node --test --test-concurrency=1 tests/unified/service-domains.test.mjs tests/unified/growth-inventory.test.mjs tests/unified/service-contrasts.test.mjs tests/unified/cross-contributions.test.mjs tests/unified/service-frontiers.test.mjs
```
