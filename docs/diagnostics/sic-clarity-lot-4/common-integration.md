# Remise commune · lot 4 · troisième campagne

[Bilan et notes](pass-3/README.md) · [Ajouts par champ](pass-3/delta.json) · [104 exemples](pass-3/examples.md) · [Repères d’écran](pass-3/playground.md) · [Remise précédente](common-integration-pass-2.md)

La comparaison du 2026-12-10 20:42:48 UTC donne [`7478138f2982176d478f6eb3f3468525b45c17a1`](https://github.com/yannick-fontan-1981/sra-playground/commit/7478138f2982176d478f6eb3f3468525b45c17a1) face à [main `8ba33093ab9a5df17b87dfc1e78ff1cf37d76a65`](https://github.com/yannick-fontan-1981/sra-playground/commit/8ba33093ab9a5df17b87dfc1e78ff1cf37d76a65), 46 commits en avance et zéro en retard avant cette remise. La PR [#319](https://github.com/yannick-fontan-1981/sra-playground/pull/319) reste la dernière intégration. La [#320](https://github.com/yannick-fontan-1981/sra-playground/pull/320) est ouverte. Aucun nouveau commit de main à intégrer, aucun conflit ni fusion de synchronisation. Le dernier commit de remise contient uniquement les documents et leur vérification. Son SHA exact est celui de la [révision de ce fichier](https://github.com/yannick-fontan-1981/sra-playground/commits/codex/sic-clarity-lot-4/docs/diagnostics/sic-clarity-lot-4/progress.md) et figure dans le résumé du [contrôle de remise](https://github.com/yannick-fontan-1981/sra-playground/actions/workflows/sic-lot4-verify-pass3.yml?query=branch%3Acodex%2Fsic-clarity-lot-4).

Branche `codex/sic-clarity-lot-4`. Dernier code [`e80fcf39bcfdd0e734c670d9c0bf31547b832eef`](https://github.com/yannick-fontan-1981/sra-playground/commit/e80fcf39bcfdd0e734c670d9c0bf31547b832eef). Les sources distinctes des 21 rejeux sont conservées dans [l’index](pass-3/index.json). Le [contrôle du dernier rendu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48642296604) vérifie les reçus de la [continuité native](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634426908) et leur SHA d’origine. Les contrats de jeu et les seuils sont inchangés.

## Conserver les faits de chaque branche

Le [relevé des têtes](pass-3/sync.json) décrit les références consultées. Pour les longues comparaisons GitHub limitées à 300 fichiers, le contrôle des recouvrements a été découpé à partir de `21426d57` puis `9f10b880` pour le lot 1, et de `a43e434d` pour la dernière série du lot 3. Il s’agit des points de raccord connus sur les travaux en cours. Reprendre les différences depuis les nouvelles têtes au moment de l’intégration.

| Lot | Tête lue | Détail à préserver |
|---|---|---|
| 1 | [e5287633](https://github.com/yannick-fontan-1981/sra-playground/commit/e52876338b479c57ea5c6043e15df6b2644c8687) | Garder la justification de traversée de surface dans `choice-route-rationales.ts`, les cas préparés et les adaptateurs de restitution. |
| 2 | [69941fbe](https://github.com/yannick-fontan-1981/sra-playground/commit/69941fbe6266ae9d5a2f31cbde801676fe15a2ba) | Rapprocher `measured-finding.ts`, `resolution-reasoning.ts`, `choice-prepared-rationale.ts` et les ajouts de grammaire. Les familles de preuve gardent leurs contrôles de date et de provenance. |
| 3 | [56452b6f](https://github.com/yannick-fontan-1981/sra-playground/commit/56452b6fe0c7ea15c71497c0ac756c7b3a5910a7) | Préserver les décisions préparées de SS01 et SS05 en parallèle du Check de SC25. Séparer position mesurée, destination et retour pris en compte au geste suivant. |
| 5 | [a71b81cf](https://github.com/yannick-fontan-1981/sra-playground/commit/a71b81cf5f225c843a5e0adeaa6d7e813cbd0f28) | Vérifier les deux adaptateurs de mouvement couplé, les mesures de contact, la recharge et les hypothèses issues de l’exploration. |

### Risque concret sur les retours de deux motifs

Dans `coupled-motion.ts`, les deux branches affectent `resolutionObservation`. Le lot 5 fournit `sic.pair-probe-return.v1` pour la sonde de paire et le lot 4 `sic.framed-step.v1` pour les mesures directionnelles. Deux copies successives du même attribut écraseraient la première preuve. Distribuer par famille ou conserver les deux mesures dans une enveloppe typée lorsque les conditions se recouvrent. Vérifier les références antérieures et postérieures, l’acteur fixe et le motif distinct. Tester une correspondance ambiguë, une absence de preuve, une réfutation et un alignement déjà présent avant la commande.

Dans `framed-contact.ts`, garder la lecture du glyphe de `fog-glyph-explanation.ts` et l’observation datée du lot 4. Dans `choice-route-rationales.ts`, conserver la prudence de LS20 quand seule la possibilité d’une recharge est connue. Utiliser les distances et la réserve numériques quand elles sont toutes établies. LS19 L3 A66/30 manque de quatre mouvements. L6 A204/31 prévoit un passage à la recharge tout en disposant de 22 mouvements pour 17. L7 A225/5 est à égalité. L8 A317/39 mesure une réserve immédiate de 22, contre 19 à un contact ultérieur. Pour les gestes exploratoires, combiner aussi `public-input-exploration.ts`, `test-prepared-effects.ts` et les nouvelles branches de `reasoning-english.ts`.

## Ordre de qualification sur la source commune

1. Vérifier les types et les tests [par série](pass-3/runs.json). Reprendre en priorité AS66 L7 A126/10–127/11, LS19 L6 A174/1–175/2, SS02 L5 A226/40–227/41 et A242/56–252/66, SKBN L5 A89/20–90/21, SC25 L6 A152/46–153/47 et WA30 L2 A71/45–73/47.
2. Rejouer le corpus commun sur une source unique après rapprochement. Contrôler les 109 jeux, les 708 niveaux, la continuité native et les renvois visuels. GARE et PIPE changent la longueur de certaines listes de preuves. Vérifier séparément le geste et l’effet physique.
3. Régénérer les signatures après composition commune. Comparer chaque champ à l’hérité dans sa nouvelle chronologie. Les 9 267 propositions ne sont pas un registre importable. Les 35 Check absents de SS02 et toute formulation qui perd un détail utile restent sur l’hérité orange. Vérifier aussi les retraits de la deuxième campagne.
4. Contrôler les [310 repères](pass-3/playground.md), leurs images, la couleur et les huit sauts vers une observation antérieure. Pour les cas où les deux pièces changent de rôle, l’explication du retour doit attendre la mesure.

La qualification en production, la fusion dans main et la publication appartiennent à l’intégration commune. Le lot 4 n’a effectué aucune de ces opérations.
