# Remise commune · lot 4 après intégration de main

[Bilan et notes](pass-3/README.md) · [Dossier de fusion](pass-3/merged/README.md) · [Ajouts par champ](pass-3/delta.json) · [104 exemples](pass-3/examples.md) · [Repères d’écran](pass-3/playground.md) · [Remise de la passe 2](common-integration-pass-2.md)

La [source validée](https://github.com/yannick-fontan-1981/sra-playground/commit/fd9dba0f098b5098c097f22a7dc8438ed3ffcbc2) est `fd9dba0f098b5098c097f22a7dc8438ed3ffcbc2`. Main intégré et revérifié à la remise, [`1e48ce6c03513fe87ef14be3f751fe5031a7fd01`](https://github.com/yannick-fontan-1981/sra-playground/commit/1e48ce6c03513fe87ef14be3f751fe5031a7fd01). Le 2026-12-10 21:15:41 UTC, GitHub indique 49 commits propres et zéro en retard sur main à la tête [`b10f06b67d228cfdaaf2e6401e581325e412f556`](https://github.com/yannick-fontan-1981/sra-playground/commit/b10f06b67d228cfdaaf2e6401e581325e412f556). Cette remise de documentation et de contrôle ajoute un commit. Consulter le [dernier commit du suivi](https://github.com/yannick-fontan-1981/sra-playground/commits/codex/sic-clarity-lot-4/docs/diagnostics/sic-clarity-lot-4/progress.md) et le [résumé du contrôle GitHub](https://github.com/yannick-fontan-1981/sra-playground/actions/workflows/sic-lot4-verify-pass3.yml?query=branch%3Acodex%2Fsic-clarity-lot-4) pour son SHA complet. Aucun changement de code du moteur depuis la fusion.

Le lot 4 a intégré la PR #320 depuis main, en conservant le registre commun intact. Sur 117 fichiers, 113 sont identiques à main et quatre ont été rapprochés. Le [détail des choix de fusion](pass-3/merged/README.md) explique la priorité des preuves de contact et le repli limité de SC25. Les neuf groupes après fusion couvrent les 21 jeux depuis L1, les 136 niveaux et les 3 882 commandes sur un seul SHA. Les 30 contrôles de continuité du même SHA ont réussi.

Les seules différences de texte avec les séries individuelles sont deux Why de GABA L6 A346/1 et A347/2, tous deux conservés en orange. La PR #320 change les signatures de SS01 et SS05 uniquement. Les 4 727 admissions du lot 4 restent inchangées. Les 9 267 propositions exigent encore une qualification par champ dans le chantier des cinq lots.

## Conserver les faits de chaque branche

Le [relevé avant la PR #320](pass-3/sync-before-320.json) décrit les références consultées. Pour les longues comparaisons GitHub limitées à 300 fichiers, le contrôle des recouvrements a été découpé à partir de `21426d57` puis `9f10b880` pour le lot 1, et de `a43e434d` pour la dernière série du lot 3. Il s’agit des points de raccord connus sur les travaux en cours. Reprendre les différences depuis les nouvelles têtes au moment de l’intégration.

| Lot | Tête lue | Détail à préserver |
|---|---|---|
| 1 | [e5287633](https://github.com/yannick-fontan-1981/sra-playground/commit/e52876338b479c57ea5c6043e15df6b2644c8687) | Garder la justification de traversée de surface dans `choice-route-rationales.ts`, les cas préparés et les adaptateurs de restitution. |
| 2 | [69941fbe](https://github.com/yannick-fontan-1981/sra-playground/commit/69941fbe6266ae9d5a2f31cbde801676fe15a2ba) | Rapprocher `measured-finding.ts`, `resolution-reasoning.ts`, `choice-prepared-rationale.ts` et les ajouts de grammaire. Les familles de preuve gardent leurs contrôles de date et de provenance. |
| 3 | [56452b6f](https://github.com/yannick-fontan-1981/sra-playground/commit/56452b6fe0c7ea15c71497c0ac756c7b3a5910a7) | La PR #320 a rejoint main. Les décisions préparées de SS01 et SS05 sont conservées avec le Check de SC25. Séparer position mesurée, destination et retour pris en compte au geste suivant. |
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
