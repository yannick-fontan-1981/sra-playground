# SS11 · Passage du niveau 1 au niveau 2 avec IV-07 et la BCA

Les deux bras utilisent le moteur de `main` à `405f7fb9` et les modules du banc IV‑07 à `b9c8d95c`. Chaque bras charge SS11 une fois. Au crédit L1, le banc reprend la session SIC au lieu de créer un agent ou de charger directement L2. Le budget de comparaison est de 240 gestes par niveau.

Le bras BCA met à l’épreuve une règle issue de BCA‑02c et BCA‑02d. Un échange prouvé au premier niveau fournit un motif de tester une hypothèse locale au niveau suivant. Il faut une proposition d’interaction native d’un geste, un seul objet admissible et un rayon actuellement observable. La proposition reste soumise aux gardes et à l’arbitrage SIC. Le banc lie tout essai exécuté à la commande et au retour effectivement acquis. Un même essai exécuté sur le même rayon est écarté tant que les conditions observées restent identiques.

Le rapprochement porte sur les preuves de décision. Les modules d’affichage et le code de production sont hors du banc. Le dossier de sortie contient uniquement des commandes, leurs empreintes de transition et les mesures de l’essai.

## Reproduction

Avec Node 24, depuis la racine du dépôt. Le dernier contrôle lit les 82 commandes de la qualification IV‑07 après les parcours. Pour rendre ce commit disponible sur un clone neuf, récupérer `docs/inner-voice-20261211` depuis `origin`.

```text
node docs/diagnostics/ss11-iv07-bca/compare.mjs iv07 <dossier-de-sortie>
node docs/diagnostics/ss11-iv07-bca/compare.mjs bca <dossier-de-sortie>
node docs/diagnostics/ss11-iv07-bca/compare.mjs compare <dossier-de-sortie>
```

Le contrôle exige le crédit à A82 dans les deux bras, l’égalité de leurs commandes et retours sur L1, puis l’égalité des commandes avec le rejeu IV‑07 qualifié.

## Résultat natif

| Variante | Crédit L1 | Gestes au L2 | Crédit L2 |
| --- | ---: | ---: | --- |
| IV‑07 seul | 82 | 240 | Aucun |
| IV‑07 et règle BCA | 82 | 240 | Aucun |

Les **322 commandes et leurs empreintes de transition** sont identiques. Les 82 premières commandes correspondent aussi au rejeu IV‑07 qualifié. Dans le bras BCA, la règle a examiné 112 décisions après le premier crédit. Aucun essai n’a réuni les conditions d’admission. Le raccordement a donc été évalué sur le parcours continu, et le gain potentiel d’un essai exécuté par cette règle reste à mesurer.

Un contrôle local de la règle a vérifié l’activation après crédit, l’abstention en cas de cibles concurrentes, le refus d’un doublon après exécution et la réadmission après changement du rayon observé.

## Fusion des branches et intégration native dans PRSM

La branche contient les deux fusions Git, BCA‑02d réversibilité à `b2a842022` et Inner Voice à `b9c8d95c`. Les conflits dans les trois fichiers du banc SS11 ont été résolus en gardant le rejeu continu. Dans le moteur de PRSM, le comparateur BCA établit séparément les retours de mesure et de séparation. Inner Voice peut préserver une séparation attestée malgré l’échec d’une mesure. Le moteur ne réemploie cette préférence au niveau suivant qu’après un contraste attesté et seulement à égalité des lecteurs avant la première mesure.

| Variante native | Rappel du rôle BCA | Révision Inner Voice | Crédits | Gestes |
| --- | --- | --- | ---: | ---: |
| Référence | Retiré | Retirée | 6 | 33 |
| BCA | Actif | Retirée | 6 | 29 |
| Inner Voice | Retiré | Active | 6 | 33 |
| BCA + Inner Voice | Actif | Active | 6 | 28 |

Les bras BCA et combiné ont les mêmes 23 premiers gestes et retours. Au geste 24, sur la même grille, le premier clique à gauche et le second à droite. La décision combinée cite la séparation et son contre-exemple. La référence conserve le comparateur natif pour mesurer et répondre. Le retrait porte sur le rappel de rôle qui fait l’objet du raccord.

Lancer les quatre bras `reference`, `bca`, `inner`, `combined` dans des processus distincts avec Node 24.

```text
node docs/diagnostics/ss11-iv07-bca/prsm-native.mjs <bras> <dossier-de-sortie>
node docs/diagnostics/ss11-iv07-bca/prsm-native.mjs compare <dossier-de-sortie>
python -B docs/diagnostics/ss11-iv07-bca/prsm-browser.py dist <dossier-de-sortie>/prsm-combined.json
```

Le dernier contrôle utilise Playwright et Chromium, avec `CHROMIUM_PATH` facultatif. Il compare les commandes et les retours observés dans l’interface SIC au parcours mesuré par le banc natif.

### Vérification de la branche fusionnée

- **PRSM dans Chromium**. Le jeu affiche le WIN après six crédits et 28 gestes en mode SIC depuis L1. Toutes les commandes et les empreintes publiques avant et après concordent avec le banc natif.
- **SS11 dans le banc natif**. Les deux bras reproduisent le crédit L1 au geste 82 et continuent 240 gestes au L2. Les 322 commandes et transitions concordent. Le L2 reste sans crédit.
- **Contrôles**. Le typage, les onze tests ciblés Inner Voice et BCA et les sept rejeux de BCA‑02d passent. La suite élargie a signalé un témoin PRSM encore réglé sur l’ancien parcours. Le témoin relancé dans cette configuration passe. Quinze échecs du lot de tests élargi relancé séparément se reproduisent avec le code de `main` à `405f7fb9` et les mêmes fixtures.
- **Qualification du catalogue**. La [campagne de continuité SIC](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49002414792) a été lancée sur le commit moteur `275961eb4`. Le comparatif complet des 109 jeux reste à établir.
