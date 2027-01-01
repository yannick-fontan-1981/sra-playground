# U791b · Quand l’objet bouche sa propre voie d’approche

[Protocole](U791-protocole.md) · [Gel 762e593a3](https://github.com/yannick-fontan-1981/sra-playground/tree/762e593a349d5b5b828a1a371a2c9bb20b9e4e5d) · [Dossier SS02](distillation/SS02.md) · [Preuve et rejeu des commandes](evidence/U791b-native.json.gz)

**Le modèle commun gagne le troisième niveau de SS02 sans préfixe ni plan du spécialiste.** Le premier écart au geste 52 tient à une décision d’agir alors que l’ancienne version s’abstient. Le mobile doit atteindre la position nécessaire pour déplacer une charge, puis laisser cette charge assurer un accès. Avec la seule proximité ou une seule des deux contraintes, le budget de recherche s’épuise.

## Décision et vérification

Après deux niveaux de 24 et 27 commandes, les 7 500 développements de la première recherche n’ont pas établi le placement. Une charge à l’emplacement local 168 peut couper la voie d’approche. Le calcul remonte depuis la marque en tenant compte des positions praticables de l’opérateur. Il prévoit deux supports à créer. La première frontière de conversion contient les sites locaux 143, 164, 165, 166, 167 et 169. Les sites sont calculés sur l’image, sans adresse inscrite dans le lecteur.

La nouvelle recherche développe 811 états et projette 3 244 transitions pour le placement. La reprise en développe encore 13. L’ensemble du choix consomme 8 324 développements et 67 037 unités du budget de transitions, tables comprises. La première commande est 1. Les 34 gestes du placement et 13 pour rejoindre le but consomment les 47 autorisés. Les 46 images intermédiaires confirment les prévisions. Le dernier crédit ne fournit pas d’image de confirmation. Au geste 99, l’approche échoue à deux marques.

## Comparaison sur les 40 départs A+B

| K depuis le premier cadre | Jeux sur 40 | Niveaux sur 270 | SS02 sur 8 | Gestes |
|---|---:|---:|---:|---:|
| Référence | 9 | 78 | 2 | 2 265 |
| Sans l’entrave, sans le côté, sans les deux ou proximité seule, chacun | 9 | 78 | 2 | 2 265 |
| Deux conditions | 9 | 79 | 3 | 2 312 |
| Direct à hypothèses égales et ordre inversé, chacun | 9 | 79 | 3 | 2 312 |
| Première offre admissible | 7 | 61 | 3 | 1 826 |

Les seuls parcours modifiés entre la référence et le traitement sont ceux de SS02. Pour ce départ, interaction de +1 crédit, soit 3 − 2 − 2 + 2. Les autres 39 parcours restent identiques. Le calcul direct et la permutation retrouvent les 40 empreintes du modèle. L’essai ne donne donc aucun avantage de score à la formulation utilisée par rapport au même calcul écrit directement. La stratégie de la première offre fonctionne ici et perd ailleurs. Les deux conditions sont nécessaires dans ce classement et à ces budgets. D’autres moyens de les satisfaire restent possibles.

Le modèle consomme 511 294 développements et 7 171 213 unités de transitions, contre 502 970 et 7 014 904. Le 95ᵉ centile du temps par événement mesuré est de 12,21 ms, contre 12,41 ms, sous charge concurrente. Largeur maximale de 29 sur 32. Les neuf bras totalisent 20 087 commandes et 360 départs. Le témoin ancien conserve tous les champs des décisions et retours de U786b. Dans trois parcours, SS04, SS05 et SS07, l’ordre de sérialisation du champ de placement provisoire change. Le contrôle compare les objets en profondeur et conserve la liste des écarts d’octets.

Essai de développement sur A+B. Cette opération dérive d’un raisonnement observé dans H. Son appel est programmé après épuisement de la première recherche. Le rappel autonome d’une compétence apprise au fil des épisodes reste à éprouver. Aucun jeu supplémentaire, aucune preuve de transfert indépendant, aucun changement du pilote intact, de U447z ou du jury.

```sh
node scripts/unified/approach-verdict.mjs
node --test tests/unified/common-approach.test.mjs tests/unified/common-approach-verdict.test.mjs
```
