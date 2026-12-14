# RS-06U · Accès et prérequis

[Protocole](PROTOCOLE.md) · [Résultats par geste](resultats.jsonl) · [Lots](../rs06t/LOTS.md) · [Conditions communes](../../../../src/sic/access-questions.ts)

## Avant le geste

Une opération qui offre ce qu’une autre demande déclenche **C21**. Une absence mesurée ouvre aussi **C28**. Si la condition reste illisible, l’ordre reste indéterminé. Le lecteur de couleurs peut alors proposer une sonde. Le calcul commun de préparation passe par les preuves d’Inner Voice. Le lecteur d’inventaire conserve toutes les destinations compatibles avec un même objet.

**C26** demande une fermeture, une commande et un indice qui les lie. La commande doit toucher la case visée ou mener à une porte voisine compatible avec un objet détenu. Les deux issues restent ouvertes. **C09** demande un accès nouveau et une interaction disponible au même endroit. Dans le cas d’un franchissement, la question s’ouvre à l’arrivée, avant la recherche d’une suite sur la nouvelle surface.

## Mesure depuis L1

| Jeu | Crédits | Gestes | Observation |
|---|---:|---:|---|
| HOLE | 6/6 | 78 | 77 propositions liées à C21. 29 sélections sous C28, suivies de 29 usages sous C09. 24 effets locaux vérifiés et 5 fins de niveau indéterminées localement. |
| TEQU | 6/6 | 93 | Trois propositions sous C21. La préparation au geste 2 dépend aussi de C28. Son usage est vérifié au geste suivant. |
| KEYD | 5/6 | 151 | Les cinq premiers niveaux correspondent au témoin en 122 gestes. Au L6, le budget de 17 s est atteint avant les 153 gestes du témoin. |
| TRCP | 6/6 | 240 | Sur 186 commandes liées à C26, 182 cases quittent la couleur fermée. Quatre fins de niveau sans mesure locale. Cette lecture ne prouve pas la connexion complète. |
| ETAG | 6/6 | 274 | 41 arrivées ouvrent C09. 40 offrent une suite et une donne une impasse après le geste 13. |

Les quatre parcours complets reproduisent les traces, commandes et retours de [M](../rs06m/jeux.csv). Aucune économie de gestes ou victoire supplémentaire établie. Le contrôle sur KEYD est partiel. Une première version, qui ne gardait qu’un lien par objet, avait également dépassé le temps au geste 152. Les autres jeux du catalogue n’ont pas été relancés.

## Ce qui change dans le raisonnement

- Sur HOLE et TEQU, retirer C21 ou C28 suspend les mêmes 30 préparations dans le calcul local. Le consommateur effectivement proposé ensuite correspond 30 fois à la prévision. Le [contrôle](verify.mjs) reconstitue le suivi des usages après coup. Le choix global de remplacement reste inconnu.
- Sur KEYD, dix prises et dix franchissements vérifiés. Au geste 99 du L5, la prise au site 14 ouvre simultanément deux hypothèses de composition. Les portes 10 et 0 sont ensuite franchies aux gestes 105 et 118. Une autre prise intervient au geste 114. Ce rapprochement ne prouve pas à lui seul la nécessité de la première clé.
- Sur ETAG, masquer la source de C09 retire 40 lectures de continuation. Séparément, supprimer la préférence apprise modifie le premier mouvement du plan local une fois sur 42 au geste 44, de ACTION2 à ACTION1. Ce second contrôle retire toute la préférence. Il ne mesure pas l’effet isolé de C09 sur l’arbitre global.

Le [chargeur](native.mjs) enregistre les preuves et les variantes pendant le parcours. Le vérificateur confronte chaque geste à M et retire chaque prémisse à tour de rôle. Plusieurs questions peuvent concerner le même geste. Les chiffres portent sur les propositions retenues par les lecteurs instrumentés. Les lecteurs spécifiques produisent encore les rôles visibles.

Le typage passe. Sur 1 241 tests ciblés, 1 240 sont passés directement. Le dernier modifiait une mesure de voisin sans modifier sa copie dans la liste complète. Le test contrôle maintenant le rejet de cette incohérence puis le cas d’un vrai changement. Les neuf tests de ce fichier repassent. Le contrôle de C09 après sélection a aussi été partagé avec la variante déclarative après les parcours.

```powershell
$dir='docs/diagnostics/sic-raisonnement-symbolique/rs06u'
node "$dir/verify.mjs" .sic-iv08/06M/catalogue .sic-iv08/06U
```
