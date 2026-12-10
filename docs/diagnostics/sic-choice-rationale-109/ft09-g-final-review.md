# FT09 G — relecture finale des 225 champs

## Verdict et périmètre

**Les 225 champs G sont relus et les 225 avis favorables récupérés sont confirmés.** Il s'agit des 75 actions du parcours local intégral, depuis L1 jusqu'à L6, avec trois jugements séparés par action. La lecture a commencé par L6, actions globales **63, 64 et 75**, puis a repris les six niveaux dans l'ordre. Chaque phrase a été confrontée à l'ancien texte de la même action, aux faits préalables retenus et à son retour public. Aucun producteur n'a changé et aucun rejeu natif supplémentaire n'a été lancé.

Source native : **`81e97572a31cb2b1592d21ab0f71e86de0d32066`**. Les avis portent sur les textes exacts de cette source. Le commit de publication des catalogues et du viewer reste distinct de ce SHA. F conserve sa note **4,4/5** et sa campagne `48395000648` sur `4f9d2632`.

| Niveau | Actions globales | Why relus / admis | Check relus / admis | Observed relus / admis |
| --- | --- | ---: | ---: | ---: |
| 1 | 1–4 | 4 / 4 | 4 / 4 | 4 / 4 |
| 2 | 5–11 | 7 / 7 | 7 / 7 | 7 / 7 |
| 3 | 12–25 | 14 / 14 | 14 / 14 | 14 / 14 |
| 4 | 26–41 | 16 / 16 | 16 / 16 | 16 / 16 |
| 5 | 42–62 | 21 / 21 | 21 / 21 | 21 / 21 |
| 6 | 63–75 | 13 / 13 | 13 / 13 | 13 / 13 |
| **Total** | **75 actions** | **75 / 75** | **75 / 75** | **75 / 75** |

La [projection isolée du catalogue G](ft09-g-final-admission-projection.json) donne **225 blancs, zéro orange et zéro absent**, sans conflit d'admission. Cette projection utilise le même contrôle de présentation que le viewer, mais n'en constitue pas l'ouverture dans un navigateur. L'activation du registre commun et le contrôle du site sont suivis séparément dans [candidate-g-progress.md](candidate-g-progress.md).

## Note G confirmée : 4,5/5, provisoire

| Axe | Note /5 | Motif de la relecture |
| --- | ---: | --- |
| Clarté | 4 | Les motifs, les couleurs requises et les cellules concernées sont repérables. Les Why 42, 44 et 45 restent trop longs pour une lecture facile. |
| Fidélité | 4,5 | L'effet inconnu reste un test ; les effets réemployés ont des retours acquis. Les faits et les textes recomposent exactement, avec les limites de source conservées. |
| Enchaînement | 4,5 | L'essai, la répétition, la réutilisation et les restaurations se suivent. Les gestes 69, 70, 73 et 75 pourraient rappeler plus directement la régression qu'ils réparent. |
| Preuves | 4,5 | Les 225 emplacements de journaux ont été revérifiés par empreinte. Les images publiques avant/après 63, 64 et 75 ont été inspectées. L'ouverture des liens du viewer relève du contrôle de livraison. |
| Couverture décisive | 5 | 38/38 moments repérés ont les trois phrases candidates, leurs faits et leur preuve préalable. Cet indicateur ne mesure pas à lui seul la facilité de compréhension. |

Calcul : `(4 + 4,5 + 4,5 + 4,5 + 5) / 5 = 4,5`. Périmètre : **75/75 actions et 225/225 champs**, six niveaux d'un reçu local G ; aucun résultat des 106 autres jeux n'est réattribué à G.

## Comparaisons prioritaires

Les numéros ci-dessous sont les numéros globaux du résumé. Au niveau 6, ils correspondent aux gestes **1, 2 et 13**. Les pixels `(x, y)` sont les repères affichés dans les phrases composées ; les anciennes phrases utilisent le coin de la cellule en ligne/colonne. Les deux repères sont rapprochés dans la preuve native.

### FT09 L6 — action 63

**Why — avant, texte préécrit**

> The marking at row 39, column 45 suggests a control. SIC needs to verify which cells it changes to decide whether it can make the field match the examples.

**Why — après, composition G admise**

> SIC tests the yellow cell at pixel (48, 42) before the planned repair to verify the predicted change of 2 cells. The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The white square directly above the green center of the small pattern at pixel (48, 50) requires the yellow cell at pixel (48, 42) directly above this pattern to match green. The gray square of the pattern at pixel (40, 26) requires the yellow cell directly above the selected cell to differ from green. The magenta mark points toward the cell directly above the selected cell. The effect of this click is unknown. The yellow cell directly above the selected cell would change temporarily to green, although green does not satisfy the requirement of this cell. The planned click at pixel (48, 34) would restore this cell to yellow, while the selected cell would stay green. The predicted changes would leave 12 unmatched cells. The plan with 13 clicks can satisfy 22 requirements if tests confirm the predicted effects.

**Check — avant, texte préécrit**

> Check for predicted color changes at row 31, column 45 from yellow to green and row 39, column 45 from yellow to green. The rest of the field should stay as it was.

**Check — après, composition G admise**

> Check whether the yellow cell directly above the selected cell and the selected yellow cell change to green. Check that the rest of the field stays unchanged.

**Observed — avant, texte préécrit**

> The predicted color changes appeared at row 31, column 45 from yellow to green and row 39, column 45 from yellow to green. The rest of the field stayed the same.

**Observed — après, composition G admise**

> The yellow cell directly above the selected cell and the selected yellow cell changed to green. The rest of the field stayed unchanged.

Le motif vert situé sous la cellule jaune impose le vert à celle-ci. Le motif supérieur impose au contraire que sa voisine du dessus reste non verte. SIC annonce d'abord l'expérience à deux cellules, puis le coût provisoire et le clic qui doit le réparer. L'effet reste explicitement inconnu avant le clic. Le retour confirme les deux cellules devenues vertes et autorise la réutilisation au geste suivant. Le Why apporte ce compromis causal absent de l'ancien texte ; le Check conserve « whether » et l'Observed ne reprend pas l'incertitude comme une victoire supposée.

Preuve : entrée `FT09:6:63` dans les [comparaisons](ft09-g-editorial-comparisons.json), exemple `63` dans le [paquet natif](ft09-g-editorial-source-proof.json.gz), et image avant/après ci-dessous. Les positions exactes et leurs empreintes sont conservées dans le paquet ; les [contrôles de cette relecture](ft09-g-final-review-checks.json) vérifient les journaux sources.

### FT09 L6 — action 64

**Why — avant, texte préécrit**

> The repair uses the measured effect of the control at row 39, column 21 to make the field match the examples.

**Why — après, composition G admise**

> SIC continues the repair plan from action 63. The white square directly below the green center of the small pattern at pixel (24, 34) requires the yellow cell at pixel (24, 42) directly below this pattern to match green. The magenta mark points toward the position directly above the selected cell. The neighbor directly above the selected cell is a pattern, so this pattern should stay unchanged. Action 63 confirmed the effect of this type of control. This click should reduce the mismatches from 12 cells to 11 cells. 1 cell would remain unmatched without this click.

**Check — avant, texte préécrit**

> Check for predicted color changes at row 39, column 21 from yellow to green. The rest of the field should stay as it was.

**Check — après, composition G admise**

> Check that the selected yellow cell changes to green. Check that the rest of the field stays unchanged.

**Observed — avant, texte préécrit**

> The predicted color changes appeared at row 39, column 21 from yellow to green. The rest of the field stayed the same.

**Observed — après, composition G admise**

> The selected yellow cell changed to green. The rest of the field stayed unchanged.

Le retour du geste 63 est nommé comme justification de réutilisation. Le lecteur retrouve la nouvelle cellule jaune sous le motif au centre vert. Le signe magenta pointe ici vers un motif, donc un seul changement de cellule est attendu et les autres pixels doivent rester stables. La progression de 12 à 11 écarts est une prédiction locale, confirmée par le retour séparé.

Preuve : entrée `FT09:6:64` dans les [comparaisons](ft09-g-editorial-comparisons.json), exemple `64` dans le [paquet natif](ft09-g-editorial-source-proof.json.gz), et image avant/après ci-dessous. Les positions exactes et leurs empreintes sont conservées dans le paquet ; les [contrôles de cette relecture](ft09-g-final-review-checks.json) vérifient les journaux sources.

### FT09 L6 — action 75

**Why — avant, texte préécrit**

> The repair uses the measured effect of the control at row 7, column 5 to make the field match the examples.

**Why — après, composition G admise**

> The return of action 74 supported the prediction. SIC continues the repair plan from the earlier explanation. The gray square directly to the left of the green center of the small pattern at pixel (16, 10) requires the green cell at pixel (8, 10) directly to the left of this pattern to differ from green. The magenta mark points toward the position directly above the selected cell. The position directly above the selected cell is outside the field. The earlier test confirmed the effect of this type of control. This click should reduce the mismatches from 1 cell to 0 cells. 1 cell would remain unmatched without this click.

**Check — avant, texte préécrit**

> Check for predicted color changes at row 7, column 5 from green to yellow. The rest of the field should stay as it was.

**Check — après, composition G admise**

> Check that the selected green cell changes to yellow. Check that the rest of the field stays unchanged.

**Observed — avant, texte préécrit**

> The winning animation shows all the predicted field edits, with the other cells preserved. The game recorded another completed level.

**Observed — après, composition G admise**

> Frame 1 shows that the selected green cell changed to yellow. The rest of the field stayed unchanged. SIC completed level 6.

Le dernier carré gris demande une couleur différente du vert à la cellule située à gauche du motif. La marque pointe au-delà du champ, ce qui explique l'absence d'un second effet. Le Check annonce le jaune ; l'Observed vérifie cette modification dans Frame 1 avant d'annoncer la complétion officielle du niveau. La raison est plus informative que l'ancien « measured effect », mais citer directement le geste 72 rendrait encore plus simple la compréhension de la restauration.

Preuve : entrée `FT09:6:75` dans les [comparaisons](ft09-g-editorial-comparisons.json), exemple `75` dans le [paquet natif](ft09-g-editorial-source-proof.json.gz), et image avant/après ci-dessous. Les positions exactes et leurs empreintes sont conservées dans le paquet ; les [contrôles de cette relecture](ft09-g-final-review-checks.json) vérifient les journaux sources.

![Observations publiques FT09 G avant et après les actions 63, 64 et 75](ft09-g-public-63-64-75.png)

## Parcours relu et questions encore ouvertes

Les niveaux 1 à 3 distinguent l'exigence du motif, le premier essai, la répétition sur une seconde cellule et la réutilisation. Au niveau 3, les carrés gris imposent une différence plutôt qu'une couleur unique : la phrase ne transforme pas cette différence en règle d'égalité. Les critères de priorité indiquent combien de motifs contraignent la cellule avant le départage par position.

Au niveau 4, les actions 31–34 expliquent pourquoi le rouge est un état intermédiaire alors que l'orange est requis. Le prochain changement reste inconnu ; 37 le mesure et 38 le confirme sur une autre cellule. Cette distinction empêche de lire une préparation comme une réussite déjà acquise.

Au niveau 5, les actions 42, 44 et 45 exposent les cellules utiles et les régressions temporaires. Elles restent longues : respectivement 268, 219 et 245 mots. Le Check et l'Observed énumèrent les couleurs différentes quand les cinq cellules ne changent pas de la même façon. Les actions 46–62 décomptent ensuite les écarts réellement restants, de 17 à zéro.

Au niveau 6, les positions affectées sont distinguées : une cellule en 63, un motif en 64 et 68, une position vide en 65, 73 et 74, puis l'extérieur du champ en 75. Les contraintes supplémentaires en 67 expliquent pourquoi les deux nouvelles cellules vertes sont utiles. Les restaurations sont compréhensibles avec leur repère visible, mais les liens **63→69, 66→70, 71→73 et 72→75** doivent devenir plus directs dans un futur producteur si l'objectif est de supprimer tout effort de mémoire.

**Aucun champ n'est refusé sur ce reçu FT09 G.** L'admission signifie une amélioration sur l'ancien texte de la même action, après lecture indépendante du canal. Elle ne signifie pas que chaque raison a atteint l'objectif final de lecture sans effort. Les limites de longueur, de rappel du contexte et de navigation visuelle restent ouvertes. Un texte différent doit être relu avant d'acquérir la même admission.

## Intégrité et vérification ciblée

- Les trois fichiers conservés correspondent à leurs empreintes natives : reçu, journal détaillé et événements. Les **225 emplacements** des 75 actions correspondent à leurs octets sources.
- Les 75 captures préalables sont antérieures à la commande. Les 225 textes composés, leurs anciens textes, leurs formes de clauses, leurs gardes et leurs jugements se recompilent exactement.
- Le seul écart de recompilation est le champ documentaire `historicalCatalogue` : le compilateur générique propose E pour les candidates postérieures à E ; le catalogue G récupéré pointe correctement sur F. Ce lien F est conservé. Cet écart ne concerne ni les textes ni leurs admissions.
- Les cinq suites ciblées relancées passent : **34 tests, zéro échec**. Elles couvrent notamment une référence de couleur modifiée, un motif non central, une restauration retirée, un retour contradictoire, une image finale absente et une preuve de contexte manquante.
- L'admission isolée accepte chacun des **75 Why, 75 Check et 75 Observed**, sans admission manquante ni collision.

Les [contrôles détaillés](ft09-g-final-review-checks.json), les [225 décisions éditoriales](ft09-g-qualification-review-notes.json), le [catalogue G](review-ft09-candidate-g.json), le [reçu G](candidate-g-ft09-native-quality-receipt.json) et les [journaux conservés](candidate-g-native-traces/) fixent le périmètre.

### Reproduire la projection après activation du registre G

```bash
node scripts/project-sic-native-editorial-admission.mjs   docs/diagnostics/sic-choice-rationale-109/ft09-g-editorial-source-proof.json.gz   docs/diagnostics/sic-choice-rationale-109/ft09-g-editorial-comparisons.json   docs/diagnostics/sic-choice-rationale-109/ft09-g-live-admission-projection.json
```

Prochaine vérification de livraison : ouvrir **FT09 L6, actions 63, 64 et 75** dans le viewer, contrôler les trois couleurs de champ, le retour avant/après et les liens vers le motif, l'effet acquis et le plan antérieur. Le présent rapport ne revendique pas cette navigation avant son exécution.
