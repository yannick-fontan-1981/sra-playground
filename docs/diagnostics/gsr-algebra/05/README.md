# Lot 05 · Composer et contrôler une suite d’effets

**15 décembre 2026.** Le pilote calcule la suite attendue avant le premier ticket. Il compare chaque retour au moment où V6 le reçoit. Le lecteur garde le choix des actions et la reconnaissance des objets. V6 reste seul responsable de l’exécution et de la clôture du préfixe.

## Mesures depuis le niveau 1

| Moteur et mécanisme | Niveaux terminés | Gestes | Retours confirmés | Contredits | Frontières de niveau |
| --- | ---: | ---: | ---: | ---: | ---: |
| HDL2 · groupe de porteurs, appuis et passage | 5 | 202 | 147 | 1 | 3 |
| HDL3 · déplacement d’assemblages | 3 | 130 | 94 | 0 | 3 |
| RLAI · relais binaires | 6 | 16 | 5 | 0 | 5 |
| RSRV · réservoirs cycliques | 6 | 18 | 7 | 0 | 5 |

Les colonnes de retour concernent les séries projetées et les essais déterminés sur les appuis. Les gestes isolés hors de ce domaine restent au lecteur. Un changement de niveau clôt la série sans confirmer l’état de la grille précédente. Les parcours testés utilisent une famille native isolée par moteur. Les empreintes des images avant action et des commandes sont conservées sur les deux grilles par rapport au lecteur du lot 04 sans pilote. Sur les deux jeux de compteurs, le test compare les parcours avec et sans projection dans la même exécution. Aucune économie de gestes mesurée.

- **HDL2.** Au geste 34 du niveau 1, le contrôle natif contredit la dernière pose prévue dans une série de quatre. La suite est réévaluée. Sur les cinq niveaux, 76 retours confirmés incluent au moins une case de passage visible. Chaque case doit être prévue ouverte avant son occupation. Les quatre essais unitaires dont les lois divergent restent confiés au mécanisme expérimental existant.
- **Contrôle négatif.** Sur RLAI, le banc remplace le premier retour par l’image initiale. L’énergie n’a donc pas baissé sur l’image reçue. La série de deux clics se ferme après un ticket. Ce retour altéré est exclu du tableau.
- **Domaine fini.** Les quatre états initiaux de deux interrupteurs et les seize suites de quatre commandes donnent 256 états intermédiaires vérifiés par masque binaire. Les tests retirent aussi une preuve et un invariant, confrontent deux hypothèses et interrompent le calcul au plafond.

## Architecture et reproduction

[Composition](../../../../src/sic/algebra/transitions.ts) · [Adaptateurs](../../../../src/sic/transition-readers.ts) · [Tests de grille](../../../../tests/gsr-algebra-transitions.test.ts) · [Tests des compteurs](../../../../tests/gsr-algebra-experiment.test.ts)

Le calcul réutilise les lignes avec provenance du lot 01, l’unification Logos et l’accord P24. Chaque effet lit l’état projeté précédent. Une propriété qui n’est ni réécrite ni explicitement conservée disparaît. Une divergence entre lois, une information absente, une prémisse contredite et un budget épuisé ont des statuts distincts. Les deux adaptateurs reprennent le plafond natif de 16 gestes. Le protocole historique du lot 00 reste inchangé.

Les compteurs utilisent les effets cycliques du lecteur existant. Sur grille, le spécialiste propose les pièces entraînées. L’adaptateur applique le déplacement, projette les hypothèses d’appui par case et réutilise les vérifications de pose et de terrain. Il ne découvre pas seul les lois de la physique.

Pour activer la projection en développement, fournir un `TransitionPilot` en deuxième argument de `createConditionalExperiment` ou troisième argument de `createObservedActorComposition`. Sans cet argument, la proposition antérieure est conservée. Référence de retour `20cf6ad45`.

```powershell
node --test tests/gsr-algebra-transitions.test.ts tests/gsr-algebra-experiment.test.ts tests/gsr-algebra-experiment-grid.test.ts
npm run typecheck
```

**Limite avant fusion.** Le contrôle de continuité en réutilisation seule s’arrête sur WA30. Les 31 jeux protégés nécessitent de nouvelles preuves. PORT reste réservé pour le lot 06.
