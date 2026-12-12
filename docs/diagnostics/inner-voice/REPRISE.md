# Reprendre Inner Voice · IV-07

[Bilan IV-06](iv06/README.md) · [SS11](iv06/ss11.md) · [Vérification](iv06/verification.md) · [Prompt à copier](PROMPT-IV-07.md) · [Reprise IV-06 archivée](https://github.com/yannick-fontan-1981/sra-playground/blob/3351fa261c9a61822d1162bb06c0e510cfbf3159/docs/diagnostics/inner-voice/REPRISE.md)

Branche `docs/inner-voice-20261211` de `yannick-fontan-1981/sra-playground`. Gel SS11 et transfert 9a996bf732e2af4186acc12460d9392082a4c11d. Qualification GitHub 724dce1d2935ed20d160bd3a31be6ab67a93e84b. Dernier code exploratoire vérifié localement et poussé 7026f58a590dd1912af104d5984f2a79866f5ca7, suivi des bilans et de la reprise. Dernier main vérifié 0831c47de2efed3467355569a24bf52a3ac141e9. Vérifier les références distantes avant toute modification. Aucun changement du produit pendant IV-06, aucune intégration sur main, aucun déploiement.

## Contrôles depuis la racine

Node 24, npm ci, Python 3, Playwright avec Chromium installé ou variable CHROMIUM_PATH. La continuité réutilise les tickets archivés. Ne pas écraser les preuves historiques. Le rejeu des 48 cas est un contrôle de non-régression sur une réserve consommée.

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
node "$D/iv06/compare.mjs"
node "$D/iv06/effects-check.mjs"
node "$D/iv06/prsm-verify.mjs"
node "$D/iv06/transfer.mjs"
python3 -B "$D/iv06/browser-verify.py"
node "$D/iv06/reader.mjs"
python3 -B "$D/iv06/reader-test.py"
npm run typecheck
```

## Premier contrôle de compréhension

Comparer les deux extrémités du déplacement A53 puis A54 du parcours complet à l'entrée A95. Le premier Up de la préparation échange déjà les deux positions. Il interrompt le second. Première prédiction de l'observateur additionnel à A54. A122 et A184 conservent les coins du support. À A185 le motif composite échappe à la reconnaissance. Aucune règle d'échange n'a encore conduit le choix. Les parcours IC et ICM finissent les trois expériences à A52, aucun ne résout le niveau en 240 gestes. Garder le témoin A56 → A63 et les retards de I et de C seuls. L'épreuve suivante doit distinguer l'effet acquis, son usage et la nécessité de le conserver.
