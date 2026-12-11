# SIC · lot 4 · sixième campagne en cours

Branche codex/sic-clarity-lot-4, départ fa8709a3 sur main 1e48ce6c, 81 commits devant et aucun derrière. [Remise précédente](pass-6/history.md). Les propositions et les couleurs restent celles de la cinquième campagne jusqu’aux contrôles du gel.

- [AS66](pass-6/controle.md) · 13 tests locaux. Distinguer le suivi des silhouettes et l’identité contrôlée. Vérifier les 53 comparaisons d’ouvertures au rejeu.
- [WA30 et GARE](pass-6/transport.md) · 109 tests. Comparer les échéances et les charges au gel.
- [SS02 et SKBN](pass-6/contacts-placement.md) · 24 tests. Vérifier les marques terminales sur le gel.
- [LS19 et CN04](pass-6/transformations.md) · 35 tests. Revoir le retour de rotation et les connecteurs au gel.
- [GABA et SC25](pass-6/contacts-preuves.md) · 70 tests dont cinq communs. Vérifier les largeurs et le contact avant admission.
- [PIPE, HPDL et TICT](pass-6/transformations-reglages.md) · 77 tests. Conserver les deux sens si les effets diffèrent.
- [CRAF, S5I5 et ZIPP](pass-6/contraintes.md) · 58 tests communs aux deux dernières séries de fluidité. Vérifier les deux centres A5 et les degrés A69.
- [FOGW, MIND et HANO](pass-6/enchainement.md) · 58 tests partagés. Revoir la borne conditionnelle et les transferts.
- [GRIL, SERI et PORT](pass-6/transport-vues.md) · 145 tests. Contrôler les deux fragments et les mesures localisées.

## Gel

Producteurs assemblés sur f044f603f69fee071d05c5ce7a94e07e46779a78. Le commit du [plan de rejeu](pass-6/request.json) lance les deux validations sur son propre SHA. Dix groupes selon les temps actifs des reçus précédents, 394 décisions ciblées et 46 fichiers de tests. Les trois plus longs jeux sont isolés. Aucun seuil ni signature modifiés. Contrôle sémantique local des 38 producteurs réussi. Les attestations finales proviendront de GitHub Actions.
- Gel [863b86ea](pass-6/source.json) · [rejeux](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48691148926) et [continuité](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48691148503). Le comparateur relit les 3 882 gestes de référence et les 1 169 pertes des campagnes précédentes. En attente des reçus complets.
- Gel 863b86ea, run 48691148926. [CN04](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48691148926/job/149667162445) 4,5/5, 84 réservés et 396 blancs affichés · [PORT](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48691148926/job/149667162445) 4,6/5, 6 réservés et 84 blancs affichés. [Détail](pass-6/summary.json) et [axes](pass-6/decisions.json).
- Gel 863b86ea, run 48691148926. [LS19](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48691148926/job/149667162547) 4,3/5, 294 réservés et 0 blancs affichés · [GRIL](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48691148926/job/149667162547) 4,4/5, 38 réservés et 0 blancs affichés · [TICT](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48691148926/job/149667162547) 4,5/5, 12 réservés et 67 blancs affichés. [Détail](pass-6/summary.json) et [axes](pass-6/decisions.json).
- Gel 863b86ea, run 48691148926. [AS66](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48691148926/job/149667162508) 4/5, 313 réservés et 0 blancs affichés · [SKBN](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48691148926/job/149667162508) 4,4/5, 7 réservés et 0 blancs affichés · [ZIPP](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48691148926/job/149667162508) 4,6/5, 2 réservés et 0 blancs affichés. [Détail](pass-6/summary.json) et [axes](pass-6/decisions.json).
- Gel 863b86ea, run 48691148926. [GABA](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48691148926/job/149667162557) 4,4/5, 232 réservés et 662 blancs affichés · [HANO](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48691148926/job/149667162557) 4,6/5, 0 réservés et 0 blancs affichés · [SERI](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48691148926/job/149667162557) 4,5/5, 22 réservés et 0 blancs affichés. [Détail](pass-6/summary.json) et [axes](pass-6/decisions.json).
