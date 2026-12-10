# Lot 4 · remise pour l’intégration commune

[Résumé chiffré](second-pass.md) · [Index vérifiable](pass-2-index.json) · [219 repères](playground-pass-2.md) · [Retraits et gains](delta.json)

Référence intégrée `8ba33093`, après la PR #319. Les nouvelles propositions sont isolées dans le lot 4. Aucun changement du registre par cette branche. Dernière source de code `f494cb81e4d463d36b1357f2b18e9c17fb0a2838`. Chaque jeu conserve la source de son propre rejeu.

## Raccords à préserver

Contrôle des têtes des cinq lots le 10 décembre. À l’instant du rapprochement, main est toujours sur `8ba33093`. Un changement de branche postérieur demande de reprendre la comparaison sur la nouvelle tête.

| Source consultée | Raccord à vérifier |
|---|---|
| Lot 1 · `21426d57` | Aucun chemin modifié commun dans la comparaison avec main. Conserver son rendu des preuves. |
| Lot 2 · `b185feea` | Les deux branches ajoutent des cas à `measured-finding.ts` et `resolution-reasoning.ts`. Conserver les adaptateurs des deux côtés et les contrôles de famille et de date. Régénérer les signatures après la fusion des producteurs. |
| Lot 3 · `30b58b3f` | Base antérieure. La comparaison de fichiers atteint 300 entrées. Vérifier explicitement les divergences de `reasoning-english.ts`, `resolution-reasoning.ts` et `test-prepared-effects.ts` après synchronisation. |
| Lot 4 · `11380f0f` | 18 jeux documentés, avec un SHA par rejeu. Le lecteur de retour exige la preuve de la commande et les deux révisions consécutives. Les préfixes de PIPE, HANO et GABA demandent la mesure de chaque geste avant la clôture. |
| Lot 5 · `79654a09` | Rapprocher `test-prepared-effects.ts`. Conserver la liaison de GRIL au témoin du bouton sans modifier les décisions de transfert. Préserver le contrôle de SS06 et le travail LS20. |

Vérifier les termes de rang, de repère et de couleur dans la grammaire. Le contraste des échantillons HPDL s’applique aux paramètres concernés. Les positions écran sont exprimées à partir de un. Les témoins et commandes restent en coordonnées natives. Pour GRIL, supprimer la preuve historique de A29 doit faire perdre l’explication du transfert à A40. Pour A72, retirer A61 doit empêcher d’attribuer l’exclusion de la cinquième carte au comparateur. Recontrôler aussi le sens de rotation de PIPE sans substituer le dernier geste au témoin de L6 A61.

## Replis à conserver

Les anciennes qualifications ne valent que pour leurs signatures. [Dix-huit retraits](delta.json) sont proposés après relecture. Ils ne désactivent rien en production.

- GRIL · Check A2, 7, 12, 18, 20, 26, 28, 34 et 39. Le marquage de la carte laisse ouverte l’éventualité d’une autre forme à identifier. Why A35, 69, 71 et 73. La formulation du bouton répète le geste et masque la raison du choix.
- HPDL · Why A25, 35, 36 et 49. Le rang du récepteur et la notion de couleur produite restent plus immédiats dans l’hérité. Le retour, lui, distingue les valeurs réellement observées.
- WA30 · Why A403. Le texte ne fait plus apparaître assez clairement la condition nécessaire au prochain geste.

Contrôler les sept Check manquants sur les 18 jeux rejoués. Examiner en particulier SC25 L6 A152–153 (46–47), SKBN L5 A89–90 (20–21) et WA30 L2 A71–73 (45–47). Les 25 et 43 écarts de taille des listes de preuves de GARE et PIPE n’affectent pas les effets publics.

## Passage de relais des familles partagées

Les [contre-épreuves de la série 21](series-21/README.md) rapprochent F, les textes communs et les images. Elles ne changent pas les producteurs partagés encore en cours de rapprochement. Les 1 039 gestes de ces trois jeux restent orange.

1. **AS66 L7 A126/10 → A127/11**. Avant Down, la destination ligne 2, colonne 9 est déjà occupée. Une correspondance du centre au retour ne démontre aucun franchissement. Tester l’absence de départ identifiable et le cas d’une destination déjà occupée.
2. **LS19 L6 A174/1 → A175/2**. Montrer ensemble les deux motifs fixes et le troisième motif qui s’est déplacé. À A204/31, vérifier les 22 mouvements disponibles pour une route de 17 avant de dire la recharge nécessaire. Rapprocher le lecteur LS20 du lot 5.
3. **SS02 L5 A242/56 → A243/57 → A252/66**. Garder les neuf pas encore nécessaires avant la poussée. Mesurer séparément le changement de position du personnage et celui de la pièce, puis contrôler le maintien d’un appui. La seule occupation d’une marque ne prouve pas une ouverture.

Les phases d’intégration, de qualification, de fusion et de publication relèvent du chantier commun. Les données antérieures restent consultables dans le [dossier de la première passe](common-integration-first-pass.md).
