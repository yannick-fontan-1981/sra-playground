# SIC — lot 5 — reprise du 10 décembre 2026

Branche `codex/sic-clarity-lot-5`, base PR #318 `966661d1`. [Rapprochement des cinq lots](rapprochement-5-lots.md).

## Deuxième série vérifiée

[Rejeu de `72f7960ac2127f86618bf490b428fe3197739a7a`](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48552560803) depuis L1, 12 niveaux, 253 actions identiques à F, typage et 48 tests réussis. Les [12 liens entre pièces](placement-links-72f7960a.json) correspondent tous à l’ordre déjà décidé. [VOIS](vois-72f7960a-field-review.json) A182 précise la case (5,11) libérée pour la pièce de (5,10). [VALV](valv-72f7960a-field-review.json) A4 ne dit plus « preserve the other field » dans le retour proposé. Le champ (51,24) est le même que celui choisi à A5. Les deux notes restent à 4,0/5.

**Prochaine action** — reprendre le [point 694f435a](https://github.com/yannick-fontan-1981/sra-playground/tree/694f435a177f43fb793e084dca0cad2bf6d5fa75) et vérifier la dernière correction de chronologie de VALV A4. Le contrôle aligné est établi seulement dans le retour, le Why doit garder l’objectif de préserver un champ. Vérifier également VOIS A115, qui répète la destination trois fois. Les 48 tests locaux passent. Comparer depuis L1 avec la source de cette série avant de mettre à jour la synthèse.

## Première série VALV et VOIS

Source `d323f0ff0994394f952bd898262b1dfb336c31d5`, [run 48551127381](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48551127381). Les deux jeux ont terminé 12 niveaux et 253 actions depuis L1. Les neuf contrôles par jeu sont verts face à F. Les [506 empreintes et 253 cadrages](proof-recovery-concise-d323f0ff.json) confirment les parcours et les images. Typage et 42 tests réussis. Les planches sont dans l’artefact `16406548846`. Le premier essai sur `81536ff9` s’est arrêté au typage avant le jeu.

- [VALV](valv-d323f0ff-field-review.json) **4,0/5**, 57 actions. Sur les 28 Why modifiés, la médiane passe de 124 à 73 mots. À A25, « 15 pixels changed. » ne dit pas que le compartiment passe de 18 à 9 pixels vides et que les trois récepteurs gardent chacun 81 pixels vides. Le candidat mesuré justifie un essai à A26. Les images 6 et 7 d’A26 confirment seulement alors le transfert.
- [VOIS](vois-d323f0ff-field-review.json) **4,0/5**, 196 actions. Sur les 71 Why de L6, la médiane passe de 125 à 59 mots. La revue précédente avait laissé passer une incertitude périmée. A181 dit désormais « Action 180 showed purple for this arrangement. » A182 retire le voisin de droite et le centre redevient orange. Le lien entre les places à libérer reste à expliciter.

Le [contrôle de l’export](archive-return-audit-d323f0ff.json) sur `68a64ab573207edd0e4016ad9f6c90d37caa9c70` confirme les 1 443 paires de 14 jeux à leurs SHA natifs. 972 sont immédiates, 471 différées. Aucun accès anticipé au lecteur. [44 tests](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48551562829) dont deux contrôles de corruption et de chronologie. [Reçus](validation-runs.json).

Les réserves de cette série sont reprises dans la deuxième.

Les autres jeux conservent leurs [notes](REVIEW-REGISTER.md) et [repères](PLAYGROUND-OPEN.md). Le [point historique](https://github.com/yannick-fontan-1981/sra-playground/blob/10c2cfb8e8becdcfe6f412a13ac71a9f321fe312/docs/diagnostics/sic-clarity-lot-5/REPRISE.md) détaille les séries précédentes. Aucun changement sur main ou sur le site.
