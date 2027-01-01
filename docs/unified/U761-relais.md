# U761c · Effet du remplacement sur le pilote avec secours

[Gel](https://github.com/yannick-fontan-1981/sra-playground/tree/003c42cbaec42072a6d1ab55684a958d3edb4ca8) · [Décisions isolées](U761-porteur.md) · [Épreuve F](../../scripts/unified/mobile-relay.mjs) · [80 parcours et 14 177 commandes](evidence/U761c-relay.json.gz)

Départ à la première image de chaque jeu de développement. Le pilote historique H reprend définitivement au premier refus de K, à budget de commandes restant, sans transfert de mémoire, avec son propre calcul. La référence ne peut être consultée qu'après le parcours et son rejeu. Accord vérifié pour les budgets, les commandes et le partage des crédits.

| Périmètre | Jeux | Niveaux K | Niveaux secours | Gestes K | Gestes secours | Total |
|---|---:|---:|---:|---:|---:|---:|
| F avec mobilité, A | 10/10 | 8 | 72 | 294 | 3 886 | 4 180 |
| F avec mobilité, B | 30/30 | 38 | 152 | 483 | 2 433 | 2 916 |
| F avec mobilité, A+B | 40/40 | 46 | 224 | 777 | 6 319 | 7 096 |
| F avec retrait, A+B | 40/40 | 38 | 232 | 483 | 6 598 | 7 081 |
| H intact | 40/40 | 0 | 270 | 0 | 7 078 | 7 078 |

Le seul changement par rapport à [U759c](U759-relais.md) est DIM6. Les mêmes 31 premiers gestes sont choisis indépendamment. Au 32ᵉ K choisit la direction 4 et H la 1. Sur ce départ, 294 gestes de K remplacent 279 de H. Les huit niveaux étaient déjà gagnés. Dans la condition active, sept départs sont traités entièrement par K et 33 s'arrêtent avant son premier geste. Aucun relais en milieu de jeu. Les deux bras comptent trois undo et aucun reset. Ni apprentissage entre jeux, ni gain externe.

K et le secours sont facturés dans les journaux, avec la limite de comparabilité de deux comptes de calcul distincts. 29/32 branches au maximum. Les relevés d'effort contiennent 25 799 développements, 96 recherches et 2 351 155 arêtes dans la condition active. Le coût CPU des processus de campagne, hors enfants non mesurés, passe de 211,53 à 220,66 s. Le temps par départ, vérifications comprises, a une médiane de 8,91 s, un p95 de 77,69 s et un maximum de 82,96 s dans la condition active. Pic mémoire 1 319 308 Kio. Comparaison concurrente sans revendication de vitesse. Aucun candidat D ni changement du défaut.

## Vérifier

Sous Node 24.22.1, première commande dans la copie propre du gel. La deuxième crée une archive neuve. Le [contrôle sans argument](../../scripts/unified/mobile-relay-verdict.mjs) utilise l'archive versionnée. Cinq tests ciblés réussis.

```sh
node scripts/unified/mobile-relay.mjs ../u-lab/U761-live model,without 4
node scripts/unified/mobile-relay-verdict.mjs docs/unified/evidence/U761c-relay.json.gz ../u-lab/U761-live
node scripts/unified/mobile-relay-verdict.mjs
node --test --test-concurrency=2 tests/unified/common-mobile-relay.test.mjs tests/unified/common-mobile-verdict.test.mjs
```
