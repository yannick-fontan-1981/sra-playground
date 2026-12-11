# SIC · Lot 2 · Campagne 6 en cours

[Série 4](campaign-6/serie4.md) · 34 retours de SS07 isolés pour la prochaine lecture, sans promotion automatique. [Projection sur les deux sources](campaign-6/checks/joint.json) conforme.

Série 3, [56 reformulations de SK48 et LOGI](campaign-6/serie3.md). Contrôle commun en préparation.

Série 2, [onze conditions immédiates](campaign-6/serie2.md) dont la première case du trajet préparatoire. Les onze retours hérités restent en orange.

Série 1, [lecture SS07](campaign-6/ss07.md) et [CGWL A1–15](campaign-6/cgwl.md). Les reçus sont conservés, les nouvelles propositions restent à signer et à contrôler dans Playground. Base de reprise 73afc39d, main 1e48ce6c.

# SIC · Lot 2 · Campagne 5 vérifiée

**Prêt pour le rapprochement coordonné des cinq lots.** Branche `codex/sic-clarity-lot-2`. Le lot n’est pas fusionné vers main et le site n’a pas été publié.

| Référence | SHA |
|---|---|
| Reprise initiale | `7314a0106521b9ca9aa370afbf7dc1a4b63babda` |
| Code et registre testés | `0681ed52370085531e6fdb374808fb13a671be38` |
| Tête avant synchronisation | `2e191ddfa839d757d4df14aa15dd9ed9f695b6c0` |
| Main vérifié le 10 décembre 2026 | `1e48ce6c03513fe87ef14be3f751fe5031a7fd01` |
| Tête après synchronisation | `2e191ddfa839d757d4df14aa15dd9ed9f695b6c0` |

Après la fin des contrôles, le [comparatif GitHub](https://github.com/yannick-fontan-1981/sra-playground/compare/1e48ce6c03513fe87ef14be3f751fe5031a7fd01...2e191ddfa839d757d4df14aa15dd9ed9f695b6c0) a confirmé main comme ancêtre direct ou indirect, avec 51 commits d’avance et 0 de retard. Aucun commit de fusion nécessaire. Seule la documentation avait évolué depuis le SHA testé. Le présent reçu ajoute la synthèse et un comparateur indépendant des rendus. Vérifier la tête distante en début de reprise. [Résultats et empreintes](campaign-5/checks/post-main.json) · [Intégration des avis](campaign-5/INTEGRATION.md) · [Historique avant la clôture](https://github.com/yannick-fontan-1981/sra-playground/blob/2e191ddfa839d757d4df14aa15dd9ed9f695b6c0/docs/diagnostics/sic-clarity-lot-2/REPRISE.md).

## Résultats acquis

- **Lecture** · [22 notes, cinq axes et fenêtres](campaign-5/BILAN.md). 231 actions relues dans les trois champs, 1 095 moments complets sur 1 120. Moyenne provisoire 4,23/5. Les 25 lacunes décisives portent toutes sur Check.
- **Migration** · 9 859 blancs sur 11 664, dont 3 Why et 7 Observed supplémentaires. 1 805 orange. Les [dix avis](campaign-5/verdicts.json) conservent les textes, les faits cités et les références. Aucune perte parmi les 9 849 anciens blancs du lot ou les 11 336 autres signatures. [Registre historique et compilation](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48675892782) validés après correction de SPOR.
- **Contrôles** · [48675892661](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48675892661) réussi. 482 tests, continuité sur 27 jeux, 175 niveaux et 8 551 commandes. [Chromium](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48675892661/artifacts/16470177874) a contrôlé 3 888 gestes, 11 664 champs, 11 656 images et 544 liens. R11L depuis L1 en direct, victoire après 97 gestes sur six niveaux. [Témoins SS01, SS05, CASC et SC25](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48675892661/artifacts/16467819885) préservés.

## Prochaine action exacte

Pour le rapprochement commun, utiliser [withFifthCampaign](campaign-5/import-reviews.mjs) et les contrôles de [INTEGRATION.md](campaign-5/INTEGRATION.md). Ne pas remplacer le registre des autres lots. Les 109 jeux, la fusion vers main et la publication restent à coordonner.

Pour une nouvelle campagne d’explicabilité, **ouvrir SS07 L1 A1–2**, reçu `bfd83733` de [l’archive 16461656309](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48656159747/artifacts/16461656309). Comparer le Check hérité à la clause attendue absente de `actors.measure_control_direction`. Distinguer, avant Up, le déplacement de la pièce orange, celui de la marque et l’absence de mouvement. Vérifier ensuite pourquoi Down peut contrôler le retour en (ligne 8, colonne 4). Relire A25 et A314 pour séparer formation hypothétique et réutilisation d’un appui. Passer à CGWL A1–3 puis A10–11 et A15. Garder chaque ancien texte supérieur en orange.

Réutiliser [les dix reçus](campaign-4/sources.json), [les 231 ancrages](campaign-5/readings.json) et le corpus `reviews-c5.json.gz` du rendu. Si la preuve native change, rejouer seulement les jeux touchés depuis L1. Garder les gros journaux dans les artefacts. Synchroniser depuis main à la fin de la prochaine campagne.
