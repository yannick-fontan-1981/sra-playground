# SWCH / THER / TU93 — producteurs préparés avant leur rejeu

Base publiée de cette préparation : `17ead5ea26d49f15c37a1e45d2ae9bf143feacda`. Ces changements n’ont pas encore de reçu natif. Les reçus F, les échantillons et les notes existantes ont été relus ; aucune note ni admission n’est transférée à cette source.

## SWCH — le mouvement prépare un accès, puis une expérience

L’action F **L6 A160** dépend de `seatedAccessChoice` dans `seated-contact.ts`, et non du producteur `framedChoiceRationale` mentionné initialement dans l’inventaire. La formulation F annonçait seulement un sol non mesuré vers un contrôle. Elle perdait le carreau testé (colonne 20, ligne 33), la lumière visée (colonne 10, ligne 38), les quatre commandes d’approche, l’ouverture qui avait rendu la recherche possible et les 39 mouvements de réserve.

Le nouveau helper `choice-seated-contact-rationale.ts` reçoit la commande, l’origine, l’arrivée immédiate, le but ultérieur, le contact prévu, les passages et leurs témoins avant l’action. Les données proviennent des mêmes valeurs que `explainRoomApproach` ; aucun fait n’est reconstruit depuis son anglais. Le Why distingue : tester le carreau sombre ; préparer l’accès à la lumière ; essayer de révéler la pièce suivante. Le Check du déplacement conserve les deux issues — arrivée ou maintien sur place — et ne décrit pas déjà l’activation de la lumière. Lors du contact, le Check devient celui de la pièce révélée, de la capacité libérée, du passage ouvert ou de la réserve rechargée selon l’intention effectivement choisie.

Le cas du contact avec un cadre conserve l’échec de la simple proximité avant de tester l’entrée ou le départ. Les routes exclues restent rattachées aux directions qui avaient laissé la pièce immobile. Les nouvelles valeurs de position devront être confirmées par le reçu natif ; les fixtures des tests ne constituent pas ce reçu.

## THER — identifier le tube modifié et ce que les marques doivent confirmer

À **L6 A47**, la composition F disait seulement qu’un arrangement satisfait les comptes et qu’un tube doit passer de zéro à quatre cellules. Le nouveau certificat conserve le départ du tube, la cellule cliquée, les comptes de sa ligne et de sa colonne, ainsi que le fait que tous les comptes doivent maintenant être satisfaits. Le Why rattache le tube précis à sa longueur imposée par l’unique arrangement. Le Check vérifie séparément la longueur obtenue et les marques de ligne/colonne ; il ne confond pas cette prédiction avec la réussite officielle. Les coordonnées de test sont explicitement synthétiques jusqu’au reçu natif.

Le helper est `choice-prefix-quota-rationale.ts`, appelé seulement par `observed-prefix-quotas.ts` ; sa sélection de tube et sa commande ne changent pas.

## TU93 — vérifier tous les occupants au même moment

À **L9 A205**, le candidat F réduisait la décision à une arrivée qui évite « the guard ». Les faits conservés contiennent les deux patrouilles, le poursuivant, leurs positions avant/après la même commande et la destination. Le helper `choice-connected-material-rationale.ts` les nomme séparément et rattache la case choisie à ces positions projetées après la commande. Son Check suit la pièce contrôlée, chacune des deux patrouilles et le poursuivant, puis la fin officielle lorsque l’arrivée projetée atteint la cible. Les autres mécanismes de `connectedMaterialChoice` conservent leur producteur antérieur et attendent leur propre revue.

**Contrat de coordonnées vérifié dans la source :** `AlternatingPosition` est `[top, left]`. `material-route.ts::displayBox` et `patrolPosition` inversent ces axes pour l’affichage ; le nouveau helper fait la même conversion puis passe en base 1. Pour A205, la pièce part donc du pixel **(28, 41)** et vise **(34, 41)** ; les positions projetées des patrouilles sont **(22, 17)** et **(46, 17)**, celle du poursuivant **(28, 47)**. Les appels ne sont pas des `NativePoint [x,y]`. Les tests protègent cette distinction.

## Validation et suite exacte

**60 tests ciblés réussis**, dont cinq nouveaux cas de préparation, de contact, de compte et de rencontre temporelle. La compilation TypeScript locale a été arrêtée par l’hôte, exit 137 sans diagnostic ; le typecheck de la source figée en CI reste requis. Aucune limite, commande sélectionnée ou formulation héritée n’est modifiée.

Les Observed restent ceux du producteur commun. À l’intégration commune, conserver le carreau sombre devenu praticable (SWCH), les longueurs et marques concordantes (THER), et les positions physiques réellement observées après le déplacement temporel (TU93), avec un test qui distingue la projection antérieure du retour. Ces éléments ne sont pas remplacés par un compteur de pixels ou la seule fin officielle.

**Prochaine action :** figer la petite série SWCH/THER/TU93 après les séries précédentes, rejouer depuis L1 aux limites F, vérifier les préfixes et traces, puis lire chaque niveau dans l’ordre. Ouvrir d’abord SWCH A160, THER A47 et TU93 A205 en contexte ; juger Why, Check et Observed séparément.
