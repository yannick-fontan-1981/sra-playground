# U738 · Conserver les conditions non établies jusqu'au choix qui en dépend

[Plan](GSA-unification-modelisation-raisonnement-decision.md) · [Écart U737](U737-condition.md) · [Code 07702761a](https://github.com/yannick-fontan-1981/sra-playground/commit/07702761a4e1eb05781e28bba6789ff26c3e15d5) · [Preuves](evidence/U738b-obligations.json.gz)

Le même premier geste peut être justifié par deux plans d'inégale solidité. Dans le témoin de développement, les deux premières commandes placent une pièce de (59,8) à (47,27). Au troisième geste, les deux calculs sélectionnent (59,14). Le calcul précédent a déjà changé d'intention. Son projet dépend maintenant d'une reprise du programme appelant, alors que la nouvelle projection conserve une réalisation qui évite cette exigence. Le premier désaccord de commande intervient seulement au quatrième geste. Le premier calcul dépose en (25,32), le second en (25,37). Ce cas est consultable dans les lignes de la base 30 avec contrôle par saut, barre neutre, sans marge, sans signal, sens positif. Les coordonnées et rangs sont ceux du compte rendu de l'examinateur.

L'arbre de décision propage désormais jusqu'à la racine les mondes dont le témoin complet exige encore une condition non établie. À couverture égale, la comparaison interne puis le classement général préfèrent l'issue qui en exige le moins. Elle n'invente pas une observation de retour et n'écarte pas une possibilité conditionnelle lorsqu'elle est seule. Le retrait garde les calculs de placement et enlève ce suivi. Dans cette expérience, seule la condition de reprise alimente ce mécanisme.

## Verdict sur les cas exposés

| Condition | Gestes | Solde juste | Marge sans indice | Marge avec indice | Total |
|---|---:|---:|---:|---:|---:|
| Retrait | 22 344 | 504/768 | 252/384 | 384/384 | 1 140/1 536 |
| Suivi | 22 344 | 510/768 | 255/384 | 384/384 | 1 149/1 536 |
| Calcul direct et inversion, chacun | 22 344 | 510/768 | 255/384 | 384/384 | 1 149/1 536 |

Les 32 structures atteignent chacune la meilleure couverture compatible avec le budget et l'information de **cette distribution équilibrée**. Cinq sont résolues sur leurs 48 présentations. **18 gains et 9 pertes**, tous sur la même structure. 36 trajectoires divergent, en quatre ou cinq gestes. Il reste 387 échecs. Changer le pari peut déplacer ces échecs. Aucun gain en reconnaissance d'une famille nouvelle n'en découle.

Pour le suivi, 17 branches maximum, aucune coupure. 496 224 développements, 3 072 recherches, 31 216 538 opérations ou arêtes débitées, soit 9 036 de plus. Temps interne avec retour en ms, médiane 5,236, p95 9,706 et maximum 76,106. Environ 167 s CPU et 761 028 Kio au pic processus. Ces mesures simultanées ne permettent pas d'affirmer un gain de temps.

Les 160 parcours A+B restent identiques geste par geste au bras expérimental de U737. Chaque condition donne 0/80 sur A et 34/190 sur B, 5 jeux et 416 gestes. Pour le suivi, 29 branches au plus, p95 22,82 ms sous charge. La lecture historique intacte et le jury restent inchangés. Le retrait reproduit les choix de U737. Le nouveau calcul direct retrouve les décisions et les projections contrôlées du suivi. Les contrôles changent les questions au catalogue et n'isolent aucun bénéfice propre à son volume.

## Reproduction

Node 24.22.1, 27 tests ciblés avant gel. Quatre lots synthétiques lancés en parallèle, un par nom de politique. Les commandes de création utilisent une destination neuve et un checkout propre du gel de code. Le vérificateur fonctionne aussi à partir des archives du dépôt. 89 376 gestes de C et 1 664 de A+B rejoués.

```sh
node --test --test-concurrency=2 tests/unified/common-strategies.test.mjs tests/unified/common-inquiry.test.mjs tests/unified/common-decision.test.mjs tests/unified/common-schedules.test.mjs tests/unified/common-relations.test.mjs
node scripts/unified/open-preconditions.mjs ../u-lab/U738a-native model,direct,permuted,removed 4
node scripts/unified/open-preconditions.mjs development ../u-lab/U738a-c model
node scripts/unified/open-preconditions.mjs development ../u-lab/U738a-c removed
node scripts/unified/open-preconditions.mjs development ../u-lab/U738a-c direct
node scripts/unified/open-preconditions.mjs development ../u-lab/U738a-c permuted
node --max-old-space-size=4800 scripts/unified/open-preconditions-verdict.mjs ../u-lab/U738-conditions.json.gz ../u-lab/U738a-c ../u-lab/U738a-native
node --max-old-space-size=4800 scripts/unified/open-preconditions-verdict.mjs
```

Le prochain contrôle porte sur une autre épreuve déjà ouverte. Une libération de ressource future peut-elle rendre abordable la suite d'une enquête si elle ne peut jamais financer son propre déclenchement ?
