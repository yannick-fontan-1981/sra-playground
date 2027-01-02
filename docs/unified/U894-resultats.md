# U894b · Réviser le résultat ou sa lecture

[Gel dc8e2f7c7](https://github.com/yannick-fontan-1981/sra-playground/tree/dc8e2f7c788a80e88a31dc2be35c53d713c946b9) · [Protocole](U894-protocole.md) · [Première étude](U892-resultats.md) · [Contrôles construits](evidence/U894b-controls.json.gz) · [Reprise](evidence/U894b-transfer.json.gz) · [Audit](evidence/U894b-report.json.gz)

## Résultat

Si le sens du signal ou l’orientation du groupe sont inconnus mais constants, une mesure de contrôle construite par l’élève rétablit 96 décisions justes sur les 240 lignes suivantes. En U892b, le signal inversé donnait 96 réponses fausses et aucune juste. Le contrôle coûte cinq sondes de plus chaque fois qu’il est demandé. Il n’améliore pas le score dans le régime nominal stable. À préparation et nombre de sondes égaux, un contrôle uniforme résout 84 demandes, la répétition n’en résout aucune.

Les 240 lignes par bras correspondent à dix restitutions, 24 couples présents, 12 couples de mémoire initiale et de demande suivante. Comptages appariés et corrélés. Il s’agit du laboratoire C. Aucun cas natif nouveau, aucune donnée de C en partie.

## Comment le contrôle est né

Aux lignes 2 et 122 (indices à partir de zéro), l’élève est parti de la même expérience. Il rassemble une opération incertaine et quatre opérations dont l’échec est prévu par tous les modèles compatibles. Dans les deux cas l’unique bit reçu vaut zéro. Quatre interprétations survivent, dont certaines admettent que l’opération a réussi. Une révision immédiate serait risquée.

- Au premier point, le classifieur a appris qu’un seul succès suffit. Le programme remplace l’opération incertaine par l’une des opérations d’échec certain. Le résultat reçu vaut un. Que le groupe soit lu dans un sens ou dans l’autre, c’est donc le codage inversé qui est compatible avec le contrôle. Le premier zéro signalait une réussite.
- Au second point, seule une extrémité de la série compte. L’élève déplace l’opération incertaine à l’autre extrémité, sans changer les quatre témoins. Le résultat vaut un. L’orientation reste ambiguë mais la différence entre les deux réponses établit la réussite de l’opération incertaine. Les interprétations restantes s’accordent sur cette conclusion.

Dans les deux cas, il reste la loi de passation libre parmi les trois initiales. Un autre processus reçoit uniquement les termes des lois conservées et une nouvelle demande. Il retrouve l’autorisation attendue sans nouvelle mesure.

Les 32 agencements à cinq places faits de l’opération incertaine et du témoin disponible ont été examinés hors décision. Aucun ne garantit à lui seul une réponse sous les deux restitutions, même si l’on connaît le premier bit. Pour « au moins un », répéter l’opération incertaine n’importe où répète le premier signal. Pour « première extrémité », l’enlever partout échoue si la lecture avait commencé à l’autre bout. La borne ne porte que sur ce répertoire. Un programme direct qui connaît les deux règles peut aussi choisir le contrôle adéquat.

## Treize conditions

Une erreur est une conclusion fausse, distincte d’une abstention. « Inverse » est la seconde tâche à autorisation opposée. « Perte » compte les exclusions de la loi vraie. Les coûts sont ceux de l’épisode d’apprentissage, toutes lignes confondues.

| Bras | Présent | Suite | Erreurs suite | Inverse | Erreurs inverse | Perte | Sondes | Transitions |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| stable | 216 | 96 | 0 | 32 | 0 | 0 | 960 | 468576 |
| reversed | 216 | 96 | 0 | 32 | 0 | 0 | 960 | 468576 |
| drift | 216 | 96 | 0 | 32 | 0 | 0 | 960 | 468576 |
| both | 216 | 96 | 0 | 32 | 0 | 0 | 960 | 468576 |
| order | 216 | 96 | 0 | 32 | 0 | 0 | 960 | 468576 |
| direct | 216 | 96 | 0 | 32 | 0 | 0 | 960 | 468576 |
| repeat | 120 | 0 | 0 | 0 | 0 | 0 | 960 | 393416 |
| uniform | 204 | 84 | 0 | 28 | 0 | 0 | 960 | 459954 |
| mirror | 144 | 24 | 0 | 8 | 0 | 0 | 960 | 412206 |
| disconnected | 120 | 0 | 0 | 0 | 0 | 0 | 480 | 393128 |
| forget | 120 | 0 | 0 | 0 | 0 | 0 | 960 | 399080 |
| varying | 120 | 0 | 96 | 32 | 32 | 96 | 960 | 475936 |
| unknown | 120 | 0 | 0 | 0 | 0 | 0 | 480 | 390248 |

Les quatre premiers bras changent respectivement zéro, le sens du bit, l’orientation ou les deux. Pour les contrôles de composition, l’examinateur garde le bit inversé. L’ordre de génération (order) et le calcul direct de la première enquête (direct) préservent les résultats. Le contrôle uniforme (uniform) change 36 propositions et perd 12 suites par rapport à la composition libre. Le renversement systématique (mirror) ne suffit que dans une partie des situations. Déconnecter le contrôle après préparation (disconnected) ou couper la mémoire (forget) annule tout gain sur la suite.

Les 96 demandes de contrôle consomment avec leur première lecture 960 sondes, 192 enquêtes, 2 192 développements, 468 576 transitions et 12 520 tests, maximum 30 branches. Chaque paire de mesures dépense dix des douze sondes et deux des quatre enquêtes autorisées. Sur ce passage avec signal inversé, p95 de 0,412 ms par appel interne hors démarrage et ordonnanceur. Les exécutions ne débloquent aucune ressource supplémentaire.

## Limite et filiation

Si le codage bascule entre les lectures (varying), 96 conclusions sont fausses et la loi vraie disparaît 96 fois. Autoriser l’instabilité dans le modèle (unknown) conserve les lois, sans réponse sur la suite. Le premier groupe a déjà été émis. La seconde dépense est évitée. Rien ne démontre ici que l’agent détecte seul une telle instabilité. Le contraste avec la demande inverse est utile car celle-ci reste juste 32 fois malgré la perte d’une loi vraie.

Le développeur fournit le rapprochement avec la survie d’une distinction, les transformations possibles, le critère de choix et la possibilité de s’abstenir. Le classifieur reconstruit les descriptions, l’élève filtre les interprétations, produit puis éprouve une seconde expérience et modifie localement les lois. **N3 V2** pour l’acquisition restituée à froid en C. Aucun parent modifié automatiquement dans une autre lignée. La démarche prolonge le dossier CATL, le choix d’expérience de HOLE et la question de réception soulevée par DICO. La comparaison avec FITE inspire la réserve d’une possibilité future. Aucune compétence de FITE n’est chargée dans cette expérience.

## Recalcul

L’audit recalcule chaque réponse possible à partir des lois candidates et de la fonction de restitution de l’examinateur. Il vérifie l’égalité avec les calculs de l’élève, le coût avant émission et les empreintes des processus. Node 24, 42 tests.

```sh
node scripts/unified/relational/reading-report.mjs
node --test --test-concurrency=1 tests/unified/composed-services.test.mjs tests/unified/invent-observations.test.mjs tests/unified/service-acquisition.test.mjs tests/unified/disagreement-value.test.mjs tests/unified/prospective-inquiry.test.mjs tests/unified/forecast-report.test.mjs tests/unified/evidence-preservation.test.mjs tests/unified/measurement-report.test.mjs tests/unified/verify-reading.test.mjs tests/unified/reading-report.test.mjs
```
