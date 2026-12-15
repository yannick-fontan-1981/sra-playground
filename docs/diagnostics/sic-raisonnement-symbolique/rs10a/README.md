# RS-10A · Deux commandes apprennent-elles la même chose ?

[Question et réfutation annoncées](PROTOCOLE.md) · [Parcours actifs](parcours.json) · [Retrait dans le moteur](retrait.json) · [Détail des décisions](conditions.json) · [Tableau des 28 cohérences et des 32 principes](../rs09j/INVENTAIRE.md)

**P20 devient le 27ᵉ calcul partagé.** [Inner Voice](../../../../src/sic/inner-voice-experiment-comparison.ts) compare chaque commande sur le même objectif, pour les mêmes modèles et à la même échéance. Il vérifie séparément l’effet prévu pour chaque modèle et les paires de modèles que le retour pourrait départager. Deux témoins peuvent donner des réponses inverses en distinguant exactement les mêmes situations. Deux autres peuvent laisser autant de candidats tout en séparant des situations différentes.

La [recherche conditionnelle](../../../../src/sic/conditional-choice.ts) prépare une suite par groupe d’explications que l’observation peut distinguer. Le [test de groupe](../../../../src/sic/subset-experiment.ts) choisit le test mesuré qui laisse au pire le moins de candidats. Une commande jusque-là associée à un changement de vue perd son statut de test de propagation. Les lecteurs de la scène et les planificateurs restent spécialisés. L’évaluation de l’expérience leur est commune.

## Ce qui change au retrait de C13

Mode SIC actif, un travailleur, depuis L1, sans annulation ni remise à zéro, 80 gestes maximum par niveau. Les 86 gestes des trois parcours ont les mêmes commandes, effets et empreintes que la référence informée de 06M.

| Jeu | Niveaux actifs | Gestes par niveau | Premier geste changé par le retrait local | Contrôle complémentaire |
| --- | ---: | --- | --- | --- |
| Les Relais | 6 | 2, 2, 3, 3, 3, 3 | Aucun des six choix étudiés | Trois choix sur six perdent une suite garantie pour les deux lois |
| La Réserve | 6 | 2, 2, 3, 3, 4, 4 | Aucun des six choix étudiés | Deux choix sur six perdent cette garantie |
| DICO | 6 | 5, 4, 7, 10, 11, 15 | 2, puis 22 autres choix changent localement | Sans contraste, 22, 11, 38, 61, 80. Plafond au L5, L6 non atteint |

Sur DICO, le [contrôle physique](sans-contraste.mjs) suspend seulement l’accès aux groupes séparables par C13 dans P20. Les commandes, effets et retours restent disponibles. La famille de recherche emploie alors 106 commandes de changement de portée et 99 essais individuels. Sept autres gestes relèvent de la réparation. Le premier clic est identique. **À L4 inclus, 26 gestes avec le contraste et 132 sans lui.** Le retrait n’établit pas que l’ancienne règle serait inférieure. À connaissances égales les crédits et les coûts sont conservés.

### Du fait à la décision

- **DICO, gestes 1 à 3.** Le premier essai change la vue. Il ne confirme aucune propagation. Le deuxième mesure une réaction qui ne laisse que six candidats. Le troisième rattache la commande à cette observation, écarte le rôle de navigation pour le test et conserve deux candidats après le retour. Les 22 réemplois du rôle appris citent une mesure antérieure et conservent les sites accessibles. La marque du bouton peut changer. La projection sur les sites n’implique donc pas une grille identique.
- **La Réserve, geste 5.** Le premier et le dernier bouton donnent 0, 1, 2 sous la première loi. Sous la seconde, le premier donne 0, 2, 1 et le dernier donne encore 0, 1, 2. Le premier est choisi. Le retour 0, 2, 1 permet de préparer les deux gestes suivants. Sous retrait la projection perd une branche réalisable. L’effet sur le crédit réel de cette partie n’a pas été testé.
- **Les douze décisions conditionnelles.** Dans 68 comparaisons sur 84, l’effet sur les compteurs diffère à information égale. Dans six comparaisons, la commande concurrente est plus informative. Le moteur conserve néanmoins une solution de coût et de couverture suffisants. L’observation de neuf premiers gestes sépare les lois. Trois conservent les deux possibilités. Aucune de ces douze scènes initiales ne comporte de compteur déjà rempli. Elles ne fournissent pas une nouvelle preuve pour C10.

## Vérification et limites

Le [contrôle des projections](verify.mjs) repart des décisions et des retours publics compressés de [RLAI](RLAI.json.gz), [RSRV](RSRV.json.gz) et [DICO](DICO.json.gz). Il recalcule les options, retire C13 localement puis recoupe le retour de l’action réellement exécutée avec les hypothèses disponibles à la décision suivante. Les témoins incomplets ou incompatibles sont testés [séparément](../../../../tests/sic-inner-voice-experiment-comparison.test.ts). Une [énumération indépendante](equivalence.mjs) examine les 6 561 paires possibles de deux lectures à trois valeurs pour quatre modèles, avec permutation des modèles et changement de codage des retours. Les partitions sont identiques dans 477 cas, strictement plus fines dans un sens dans 882 cas et dans l’autre dans 882 cas, et croisées dans 4 320 cas.

La première exécution sur `d89943e3e` a bloqué les deux parties conditionnelles après L1. Une valeur indéfinie dans un plan sans contraste empêchait de sérialiser la décision. La correction `dd896e966` omet ce champ. Les deux parties ont été reprises depuis L1. Le parcours réussi de DICO sur la première révision a été conservé. Les 52 choix, les projections et les comparaisons ont été recalculés sur la révision corrigée pour vérifier leur correspondance avec les tickets d’origine. Les deux parcours DICO n’ont donc pas le même identifiant de révision. Le typage, 919 tests ciblés et le contrôle des 202 niveaux de continuité passent. Ce lot ne modifie pas la composition de phrases.

Depuis ce répertoire, `node verify.mjs` et `node equivalence.mjs` contrôlent les observations sans nouvelle partie.
