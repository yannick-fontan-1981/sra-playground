# Cycle 42 — Consommer une arrivée forcée sous charge

## Première décision qui change

Dans le piston à caisse unique du [banc connecté](cycle-41-atelier-commun.md), le vrai retour du geste 26 montre le partenaire déplacé d'une case sur l'ancien emplacement fermé. Le piston de départ vient de se fermer. La caisse tient une des commandes de cet accent et le contrôleur tient l'autre. Le moteur précédent teste la sélection des acteurs, puis repousse la caisse au geste 31. Le partenaire revient sur sa case de départ.

Le candidat relie au même retour le déplacement du partenaire, la fermeture derrière lui et la pose attestée de la charge. Il cite l'observation avant et après. Avant d'autoriser la suite, il vérifie séparément la position du contrôleur, l'empreinte de la charge et le piston de départ. Il peut sélectionner le partenaire, puis l'engager vers l'appui libre situé dans le prolongement du déplacement. Pendant cette reprise, toute modification de l'un des appuis scelle le préfixe. La logique de traversée de la porte reste distincte.

Sur la scène réellement capturée après le geste 26, le contrôle accepte le reçu complet et refuse trois modifications isolées appliquées à des copies de la scène. Retirer le contrôleur, retirer la caisse ou rouvrir le piston de départ suffit à faire échouer le contrôle. Le rejeu instrumenté garde la trace native gagnante. Le graphe physique scellé au cycle précédent établit en complément que le passage est obligatoire pour cette arène.

## Résultats à budget égal

Moteurs `71383e57` et `a58d5fe9`, 80 opérations et 70 secondes actives par arène. Undo et reset sont disponibles. [Reçus appariés](cycle-42-recu-arrivee-sous-charge.json)

| Arène connectée | Avant | Candidat |
| --- | ---: | ---: |
| Porte, même charge | Gagné en 78 | Gagné en 78, même trace |
| Porte, charges distinctes | Gagné en 58 | Gagné en 58, même trace |
| Piston, même charge | Arrêt à 80 | **Gagné en 77** |
| Piston, charges distinctes | Gagné en 59 | Gagné en 59 |
| Plateforme, même charge | Arrêt à 80 | Arrêt à 80, même trace |
| Plateforme, charges distinctes | Arrêt à 80 | Arrêt à 80, même trace |

Dans la nouvelle victoire, la fermeture déplace le partenaire au 26. Sa reprise atteint l'appui stable au 28. La caisse active la seconde commande au 43 et le partenaire ouvre la chambre commune au 49. Au piston à charges distinctes, la décision locale change et les quatre premiers jalons physiques et le total restent égaux.

| Arène de piston antérieure | Premier franchissement avant | Premier franchissement candidat | Victoire candidat |
| --- | ---: | ---: | ---: |
| Proche | 67 | 8 | 0 |
| Large et miroir | Aucun dans 80 gestes | 7 | 0 |

La reprise locale se transfère aux deux géométries antérieures. Une victoire de bout en bout reste à établir dans chacune. Sur les deux plateformes du banc connecté, la perte d'appui dès le geste 10 demeure. Le chemin ajouté ici exige un déplacement forcé et des pistons confirmés. La plateforme demandera de reconnaître un sol rendu praticable et de conserver les appuis jusqu'à l'arrivée du partenaire.

TypeScript et six tests ciblés passent, couvrant notamment la sélection sous piston, le contrôle masqué, la disparition d'un acteur et deux obstacles en série. Aucun niveau officiel SS10–SS25 n'a été instancié ou joué. Ce lot qualifie une nouvelle articulation locale et un transfert à ce grain. Il ne certifie aucun des 128 enchaînements complets.

## Reproduction

```sh
node scripts/measure-sic-staged-loads.mjs native piston.json docs/diagnostics/sic-plan-arbitration/cycle-41-scellement-atelier-commun.json shared-piston-same a58d5fe965c02913d112a3ff0d007e913fc83c22
```
