# Migration des explications — point de reprise du 9 décembre 2026

## Campagne déjà lancée

La candidate B reste le run **48309172103**, SHA **97d663a4b4cf4d57d5f3b48d1db9785eeda5af57**. Ne pas lancer une seconde campagne identique. Les 26 lots sont publiés ; les reçus et journaux sont en cours d'acquisition et d'agrégation. La continuité reste à vérifier. La référence reconstruite est inchangée : 109 jeux, 708 niveaux, 19 768 actions publiques et cinq resets ; candidate A et référence sont conservées avec leur provenance précédente.

Un premier écart B est localisé : FT09 s'arrête au niveau 1 après l'action 1 avec `Native state requires explicit JSON values`. Le champ optionnel `proposal.cell.successorPath` était émis avec la valeur `undefined`. La correction locale omet ce champ quand aucun chemin mesuré n'existe. Le rejeu local après cette correction termine FT09 L1→L6 en 75 actions (4, 7, 14, 16, 21, 13). Ce résultat local ne remplace pas le résultat B ; la correction nécessite un nouveau SHA et un nouveau rejeu officiel.

## Affichage pendant la transition

Le résumé distingue trois états, séparément pour la raison, l'attente et le résultat :

- `composed_qualified` : branche source revue, faits compatibles, clause exacte conservée et preuves chronologiques résolues ;
- `prewritten` : formulation héritée réellement conservée, affichée en orange avec le libellé **Prewritten explanation** ;
- `absent` : ni formulation héritée ni composition qualifiée, affichage **Structured choice rationale unavailable**.

Une clause structurée en attente de revue reste un diagnostic de migration ; sa présence seule ne permet pas de remplacer la formulation héritée. La qualification de la raison ne qualifie pas automatiquement l'attente ou le résultat. Les liens et images de preuve restent accessibles.

Le registre navigateur est compilé à partir des revues dont les empreintes correspondent aux fichiers présents. Une modification de source invalide la revue ancienne ; le compilateur ne rafraîchit pas ses empreintes. Les formes de clauses exactes peuvent restreindre une revue sans jamais constituer elles-mêmes une preuve causale. Les prochains catalogues par branche sont `review-root.json` et `review-scope-b.json`.

## Vérification enregistrée

- 82 tests ciblés passent : historique du résumé, admission des revues, repli de migration, agrégation des parcours et des récupérations.
- TypeScript passe après les premiers ajouts du producteur de correspondances FT09.
- La revue FT09 continue sur les actions 63 et 64, avec correspondances de sous-grilles capturées avant le choix, attente et retour vérifiés séparément, puis contre-épreuve sur le repère central.
- Le navigateur et la publication du Site restent à vérifier avant de déclarer la livraison. Les accès existants du Site sont conservés.

## Suite obligatoire

1. Terminer et enregistrer le bilan B des 26 lots, en conservant son échec FT09.
2. Terminer les contre-épreuves et le rejeu FT09, admettre seulement les variantes effectivement revues.
3. Sauvegarder les corrections à la source et figer une candidate suivante ; ne pas réutiliser le nom ou le SHA de B.
4. Exécuter les contrôles de continuité et les 26 lots nécessaires, puis comparer chaque niveau et chaque récupération à la référence.
5. Vérifier l'orange, son remplacement par une clause qualifiée et l'ouverture de la preuve FT09 sur le port 4562 et sur le Site livré.
6. Publier les comptes par jeu : raisons affichées, composées qualifiées, préécrites, absentes, ainsi que les attentes et résultats qualifiés séparément. Ne pas déclarer la migration complète tant qu'un de ces derniers contrôles reste ouvert.
