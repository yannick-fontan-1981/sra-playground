# SIC · lot 4 · campagne 11

Les **10 065 positions de P10** sont conservées et **14 propositions** s’ajoutent. Sur les 21 jeux, 10 079 des 11 646 champs sont certifiés, sans refus. La qualité éditoriale progresse de 4,5 à 4,6 sur LS19 et de 4,4 à 4,5 sur GRIL. HANO et PORT restent les deux jeux à 4,7. Ces appréciations portent sur les candidats relus.

[Relecture et réserves](review.md) · [651 comparaisons](examples.md) · [Affichage Chromium](playground.md) · [Longueurs](length.md) · [Preuves](evidence.md) · [Suivi](../progress.md)

| Champ | P10 | Textes modifiés | Ajouts | P11 | Hérité préféré | Blanc | Orange |
|---|---:|---:|---:|---:|---:|---:|---:|
| Why | 3 061 | 24 | 9 | 3 070 | 812 | 754 | 3 128 |
| Check | 3 780 | 0 | 2 | 3 782 | 100 | 982 | 2 900 |
| Observed | 3 224 | 15 | 3 | 3 227 | 655 | 3 | 3 879 |
| Total | 10 065 | 39 | 14 | 10 079 | 1 567 | 1 739 | 9 907 |

Les ajouts correspondent à une décision éditoriale, y compris lorsqu’une phrase existante a pu être vérifiée. Les modifications comptent les phrases différentes sur 34 gestes. Le registre commun n’a reçu aucune proposition. Les 8 340 propositions encore orange et les 1 567 réserves restent affichées en hérité. Aucun des 1 739 blancs précédents n’a disparu. Les deux cohortes historiques demeurent distinctes. Les 118 pertes de P8 concernent 59 Why et 59 Check. Les 1 817 plus anciennes comprennent 847 Why, 958 Check et 12 Observed. Les 1 935 textes et leurs signatures sont stables de P10 à P11. Sur l’ensemble du lot, 295 signatures ont été renouvelées.

## Lecture des gestes prioritaires

- WA30 distingue le déplacement de la pièce constaté à A327 de la translation du porteur depuis le récepteur à A328. A338 confirme la disparition après contact. Au niveau suivant, A381 cite A327 et A338. Le suivi intermédiaire appartient à l’audit. L’identité du porteur au niveau suivant reste ouverte.
- AS66 A19 situe le franchissement entre les images 5 et 6. À A127 les trois images sans mouvement ne confirment aucune traversée. SS02 A84, A130 et A491 gagnent chacun un Why et un Observed. Le Check était déjà certifié.
- LS19 conserve à A190 les échéances à 14 et 21 gestes, puis actualise les deux distances jusqu’à A194. Les quinze Why à une seule recharge ou aucune restent réservés. GARE ordonne les deux arrivées à A33–34. Le trajet individuel à A51 reste incertain.
- PIPE A14 distingue l’ouverture orientée vers le bas dans le retour de celle à gauche recherchée par le plan. Les six anciens tests de formulation sont réconciliés. GRIL distingue le clic initial des décalages nécessaires pour pouvoir exclure une possibilité.

## Source et contrôles

Source commune `d284fbc4e2f8748348d2272333c93e65fa5bab11`. [Parcours et Chromium](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440), dix groupes réussis dès la première tentative, 519 tests et TypeScript. Les 21 parcours depuis L1 totalisent 136 niveaux et 3 882 gestes. LS20 conserve sept niveaux, 393 gestes et 1 179 champs. Les 143 budgets, préfixes et effets physiques sont comparés indépendamment. Chromium vérifie les 11 646 champs, avec 643 décisions ciblées et neuf renvois, soit 652 visites.

WA30 L9 consomme 48 940 ms sur 51 000, marge 2 060 ms contre 9 797 ms en P10. Les 66 gestes passent. Les six retours A608–613 correspondent aux attentes. Les coûts mesurés portent sur le niveau, sans durée isolée pour chaque décision.

[Continuité](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284102), 30 tâches réussies, 872 tests, 27 parcours, 175 niveaux et 4 945 poursuites. [Qualification](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48811274556), [archive 16537710142](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48811274556/artifacts/16537710142). Temps mural jusqu’à la dernière de ces validations, 24 min 18 s. Pic de 19 tâches. Les dix groupes représentent 62 min 32 s cumulées dont 20 min 39 s actives. La durée jusqu’au contrôle d’intégrité figure dans son archive.

Après validation, main `1e48ce6c03513fe87ef14be3f751fe5031a7fd01` est déjà inclus. Zéro retard, aucun changement de production après le gel. Les registres du lot et de main concordent. Les 12 285 signatures hors lot restent présentes. La demande de livraison postérieure à la consigne initiale prévoit l’intégration du lot 4 et la publication du site, avec contrôle séparé des empreintes de compilation.
