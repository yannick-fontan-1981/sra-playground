# Retraits locaux sur le parcours continu de HDL2

Chaque cellule donne les phases modifiées sur les phases où le mécanisme a été sollicité, en repartant de la trace réelle à chaque retrait. Une phase peut dépendre de plusieurs mécanismes. Un tiret signifie qu’il n’a pas été sollicité dans les points observés. La mention « non mesuré » désigne une opération sans instrumentation ici. [Protocole et limites](README.md) · [Mesures](impact.json).

## Cohérences présupposées

| Mécanisme | L1 | L2 | L3 | L4 | L5 | L6 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| C01 · Correspondance | 14/14 | 7/7 | 3/3 | 9/9 | 3/3 | 8/11 |
| C02 · Complétude | — | — | — | — | — | — |
| C03 · Symétrie | — | — | — | — | — | — |
| C04 · Conservation | — | — | — | — | — | — |
| C05 · Continuité | — | — | — | — | — | — |
| C06 · Exclusivité | — | — | — | — | — | — |
| C07 · Complémentarité | — | 7/7 | 4/4 | — | 16/16 | 24/24 |
| C08 · Dépendance | 3/3 | 3/3 | 2/2 | 9/9 | 3/3 | 1/5 |
| C09 · Utilité fonctionnelle | — | — | — | — | — | 2/2 |
| C10 · Progression | — | — | — | — | — | — |
| C11 · Cohérence causale | 1/1 | 2/2 | 1/1 | 8/8 | 2/2 | 1/5 |
| C12 · Cohérence temporelle | — | — | — | — | — | — |
| C13 · Cohérence informationnelle | 3/3 | 6/6 | 3/3 | 23/23 | 6/6 | 9/10 |
| C14 · Cohérence du but | — | — | 4/4 | — | 6/6 | 24/24 |
| C15 · Consensus | — | — | — | — | — | — |
| C16 · Réciprocité | — | — | — | — | — | — |
| C17 · Réversibilité | — | — | — | — | — | — |
| C18 · Compensation | — | — | — | — | — | — |
| C19 · Substitution | 3/3 | — | — | 4/4 | — | — |
| C20 · Équivalence fonctionnelle | 6/6 | 4/4 | 1/1 | — | — | — |
| C21 · Composition | 1/1 | 1/1 | 1/1 | 5/5 | 1/1 | 1/3 |
| C22 · Propagation | — | — | — | — | — | — |
| C23 · Synchronisation | — | 1/1 | — | — | 1/1 | 0/1 |
| C24 · Provenance | 21/21 | 4/4 | 1/1 | 2/2 | 1/1 | 8/8 |
| C25 · Persistance conditionnelle | 1/1 | 3/3 | 1/1 | 12/12 | 3/3 | 1/3 |
| C26 · Déblocage | — | — | — | — | — | 4/4 |
| C27 · Minimalité | — | — | — | — | — | — |
| C28 · Hiérarchie des contraintes | 4/4 | 3/3 | — | — | — | 22/22 |

## Principes

| Mécanisme | L1 | L2 | L3 | L4 | L5 | L6 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| P01 · Départager | non mesuré | non mesuré | non mesuré | non mesuré | non mesuré | non mesuré |
| P02 · Choix commun | non mesuré | non mesuré | non mesuré | non mesuré | non mesuré | non mesuré |
| P03 · Appartenance | non mesuré | non mesuré | non mesuré | non mesuré | non mesuré | non mesuré |
| P04 · Restauration | non mesuré | non mesuré | non mesuré | non mesuré | non mesuré | non mesuré |
| P05 · Prémisse commune | non mesuré | non mesuré | non mesuré | non mesuré | non mesuré | non mesuré |
| P06 · Possibilité créée | non mesuré | non mesuré | non mesuré | non mesuré | non mesuré | non mesuré |
| P07 · Information conservée | non mesuré | non mesuré | non mesuré | non mesuré | non mesuré | non mesuré |
| P08 · Transfert de rôle | non mesuré | non mesuré | non mesuré | non mesuré | non mesuré | non mesuré |
| P09 · Étapes | non mesuré | non mesuré | non mesuré | non mesuré | non mesuré | non mesuré |
| P10 · Obligation créée | non mesuré | non mesuré | non mesuré | non mesuré | non mesuré | non mesuré |
| P11 · Viabilité | non mesuré | non mesuré | non mesuré | non mesuré | non mesuré | non mesuré |
| P12 · État intermédiaire | non mesuré | non mesuré | non mesuré | non mesuré | non mesuré | non mesuré |
| P13 · Réserve | non mesuré | non mesuré | non mesuré | non mesuré | non mesuré | non mesuré |
| P14 · Relève | non mesuré | non mesuré | non mesuré | non mesuré | non mesuré | non mesuré |
| P15 · Accès | non mesuré | non mesuré | non mesuré | non mesuré | non mesuré | non mesuré |
| P16 · Correction | non mesuré | non mesuré | non mesuré | non mesuré | non mesuré | non mesuré |
| P17 · Composition | non mesuré | non mesuré | non mesuré | non mesuré | non mesuré | non mesuré |
| P18 · Contraintes conjointes | 14/14 | 11/19 | 8/8 | 1/1 | 17/17 | — |
| P19 · Réception | non mesuré | non mesuré | non mesuré | non mesuré | non mesuré | non mesuré |
| P20 · Effet et information | non mesuré | non mesuré | non mesuré | non mesuré | non mesuré | non mesuré |
| P21 · Détour et attente | non mesuré | non mesuré | non mesuré | non mesuré | non mesuré | non mesuré |
| P22 · Synchronisation | non mesuré | non mesuré | non mesuré | non mesuré | non mesuré | non mesuré |
| P23 · Réaction | non mesuré | non mesuré | non mesuré | non mesuré | non mesuré | non mesuré |
| P24 · Histoires compatibles | — | — | — | — | — | 8/8 |
| P25 · Effet tardif | non mesuré | non mesuré | non mesuré | non mesuré | non mesuré | non mesuré |
| P26 · Réfutation locale | — | 7/7 | 3/3 | 12/12 | 7/7 | 5/5 |
| P27 · Option d’annulation | non mesuré | non mesuré | non mesuré | non mesuré | non mesuré | non mesuré |
| P28 · Interruption | non mesuré | non mesuré | non mesuré | non mesuré | non mesuré | non mesuré |
| P29 · Comparaison appariée | — | 10/11 | — | — | 5/5 | — |
| P30 · Qualification | 46/46 | — | — | — | — | — |
| P31 · Progrès utile | non mesuré | non mesuré | non mesuré | non mesuré | non mesuré | non mesuré |
| P32 · Valeur de l’information | non mesuré | non mesuré | non mesuré | non mesuré | non mesuré | non mesuré |

## Vérification des preuves

| Mécanisme | L1 | L2 | L3 | L4 | L5 | L6 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| EBG · Transfert | — | 10/11 | — | — | 5/5 | — |
