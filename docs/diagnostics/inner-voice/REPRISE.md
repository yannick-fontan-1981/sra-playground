# Reprendre Inner Voice · IV-06

[Bilan IV-05](iv05/README.md) · [Études par jeu](iv05/results.md) · [Prompt à copier](PROMPT-IV-06.md) · [Reprise IV-05 archivée](https://github.com/yannick-fontan-1981/sra-playground/blob/030d4de521e47ea1cdaa62f6b3648a28cd7dfd53/docs/diagnostics/inner-voice/REPRISE.md)

Dépôt `yannick-fontan-1981/sra-playground`, branche `docs/inner-voice-20261211`. Dernier code de qualification IV-05 `6683adfcf1d8a945558dd8d3798069958654b7f3`, suivi du bilan et de la reprise. Contrôleur commun figé avant révélation. Banc SS11 corrigé à `6ed43138`, 9 campagnes qualifiées dont les retraits séparés. Dernier main vérifié `0831c47de2efed3467355569a24bf52a3ac141e9`. Vérifier les références avant modification. Aucun changement de production, aucune intégration à main, aucune livraison Site.

Le [workflow de qualification](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48985219596) compare les artefacts de 31 campagnes avec les reçus avant expiration. [Historique complet, coûts et commandes](iv05/verification.md). Le [lecteur hors ligne](iv05/IV-05.html) expose les 57 cas sélectionnés du laboratoire. Le panneau ordinaire de la branche reste en observation. Les cas Nef et Saline sont consommés. Ne pas puiser de nouvelles épreuves dans la BCA.

## Contrôles depuis la racine

Node 24, dépendances npm, Python 3 et Playwright Python 1.56 avec Chromium (ou CHROMIUM_PATH). Le contrôle de continuité relit les manifestes et tickets archivés. Ne pas remplacer les anciennes preuves en exécutant une nouvelle qualification.

```bash
set -e
D=docs/diagnostics/inner-voice
node "$D/test.mjs"
node "$D/lecture.mjs"
node "$D/temoins.mjs"
node "$D/iv03/common.test.mjs"
node "$D/iv03/prsm-test.mjs"
node "$D/iv03/ss10.mjs"
node "$D/iv03/transversal.mjs"
node "$D/iv03/lecture.mjs"
python3 -B "$D/iv03/test-lecture.py"
node --test --test-concurrency=1 tests/inner-voice-*.test.ts tests/sic-resolution-summary.test.ts
python3 -B "$D/iv04/receipts.py"
python3 -B "$D/iv04/continuity.py"
node "$D/iv05/control.test.mjs"
node "$D/iv05/reserve.mjs" | diff - "$D/iv05/reserve.json"
node "$D/iv05/compare-actor.mjs"
node "$D/iv05/check.mjs"
python3 -B "$D/iv05/browser-check.py" "$D/iv05/browser-reports.json"
node "$D/iv05/reader.mjs"
python3 -B "$D/iv05/reader-test.py"
npm run typecheck
```

## Premier point à examiner

Suivre [PROMPT-IV-06](PROMPT-IV-06.md). Examiner le retour d'A43 actif et les obligations du plan à A44 et A55, puis remonter jusqu'à leur première apparition. Le premier changement d'action ne suffit pas si l'obligation conduit à refaire le détour. Conserver le témoin de régression A51 → A52 et l'autre côté A70 → A74 de l'exclusion durable. Les neuf sessions restent sans crédit en 240 gestes. La généralité après remise à zéro et le transfert hors famille demeurent ouverts.
