# SIC — lot 5 — reprise du 10 décembre 2026

Branche `codex/sic-clarity-lot-5`, base PR #318 `966661d1`. [Rapprochement des cinq lots](rapprochement-5-lots.md).

## Série VALV et VOIS

Source `d323f0ff0994394f952bd898262b1dfb336c31d5`, [run 48551127381](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48551127381). Les deux jeux ont terminé 12 niveaux et 253 actions depuis L1. Les neuf contrôles par jeu sont verts face à F. Les [506 empreintes et 253 cadrages](proof-recovery-concise-d323f0ff.json) confirment les parcours et les images. Typage et 42 tests réussis. Les planches sont dans l’artefact `16406548846`. Le premier essai sur `81536ff9` s’est arrêté au typage avant le jeu.

- [VALV](valv-d323f0ff-field-review.json) **4,0/5**, 57 actions. Sur les 28 Why modifiés, la médiane passe de 124 à 73 mots. À A25, « 15 pixels changed. » ne dit pas que le compartiment passe de 18 à 9 pixels vides et que les trois récepteurs gardent chacun 81 pixels vides. Le candidat mesuré justifie un essai à A26. Les images 6 et 7 d’A26 confirment seulement alors le transfert.
- [VOIS](vois-d323f0ff-field-review.json) **4,0/5**, 196 actions. Sur les 71 Why de L6, la médiane passe de 125 à 59 mots. La revue précédente avait laissé passer une incertitude périmée. A181 dit désormais « Action 180 showed purple for this arrangement. » A182 retire le voisin de droite et le centre redevient orange. Le lien entre les places à libérer reste à expliciter.

Le [contrôle de l’export](archive-return-audit-d323f0ff.json) sur `68a64ab573207edd0e4016ad9f6c90d37caa9c70` confirme les 1 443 paires de 14 jeux à leurs SHA natifs. 972 sont immédiates, 471 différées. Aucun accès anticipé au lecteur. [44 tests](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48551562829) dont deux contrôles de corruption et de chronologie. [Reçus](validation-runs.json).

**Prochaine action** — corriger VALV L1 A2 et A4, puis VOIS L6 A134/139, A169–170 et A181–184 à partir du plan déjà retenu. Rejouer uniquement ces deux jeux depuis L1. Reprendre chaque verdict de cette série et actualiser le registre de synthèse après vérification. Garder les 253 Observed hérités, sans admission commune.

Les autres jeux conservent leurs [notes](REVIEW-REGISTER.md) et [repères](PLAYGROUND-OPEN.md). Le [point historique](https://github.com/yannick-fontan-1981/sra-playground/blob/10c2cfb8e8becdcfe6f412a13ac71a9f321fe312/docs/diagnostics/sic-clarity-lot-5/REPRISE.md) détaille les séries précédentes. Aucun changement sur main ou sur le site.
