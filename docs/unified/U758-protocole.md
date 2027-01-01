# U758a · Généralité de la distinction entre lieu visé et lieu atteint

Protocole C après [U757](U757-destination.md). [F6 et F7](GSA-filiation-specialisation-apprentissage-continu.md). Le contrôleur strict et ses entrées correspondent exactement au gel natif U757a. Il contient déjà une analogie possible entre deux signes et l'hypothèse révocable de réciprocité. Ni la signification des marques ni l'existence de la liaison dans chaque univers ne lui sont indiquées. Le premier déplacement et la décision de projeter un retour sont construits en cours de jeu.

## Prévisions

1. Lorsqu'une marque de passage mène en arrière, relocaliser le porteur permet de continuer. La simulation de la réciproque peut être nécessaire pour le ramener au-delà de la séparation. Comparer chaque étape au maintien de la seule position et du seul sens observé.
2. Lorsque le détour mène d'emblée du bon côté, la relocalisation peut suffire. Lorsque les deux marques sont inertes, une arrivée locale doit rester locale.
3. La symétrie peut induire en erreur avec une relation à sens unique. Relever les premières hypothèses de retour, les confirmations et les démentis, y compris si le bilan de résolution est négatif. Une troisième marque semblable doit empêcher d'attribuer arbitrairement la destination d'un déplacement.
4. Réussir autant que le premier projet ou que le calcul direct ne valide aucun avantage de l'indexation. Une conclusion sur le choix doit isoler le premier geste changé. La différence avec un retrait sur un départ corrélé ne vaut pas preuve sur deux univers.

## Gel et limites

La graine est le SHA Git complet de la révision intitulée U758a, dans une copie propre. Aucun tirage avant ce gel. La seule illustration exposée du [simulateur](../../scripts/unified/paired-surface.mjs) donne 6/8 au modèle, au direct, au premier choix et à la permutation. Les autres conditions donnent 4/8. La [référence indépendante](../../scripts/unified/paired-surface-examiner.mjs) distingue les arêtes commandées des positions atteintes. Les états impossibles ou trop coûteux restent comptés. Les 13 tests avant gel incluent les huit poses de l'illustration et l'égalité d'ouverture. Les contrôles ont été réalisés sous Node 24.22.1.

Le [générateur](../../scripts/unified/paired-surface-draw.mjs) tire dix géométries dans chacune de quatre familles. Retour forcé en amont, raccourci possible en aval, seconde ouverture de contournement, troisième marque semblable sans pouvoir. Sept colonnes, cinq à sept rangées et une à trois absences supplémentaires. La signature normalisée exclut la géométrie de l'illustration et les répétitions à rotation ou réflexion près sans privilégier le sens des deux marques. Les séries U754 et U755 comportent deux autres groupes de signes absents ici. Le dessin et le mécanisme sont apparentés à des observations exposées. Ce contrôle ne prouve pas que toutes les tâches sont structurellement nouvelles.

Chaque géométrie admet quatre lois sous la même image. Transfert réciproque, aller seul, retour seul ou déplacement ordinaire. Deux apparences qui changent simultanément le dessin, la pose et la correspondance des couleurs. Première mesure, nombre de couples géométrie et loi réussis sous les deux apparences sur 160. Signaler aussi les 320 présentations, les gains et pertes par géométrie et par loi, les paires discordantes et les cas insolubles. Les deux apparences et les quatre lois sont corrélées.

La [campagne](../../scripts/unified/paired-surface-study.mjs) joue huit conditions et les répète dans un processus indépendant. Chaque instance repart de la mémoire vide, avec seulement l'image, le menu et le solde. Chaque départ prend fin au crédit, à la première abstention ou au dernier geste. Budgets de 10, 14 ou 18 gestes à géométrie fixe, 32 branches par occasion, 60 000 développements, 300 000 transitions, huit recherches, quatre investigations, douze sondes et 12 288 tests. Les deux processus doivent reproduire les empreintes des décisions et mesures. Aucune mémoire durable.

- Modèle de U757, sens observé seul, position seule, retrait total, maintien de la mesure sans effet, règle du premier projet, direct à hypothèses égales et permutation avec duplication.
- Graphe effectif `c5b0bf1817ba971c2749b524927893dd1fa710c946ddea4248f71d963e0dc8b7`, politiques `5cb96805046f81b879df71d7d548f29ede1d9be0c40a42962960a6ee2f2dddea`, mémoire initiale `ac79d7fb9fa6aa0fa4d444921db709aa31567f72abdcc9053ad2d1e64496cba1`.
- Rapporter coûts, décisions modifiées, résultats défavorables, fréquence des prévisions et concordance avec le lieu réel quand la géométrie de l'agent et celle de l'examinateur permettent un appariement. Distinguer les refus et déplacements non identifiables. Une recommandation de candidature D exigerait de surcroît une compatibilité prouvée avec le pilote complet. Aucune ouverture D ici.

```
node scripts/unified/paired-surface-study.mjs example
node --test --test-concurrency=2 tests/unified/common-paired-surface.test.mjs tests/unified/common-distributed-contact.test.mjs tests/unified/common-arcade-verdict.test.mjs tests/unified/common-cause-access.test.mjs
node scripts/unified/paired-surface-study.mjs draw ../u-lab/U758-trials.json.gz
```

Les deux premières commandes ont été jouées avant gel, la troisième est réservée à la copie gelée. La série est exposée dès lecture.
