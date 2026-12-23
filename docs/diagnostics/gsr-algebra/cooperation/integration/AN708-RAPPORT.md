# AN697–708 · Conditions de victoire et transfert AS66 vers GMAP

**GMAP L1 est gagné par transfert hors développement dans le protocole étendu.** À ordre et plafond identiques, la recherche locale, la perturbation des rôles et le retrait d’AS66 échouent. Le transfert sans filtrage gagne également, plus tard. La victoire est attribuable à l'analogie dans cette comparaison. Le filtrage apporte une économie de gestes et une meilleure stabilité dans les contrôles complémentaires.

Le banc historique conserve 22 premiers niveaux sur 137 dont 10 sur 35 hors développement. La campagne étendue franchit deux des 19 échecs communs, GMAP et SMLP. Les scores restent séparés. [Protocole initial](AN697-PLAN.md) · [Décision figée](AN704-PLAN.md) · [Relectures et retraits](AN707.json) · [Synthèse](AN708.json).

## AN697–701 · Quand une condition est-elle nécessaire ?

[Expériences sur les démonstrations](an698.mjs) de développement AN640 et AN653 de huit gestes au plus. Le dernier geste est identique pour toutes les variantes d'une procédure. Retirer un geste antérieur ou le remplacer permet de chercher des conditions. Inverser deux voisins ou en retirer deux sert à les réfuter. Chaque séquence distincte ne compte qu’une fois par procédure. Les 20 variantes interrompues ou sans dernier geste admissible restent hors du tableau. Au total 3 810 gestes natifs sur 56 procédures de 16 jeux.

| Modification avant le dernier geste | Passages | Échecs |
|---|---:|---:|
| Démonstration | 56 | 0 |
| Retrait simple | 55 | 111 |
| Remplacement à durée égale | 58 | 174 |
| Permutation de voisins | 77 | 34 |
| Retrait double | 31 | 107 |

[Le modèle](../../../../../src/gsa/goal-conditions.mjs) compare le rôle du geste, ce qui a changé, les types de réponse, la répétition, les relations avec les éléments pointés et les propriétés du préfixe. Pour un geste final fixé, il cherche une conjonction d’au plus trois propriétés communes aux réussites. Chaque propriété doit écarter un échec encore inexpliqué. Une réussite qui la contredit suffit à la retirer.

[Résultats avant révision](AN701.json). Sur les 55 procédures avec proposition, le filtre écarte 122 des 139 échecs réservés, mais refuse aussi 12 des 104 réussites. Les contre-exemples réfutent 11 des 78 propriétés proposées. Après révision, 43 procédures de 11 familles conservent à la fois un témoin de remplacement et un échec discriminant de la seconde série. Ces perturbations ont servi à réviser le modèle. La nécessité restante s’entend uniquement sur les interventions observées pour chaque procédure. Il n’y a aucune preuve de nécessité générale ni de suffisance.

## AN702–705 · Du filtre à la décision

Relecture des 3 094 gestes AN684 par série, avec vérification des empreintes intermédiaires et du crédit natif. Les 449 prédictions de victoire réfutées d'AN696 sont rejouées à préfixe identique, sans entraînement sur ces données.

| Comparaison | Cas | Même rôle et menu disponibles | Acceptés après conditions |
|---|---:|---:|---:|
| Fausses alertes AN696 | 449 | 203 | 83 |
| Gestes gagnants AN684 | 22 | 11 | 3 |

Sur les fausses alertes, 246 manquent de modèle compatible, 120 autres sont écartées par les conditions. Sur les 11 gestes gagnants comparables, huit sont refusés. Le [sélecteur](../../../../../src/gsa/goal-search.mjs) applique une préférence révisable et maintient les autres actions accessibles. Chaque famille vote au plus une fois. Aucun résultat futur ni identifiant du jeu cible dans le calcul du score. Les témoins utilisent le même menu public.

HID-09 est arrivé sur la branche pendant la campagne. La [mise en cohérence](https://github.com/yannick-fontan-1981/sra-playground/commit/12990178b9991cbfac162d6838286ed6d5511bb6) complète les quatre déclarations manquantes de l'ontologie. La relecture indépendante des 78 consultations du pilote montre [un changement sur THER](AN703.json), sans gain ni perte. La référence appariée reste AN684. Aucun changement d'arbitrage dans le joueur livré.

Sur les 137 premiers niveaux, deux essais locaux et au plus un essai supplémentaire de huit gestes chacun. Les 24 ouvertures mixtes déléguées après abstention conservent le score de référence. Les 113 autres trajectoires sont reprises après relecture. Les quatre méthodes consomment chacune 3 104 gestes, soit dix de plus que la référence. Aucun gain, aucune perte, 22 passages, dont 10 hors développement. Le transfert change la suite sur 20 des 24 ouvertures face au témoin local.

## AN706–707 · Deux passages dans une campagne séparée

19 jeux de validation et confirmation encore ouverts dans AN684 et HID-intentions. On conserve les deux essais locaux, puis chaque méthode dispose de 256 gestes supplémentaires par jeu, huit par départ. Un préfixe repris est payé en entier, une continuation directe coûte un geste. Les états publics identiques sont regroupés, au risque de perdre une différence invisible. Les scores intègrent tous les redémarrages. Aucune commande SIC dans la recherche.

| Politique | Passages | Gestes avec essais initiaux | États nouveaux | Prévisions de victoire confirmées |
|---|---|---:|---:|---:|
| Locale | SMLP | 4 995 | 548 | aucune prévision |
| Rôles décalés et préférence inversée | SMLP | 4 998 | 516 | 0/81 |
| Transfert sans filtrage | GMAP, SMLP | 4 959 | 626 | 0/194 |
| Transfert conditionnel | GMAP, SMLP | 4 841 | 661 | 1/118 |

Les états nouveaux excluent les observations des deux premiers essais. Les deux semences reproduisent ces résultats. Le seul crédit correctement anticipé sur 118 annonces invite à garder ces prévisions comme simples hypothèses. Les grilles initiales des deux jeux gagnés sont identiques entre séries. Les jeux réservés ont déjà été examinés dans ce chantier.

### GMAP L1, validation, famille 54

- Les gestes supplémentaires avant le passage passent de 212 sans filtrage à **95 avec filtrage**, soit 117 de moins. En comptant les 16 gestes initiaux, les totaux sont 228 et 111. Le chemin final comporte respectivement six et sept gestes. L’économie porte sur la recherche.
- La recherche locale échoue après 253 gestes supplémentaires, le témoin décalé après 256. Retirer toutes les familles échoue. Retirer uniquement AS66, famille 15, échoue aussi. Les trois autres retraits individuels préservent le passage. AS66 seule suffit au sélecteur en 101 gestes supplémentaires. Dans l’ordre habituel, retirer ses conditions tout en conservant ses procédures fait échouer la recherche. Retirer uniquement ses procédures laisse une réussite en 148 gestes.
- Le dernier geste de la variante conditionnelle change d'axe et réutilise une direction déjà employée. AS66 apporte l’appui à cette hypothèse. Sur le chemin de sept gestes, les positions 1, 2, 4, 5 et 7 sont sensibles au retrait et aux trois substitutions directionnelles à temps égal. [Les sous-séquences](AN708-sub.json) donnent quatre chemins gagnants distincts, dont un de cinq gestes qui se termine par une répétition. Un changement d'axe n’est donc pas nécessaire à toute victoire. La réduction à cinq gestes est obtenue après coup.
- Le gain satisfait le critère d’attribution à l'analogie face au témoin local et au témoin perturbé, avec retrait causal de la même source dans les deux séries. Il ne satisfait pas un critère plus strict exigeant l'échec du transfert sans filtrage. Le champ `replicated` du bilan mesure le premier critère et `qualifiedOnly` le second.

### SMLP L1, validation, famille 2

Les quatre variantes trouvent la même fin en deux gestes, un pointage puis une activation. La recherche locale y arrive en 93 gestes supplémentaires, le transfert en 95. Les retraits préservent le passage. Gain partagé, sans attribution à l'analogie.

## AN708 · Sensibilité à l’ordre des actions

[Contrôle complémentaire](AN708-ORDER.md) décidé après le résultat principal. Sur GMAP, les 24 permutations portent uniquement sur les priorités à score égal dans un même état. Elles ne constituent pas 24 niveaux indépendants. Aucun changement du plafond, de la grille ni des gestes initiaux.

| Modèle sur la même ouverture | Ordres gagnants sur 24 |
|---|---:|
| Transfert conditionnel complet | 24 |
| Recherche locale | 5 |
| Retrait d'AS66 | 11 |
| Conditions d’AS66 seules, aucune procédure étrangère | 24 |
| Même famille et même rôle, conditions ignorées, aucune procédure étrangère | 12 |

Sur 12 ordres, le transfert gagne et les deux témoins local et sans AS66 échouent ensemble. La dernière paire de lignes est une analyse exploratoire supplémentaire. Elle isole le contexte de la préférence pour le type de geste. Le transfert rend la recherche plus robuste sur cette ouverture. D'autres ordres permettent de gagner sans lui.

## Reproduction

Node 24 à la racine, branche avec l’historique Git des archives HID. Chaque appel sans écriture compare au reçu. Les calculs longs sont fractionnés. Les 488 [tests d’intégration](an708.test.mjs) passent sans omission.

```powershell
$lab = 'docs/diagnostics/gsr-algebra/cooperation/integration'
foreach ($i in 0..2) { node "$lab/an698.mjs" --part=$i }
node "$lab/an701.mjs"
foreach ($flags in @('base','replicate')) {
  $extra = @()
  if ($flags -eq 'replicate') { $extra = @('--replicate') }
  foreach ($i in 0..2) { node "$lab/an702.mjs" --part=$i @extra }
  node "$lab/an703.mjs" @extra
  foreach ($i in 0..2) {
    node "$lab/an705.mjs" --part=$i @extra
    node "$lab/an705.mjs" --part=$i --extended @extra
  }
  node "$lab/an707.mjs" @extra
  node "$lab/an708-sub.mjs" @extra
}
foreach ($i in 0..5) {
  node "$lab/an708-order.mjs" --part=$i
  node "$lab/an708-order.mjs" --part=$i --rules
}
node "$lab/an708.mjs"
node --test --test-concurrency=2 "$lab/*.test.mjs"
```

## Reprise

AN709–720 proposés. Distinguer les conditions qui aident à atteindre un état prometteur de celles qui suffisent au passage. Chercher des explications alternatives des quatre trajectoires GMAP, puis geler avant mesure une règle de sélection entre recherche locale et transfert. Réduire les fausses alertes à rappel contrôlé, viser une victoire sur une nouvelle famille avec une ouverture différente, puis revenir au budget court. Maintenir les contrôles par retrait de source, rotation des rôles et permutations de priorité.
