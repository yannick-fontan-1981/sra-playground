# Lot 2 — AR25 : revue chronologique A1–255

## Reprise et périmètre

- Branche : `codex/sic-clarity-lot-2` ; départ main PR #318 `966661d1a2537918c5bb9be20f980efafdabd2ef`.
- Source native relue : **`874aeb063c4f63bbbe7b9abf35fe207809b4cccb`**.
- [Run 48468246045](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48468246045), job `148885648545`, artefact `16365410739`.
- Résultat vérifié : **8 niveaux, 255 actions**, réparties **17, 11, 40, 22, 28, 53, 37, 47** ; commandes/niveaux et préfixes identiques à F, sans récupération.
- Lecture effectuée : les **255 Why, Check et alternatives Observed**, dans l’ordre et face au texte hérité de la même action. Inspection visuelle de neuf couples de plateaux publics et preuves recadrées : A1, A33, A132, A133, A209, A210, A225, A226, A255. Aucune inspection live de Playground, ni déclaration de lecture des 255 images.
- Note de ce seul périmètre : **3,0/5**. La note historique F, fondée sur A1/A4/A32/A209/A255, reste inchangée.
- Prochaine action : rejouer le correctif groupé depuis L1, comparer les 255 commandes et huit préfixes à F, relire les deltas de texte A33/A132–133/A209–210/A225–226 et les preuves A1/A33/A209. Les correctifs préparés ne sont pas crédités à la source 874aeb06.

Le [relevé intégral des 255 actions](ar25-actions-874aeb06.json) contient les textes comparés, les verdicts séparés et motivés, les faits source, leurs empreintes, les références connues avant commande et les preuves. Les [corrections préparées après cette lecture](ar25-corrections-874aeb06.md) restent distinctes du reçu natif initial. Aucun registre commun n’est modifié.

## Reçus, source et contrôle de fidélité

Les notes F et le reçu AR25 ont été relus avant le premier rejeu : le défaut signalé était l’identité de la pièce ou de l’axe, la cible visée et un Check insuffisant. La source exacte 966661d1 a servi de base ; le vieux checkout modifié n’a pas été repris comme source. Le premier essai sur ce67 avait échoué dans deux assertions de grammaire avant le rejeu ; seul 874aeb06 porte le résultat natif présenté ici.

Sur les 255 actions, les faits exportés sont identiques à ceux du producteur ; hashes des faits et plateaux publics, références connues avant commande, coordonnées sélectionnées/projetées et nombres de cibles couvertes ont été recalculés. Aucun écart. Le parcours de huit niveaux est celui de F. Ces contrôles démontrent la traçabilité mécanique, sans suffire à qualifier la phrase pour un novice.

Le dénominateur canonique est **35 moments décisifs**, issus de **22 variantes de clauses**, des entrées et dernières actions de niveaux. Les 35 ont Why, Check, au moins un candidat Observed, faits source et preuve antérieure liée. Les ruptures de sélection A132/A225 et la découverte A209 ont aussi été relues explicitement, bien qu’une rupture importante ne crée pas toujours une nouvelle forme grammaticale.

## Verdicts sur la source 874aeb06

| Champ | Proposition en blanc sur les actions relues | Orange à conserver | Motif principal |
| --- | ---: | ---: | --- |
| Why | 4 | 251 | Les quatre mesures initiales nomment objet et but sans annoncer d’acquis. Les autres formulations transforment le plan choisi en nécessité de toute couverture ; certaines perdent préparation, sélection réelle ou découverte. |
| Check | 9 | 246 | Quatre mesures et cinq sélections à un axe conservent la portée utile. Les mouvements perdent la vérification des reflets ; onze sélections orthogonales prétendent vérifier un destinataire encore inconnu. |
| Observed | 0 | 255 | Chaque alternative générique perd une identité, un retour physique, une couverture mesurée ou une limite du témoin de fin. |

Les alternatives Observed ne sont pas concaténées dans Playground : `findingPresentation` choisit un candidat ou l’hérité. Des chaînes identiques dans l’export ne sont pas un bug de duplication du rendu. Chaque candidat est évalué séparément. Aucun critère n’est globalement qualifié par ces propositions par action.

## Premier lien à deviner : A4, déplacer sans gagner de couverture

**Hérité A4 :** “The cover plan moves this piece so its reflected copy can reach marked cells. This step keeps the current coverage while setting up the remaining moves.”

**Composé A4 :** “The complete cover requires that the black piece at pixel (17, 17) is at pixel (5, 47).” La suite annonce la prochaine position (14,17), la mesure acquise et une couverture inchangée à 0/5.

Le nom, la position de départ et l’arrivée immédiate sont meilleurs. Mais « complete cover requires » affirme une nécessité que `solution` ne démontre pas pour toutes les solutions. Le fait réel est : SIC a choisi un plan qui place cette pièce en (5,47). Le lecteur doit aussi deviner pourquoi le pas intermédiaire à couverture nulle prépare ce plan. Le correctif propre au lot dit **“The selected plan requires …”** et explicite la préparation vers cet alignement quand la couverture n’augmente pas.

A33 est le cas plus sensible : la ligne horizontale va de (2,38) à (2,35), vers l’alignement (2,29), mais la couverture baisse de 4/26 à 2/26. L’hérité nommait cette perte temporaire. Le nouveau texte initial gardait le compte sans sa fonction préparatoire ; le correctif conserve la baisse et l’articule au plan. Il ne la présente pas comme un progrès immédiat.

## Contrôle transféré et plan maintenu pendant un préfixe

A18 vérifie Left sur la ligne verticale et A29 vérifie Up sur la ligne horizontale. Le candidat distingue correctement la commande transférée d’une mesure acquise : “Check whether …” avant confirmation, “The measured displacement supports …” ensuite. Ce gain est réel, même quand le Why entier reste orange pour un autre défaut.

La destination finale ne dérive pas pendant les préfixes. A104–111 garde (14,17), tandis que l’hérité répète une distance restante de neuf cases déjà partiellement parcourue. La nouvelle phrase est plus fidèle sur ce point. Elle ne doit donc pas être jugée uniquement par ressemblance avec une formulation héritée parfois périmée.

À A32/A33, “with the priority of the role” demeure abstrait. La source `coveragePlan` trie d’abord les contrôles déjà mesurés pour le rôle sélectionné, puis ceux transférés depuis une pièce, puis l’ordre de commande. Il faut nommer cette préférence réelle dans le producteur propre au lot ; tant que cette liaison reste opaque, ces Why gardent leur réserve même après les autres corrections.

## A132→133 et A225→226 : la sélection change le plan

A132 veut sélectionner la pièce noire (44,14), que le plan courant déplacerait en (23,50). Son Check composé demande que la sélection arrive précisément sur cette pièce. Le retour réel sélectionne pourtant **la pièce (53,29)** ; la réconciliation accepte cet arrangement fixe avec son nouveau foyer. A133 recalcule un plan pour la pièce effectivement sélectionnée, la déplace à gauche en (50,29) et vise (8,41).

L’hérité demandait prudemment **quel élément reçoit le marqueur**. Le Check composé a perdu cette incertitude, tandis que son Observed générique ne permet pas de comprendre le changement du geste suivant. La même rupture se reproduit à A225→226 : la pièce demandée est (23,23), la pièce réellement sélectionnée est (41,41), puis SIC la déplace à gauche.

Le correctif conserve un fait d’explication **après le retour réellement réconcilié**, sans modifier la recherche. Le Why suivant cite l’action acquise : **“Action 132 showed that the piece at pixel (53, 29) received the selection and the piece at pixel (44, 14) did not receive the selection.”** Avec la palette native, l’objet retrouve sa couleur noire. Le nouveau Check orthogonal demande changement de sélection et arrangement fixe, sans garantir la pièce souhaitée. Les tests rejouent les images et mondes natifs de A132/A225 et vérifient que commandes et prédictions restent identiques avec ou sans cette mémoire d’explication.

## A209→210 : deux cibles deviennent visibles

Le Check avant A209 prévoit correctement **0/58** : à cet instant, 58 cibles sont connues. Son retour rend visibles deux cellules supplémentaires aux pixels **(23,11) et (26,11)**. Le modèle réconcilié compte donc 60 cibles, et A210 parle de 0/60.

Il serait infidèle de réécrire le Check de A209 avec 60 avant la découverte. Le manque est dans le lien de retour vers A210. Le correctif cite A209, nomme les deux cellules révélées, puis dit que le compte est passé de 58 à 60. Le fait contient l’observation acquise et les deux sites ; une référence future est refusée par les tests. Le sceau du préfixe sur nouvelles cibles est celui du moteur déjà existant.

## Check et Observed : fidélité séparée

Le Check des mouvements situe bien la pièce ou la ligne à sa position suivante, conserve les éléments fixes et donne le compte projeté de cibles. Il ne demande plus explicitement de comparer les positions des copies réfléchies, alors que l’hérité et la réconciliation le faisaient. Un compte identique ne suffit pas à rendre la géométrie compréhensible. Le correctif ajoute **“Check whether the positions of the reflections match the projected positions.”**

Les Observed génériques ne disent pas quel contributeur ou quel reflet produit le motif déplacé, ni combien de cibles sont effectivement couvertes. À A145/A165/A193/A198/A200–202, le déplacement du « pattern » diffère du pas de la pièce ; une copie, un autre composant ou un autre repère peut l’expliquer, mais la phrase ne le relie pas. Ce constat n’est pas transformé en accusation numérique sans correspondance d’objet. Le cas et un test de liaison du retour physique sont remis à l’intégration commune.

Aux fins **A17/A28/A118**, l’hérité garde une réserve : la couverture complète était projetée mais le retour ne la confirme pas entièrement. Aux fins **A68/A90/A171/A208/A255**, le témoin d’animation soutient effectivement la couverture complète. “SIC completed level …” perd cette distinction dans les deux cas. L’orange doit donc rester par candidat Observed jusqu’à une projection commune fidèle des faits acquis.

## Utilité des images et correction de cadrage

Les [planches 1](ar25-proof-samples-874aeb06-1.png) et [2](ar25-proof-samples-874aeb06-2.png) distinguent les plateaux publics complets des preuves recadrées réellement proposées.

A33/A209/A210 ne conservent qu’une bande **16×1** à l’ancienne ligne ; cette preuve ne montre pas le déplacement vertical de l’axe, les copies réorganisées, ni les cibles révélées. A1/A133/A226 conservent l’ancienne empreinte de la pièce : une partie du mouvement et les reflets disparaissent du contexte. A132/A225 sélection et A255 fin offrent au contraire une comparaison utile.

Le correctif du producteur fournit un témoin acquis réunissant pièces, reflets, ligne avant/après et cellules marquées. Il utilise une image d’animation mesurée, sinon le plateau stabilisé acquis, avec limites du plateau pour les reflets partiellement hors écran. Aucun rendu commun ne change. Les chemins natifs A1/A33/A209 sont couverts par des tests ; la note de 874aeb06 ne reçoit aucun crédit pour ce correctif encore à rejouer.

## Note limitée au périmètre relu

| Axe | Note / 5 | Justification |
| --- | ---: | --- |
| Clarté, vocabulaire | 3,0 | Objets et positions identifiables ; préparation, nécessité du plan et priorité restent imparfaites. |
| Fidélité | 2,5 | Faits exacts et traçables ; suraffirmation du plan, destinataire de sélection non garanti, reflets et limites de retour perdus. |
| Enchaînement | 2,0 | Réutilisation des mesures visible, mais sélection d’une autre pièce, révision 58→60 et résultat physique ne ferment pas la chaîne. |
| Preuves | 2,5 | Ancrages corrects, neuf comparaisons visuelles ; cadrages de mouvement souvent trop étroits. |
| Couverture décisive | 5,0 | 35/35 moments possèdent trois candidats, faits et preuve liée ; ce n’est pas leur admission sémantique. |

**(3,0 + 2,5 + 2,0 + 2,5 + 5,0) / 5 = 3,0/5.** L’empreinte du corpus relu est `ac5b06457f596cb627bbb7990033eb4d0c69238fa9a3011aa26b4969fbd73fbf`. La note demeure provisoire pour les images non inspectées et ne s’applique ni aux correctifs ultérieurs ni à toute la campagne.

## Actions exactes à ouvrir dans Playground

Ouvrir **AR25**, repartir du niveau 1 avec SIC, puis examiner : **L1 A1 et A4 ; L3 A32/A33 ; L6 A132 puis A133 ; L8 A209 puis A210, A225 puis A226, et A255**. Les indices locaux correspondants sont dans le JSON. Pour les ruptures, garder les deux actions successives côte à côte : Why avant le geste, Check, retour réel, puis Why suivant. Main, campagne complète et site restent au rapprochement des cinq lots.
