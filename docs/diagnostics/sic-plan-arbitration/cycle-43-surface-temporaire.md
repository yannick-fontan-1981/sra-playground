# Cycle 43 — Traverser le sol temporaire et engager la suite

## Séquence observée

Le banc connecté avait deux échecs de plateforme. Au premier appui, le moteur perdait le contrôleur dans la superposition des marques de la plaque et de son corps. Les couleurs du circuit n'étaient attestées que par la plateforme. Le moteur reconnaissait déjà ces superpositions quand un piston du même circuit rendait son cadre visible.

Le candidat mémorise la signature de la plateforme inactive et la relie à la marque d'un contrôle déjà observé. Les bords d'une plaque dessinée sur le sol restent un motif distinct. Le changement de forme de la plateforme lors de la poussée fournit ensuite un passage conditionnel. Le moteur choisit le partenaire, traverse la surface et garde les deux appuis jusqu'au retour qui confirme le sol sûr.

La composition continue quand un seul passage fermé bloque le partenaire depuis ce nouvel appui et qu'une seule commande correspondante est accessible par la poussée mesurée. Le moteur mémorise l'empreinte de la charge, la case sûre du partenaire et le retour qui vient de les relier. Avant chaque poussée, il recalcule la route, exige que le partenaire soit toujours sur la case sûre et garde l'inventaire complet des charges comme contrainte de comparaison. Une variation inattendue ferme cette reprise.

## Résultats dans le même budget

Les deux moteurs ont 80 opérations et 70 secondes actives par départ, avec undo et reset disponibles. Les 128 niveaux officiels restent sous scellés. [Reçus appariés](cycle-43-recu-surface-temporaire.json)

| Passage connecté | Charge | Référence `240dfa06` | Candidat `f3f46e4f` |
| --- | --- | ---: | ---: |
| Porte | Même charge | Victoire en 78 | Victoire en 78 |
| Porte | Deux charges | Victoire en 58 | Victoire en 58 |
| Piston | Même charge | Victoire en 77 | Victoire en 77 |
| Piston | Deux charges | Victoire en 59 | Victoire en 59 |
| Plateforme | Même charge | Arrêt à 80 | **Victoire en 68** |
| Plateforme | Deux charges | Arrêt à 80 | **Victoire en 62** |

Sur la plateforme à caisse unique, le premier appui est actif au geste 32, le partenaire rejoint le sol sûr au 35 et la même caisse est réutilisée au 38. La chambre commune est ouverte au 44. Le moteur termine au 68. Le candidat qui maîtrisait déjà la traversée sans reprise directe avait besoin de 97 gestes à budget élargi. À budget initial, ce candidat ouvrait la chambre au 73 et s'arrêtait au plafond.

Sur la plateforme à deux charges, la seconde commande est active dès le geste 14. Le partenaire rejoint le sol sûr au 35 et la première charge reste en place pendant que le partenaire utilise le second passage. Les deux ordres de préparation restent donc observables selon le raccordement du second circuit.

## Transfert

La plateforme large du banc antérieur est gagnée en 42 gestes. La référence épuise ses 80 opérations. Sur la plateforme proche, le candidat fait passer le partenaire au geste 8 et les deux moteurs épuisent le quota. Cette paire exerce un autre agencement sans la chambre commune. La victoire ne se transfère qu'à un des deux agencements mesurés.

La garde vérifiée sur la scène capturée refuse une plateforme désactivée, une caisse retirée ou un contrôleur absent. Le rejeu instrumenté conserve le trajet nominal. TypeScript et sept tests ciblés passent, dont la restauration exacte d'une plateforme après undo. Les quatre arènes porte/piston servent de contrôles de continuité ciblés. La campagne générale n'est pas rattachée à ce candidat expérimental. Les six arènes connectées partagent toujours une géométrie et la victoire des 128 enchaînements officiels reste à établir.

## Reproduction

```sh
node scripts/measure-sic-staged-loads.mjs native surface.json docs/diagnostics/sic-plan-arbitration/cycle-41-scellement-atelier-commun.json shared-platform-same f3f46e4ffad04fc3b44b8cb38bd3859c2e1b7326
```
