# WA30 — dernière correction privée : devant et réfutation retenue

## Base et portée

Base native : `1d433334430e6531bba4949b8f08673cb2d48821`, run 48487371366, 9/9 en 613 actions, quatre identités F vraies. La revue archivée conserve 70 actions / 210 décisions, note 3,8/5, Why 62, Check 47, Observed 2 proposés blancs. **A596, A558 et A559 restent orange dans cette archive** ; aucun résultat futur n’y est reporté.

La correction porte seulement sur le producteur privé `choice-oriented-delivery-rationale.ts` et son test. Appelant `oriented-delivery.ts` inchangé, blob `59f5fddc3532000b55b7c35ecc483d74915e32b9`. Recherche, garde, progression, commandes, faits et références de preuve ne sont pas modifiés. La fonction `deliveryExpected` est textuellement identique au source 1d.

## Huit Why encore orange : vérification des faits disponibles

| Actions | Fait réellement retenu | Décision de portée |
| --- | --- | --- |
| A548–549 | Préparation par indicateur dans la famille sic_test_prepared_effects | Producteur commun ; aucune mutation |
| A558 | revision.expected=[[[11,3],3]], actual=[[[11,3],5]], observationRef présent dans evidence | Réfutation disponible : rendre cellule et bords dans le producteur privé |
| A559 | revision.expected=[[[12,3],null]], actual=[[[12,3],5]], observationRef présent dans evidence | Réfutation disponible : distinguer aucune pièce attendue et pièce observée |
| A570 | expected=4, actual=4, scalaires issus du bord de repos et du bord observé | La cellule du contact précédent et le rôle ne sont pas retenus ; conserver l’explication générique orange |
| A596 | pose=[4,6], face=[0,-1], goal=[4,5] | Relation devant disponible, à affirmer seulement si pose+face=goal |
| A612–613 | Positions/compte figés au début du préfixe ; témoin de transport historique | Données externes actuelles absentes et rang historique commun ; aucune reconstruction |

La classification initiale « faits absents » à A558–559 était trop large. Elle est corrigée dans les blobs d’archive sans changer les verdicts donnés au texte 1d.

## Rendu privé

Le helper privé `inFrontOf` assemble `action('be')`, la préposition `in` et le nom `front` sans article, suivi de `of`. Le vocabulaire et le rendu communs savent déjà produire cette phrase. Il remplace « occupies the facing contact » dans les relations d’attachement déjà prouvées et ajoute la condition de face au contact A596.

Rendu attendu pour A596, à vérifier dans le dernier reçu :

> The other carrier at row 6, column 5 is in front of the controlled carrier at row 7, column 5. Check whether Space clears the route of the delivery.

Un changement contrefactuel d’orientation retire la relation devant. Le texte n’annonce ni disparition ni retrait réussi. Dans la préparation d’interception, l’orientation cardinale au point prévu est conservée ; « prepare the facing contact » devient simplement « prepare the contact ». Aucun état futur n’est présenté comme position courante.

## Sens exact des tuples de réfutation

Le sens est vérifié dans `describeWalkDivergence`, appelant inchangé, lignes 307–318 du source 1d. Le code compare les cellules effectivement différentes entre les pièces projetées et observées, puis retient pour chaque cellule `[cellule, codeDuBord]` dans expected et actual. `null` encode l’absence de pièce attendue ou détectée à cet endroit. Il ne signifie pas que le receveur est vide.

Le nouveau helper accepte seulement des listes non vides de tuples valides, aux coordonnées entières non négatives, avec des cellules uniques, les mêmes cellules dans le même ordre, et des bords différents. Il exige aussi que `revision.observationRef` appartienne à evidence. Les formes absentes, malformées, scalaires, décalées entre cellules ou sans preuve conservent l’ancienne explication générique.

Pour une révision valide, le Why explique au passé :

- le retour déjà reçu a contredit le placement projeté ;
- l’ancienne route attendait une pièce avec son bord, ou aucune pièce, à la cellule exacte ;
- ce retour a montré la pièce avec le bord observé, ou aucune pièce.

Les couleurs passent par les codes de bord et la palette réelle du rendu ; aucune couleur n’est inventée à partir de l’image. `revision.observationRef` est attachée au nom d’action dans « return of action ». La capture ne lui donne un numéro que lorsqu’il s’agit réellement du retour courant déjà connu. Un témoin plus ancien conserve sa référence historique ; il n’est pas attribué à l’action courante.

À A558, la preuve est le retour de A557 ; à A559, c’est le retour de A558. Ces phrases décrivent la raison connue avant le geste sélectionné, jamais son effet futur.

Le cas A570 est distinct : ligne 323, le producteur source retient deux valeurs scalaires de bord, sans la cellule `withdrawnContact`. Les valeurs égales 4/4 ne nomment pas ce que le retour n’a pas vérifié. Le helper refuse de leur attribuer une cellule ou une condition.

## Tests préparés et validation encore requise

Le fichier privé contient **19 tests**, dont trois nouveaux groupes :

1. A596 : face prouvée, orientation contrefactuelle, but absent, test de retrait restant incertain, Check et JSON natif valides.
2. A558–559 : tuples natifs exacts, distinction bord/absence, datation au retour déjà connu, capture de la bonne action, faits et preuves inchangés.
3. Frontières : forme absente ou malformée, doublon de cellule, coordonnées invalides, cellules différentes, preuve absente, scalaires 4/4 et témoin historique qui ne devient pas l’action courante.

Les assertions antérieures sur « facing contact » sont adaptées à la tournure naturelle. Le Check du producteur reste textuellement identique. Les assertions JSON vérifient que les champs facultatifs de grammaire ne laissent aucune propriété undefined dans le reçu retenu.

L’exécuteur local est hors ligne : **ces nouveaux tests n’ont pas été annoncés comme exécutés**. Root doit figer les deux blobs, exécuter TypeScript et les trois fichiers ciblés habituels, puis rejouer **WA30 seul depuis le niveau 1 avec les budgets F**.

## Prochaine action exacte

Root commet le module, les tests, cette note et la correction de classification de l’archive. Après le reçu natif, comparer les 70 mêmes actions avec 1d, conserver les verdicts des champs identiques, relire seulement les Why modifiés et vérifier les quatre identités F. Dans Playground, ouvrir en priorité niveau 9 actions locales **6, 11–12, 16, 40–49**, soit A553, A558–559, A563, A587–596. Aucun autre jeu et aucune autre extension de périmètre.
