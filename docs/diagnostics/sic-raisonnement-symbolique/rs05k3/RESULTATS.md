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

## K.3c · Ce que le troisième geste de CWSE départage

Le [contrôle natif](cwse.json) retrouve les six crédits en **4, 5, 40, 31, 36 et 79 gestes** depuis L1. Les 195 tickets ont été consommés. Les effets, plafonds et empreintes par niveau correspondent à la référence. **Aucun geste économisé.** Le [banc](native-rivals.mjs) observe les candidats avant l’émission du ticket, associe les prédictions au ticket réel, puis vérifie la commande envoyée et le retour recevable. Seul SIC dirige la partie. Les prédictions sont antérieures au retour de cet essai, leur conception a bénéficié de la trajectoire antérieure. CWSE est un cas de développement.

Sur 195 gestes, le [lecteur de réception](../../../../src/sic/reception-rivals.ts) trouve une seule occasion avec au moins deux emplacements occupés par des pièces incompatibles et une orientation admissible. Au L1, geste 3, deux orientations sont également informatives. SIC oriente à gauche. La pièce à gauche prend la couleur requise et celle de droite reste inchangée. Sur la première image stabilisée, seule la prédiction d’un effet sur la position visée concorde. Les hypothèses d’une correction de toutes les pièces de même couleur, de toutes les positions, d’un changement exclusivement ultérieur ou d’une absence totale d’effet échouent à prévoir ce retour. Les deux dernières prédisaient le même état immédiat. Ce test ne permet pas d’exclure des effets supplémentaires ultérieurs ou d’autres mécanismes. Le geste 4 apporte le crédit et ne prouve pas que la règle apprise a servi à choisir.

Les [essais de cohérence](unit-c.json) éprouvent séparément C03 sur transformations unidimensionnelles, C07 sur interventions comparables, C09 sur accès vérifiés par but et C16 sur inversion de rôles en contexte. Les certificats d’appariement, de garde et de suite des cas synthétiques sont fournis au lecteur. Leur établissement automatique sur d’autres jeux reste ouvert. T33 vérifie l’intersection des choix à historique public identique. T55 combine le [plafond des supports](../../../../tests/inner-voice-support.test.ts) et ceux des modèles et des essais.

La question suivante est de savoir si l’effet orienté établi en L1 suffit à justifier une action sur une nouvelle instance. Comparer le choix complet après retrait de cette preuve, conserver toute justification indépendante et tester une réapparition de la même forme avec une autre loi.

## K.3d · Réemploi et politique observable

Le [recalcul sur le geste 4](reuse.json) rétablit les cinq empreintes des prédictions du geste 3, puis lit le nouvel emplacement. Dans le plan qui vise à satisfaire les récepteurs, la couleur attendue vient du récepteur et l’écart vient de la mesure de la pièce. Le [lecteur](../../../../src/sic/reception-rivals.ts) associe le rôle à une commande du cadran. La règle conserve l’effet, la garde, la fenêtre et la provenance. Le retrait de la règle ou de sa justification supprime la proposition. La commande proposée coïncide avec SIC, qui disposait déjà d’une justification indépendante. Ce calcul rétrospectif ne prouve aucune influence sur le ticket historique.

[Quatre transformations](covariance.json) testent l’identité, la permutation des couleurs, la réflexion et leur combinaison sur les rasters enregistrés. Les deux orientations du geste 3 restent à égalité. La commande unique du geste 4 suit l’inversion du cadran. Les contrôles portent sur une interface transformée du même épisode.

Le [banc d’arbitrage](arbitration.json) réemploie la règle de CWSE dans deux simulations, une cible spatiale et une réserve. Chaque simulation fournit le lien de rôle avec l’interface et le modèle des transitions. Le coût de réapprentissage est nul dans ce cadre fourni. La découverte spontanée de ces liens reste à démontrer. Chaque cas existe dans deux mondes. Il y a quatre essais simulés par ligne et par politique. Tous reçoivent les mêmes commandes, gardes, coûts et ressources. Aucun modèle caché n’est transmis pour choisir la suite.

| Situation | B · meilleur coût par modèle, puis pire cas | C · même calcul avec départage BCA | D · suite conditionnée par les retours visibles |
|---|---|---|---|
| Le geste commun cache la distinction nécessaire | 0/4, arrêt après un geste | 0/4, même arrêt | 4/4 en trois gestes chacun, dont un test |
| Le geste commun révèle la distinction | 4/4 en deux gestes | 4/4 en deux gestes | 4/4 en deux gestes |
| Coût égal des deux choix | 4/4 en deux gestes | 4/4 en deux gestes | 4/4 en deux gestes |

En cas d’égalité, l’ordre de l’interface départage les commandes restantes. Le retrait de la règle ou de sa racine modifie le premier geste de D dans le dernier cas, sans changer le coût. Le retrait du fait étranger laisse le choix intact. Dans le premier cas, le bénéfice de D vient de la vérification de la suite, indépendamment de la règle. Voir les [contrôles de politiques](unit-d.json) et [le calcul](../../../../src/sic/inner-voice-policy.ts). La garantie se limite aux mondes déclarés. Un arrêt par manque de calcul ne prouve aucune impossibilité.

**Limite du comparatif** · A est observé sur CWSE. B, C et D sont comparés en laboratoire. Le raccordement au même point de choix natif et la comparaison à quatre sur les mêmes entrées restent à faire avant le gel. La plupart des essais par scénario sont des contrats locaux avec des données contrôlées. Les résultats ne prouvent ni 56 capacités généralisées ni le transfert à un nouveau jeu.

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
$env:SIC_REPLAY_REFERENCES = 'docs/architecture/sic-replay-reference-levels-20261126.json'
node --import "./$k/native-rivals.mjs" scripts/check-sic-chronological.mjs CWSE auto "$out/cwse.jsonl" 1 sic observe
node "$k/compare-rivals.mjs" .sic-iv08/k-parts/rs05b-16/strict.jsonl "$out/cwse.jsonl"
node "$k/public-replay.mjs" .sic-iv08/k-parts/rs05b-16/strict.jsonl CWSE "$out/reception.json"
node "$k/reuse-reception.mjs" "$out/reception.json"
node "$k/covariance.mjs" "$out/reception.json"
node "$k/arbitration.mjs"
```

Les deux contrôles hors ligne consomment les traces de décision conservées localement. Le dépôt contient les reçus agrégés et les scripts. Les essais unitaires sont repérés par identifiant dans le [suivi](SUIVI.md).