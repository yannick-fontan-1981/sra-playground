# GARE — revue du rejeu 822f7bb7

## Résultat vérifié et périmètre

Source **822f7bb72ed008baf0704e9d6761283b1546147c**, run **48469574987**,
depuis le niveau 1, un worker : **6/6 niveaux, 56 actions**, réparties
7/9/2/16/16/6. La trace finale est
`ed547a8b2551602137ca68a2415a851f6c5866d8a0c26626e94729d71ab00d7d`.
Les préfixes, commandes et budgets restent identiques à F. Le parent a
expliqué `sameEffects=false` : seules 25 longueurs de listes de preuves
(index 9) diffèrent de F ; les indices physiques 0–8 sont identiques.

Les **56 actions ont été relues dans l'ordre**, avec comparaison indépendante
de Why, Check et Observed à l'hérité de la même action. Les 40 Why et les
40 Check spécifiques ont changé depuis 6148. Les 56 Observed et les 56 textes
hérités sont identiques. L'égalité complète de chacun des 56 `publicBefore`
et `publicAfter`, incluant toutes les frames d'animation, autorise la reprise
des 42 triptyques déjà inspectés et des frames gagnantes A18/3, A34/7,
A50/3 et A56/5. A22, A23 et A51 ont en plus été rouverts sur ce nouvel artefact.
Ce constat ne prétend pas à une inspection de l'interface Playground.

Artefact : `priority-822f7bb7.zip`, SHA256
`6841d0bcd8bbc555c56f62930eb631d67b5422891782e253692e6f6a5e74e73c`.
La preuve d'identité est dans `identity-6148-to-822f7.json` ; le JSON de revue
conserve les 56 comparaisons, faits, références, hashes et verdicts par champ.
Le typecheck, les dix fichiers de tests ciblés (50 tests) et le rejeu ont réussi.

## Ce que la correction résout

### L4 A21→A22→A23→A24 : le retour en sens inverse a une cause

À A22, l'hérité disait seulement :

> After this shift, the prepared route needs 2 moves to uncover a slot. This continues the prepared route.

Le nouveau Why contient désormais :

> The projected transfer at pixel (15, 39) should move the load from pixel (15, 44) to the receiving position at pixel (15, 34). The carrier at pixel (15, 44) should be empty.

Il annonce ensuite le retour du transporteur vide vers **(25,44)**, avant
l'exposition finale deux gestes plus tard. A23 cite le retour concordant
réel de A22 et annonce le geste du train inférieur qui apporte la charge.
La direction gauche puis droite n'est plus une simple succession inexpliquée.

Preuve : `choice.facts.transferTrace` de A22 et les `before/after.bays`,
puis `receipt.nativeCheck.observationFacts.observed` de A22. La référence
`...epoch:4:revision:23:frame:badc8c9515590d7b` est le vrai retour enregistré de
A22 et `retainedReturn` de A23. Cette égalité est constatée dans ce parcours ;
le producteur conserve aussi un ledger `continuationEvidence`, alimenté
uniquement par `record()` concordant et effacé après une autre famille.
Le test de l'observation ultérieure prouve qu'il ne remplace pas cette référence
par l'observation courante. Le rejeu ordinaire ne suffit pas à tester ce dernier cas.

### L4 A25→A26→A27 : réception intermédiaire avant remplissage

L'hérité de A25 donnait seulement le délai de deux gestes. Le nouveau Why
annonce le transfert **(45,34)→(45,44)** par **(45,39)** lors du prochain geste,
puis le transfert final vers le logement **(45,54)** par **(45,49)** lorsque
les deux gestes restants seront accomplis. A26 montre la première réception
et le transporteur vidé ; A27 remplit le logement.

Why et Check ne confondent plus réception intermédiaire et logement assorti.
La preuve est la trace du prochain `project()`, distincte de `terminalEffect`,
puis les retours natifs concordants de A26 et A27. Les tests réels sur frames
publiques reproduisent cette chaîne depuis son état mesuré ; le rejeu présent
valide son parcours complet depuis L1.

### L5 A35 et L6 A51 : garder tous les faits décisifs

A35 restitue l'égalité de progrès sur les logements **avant** de comparer
5 transferts à 4. A51 énumère la cascade de la charge C depuis **(40,4)** vers
le logement **(40,44)** et la levée de L **(35,44)→(35,34)** qui découvre le
logement T. Les lettres décrivent ici les images inspectées ; le texte composé
continue à employer les charges localisées, sans inventer un lexique de glyphes.

Le Check de A51 demande séparément la réception à **(20,24)**, le logement
rempli à **(40,44)**, la réception à **(35,34)** et le logement visible à
**(35,44)**. L'ancien Check ne donnait que le train, sept transferts et un bras.
`prediction.filled=1`, `prediction.exposed=1`, les sept entrées de
`transferTrace` et `exposedSites` fondent ces phrases ; le retour public
`...epoch:6:revision:52:frame:68de9542716c0c18` confirme les deux effets.

## Verdicts indépendants

| Champ | Périmètre | Décision |
| --- | --- | --- |
| Why | 16 actions L1–L2 | Absent dans le producteur commun `sic_framed_reception` ; conserver l'hérité orange. |
| Why | 40 actions L3–L6 | Contenu causal plus clair sur 28 ; faits physiques et timing corrigés sur les 40. Garder orange jusqu'au travail de repérage et de formulation ; voir les cas précis ci-dessous. |
| Check | 16 actions L1–L2 | Absent ; conserver l'hérité orange. |
| Check | 40 actions L3–L6 | Endpoints et effets actuels désormais complets et traçables. Le vocabulaire visuel et le point servant de repère du train restent à rapprocher du rendu commun avant admission. |
| Observed | 56 actions | Tous restent orange : les comptes de pixels, le soutien générique ou la complétion perdent les faits physiques utiles de l'hérité. |

Les 28 Why avec relation de contenu plus claire sont A18, A20–31, A34–38,
A40–43, A49–50 et A53–56. Cette appréciation locale n'est pas une admission
de critère, de famille ou de canal entier. Aucun registre commun n'a changé.

## Lacunes restantes et tests proposés

1. **Vocabulaire/rendu commun** : `carrier`, `cell` et `transfer at pixel`
   conservent les nombres mais perdent les repères immédiatement reconnaissables
   `train`, `rail cell`, `arm`. Évaluer A18, A22–27, A36 et A51 avec les images.
   Le test doit conserver point de clic, train sélectionné, sens, distance,
   bras et lieu reçu sans ajouter de nom non fondé par la scène mesurée.
2. **Cascades** A17, A19, A32–33, A51–52 : les chemins de charges sont fidèles,
   mais plusieurs charges sans identité visuelle et beaucoup de coordonnées
   rendent l'ordre d'attention difficile. Le rendu commun peut hiérarchiser
   geste actuel, effet décisif et autres effets ; il doit conserver le détail
   des preuves. Comparer les trois chemins distincts de A51, sans fusionner
   la charge remplissant C et celle découvrant T.
3. **Préparations longues, producteur spécifique encore à améliorer** :
   A39, A44 et A46 positionnent un train pour une réception intermédiaire
   qui n'est pas encore nommée, puis le texte saute au prochain autre train
   et au logement terminal. Ce n'est pas un défaut de grammaire commun.
   Prochain test proposé : partir des frames publiques, dérouler la route
   retenue jusqu'au premier transfert utilisant le train déplacé sans autre
   déplacement de ce train ; vérifier que la phrase lie sa position actuelle
   à ce lieu de réception et à son délai réel. Cas A39→40→41,
   A44→45→46→47 et A46→47→48→49. Ne pas déclarer la cible terminale immédiate.
   A48 et A52 demandent en outre de nommer le logement que le train déplace
   dans l'alignement futur. Ces questions restent orange ; aucun nouveau code
   n'a été ajouté après le gel.
4. **Observed commun** : consommer les faits `observed` de
   `sic.rail-transfer-return.v1`, avec test positif/négatif et victoire avec/sans
   frame. Sur A22, dire où la charge a été reçue et quel train est désormais
   vide ; sur A51, conserver remplissage et découverte ; sur A56, employer la
   frame gagnante 5 pour la présence physique, et la progression officielle
   seulement pour la complétion.

## Note sur le seul périmètre relu

**3,5/5 pour les 56 actions de 822f7bb7** : clarté 2,5 ; fidélité 3,5 ;
continuité 3 ; preuve 4 ; présence décisive 4,5. Cette dernière valeur vient
de 36 moments complets sur 40 selon le détecteur courant ; le dénominateur
19/23 du reçu précédent a changé avec la forme des clauses. Sa hausse
4,1→4,5 ne démontre donc pas une amélioration éditoriale. L'amélioration
constatée repose sur les chaînes et faits décrits ci-dessus.

La note historique **2,8/5 sur 6148** et la note F **0,9/5 sur A1/A56**
restent intactes. Aucune note ne vaut pour un futur candidat.

## Prochaine action exacte et ouverture Playground

Pour l'intégration commune, ouvrir **GARE L4 A21–27**, puis
**L5 A39–50** et **L6 A51–56**, avec Why, Check et Observed côte à côte
et les boards avant/après. Compléments : **L3 A17–18, L4 A19–20 et A28–34,
L5 A35–36**. Les numéros A sont les séquences globales.

Sauvegarder cette revue sur la branche du lot, puis terminer les séries
FOGW/GABA/HANO et TICT/WA30/ZIPP. Aucun rejeu supplémentaire n'est requis sans
modification du producteur ; une future correction des préparations longues
devra repasser les tests réels et un rejeu GARE depuis L1.
