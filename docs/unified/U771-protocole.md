# U771 · Des correspondances aux opérations conjointes

[Mandat d’unification](GSA-unification-modelisation-raisonnement-decision.md) · [Filiation](GSA-filiation-specialisation-apprentissage-continu.md) · [Distillation](GSA-distillation-bidirectionnelle.md) · [Passif U770](U770-lecture.md) · [Comparaison K](../../scripts/unified/constraint-trials.mjs)

## Ce qui entre dans la décision

K reçoit les pixels, le menu et le budget. Il peut recevoir une convention conservée après le crédit précédent dans le même départ. Aucune identification du jeu ou du niveau, aucun objectif, aucune priorité ni aucun geste historique. Le [chargeur isolé](../../scripts/unified/detached-model.mjs) ne conserve dans le module d’interprétation de H que les mesures de grille et de palette. Il exclut ses interprétations, plans de correction, votes et révisions. Le contrôle avec les imports ordinaires doit produire toutes les mêmes décisions, révisions et observations. Le pilote historique reste disponible séparément.

Le [contrat](../../src/gsa/knowledge/common/relations.mjs) admet un ensemble de résultats possibles pour chaque emplacement, un vocabulaire ordonné, les empreintes concurrentes des changements et les deux orientations possibles. La [naissance du but](../../src/gsa/knowledge/common/agenda.mjs) dépend d’un désaccord mesuré. Les valeurs permises sur les autres emplacements constituent des conditions de fin. Elles peuvent être perdues temporairement. Une condition sans écart ne propose rien.

[La construction](../../src/gsa/knowledge/common/constraint-composition.mjs) part de ces conditions pour calculer combien d’applications de chaque effet les satisfont. Hypothèses fournies et contestables, la commande produit un changement cyclique, les sites reliés peuvent changer ensemble et l’effet inclusif est essayé s’il contient les autres. Un ensemble de changements peut être décomposé sans présumer de l’ordre si les effets commutent et restent disponibles. La [recherche de répétitions](../../src/gsa/knowledge/common/repetitions.mjs) propage chaque exigence à un degré de liberté, puis sépare les solutions encore concurrentes dans le budget. Chaque solution est reprojetée pas à pas. L’énumération de 5 376 problèmes finis à deux interventions contrôle le coût et la faisabilité, y compris avec quatre valeurs.

Deux débuts de programme au plus par sens examinent les extrêmes du nombre d’effets encore possibles. Le comparateur commun décide. Après chaque retour, le modèle réduit les hypothèses incompatibles puis revérifie le suffixe sur l’état effectif. Il ne conserve jamais une commande dans la mémoire entre niveaux. Le réemploi vérifié économise des recherches, sans remboursement des transitions de vérification. Une coupe ou un refus faute de budget ne prouve pas l’impossibilité. En particulier, avant de payer les comparaisons ordinaires, la nouvelle politique vérifie qu’il resterait de quoi former au moins une proposition avec leur garde existante. Cette modification est expérimentale.

## Comparaison native de développement

FT09 est déjà réussi par H et a été étudié pendant le développement. Son premier essai isolé a gagné cinq niveaux avant une concurrence de budgets, puis les six après contrôle du coût d’admission. La campagne vérifiera ces observations sur les 40 départs A+B autorisés et les effets sur les autres parcours. K doit préserver les sept réussites et les 46 niveaux de U764b. Le retrait de la lecture héritée devrait changer la deuxième ouverture. Une hypothèse locale seule devrait manquer des effets simultanés. La combinaison des contrôles de coût doit distinguer la vérification du suffixe et la réservation.

| Condition | Différence testée |
|---|---|
| model, prior | Ensemble du changement contre K U764b |
| direct, permuted | Calcul direct à hypothèses égales, puis inversion des capteurs et de l’ordre avec preuves dupliquées |
| first, unlinked | Première solution courte, puis retrait du droit de classement après calcul |
| cold, read | Oubli ou lecture payée mais non applicable comme prémisse |
| choice | Comparer et prédire normalement, refuser le droit d’émettre la commande ainsi obtenue. Ce bras doit s’arrêter s’il est privé, sans second choix. |
| absolute, relative, reverse | Valeur, rapport ou sens appris inversé |
| local, scale, symbol, pooled | Retrait des effets conjoints, des échantillons de palette, des marques ou du contrôle d’origine |
| descent | Écarter tout programme qui ne diminue pas strictement les écarts à chaque geste |
| rebuild, unreserved, together | Refaire chaque recherche, supprimer la réservation, supprimer les deux |

Les échecs de la même version ne s’additionnent pas. Le contrôle en quatre conditions utilise la même perception et le même budget. Une régression du témoin entre bras empêche l’attribution. Le coût du nouveau calcul sur les abstentions doit apparaître dans le bilan. Toutes les commandes seront vérifiées en rejeu natif. Le relais avec H sera éprouvé séparément, avec décompte par auteur. Aucun résultat du jury n’entre dans la campagne.

```sh
node --test tests/unified/common-constraint-composition.test.mjs tests/unified/common-relative-samples.test.mjs tests/unified/common-reference-observer.test.mjs
node scripts/unified/constraint-trials.mjs ../u-lab/U771-matrix model,prior,permuted,direct,first,unlinked,cold,read,choice,absolute,relative,reverse,local,scale,symbol,pooled,descent,rebuild,unreserved,together 5
```
