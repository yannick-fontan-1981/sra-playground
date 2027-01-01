# U771c · Qui choisit effectivement les gestes du relais

[Comparaison K seul](U771-resultats.md) · [FT09](distillation/FT09.md) · [Registre](distillation/registre.md) · [Protocole F](../../scripts/unified/constraint-relay.mjs) · [80 parcours et preuves](evidence/U771c-relay.json.gz)

Les deux versions du relais F terminent les 40 jeux de développement A+B en 7 096 gestes, pour 270 niveaux, dont trois annulations et aucun reset. La modification retire à H la responsabilité de six niveaux et la confie à K. Le pilote H seul les terminait déjà, en 7 078 gestes sur l’ensemble. Aucune amélioration du nombre de jeux, de niveaux ou de gestes du relais. Le gain porte sur le nombre de décisions reconstruites par la voie commune. Aucun transfert indépendant évalué ici.

| Version | Groupe | Jeux initiés et terminés par K | Niveaux par K | Gestes par K | Niveaux par H | Gestes par H | Total des gestes |
|---|---|---:|---:|---:|---:|---:|---:|
| Antérieure | A | 1 | 8 | 294 | 72 | 3 886 | 4 180 |
| Antérieure | B | 6 | 38 | 483 | 152 | 2 433 | 2 916 |
| Antérieure | Ensemble | 7 | 46 | 777 | 224 | 6 319 | 7 096 |
| Avec induction relative | A | 1 | 8 | 294 | 72 | 3 886 | 4 180 |
| Avec induction relative | B | 7 | 44 | 558 | 146 | 2 358 | 2 916 |
| Avec induction relative | Ensemble | 8 | 52 | 852 | 218 | 6 244 | 7 096 |

## Preuve et limite

Le [banc](../../scripts/unified/rescue.mjs) donne l’initiative à K sur les pixels et le menu. La première abstention transfère définitivement la décision à H. Le budget tient compte des gestes déjà exécutés. La condition de comparaison conserve les mêmes droits et les mêmes départs, avec le calcul antérieur. Après le jeu et son rejeu natif, [l’examinateur](../../scripts/unified/constraint-relay-verdict.mjs) vérifie l’empreinte de chaque décision de K avant retour, sa réception et le nombre de crédits face au [gel en isolement](evidence/U771b-native.json.gz). En cas de relais avant le premier geste il contrôle les questions, décisions et la mémoire de H face à [U722b](evidence/U722b-intact.json.gz).

Seul FT09 change par rapport au bras antérieur et à F de U761c. H recevait le contrôle à l’ouverture. K réalise maintenant les 75 gestes et tous les crédits. L’auteur change dès le premier geste. La première commande différente arrive au 50ᵉ geste, après le même préfixe public. K choisit (16, 30), H (16, 38). Les deux résultats restent complets. Par rapport à H seul, les écarts de longueur sont de +2 gestes sur CAVA, +15 sur DIM6 et +1 sur SB26.

Sur les 32 autres départs, H prend la main dès le premier geste. Il n’y a **aucune** suite initiée par K et achevée par H, aucun souvenir transmis et aucun crédit à attribuer à une coopération en cours de niveau. La restitution de l’historique sur ces 32 cas ne démontre donc pas la qualité d’une reprise après un acte de K.

## Dépenses

| Bras | Développements K | Recherches K | Arêtes K | Enquêtes K | Branches max. | CPU des travailleurs en s | Pic par processus en Mio |
|---|---:|---:|---:|---:|---:|---:|---:|
| Antérieur | 25 799 | 96 | 2 353 009 | 209 | 29 | 225,003 | 1 270 |
| Avec induction | 25 806 | 103 | 3 366 601 | 229 | 29 | 230,237 | 1 473 |

Les coûts de K comprennent l’observation des gestes décidés par H. Sur ces seuls parcours délégués, K cumule 22,157 s de temps écoulé, 1 408 535 arêtes et deux recherches après modification, contre 22,279 s, 718 726 arêtes et deux recherches auparavant. Cette hausse des vérifications sur des commandes tierces reste à réduire. La médiane, le 95ᵉ centile et le maximum du temps cumulé par départ dans K passent de 336 / 1 919 / 2 596 ms à 363 / 1 939 / 2 594 ms. Pour les départs complets, contrôles inclus, les trois durées passent de 8,92 / 88,76 / 92,82 s à 8,83 / 89,68 / 92,69 s. Les exécutions concurrentes ne permettent pas d’attribuer les écarts de temps à la seule méthode. Le pilote ordinaire et le jury restent inchangés.

## Reproduction

Source `be62b697c5e3e88d67e64e145cc53c058d5a4b55`, Node 24.22.1. Le premier appel exige un répertoire neuf et les données ouvertes A+B. Le second contrôle l’archive disponible. Onze tests de relais et d’attribution historiques ont réussi.

```sh
node scripts/unified/constraint-relay.mjs ../u-lab/U771-relay model,prior 4
node scripts/unified/constraint-relay-verdict.mjs
node scripts/unified/distillation-register.mjs
node --test --test-concurrency=2 tests/unified/common-constraint-relay.test.mjs tests/unified/common-mobile-relay.test.mjs tests/unified/common-historical-verdict.test.mjs tests/unified/common-role-relay.test.mjs
```
