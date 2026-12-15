# RS-08E · Conserver une présupposition en attente de preuve

[Diagnostic](../rs08d/README.md) · [Protocole](PROTOCOLE.md) · [Lecteur de pression](../../../../src/sic/observed-pressure-reserve.ts) · [Contrôle](verify.mjs) · [Résultats](resultat.json)

Sur SS14, après le mouvement 244, deux dépendances restent possibles. Ni l’appui ni le retrait ne sont établis pour ce retour. Les deux champs de verdict étaient enregistrés avec la valeur `undefined`, ce qui bloquait la sauvegarde avant la proposition suivante.

Le lecteur sépare désormais les faits durables des questions et réponses de chaque transition. Il omet les verdicts absents. Quand la position est illisible il retire aussi les anciennes questions. La validation stricte des données du moteur est conservée. Dans les [deux tests SS05 recolorés](../../../../tests/sic-observed-pressure-reserve.test.ts), l’enregistrement échouait avant la correction. Les deux ordres d’observation de l’appui et de la fermeture passent maintenant, y compris après une image illisible.

## Mesure en continu

SS14 repart du L1 avec un seul travailleur sur `efc23bbab57c8b6e53048082b6dee42a6818f4f3`. Le crédit L1 est retrouvé en 188 commandes. Les premières 244 décisions et leurs références coïncident avec le parcours interrompu. La commande 245 sélectionne l’autre contrôleur. C08 est ouverte sur la même observation, sans preuve qu’elle a fait choisir ce geste.

Les 428 commandes, les observations de départ, les stratégies, la trace physique et les empreintes de plans coïncident avec le pilote. Le L2 atteint le plafond de 240 commandes sans crédit. L’erreur technique est corrigée. Le compteur reste à 19 crédits sur le panel de 08D.

## Contrôles et réemploi

Le contrôle de continuité sans chemin explicite a commencé à recalculer WA30 et a été interrompu. Une ancienne liste de reçus ne respectait plus le contrat de pression. La liste commune de 08C a été reprise telle quelle. Les 182 niveaux archivés sur 28 jeux passent. Ce contrôle vérifie les journaux existants et ne mesure pas les performances de cette révision sur ces 28 jeux.

Le [manifeste](archives.json) fige les 27 fichiers utilisés. Son [lecteur](archives.mjs) refuse une liste manquante ou modifiée avant d’appeler le contrôle. Le résultat de SS14 est vérifié séparément sur le parcours réellement exécuté. Les fichiers bruts restent locaux.

```powershell
$d = "docs/diagnostics/sic-raisonnement-symbolique/rs08e"
node "$d/archives.mjs" .sic-iv08/common-continuity
node "$d/verify.mjs" .sic-iv08
node --test tests/sic-observed-pressure-reserve.test.ts
```
