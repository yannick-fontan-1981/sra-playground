# U832a — Départager les actions d’un porteur nouvellement reconnu

Suite de [U831](U831-resultats.md) dans le [mandat d’unification](GSA-unification-modelisation-raisonnement-decision.md), avec [filiation](GSA-filiation-specialisation-apprentissage-continu.md) et [distillation](GSA-distillation-bidirectionnelle.md). Essai de développement sur A+B. La politique reste expérimentale, les gels historiques, le défaut et U447z restent en place. Aucun accès au jury.

## Ce qui est fourni

Les images, le menu et le solde parviennent au cycle commun. La famille des déplacements locaux, des échanges, de la poussée et de la traction est fournie. Les calculs publics, les plafonds et les révisions restent ceux de U831. La génération ajoute une question si plusieurs lois restent plausibles au contact d’un corps et qu’il reste une obligation. L’ordre de traitement des questions de population, d’effet puis de réalisation est encore procédural. Le modèle détermine la présence de chaque besoin, les lois en concurrence, les gestes, leurs effets et la révision. Il ne reçoit ni nom, ni ordre du spécialiste, ni recommandation.

L’activation principale demande en outre qu’un transfert de commande vers le porteur courant ait été constaté. Quatre directions au plus, huit lois au plus. Les réponses prévues sont groupées par état. L’absence de changement peut être une mesure. Une perte prévue de ressource, de position satisfaite, une menace ou un changement du médiateur écarte la question. La protection dépend des lois connues. Chaque projection est débitée, y compris celles des suites qui ne se produiront pas. L’atlas ou le calcul direct évalue le plus grand groupe restant. La comparaison commune tient compte du nombre minimal d’alternatives éliminées.

Pour chaque première mesure, calculer des suites d’une seule mesure selon la réponse. Une enquête débitée peut avoir deux gestes, chacun paie un essai. Seule la branche confirmée et resserrée reste disponible. À la décision suivante, vérifier l’état, les lois restantes et les prévisions par commande. Abandonner si la lecture n’est plus justifiée. Aucun geste en attente n’est exécuté automatiquement. Aucun report hors de l’épisode.

## Prédictions et témoins

SS10 est un diagnostic exposé. Lors de la mise au point, une première épreuve de contact a laissé trois lois sur cinq, puis une réponse conditionnelle en a laissé une sur trois. Le premier contrôle de population a aussi changé de rang, car les deux questions demandent des informations sur le même site. Hypothèse de travail, le resserrement ne suffira pas à reconstruire un passage indirect. Compter séparément première divergence, attribution d’un rôle, expérience, révision, geste de trajet et crédit.

| Bras | Intervention |
|---|---|
| prior | Refaire U831 modèle et comparer les traces |
| model | Enquête conditionnelle après transfert |
| observe | Question commune et calcul des essais, aucune offre de contact |
| unlinked | Retirer seulement le lien du contact au classement des contrôles d’identité |
| myopic | Calculer les branches et oublier les suites avant la décision |
| equal | Neutraliser le poids du nombre de lois éliminées, conserver les calculs |
| unexplained | Autoriser aussi devant une cible d’essai encore inexpliquée |
| adjacent | Autoriser tout voisinage disputé sans exiger de transfert |
| direct | Remplacer les requêtes par les calculs locaux équipés |
| permuted | Inverser la présentation sans indiquer de gagnant |

Coûts identiques seulement jusqu’à la divergence des calculs, plafonds identiques partout. Distinguer la valeur d’une enquête de l’effet du budget qu’elle consomme. Publier également les pertes de l’élargissement et ses occasions sans décision. Chaque parcours commence au premier écran et est rejoué. Contrôler l’accord de la version dépourvue des anciens proposants avec celle du dépôt.

## Reproduction

Node 24, révision détachée propre et répertoire de résultats neuf. 73 tests avant gel, dont cinq sur les circonstances, contre-exemples et frais de l’enquête. L’ouverture à des effets qui détruiraient une ressource reste limitée aux tests construits.

```sh
node --test --test-concurrency=2 tests/knowledge/atlas/role-experiment.test.mjs tests/knowledge/atlas/reopen-membership.test.mjs tests/knowledge/atlas/role-reception.test.mjs tests/knowledge/atlas/surface.test.mjs tests/unified/common-relations.test.mjs tests/unified/common-decision.test.mjs tests/unified/common-inquiry.test.mjs tests/unified/common-mobility.test.mjs tests/unified/common-surface-facts.test.mjs tests/unified/common-surface-program.test.mjs tests/unified/common-surface-lineage.test.mjs tests/unified/common-inquiry-record.test.mjs tests/unified/common-surface-verdict.test.mjs tests/unified/common-membership.test.mjs tests/unified/missing-opening.test.mjs tests/unified/membership-results.test.mjs tests/unified/common-contact-diagnostic.test.mjs
node scripts/unified/contact-study.mjs ../u-lab/U832-matrix model,prior,observe,unlinked,myopic,equal,unexplained,adjacent,direct,permuted 4
```