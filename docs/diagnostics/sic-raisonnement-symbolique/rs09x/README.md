# RS-09X · Reconnaître les obligations créées par le plan

Les deux lecteurs distinguent le défaut initial d’un besoin né de leur propre intervention. [P10](../../../../src/sic/inner-voice-obligations.ts) lie le rôle concerné, le geste et les mesures avant et après. Il conserve l’échéance de P16 quand le raisonnement reprend. Il clôt la réparation sur un retour physique. Voir le [protocole](PROTOCOLE.md) et les [mesures](parcours.json).

| Exécution SIC active depuis L1 | Niveaux et gestes | Obligations créées puis levées | Décisions qui les reprennent | Échéances vérifiées dans ces décisions |
|---|---|---:|---:|---:|
| HANO | 4 en 60 | 4 | 14 | 20 |
| VOIS | 6 en 196 | 6 | 6 | 6 |

### Preuves réellement utilisées

- HANO L3, geste cumulé 22. La largeur 7 quitte la pile de référence. Au geste 23, la nouvelle décision cite les mesures avant et après le geste 22. Bien que le support soit vide, le prochain transfert prévu de cette largeur doit y aboutir dans les huit gestes restants. Le retour est mesuré au geste 30. Au L4, six décisions suivent deux échéances simultanément.
- VOIS L5, geste 116. La perte de la place est mesurée et sa reprise est exigée au geste 125. Au L6, le geste 184 ferme le besoin du geste 182 et en ouvre un autre, fermé au geste 196. Une autre pièce peut occuper la position. La vérification porte sur l’occupation.
- Les gestes 30 et 60 de HANO et 125 et 196 de VOIS étaient indéterminés dans [09W](../rs09w/README.md). Les quatre mesures viennent de la première image de fin de l’ancien niveau. En masquant cette image, les quatre clôtures redeviennent indéterminées. La sélection d’une pièce consomme un geste sans donner de crédit de réparation.

C11 rapproche la commande d’un changement du même intervalle. Son retrait local suspend les dix inscriptions. Le fait de voir un vide ne donne pas son auteur. C28 demande un besoin encore ouvert, un rôle absent et une opération capable de le produire. Le retirer suspend la reprise des 20 propositions. Réduire d’un geste l’échéance de chacune des 26 obligations examinées séparément suspend aussi la proposition. Ces retraits concernent le contrôle local. Les parcours ne mesurent pas un gain de niveaux attribuable à ce contrôle.

### Quatre variantes physiques

Les dix cas viennent de quatre niveaux. Le bras complet reprend le passage natif. Les trente autres variantes repartent de leur niveau et rejouent les seules commandes publiques, sans consulter SIC. [Le banc](bras.mjs) contrôle chaque empreinte du préfixe, garde les autres commandes dans le même ordre et retire un déplacement de grille ou les deux clics d’un transfert de pile. [La vérification](verify.mjs) compare les variantes par paires avec P29.

| Variante | Place présente juste après le moment de libération | Rôle présent à l’échéance | Niveau achevé avec la suite conservée |
|---|---:|---|---:|
| Libération et réparation | 0/10 | 10 oui | 10/10 |
| Libération seule | 0/10 | 10 non | 0/10 |
| Réparation seule | 10/10 | 6 oui, 1 non, 3 indéterminés | 0/10 |
| Aucune des deux | 10/10 | 6 oui, 1 non, 3 indéterminés | 0/10 |

Dans les six cas de VOIS, conserver la place en omettant les deux gestes suffit pour cette relation locale. Le reste de la disposition échoue dans les six cas. HANO montre la dépendance à l’ordre des autres transferts. Une commande intermédiaire peut changer de pièce et certaines scènes sortent des conditions de lecture de la pile. On ne peut donc ni supprimer les deux gestes sur ces parcours, ni conclure que tous les autres plans doivent les inclure.

### Vérification

Sur `2a8b5564b`, empreintes de trajectoire, commandes, effets publics et séries identiques à 06M et 09W. Le correctif de 09W sur les expériences de couleur est inclus. Typage, 888 tests ciblés et continuité sur les 202 niveaux protégés à partir des tickets conservés passent. Exécuter `node docs/diagnostics/sic-raisonnement-symbolique/rs09x/verify.mjs` pour contrôler les preuves et les retraits disponibles sans rejouer. Le [collecteur](observer.mjs) observe les décisions avant l’envoi physique et les rapproche des retours à la réconciliation.

P12 doit identifier le rôle temporaire qui autorise une autre intervention et le premier effet de cette dernière.
