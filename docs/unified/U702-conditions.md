# U702 · L’association suggère un détour, sa nécessité reste à éprouver

[Gel](https://github.com/yannick-fontan-1981/sra-playground/commit/acc173fdff8152c50d35bbc40769118d8c34d979) · [Préfixes B](evidence/U702b-receiver.json.gz) · [Départs libres B](evidence/U702c-receiver.json.gz) · [Résumé précédent](U701-temoins.md).

**Le lecteur isolé franchit un niveau supplémentaire en développement, sur CAVA.** Le pilote historique résout déjà tous les départs de B. Le modèle complet conserve toutes les autres trajectoires du témoin U700. Une règle visitant toutes les marques distinctives obtient exactement les mêmes 154 gestes. L’attribution correcte porte sur le détour préparé avant le premier choix, sans preuve d’un avantage de l’association précise ou de la mesure du seuil dans ces parties.

## Une condition possible à la place d’une impasse

- **Construit par le modèle.** Sur l’ouverture du deuxième niveau de CAVA, une marque interne distingue le récepteur 29 et les sites 1 et 15 du fond et du porteur. Les sites et indices sont locaux à cette disposition. Un premier contact, les deux contacts et une couleur sans effet prédisent des changements différents. Le moteur produit un trajet passant par les deux sites puis le récepteur. Les relations de ressemblance, la classe des seuils, la visite présumée contributrice et la préférence pour la protection des exigences possibles sont programmées.
- **Prévision.** Le premier clic devient (51,31) au lieu de (44,52). Au quatrième geste du niveau, (37,10), le signe reste. L’hypothèse du premier contact suffisant pour changer le signe est démentie. Au septième geste, (30,38), le signe change. L’absence d’effet est alors contredite. L’intervalle calculé des seuils passe à [2,2]. Le douzième geste donne le crédit. Le crédit ne contient pas d’image intermédiaire, aucune arrivée n’est ajoutée à ce titre.
- **Limite.** L’observation du seuil est compatible avec le changement de la marque. Elle ne prouve ni la nécessité de l’ordre choisi ni l’ouverture physique. Désactiver la mesure, la mise à jour du cahier des charges ou le calcul du seuil ne change pas la trajectoire native. En test construit, un changement après le premier contact ramène le trajet restant de cinq à trois actions.
- **Pourquoi attendre le refus échoue.** Après quatre gestes du niveau, le porteur demeure sur le site 21. Il reste 13 commandes. Même dans le graphe optimiste sans autre barrière, le détour par 1 puis 15 puis 29 coûte au moins 7 + 3 + 5 = 15. Dans l’autre ordre il coûte au moins 4 + 3 + 8 = 15. Deux nouvelles recherches après le refus épuisent respectivement 99 et 29 développements. Le problème mesuré porte sur la position et les commandes restantes. Repartir de l’ouverture après un retour facturé laisserait douze commandes. Cette possibilité est à éprouver séparément, avec vérification de l’observation restaurée et sans recharger le calcul.

## Ce qui survit aux retraits

Les deux bases reproduisent les empreintes U700 complet et U701 simplifié sur les 30 départs. Chaque bras libre couvre les mêmes 30 jeux et 190 niveaux, 2 206 gestes exécutés et rejoués pour l’ensemble des quinze. Les 27 autres départs ne reçoivent pas de première commande du traitement complet.

| Lecteur | Jeux | Niveaux | Gestes | Développements | Branches max. |
|---|---:|---:|---:|---:|---:|
| U700 | 2 | 13 | 146 | 557 | 12 |
| U701 simplifié | 2 | 13 | 146 | 557 | 8 |
| U702 complet | 2 | 14 | 154 | 649 | 13 |
| Calcul direct | 2 | 14 | 154 | 649 | 13 |
| Simplifié avec condition | 2 | 14 | 154 | 649 | 10 |
| Après refus | 2 | 13 | 146 | 656 | 13 |
| Après refus, projet fixé | 2 | 13 | 146 | 656 | 13 |
| Après refus, sans réouverture | 2 | 13 | 146 | 656 | 13 |
| Projet initial maintenu | 2 | 14 | 154 | 649 | 13 |
| Sans signal | 2 | 14 | 154 | 649 | 13 |
| Sans calcul de seuil | 2 | 14 | 154 | 649 | 13 |
| Premier membre en premier | 2 | 14 | 154 | 597 | 13 |
| Plus proche en premier | 2 | 14 | 156 | 561 | 13 |
| Toutes marques distinctives | 2 | 14 | 154 | 2 029 | 26 |
| Bordures admises | 1 | 10 | 88 | 399 | 16 |

Le classement d’un seul membre à la fois suffit ici et coûte moins de développements. Le traitement complet retrouve 140 déplacements sur les 140 mesurables. Le coût en ms sur 182 occasions, médiane / p95 / maximum, vaut 3,695 / 7,212 / 57,306 au total et 0,249 / 0,529 / 27,818 hors capteurs et recherche. Le direct retrouve les 154 choix et les mêmes pronostics, p95 6,641 et 0,323 ms. CPU de la boucle native complète 2,344 s. Pic de mémoire de processus observé 615 580 Kio incluant plusieurs conditions. Un passage concurrent, aucune revendication d’accélération.

### Contre-exemple, bordure et marque

Sur le troisième niveau de ZIPP, inclure les bords fait passer une couleur commune au récepteur et aux sites 5, 9 et 10 pour un lien d’activation. Le premier choix du niveau passe de (26,10) à (14,22). L’absence de changement après les trois visites réfute la lecture, tardivement. Le résultat tombe de six à deux niveaux. Régression du bras de contrôle, absente du traitement complet. L’exclusion des bords est une convention de représentation. Un monde peut au contraire y indiquer une condition importante.

### Préfixes

Sur 2 910 commandes publiques fixées, 183 propositions, 181 concordances contre 164 auparavant, toujours 165 déplacements vérifiés sur 167. Les 38 pronostics de condition sont concentrés sur CAVA. Six interventions opposent réellement deux pronostics, deux changements du récepteur sont constatés, aux gestes globaux 14 et 59. La seconde occurrence provient d’un niveau que le lecteur n’atteint pas seul. L’ouverture du troisième niveau conserve plusieurs hypothèses de porteur. La version actuelle s’abstient.

### Rejouer les contrôles

```sh
node --test tests/unified/address-reader.test.mjs tests/unified/address-recovery.test.mjs tests/unified/episode-conditions.test.mjs
node scripts/unified/receiver-study.mjs docs/unified/evidence/U702b-receiver.json.gz passive check
node scripts/unified/receiver-study.mjs docs/unified/evidence/U702c-receiver.json.gz active check
```

Régénération par les commandes du [protocole de parcours](U700-traversee.md) en substituant `receiver-study.mjs` et une destination neuve. Pas de nouvel accès au panel, de publication ou de modification des défauts du pilote.
