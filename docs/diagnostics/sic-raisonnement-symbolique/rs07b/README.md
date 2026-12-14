# RS-07B · Même question, autre façon de libérer un appui

[Lecteur](../../../../src/sic/observed-pressure-reserve.ts) · [Tests SS05](../../../../tests/sic-observed-pressure-reserve.test.ts) · [Résultats](resultats.jsonl) · [Comparaison avec SS10](../rs07a/README.md)

Dans SS10, une caisse sur une plaque se retire en changeant d’acteur et en la tirant. Dans ces essais SS05, l’acteur quitte directement la commande. Le lecteur reconnaît deux marques qui partagent le même contour. L’accent intérieur distingue celle qui correspond à la fermeture. Ce rapprochement ouvre **C08** avant d’avoir vu une ouverture. Le retour d’un appui isolé est comparé à la prévision déjà liée à cette scène.

**C25** peut apparaître avant que le plan de traversée soit prêt. Il faut constater l’ouverture et l’appui, retrouver leur lien et connaître un mouvement disponible pour quitter la commande. Le plan de vérification exige cette question, la même observation, le mouvement prévu et une projection qui libère réellement le site.

| SS05 L1 · palette transformée | Franchissement découvert en premier | Fermeture découverte en premier |
|---|---:|---:|
| Premier retour permettant C08 | 1 | 1 |
| Ouverture prévue puis observée | 13 | 5 |
| Directions apprises à l’ouverture | 4 | 2 |
| Opérations de libération envisagées | 2 | 0 |
| Porte refermée | 14 | 6 |
| Réponse à une question C25 préalable | Désactivation | Aucune |
| Nouvel appui mesuré après reset, compteur cumulé | 17 | 15 |

Au geste 6 du deuxième parcours, le mouvement est appris à l’occasion de la fermeture. L’expérience modifie la mémoire du lien et ne reçoit aucun crédit de prédiction rétrospectif. Le reset conserve les références d’ouverture et de fermeture et écarte les questions locales. Les deux essais atteignent ensuite le crédit L1 avec la réserve conservée.

Les ouvertures de ces tests sont guidées. La sélection de la suite après reset appartient au planificateur. La comparaison porte sur 45 et 43 retours enregistrés avant le dernier geste créditant. Les commandes et champs communs sont identiques au témoin précédent. Le test vérifie séparément le crédit final. Aucun gain autonome revendiqué. Les deux mécanismes restent dans Sinking Star.

## Vérifier

Les 80 tests ciblés et le contrôle TypeScript passent. [Le vérificateur](verify.mjs) retire chaque fait des questions rencontrées, vérifie leur source et distingue les anticipations des découvertes. Le second argument facultatif est le journal témoin, conservé localement.

```powershell
$lot='docs/diagnostics/sic-raisonnement-symbolique/rs07b'
$env:RS_RESERVE="$out/ss05.jsonl"
if (Test-Path $env:RS_RESERVE) { throw 'Choisir un nouveau journal' }
node --test --import "./$lot/observe.mjs" tests/sic-observed-pressure-reserve.test.ts
node "$lot/verify.mjs" $env:RS_RESERVE
```
