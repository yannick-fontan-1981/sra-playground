# U894a · Vérifier le canal avant de réviser une connaissance

[Perte de la distinction](U892-resultats.md) · [Continuité](U893-resultats.md) · [Distillation](U850-distillation.md) · [Apprentissage](U860-apprentissage.md) · [Trois niveaux](GSA-trois-niveaux-enrichissement-intellectuel.md)

## Question et hypothèses

La prise en compte d’un signal inversé dans U892b aurait éliminé la véritable loi de passation 96 fois. La même opération peut-elle encore devenir informative si l’on consacre une partie des ressources restantes à contrôler sa lecture ? L’approche est proposée par le développeur. Dans la première phase, l’élève ne connaît pas l’opérateur qui résume plusieurs calculs. Il reçoit les prédicats acquis sur le corpus de [classification scellé](evidence/U892b-school.json.gz). Chez l’examinateur, la vérification de ce corpus reconstruit chaque classement.

Le modèle reçoit deux transformations possibles et leur combinaison, le sens du bit et l’orientation de la série. Il ignore lesquelles ont eu lieu. Il suppose que la convention reste la même pendant deux lectures. Distinguer une interprétation démontrée de la seule réponse compatible. L’expérience vise la seconde. Aucune contrainte de résolution de toutes les ambiguïtés du canal.

## Protocole fixé

1. Reprendre la demande d’affectation, les modèles en concurrence et la première expérience d’U892. Débiter la totalité de la préparation et de l’émission. Reporter la révision.
2. Après la lecture publique, envisager les deux réponses à l’expérience, sous les deux orientations et les deux sens possibles du signal. Éliminer les interprétations incompatibles. Construire des contrôles à partir des seules opérations déjà produites. Sont disponibles la répétition, le retournement, les copies uniformes et la substitution d’un témoin. Comparer les partitions qu’induirait chaque réponse. Il faut une même conclusion dans chacune des classes, les deux conclusions restant possibles. À égalité, changer le moins de positions possible.
3. Une seconde mesure donne un seul bit supplémentaire. Ne réviser que si les interprétations conservées conduisent toutes à la même réponse élémentaire. Débiter les deux groupes de cinq sondes sur les douze disponibles et deux enquêtes sur quatre, au plus 32 branches par consultation. Les tâches suivantes en processus neuf reçoivent uniquement les termes symboliques conservés. Accès aux sources, réponses antérieures et journaux interdits.
4. Treize bras, même programme et mêmes plafonds. Les quatre conventions fixes possibles, un ordre de génération inversé, le calcul direct de l’enquête initiale, trois choix fixes (répéter, uniformiser, retourner), une coupure après préparation du contrôle et un oubli de la révision. Enfin une inversion entre les deux lectures, non prévue puis admise comme incertitude. Séparer gains de validité, coût des contrôles, abstentions et erreurs différées. Les trois choix fixes refont toute la préparation.
5. Conserver les 240 lignes corrélées, soit dix restitutions et 24 couples présents, seulement douze couples de demande suivante et mémoire initiale. Une contre-épreuve exhaustive construite porte sur deux fonctions différentes donnant la même proposition initiale. Envisager les 32 tableaux de cinq emplacements réalisables avec les deux opérations disponibles, pour chacun des deux premiers signaux possibles. Ne pas étendre cette borne à d’autres répertoires.

En développement, 96 réponses différées justes sous les quatre conventions fixes. En cas d’inversion imprévue **entre** les deux lectures, les mêmes 96 deviennent fausses. Admettre cette instabilité conduit à suspendre la conclusion et économise la seconde lecture. Les mécanismes d’incertitude sont fournis. Il reste à éprouver leur découverte et leur sélection autonome. Aucun bénéfice natif attribué.

## Reproduction

Node 24, C isolé. Les deux appels suivants emploient des processus neufs et des sorties distinctes de la mise au point. Les ressources, les droits de A+B, le jury D, H, U447z et le pilote restent inchangés. Aucun transfert de mémoire vers les évaluations natives.

```sh
node --test --test-concurrency=1 tests/unified/composed-services.test.mjs tests/unified/invent-observations.test.mjs tests/unified/service-acquisition.test.mjs tests/unified/disagreement-value.test.mjs tests/unified/prospective-inquiry.test.mjs tests/unified/forecast-report.test.mjs tests/unified/evidence-preservation.test.mjs tests/unified/measurement-report.test.mjs tests/unified/verify-reading.test.mjs
node scripts/unified/relational/reading-controls.mjs ../u-lab/U894-controls.json.gz
node scripts/unified/relational/reading-transfer.mjs ../u-lab/U894-transfer.json.gz ../u-lab/U894-controls.json.gz
```
