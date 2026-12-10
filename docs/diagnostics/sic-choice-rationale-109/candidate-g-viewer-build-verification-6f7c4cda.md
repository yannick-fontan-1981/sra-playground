# Candidate G — vérification finale de la page des sessions conservées

## Résultat vérifié

**L’export, les tests ciblés, le typecheck final et le bundle Vite réussissent.** La vérification utilise la base `186c184b12b74e17f93778b26fa731a03ac41625` et les fichiers de travail dont les empreintes sont conservées dans [le rapport JSON](candidate-g-viewer-build-verification.json). Les 13 fichiers suivis n’ont pas changé pendant les contrôles finaux.

La source native reste **`81e97572a31cb2b1592d21ab0f71e86de0d32066`**. Le registre d’admission reste **`6f7c4cda8648ab2e91ac9b6a4273764de80da0fc`**. Les présentes vérifications n’attribuent aucun nouveau rejeu à la page de lecture.

| Contrôle | Résultat | Portée |
| --- | --- | --- |
| Reconstruction de l’export | Réussie ; sorties identiques octet pour octet | 314 résumés natifs, 942 comparaisons de champs, 18 niveaux |
| Tests ciblés | 79 réussis, zéro échec, zéro ignoré | Migration, admission indépendante, refus éditoriaux, registre et résumés |
| Typecheck final | Réussi, code de sortie 0 | Dernier code de la page et du renderer partagé ; heap Node borné à 3 072 MiB |
| Build Vite final | Réussi, code de sortie 0 ; 3.19 s | Entrée `sic-g-review.html`, ses ressources et les archives conservées |
| Stabilité de la source | Vérifiée | 13 empreintes inchangées pendant le typecheck et le build finaux |

Le dossier du bundle est `/tmp/sic-g-viewer-dist-b18420583d7f`. Le rapport JSON conserve l’inventaire de ses 89 fichiers et une empreinte globale **`b336e540925dddec5cf5041aaf315038bc97c488f476ddc44d4b5f47d8d2b81b`**. Les trois archives de sessions et leur manifeste dans le bundle sont identiques aux fichiers publics vérifiés.

## Contrôles et limites de preuve

L’export reprend chaque `row.summary` natif et vérifie ses clauses Why, Check et Observed contre les preuves conservées. Il compare également les anciennes phrases de la même action. Les images et les références de preuve restent celles du reçu natif. Les 17 Observed ESCT composés en groupe pour la comparaison ne remplacent pas le résumé envoyé au renderer.

La page utilise `renderResolutionSummary`, les gardes d’admission existantes et la chronologie complète des niveaux. Les raccourcis d’action et les liens de preuve passent par la navigation de ce même renderer. Les **12 actions prioritaires doivent afficher 29 champs blancs et sept orange**, soit 36 champs ; leur observation réelle, les images ouvertes et les liens suivis appartiennent au rapport navigateur séparé.

Les liens de revue d’alignement et des notes sont figés dans cette page au SHA d’admission. Les notes **FT09 4,5/5, SPOR 3,9/5 et ESCT 3,4/5**, leurs sources et les périmètres L1–L6 restent identiques aux données du commit d’admission. Aucun autre défaut de navigation nécessitant une correction n’a été identifié à la lecture du code.

## Passages interrompus conservés

Le premier typecheck simultané avec d’autres tâches a été tué avec le **code 137**. Un passage séquentiel a ensuite réussi. Après la dernière correction des liens, un essai avec un plafond de **1 536 MiB** a atteint la limite de heap Node (**code 134**), sans diagnostic TypeScript. Le passage final à **3 072 MiB**, exécuté seul, réussit. Le bundle final a été lancé après sa fin. Ces arrêts de ressources et les succès qui suivent restent séparés dans le JSON ; aucun arrêt n’est compté comme réussite.

Les journaux restent dans les fichiers indiqués par le rapport, avec leurs SHA256. Aucun fichier de code n’a été modifié par l’agent de validation.

## Commandes finales

```bash
node --max-old-space-size=3072 node_modules/typescript/bin/tsc --noEmit
node node_modules/vite/bin/vite.js build --outDir /tmp/sic-g-viewer-dist-b18420583d7f --emptyOutDir
```

Les tests ciblés et la commande de reconstruction de l’export sont également conservés dans le JSON. La validation technique est suffisante pour ce lot ; le commit de livraison doit être associé à ces empreintes et aux verdicts distincts du navigateur et de continuité native.
