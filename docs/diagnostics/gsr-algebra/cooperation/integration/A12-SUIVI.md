# A12 · Composition et coordination des acteurs

**96 niveaux gagnés sur 923 avec GSA autonome**, contre 86 dans le bras témoin. Dix gains, aucune victoire perdue. La campagne couvre 137 jeux depuis le L1. Elle atteint 223 niveaux, avec 127 arrêts et 700 niveaux inaccessibles derrière ces arrêts. Il reste 827 niveaux, dont 678 déjà gagnés par le mixte I16b.

**SS14 L1** est le premier crédit de ces campagnes autonomes absent de la référence mixte I16b. Les bras SIC de référence, mixte et autonome d'I16b s'arrêtaient à 80 gestes sans crédit. Le jeu était inclus dans les 137, hors des huit jeux de mise au point. Il ne s'agit pas d'un jeu tenu secret pendant le développement du projet. A12 gagne avec 23 déplacements, six commandes de contact ou poussée, trois tentatives de transfert et deux sélections. Parmi les 34 gestes, 25 prédictions sont confirmées, huit réfutées et le dernier geste donne le crédit. Le rejeu local du même code reproduit les commandes, états publics avant et après, tickets et crédits des 34 gestes.

[Campagne GitHub](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50722284416) · [Code testé](https://github.com/yannick-fontan-1981/sra-playground/commit/90f8feb202f72850d1924c5e4f42c6162c2ca117) · [137 jeux](A12-games.csv) · [923 niveaux](A12-levels.csv) · [Divergences](A12-divergences.csv) · [Rapport calculé](A12.json)

## Gains et arrêts

| Jeu | Gain depuis le L1 | Gestes A12 | Gestes du mixte à départ identique | Arrêt A12 |
|---|---|---:|---:|---|
| SS06 | L1 | 33 | 36 | L2 |
| SS07 | L1 | 43 | 54 | L2 |
| SS08 | L1 | 28 | 42 | L2 |
| SS09 | L1 | 52 | 133 | L2 |
| SS10 | L1 | 74 | 73 | L2 |
| SS11 | L1 | 31 | 63 | L2 |
| SS12 | L1 | 50 | 77 | L2 |
| HDL2 | L1, L2 | 34 puis 41 | 48 au L1, départ différent au L2 | L3 |
| SS14 | L1 | 34 | échec à 80 | L2 |

Chaque ligne partait de zéro victoire autonome. Les huit L1 communs au mixte ont tous des commandes différentes, dont sept parcours plus courts. Sur les 96 victoires, 46 parcours différents et 34 identiques sont établis à départ commun. Quinze autres départs ne sont pas comparables. SS14 n'a pas de parcours gagnant mixte de référence.

## Apprentissage et portée

- **Avant**. Sur SS06 à SS09, A11c rejouait la première direction après une variation de l'image. Une orientation peut changer sans translation. Les acteurs et les contacts étaient alors absents de l'arbitrage.
- **[Acteurs](../../../../../src/gsa/team.ts)**. Le lecteur commun fournit une géométrie et des objets. GSA construit les hypothèses de commande, d'affectation aux buts, de charge et de pression. Il explore les transitions physiques élémentaires de `relaySingleSteps`. Il choisit l'acteur, facture le changement de sélection, simule la préparation et confronte le premier geste au retour public. Une sélection réussie établit le contrôle. L'effet du contact exige un retour distinct.
- **SS06 L1**. Au quatrième geste, l'entrée d'une caisse sur une plaque déplace aussi des objets à distance. La prévision partielle échoue. La lecture du nouveau miroir modifie le plan. **SS07 L1** teste une traction. **SS09 L1** révèle qu'un déplacement peut entraîner un autre acteur. **SS10 L1** dissocie une marque franchissable d'un acteur supplémentaire et réserve les charges à la construction du passage. **SS12 L1** montre un déplacement simultané de deux charges, puis la traversée sur les appuis.
- **[Prises](../../../../../src/gsa/grip.ts)**. GSA reconstruit l'accès à partir des poignées, des pièces, des contours et des commandes visibles. Il exploite les transitions de contact et la translation relative. HDL2 L1 fournit les premières observations de prise. Les règles sont réutilisables au L2 si pas de grille, interface, commande d'interaction et motif de prise correspondent. Une observation contradictoire révise l'effet du contact. Une observation ambiguë arrête ce modèle.
- **Transfert**. Les axes documentés sont associés à la forme, au pigment observé et aux commandes. Une autre direction mesurée révise l'association. Tests sur SS07 et SS12 après translation horizontale et permutation de couleurs. Des tests séparés vérifient les permutations de commandes, les contradictions et les cas ambigus. Les mêmes familles de dessins restent requises. Le transfert d'axes sur tous les jeux n'est pas démontré.
- **Limites**. Les hypothèses de mécanique sont en partie écrites à la main. La [recherche](../../../../../src/gsa/best-first.ts) est pondérée et bornée. Elle ne garantit ni optimalité ni impossibilité. Des étiquettes d'opération ne prouvent pas l'exécution des 443 capacités. Le mode autonome du banc réutilise des lecteurs, simulateurs, modules et connaissances partagés avec SIC. Aucune commande ne vient du planificateur SIC. Le site conserve son mode précédent.

## Contrôle

Le témoin A11c et le bras A12 ont la même graine, les mêmes budgets, le même groupe d'exclusion pour l'analogie et le même point de départ par jeu. Le seul changement d'arbitrage entre les bras est l'admission des deux modèles de coordination. Le témoin reproduit les crédits, les comptes de gestes, les fréquences de méthodes et les retours par niveau d'A11c. Les archives des 274 parcours ont été décompressées et leurs empreintes, chaînes de tickets, commandes et crédits vérifiés. A12 compte **7 802 gestes, 0 autorisation SIC**, dont 633 gestes de coordination sur 17 jeux. Les deux modèles interviennent sur les dix nouveaux parcours gagnants, qui cumulent 420 gestes, 383 confirmations, 27 réfutations et dix crédits. La comparaison mesure leur effet conjoint. Elle ne démontre pas la nécessité de chaque geste. Les [empreintes locales](A12-check.json) correspondent pour les 420 gestes, avec le prototype de développement sur les huit cibles et le SHA final du pilote pour SS14.

[Durées](A12-actions.json) de la campagne GitHub, 3 min 24 s du lancement au dernier contrôle, 48 lots équilibrés, pic de 20 lots. Les parcours cumulent 6 min 07,985 s dans les niveaux, dont 3 min 12,139 s pour A12. Les jobs de rejeu totalisent 42 min 56 s.

TypeScript et 31 tests locaux passent. Le contrôle local `npm run test:sic-continuity` réussit sur les 35 fichiers historiques d'A11b. Ce contrôle vérifie les reçus antérieurs. Aucune nouvelle campagne mixte de continuité n'a été lancée. L'échec historique du contrôle distinct SS09 à 3/8 reste ouvert. La modification du module SIC se limite à exposer la lecture de scène. Aucune fusion sur main ni publication du site.

## Reproduction sous Node 24

```powershell
$lab = 'docs/diagnostics/gsr-algebra/cooperation/integration'
node "$lab/i1-evidence.mjs" unpack brut-a12 "$lab/A12-native.br"
node "$lab/a12-review.mjs" brut-a12 "$lab"
node "$lab/i1-evidence.mjs" unpack mixte-i16b "$lab/I16b-native.br"
node "$lab/a11-compare.mjs" mixte-i16b brut-a12 "$lab" --a12
node "$lab/a12-view.mjs" A12.html
node --test "$lab/a12.test.mjs" "$lab/a11.test.mjs" "$lab/i16.test.mjs" "$lab/i9.test.mjs"
```

## Suite proposée

Reprendre SS08 L2 et HDL2 L3, où aucun geste de coordination ne passe. Puis comparer avec SS14 L2, où 52 gestes de coordination sont admis sans crédit. Distinguer une scène non reconnue, une recherche bornée sans solution, une erreur de lecture du retour et un plan inférieur lors de l'arbitrage. Conserver SS14 L1 comme contrôle de transfert.
