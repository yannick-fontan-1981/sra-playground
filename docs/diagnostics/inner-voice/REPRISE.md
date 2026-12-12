# Reprendre Inner Voice · IV-05

[Bilan IV-04](iv04/README.md) · [Prompt à copier](PROMPT-IV-05.md) · [Lecture comparative](iv04/lecture.md) · [Reprise IV-03 conservée](https://github.com/yannick-fontan-1981/sra-playground/blob/e6fd3546a27fd6a8ce19526489102b744fdb489c/docs/diagnostics/inner-voice/REPRISE.md)

## État de la branche

Dépôt `yannick-fontan-1981/sra-playground`, branche `docs/inner-voice-20261211`. Dernier code IV-04 qualifié `27ad31e175ffcbb276251b1712baeb32b729190f` suivi des preuves et du bilan. Arbre src `bbe7be7d65454b114fba840fb458d01710b99ed1`. Vérifier les références distantes avant toute modification. Le dernier main observé est `0831c47de2efed3467355569a24bf52a3ac141e9`. Aucune intégration ni publication pour cette étape.

Les admissions, les stratégies SIC, le runtime et le moteur ont été gardés sur la base IV-03. Les travaux parallèles de main n'ont pas été importés. Les résultats de cette branche ne qualifient pas la projection d'un autre commit. Le [run de qualification](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48934152205) et le [run avec continuité](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48933414067) ont des sources différentes, détaillées dans le bilan. Réutiliser les certificats versionnés avant de recalculer.

## Contrôles depuis la racine, Node 24

Conserver les trois contrôles de reprise, les vérifications IV-03 et les vérifications IV-04. Le contrôle Chromium du lecteur historique utilise Playwright Python et, si nécessaire, la variable CHROMIUM_PATH.

```bash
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
```

Pour reproduire les comparaisons natives, lancer en série dans des processus distincts. Le contrôle LIFE utilise également Python 3. Les durées murales restent indicatives. Réutiliser les reçus avant tout nouveau calcul. Ne pas réécrire les preuves de la base antérieure lors d’une qualification de main.

```bash
D=docs/diagnostics/inner-voice/iv03
node --max-old-space-size=320 "$D/ss11.mjs"
node "$D/prsm-test.mjs" --replay
node --max-old-space-size=512 "$D/life.mjs"
node "$D/ss10.mjs" --native
```

## Prochaine étape

Suivre [PROMPT-IV-05](PROMPT-IV-05.md). Priorité à la différence entre répétition physique et nouvelle information sous un autre but. Geler la règle de révision et ses conditions d'abstention avant l'intervention. Ne conférer aucun veto de production. Maintenir la séparation entre essais construits et réserve inédite, indépendante de la BCA.
