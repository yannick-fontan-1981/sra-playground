# RS-05K.3 · Résultats du 14 décembre 2026

[Plan](README.md) · [57 scénarios](SUIVI.md) · [Suivi natif par niveau](niveaux.csv) · [Empreintes, plafonds, temps et mémoire](levels.json)

## K.3a · Sept parcours depuis L1

SIC et observation obtiennent **19 crédits chacun**. Les commandes, les plans autorisés et les retours publics ont les mêmes empreintes à chaque niveau atteint. Chaque bras émet 2 155 actions, 1 annulation et 4 réinitialisations, soit 2 160 gestes. Aucun gain de résolution attribuable à la nouvelle lecture. Les gestes de la colonne des crédits incluent les reprises. Chaque jeu repart de zéro et conserve sa mémoire entre niveaux.

| Jeu | Crédits | Gestes par niveau crédité | Premier arrêt, actions et contrôles en plus | Lectures C01 | Indices géométriques | C02 |
|---|---:|---|---|---:|---:|---:|
| SS10 | 7 | 73, 61, 62, 41 dont une reprise, 18, 73, 82 | L8 · 150 | 265 | 86 | 0 |
| SS11 | 5 | 63, 29, 17, 31, 40 | L6 · 240 + 2 reprises | 186 | 1 | 0 |
| SS12 | 0 | — | L1 · 240 + 1 annulation | 152 | 128 | 0 |
| SS13 | 0 | — | L1 · 240 + 1 reprise | 90 | 0 | 0 |
| SS14 | 1 | 188 | L2 · 240 | 375 | 6 | 0 |
| SS15 | 0 | — | L1 · 240 | 240 | 0 | 0 |
| PRSM | 6 | 4, 4, 4, 4, 7, 5 | Terminé | 28 | 0 | 0 |

Les plafonds sont de 150 actions par niveau pour SS10 et PRSM, 240 ailleurs. Les niveaux non atteints restent sans mesure. Ces parcours complémentaires sont séparés du catalogue des 111 jeux. Les [pilotes RS-05](../mesure-rs05/README.md) créditaient SS13 en 68 puis 82 et SS15 en 47. Les trois crédits restent à retrouver dans le moteur commun. SS14 garde L1 en 188. Pour SS12 le premier crédit reste ouvert.

Le lecteur `coverage-v1` ouvre C01 sur **1 336 lectures sur 1 336**. Ce signal très fréquent discrimine peu. Les 221 indices géométriques historiques ne suffisent jamais à ouvrir C02 sur ces sept jeux. Le lecteur manque encore de schémas fonctionnels applicables. Il serait prématuré d’en déduire que les jeux ne comportent aucune obligation. Les lectures portent sur les observations examinées par le moteur, plusieurs gestes peuvent partager une lecture.

Les [contrôles COMB et TEQU](selective.json) conservent les six crédits de chaque jeu en 85 et 93 actions et les 79 et 5 propositions sélectives historiques, avec leurs prévisions et retours. C02 examine 85 et 5 situations. Les 79 et 5 schémas jugés complets ne fournissent aucune nouvelle réparation fonctionnelle. Les conditions de l’ancien lecteur restent en service pendant cette comparaison.

Sur le [banc natif de quatre gestes](integrity.jsonl), les trois modes SIC, observation et observation sans restitution conservent les mêmes décisions, retours et mémoire décisionnelle. Douze aperçus supplémentaires avec restitution laissent aussi inchangée la mémoire symbolique comparée au mode silencieux. Le [contrôle](integrity.mjs) neutralise uniquement le manifeste qui dépend du mode et l’heure de création des traces. La comparaison exhaustive de la mémoire normalisée se limite à ce banc. Les temps cumulés et pics de processus du CSV sont descriptifs, les exécutions concurrentes ne permettent pas d’attribuer une variation de latence au lecteur.

## K.3b · De quoi dépend une décision ?

Le [graphe](../../../../src/sic/inner-voice-support.ts) conserve les justifications minimales conjointes et alternatives. Les alias partagent la même racine. Le [rapprochement hors ligne](supports.json) vérifie 87 décisions sur LP85, COMB et TEQU et 189 retraits locaux de dépendances. Les trois décisions LP85 partagent 35 transitions. Un retrait local ne compte jamais à lui seul comme une commande changée.

Le [banc de retrait natif](withdrawal.json) enlève un fait à la lecture des preuves en conservant le monde et le préfixe. Sans retrait, avec retrait d’une preuve étrangère présente et avec une référence introuvable, le crédit coûte trois gestes. Le retrait de la preuve utilisée change le choix et porte le coût à quatre. Les deux contrôles négatifs ont des reçus distincts.

La [qualification temporelle des retours](../../../../src/sic/inner-voice-experiment.ts) est exercée séparément. Son raccordement aux hypothèses rivales avant la décision et la preuve de transfert restent à établir. L’égalité observée sur les sept parcours concerne K.3a.

## Reproduction

Le banc [levels.mjs](levels.mjs) existait dans la copie de travail à la tête `aadbb25ac` pour SIC et la première observation PRSM. Le lecteur et le banc ont été enregistrés dans `ffcb2b7ab`, tête des six autres observations. Vérifier les SHA du banc et les têtes dans les reçus. La tête seule ne décrit pas les fichiers alors en préparation. Pour une comparaison de politique, figer d’abord les sources. Chaque sortie brute est créée une fois. Réutiliser les sorties compatibles et choisir un autre dossier pour une nouvelle version.

```powershell
$k = 'docs/diagnostics/sic-raisonnement-symbolique/rs05k3'
$out = '.sic-iv08/k3a'
# Exemple pour un reçu manquant
node "$k/levels.mjs" $out observe SS12
# Une fois les sept paires disponibles
node "$k/compare-levels.mjs" $out
node "$k/table.mjs" "$k/levels.json"
node "$k/integrity.mjs"
node "$k/verify-selective.mjs" .sic-iv08/k2 $out
node "$k/check-support.mjs" .sic-iv08/k2 $out
node "$k/withdrawal.mjs"
```

Les deux contrôles hors ligne consomment les traces de décision conservées localement. Le dépôt contient les reçus agrégés et les scripts. Les essais unitaires sont repérés par identifiant dans le [suivi](SUIVI.md).