# R11L — delta de preuves sur 046ec049

## Reprise

- Branche : `codex/sic-clarity-lot-2`.
- Source : **`046ec049d8e29055889336e6fa86f8b0a376edd1`** ; [run 48470168870](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48470168870), artefact `16365213889`.
- Résultat vérifié depuis L1 : **97 actions, six niveaux**, répartis 3,12,20,17,19,26, mêmes commandes/niveaux et préfixes que F, aucune récupération. Aucun choix invalide, aucune raison manquante, aucune preuve future, étrangère ou introuvable.
- Comparaison avec `5c4e65977e91c78c68fa8b3ecca7304e4fb63659` : **97/97 textes composés et hérités exactement identiques**, faits équivalents après normalisation de l’identifiant de session, **97/97 paires de plateaux publics identiques**. Les images recadrées changent sur 90 actions et restent identiques sur sept.
- Inspection visuelle : **neuf preuves** A1/A2/A3/A42/A43/A44/A52/A53/A97, en comparant les anciens et nouveaux recadrages. Il ne s’agit ni d’une nouvelle lecture des 97 textes, ni d’une inspection live, ni de 97 preuves déclarées vues.
- Note limitée à ce périmètre composite : **3,5/5**, avec seul l’axe des preuves réévalué. La note historique 5c demeure 3,2/5.
- Prochaine action exacte : conserver les verdicts texte, examiner ces actions dans Playground puis rapprocher les trois lacunes communes (milieu/moyenne, quarts de couleur, Observed physique) avant toute admission. Le lot continue avec COLM.

Le [JSON de comparaison](r11l-proof-delta-046ec049.json) conserve les hashes texte et image, dimensions, champs de preuve et portée visuelle pour les 97 actions. Les [planches 1](r11l-proof-delta-046ec049-1.png) et [2](r11l-proof-delta-046ec049-2.png) affichent les **preuves recadrées réellement retenues**, sans substituer des plateaux complets aux anciennes preuves étroites.

## Résultat de l’inspection

| Action globale | Ancienne preuve 5c | Nouvelle preuve 046 | Conclusion sur l’image |
| --- | --- | --- | --- |
| L1 A1 | 5×5, ancienne pièce ; après entièrement noir | 42×49 | Le marqueur déplacé, le marqueur opposé, la pièce avant/après et la destination sont visibles. Le test physique est compréhensible. |
| L1 A2 | 5×5, pièce identique avant/après | 22×49 | Le lecteur peut voir le changement du marqueur actif et la pièce qui reste fixe. |
| L1 A3 | Animation 22×49 | Identique | Le témoin utile de la fin est conservé. |
| L4 A42 | Comparaison de refus 32×27 | Identique | Lieu essayé, pièce observée et centre projeté restent comparables. |
| L4 A43 | 5×5, motif de pièce fixe | 35×24 | Le nouveau marqueur actif, l’autre marqueur, la pièce et la destination sont présents. |
| L4 A44 | 5×5 ; après principalement un câble dans l’ancienne empreinte | 48×24 | Le déplacement du marqueur et de la pièce, leurs liens et la destination sont visibles. |
| L4 A52 | Animation 40×49 | Identique | Les réactions de destination et contacts sont conservées ; le centre final demeure non vérifié. |
| L5 A53 | 5×5 ; après noir | 36×52 | La pièce arrivant à la source rouge, le marqueur déplacé et les autres liens/sources sont visibles. |
| L6 A97 | Animation 47×50 | Identique | Le contact final et les contacts antérieurs restent visibles. |

L’exemple le plus simple est **A1** : le rectangle noir après l’ancien crop ne permettait pas de suivre la pièce. La comparaison 42×49 montre maintenant à la fois le geste sur le marqueur et l’effet sur la pièce liée. Le producteur choisit cette région à partir du mouvement réellement mesuré, avec les helpers de témoins existants. Il ne fabrique pas une image prédite.

**A52 garde sa limite.** La fin arrive avant la destination de centre prévue ; les marques réagissent, mais l’image ne vérifie pas le centre final. Le nouveau cadrage n’autorise pas à inventer cette position. Le plateau public après appartient déjà au niveau suivant ; cette autre image n’est pas la preuve du centre de L4.

## Note et verdicts conservés

| Axe | 5c | 046 | Motif |
| --- | ---: | ---: | --- |
| Clarté | 2,5 | 2,5 | Textes exactement identiques ; manque de milieu/moyenne inchangé. |
| Fidélité | 3,5 | 3,5 | Faits équivalents ; pertes de détail par quarts et dans les résultats inchangées. |
| Enchaînement | 2,5 | 2,5 | Liaison avec le refus conservée ; résultats physiques encore insuffisants. |
| Preuves | 2,5 | 4,0 | Cinq cadrages décisifs désormais utiles ; quatre témoins de refus/fin préservés. Neuf preuves vues seulement. |
| Couverture décisive | 5,0 | 5,0 | Mêmes 36 moments et 29 variantes ; trois candidats/faits/preuve liée présents. |

**(2,5 + 3,5 + 2,5 + 4,0 + 5,0) / 5 = 3,5/5.** Ce crédit porte seulement sur les preuves du nouveau reçu ; il ne réécrit pas la note 5c et ne constitue pas une admission automatique. La portée reste provisoire pour les images non inspectées.

Les verdicts texte de la [revue 5c](r11l-review.md) sont conservés : Why **41 propositions en blanc / 56 orange**, Check **85 / 12**, Observed **0 / 97**. Tous les textes étant identiques, aucune nouvelle supériorité rédactionnelle n’est revendiquée. **Aucun registre commun n’a changé.**

## Actions à ouvrir dans Playground

Ouvrir **R11L** sur la source 046 ou un descendant dont ces producteurs restent identiques, puis les actions globales **L1 A1/A2/A3 ; L4 A42/A43/A44/A52 ; L5 A53 ; L6 A97**. Pour A42–44, garder visibles le refus, la nouvelle sélection et le déplacement suivant. Pour A52, vérifier la réserve du retour physique plutôt que déduire la position du signal officiel de fin.
