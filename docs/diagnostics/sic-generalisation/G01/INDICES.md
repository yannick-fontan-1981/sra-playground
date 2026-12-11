# R11 · Un indice qui annonçait une arrivée garde-t-il sa valeur au niveau suivant ?

**Inventaire rétrospectif de F.** Les 19 gestes retenus réemploient explicitement une preuve d’un niveau antérieur du même jeu. Ils testent la règle « le sujet atteint la marque visible ». Le récit du retour signale huit couvertures, neuf immobilités, un déplacement hors de la marque et une identification impossible. Le test d’une règle peut être utile même quand la prédiction est démentie.

## Comment on retrouve la preuve

Le [critère](criteres.csv) `prepared.recheck_witnessed_preview` apparaît sur **122 gestes dans 27 jeux**. Le [code de formulation archivé](https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/src/sic/choice-prepared-rationale.ts#L24-L39) précise la question que pose le plan. Pour les mesures, les archives du moteur 4f9d2632 font foi.

1. Dans l’échantillon d’explicabilité, 23 lignes portent ce critère. Quatre lignes SPOR proviennent d’une exécution locale distincte. On les exclut avant de lire leur résultat. Restent **19 tests natifs, 16 jeux**, avec le même identifiant de règle et la base `observed_in_previous_level`. Les 103 autres gestes du run restent sans classement du retour dans ce relevé.
2. Dans chaque jeu, les références `witness.before` et `witness.after` doivent être citées dans la décision du test et son index de preuves. On les cherche parmi les références des décisions, jamais par similitude de texte ni par position. Elles doivent encadrer une seule commande et précéder strictement le test. Le niveau de départ du témoin doit être antérieur.
3. On contrôle les empreintes des lignes d’exécution et de détail du test entre index et échantillon, puis les commandes du témoin et du test, y compris les données de clic, dans les reçus de la campagne. Les 16 reçus sollicités ici recouvrent 12 des 68 reçus du rapprochement V8 et en ajoutent quatre. Les références d’acquisition désignent l’exemple cité. Elles ne garantissent pas qu’il s’agit du tout premier apprentissage.
4. On classe ensuite uniquement le texte du retour conservé. La formulation inconnue arrête la reconstruction. RECR conserve explicitement son résultat indéterminé. Les 19 audits portent `criterion_semantics_not_reviewed`. Il n’y a eu ni nouvelle mesure des pixels, ni manipulation du moteur, ni vérification causale du bénéfice.

[19 couples et textes sources](indices.csv) · [Extracteur](indices.py). Dans la table, `retour_reference_avant_geste` donne la décision suivante, dont l’observation sert de référence après la commande du témoin. Les champs commande donnent les numéros d’action. Le champ `clic_deplace` compare les deux clics du même jeu.

| Commande du test | Marque couverte | Immobile | Déplacement hors marque | Sujet non identifié |
| --- | ---: | ---: | ---: | ---: |
| Clic, 7 tests sur 6 jeux | 7 | 0 | 0 | 0 |
| Autres, 12 tests sur 10 jeux | 1 | 9 | 1 | 1 |

- **ZIPP**. Le témoin de L2 A9 est cité à L3 A24. Le clic change de position et le retour décrit une arrivée sur la marque. Cinq des sept clics du tableau changent de position par rapport à leur témoin.
- **PORT**. L3 A49 est cité à L4 A61. La commande est identique et le sujet reste immobile. L4 A70 sert ensuite de témoin à L6 A99, de nouveau sans déplacement. Les deux essais n’ont donc pas le même exemple source.
- **TU93**. L1 A28 est cité à L2 A31. Le retour indique une couverture de la marque sans clic. **WA30** rapporte un mouvement qui manque la marque. **RECR** ne permet pas de suivre le sujet.

## Ce que le contraste permet de demander

La présence de la preuve antérieure dans la justification est traçable. La valeur prédictive de la relation dans le nouveau contexte varie. Les deux lignes du tableau concernent des jeux différents et l’échantillon a été sélectionné pour l’explicabilité. Un type de commande peut coïncider avec une mécanique, une sélection des exemples ou une difficulté de suivi. Toute estimation d’un taux général ou attribution de l’écart au clic serait prématurée.

Question ultérieure pour R11, après la priorité R04. À mécanisme constant, l’indice reste-t-il discriminant quand une autre commande pilote l’objet, et le SRA révise-t-il seulement l’association devenue fausse quand la marque cesse de prédire l’arrivée ? Mesurer le premier usage qui dépend de la preuve, son retrait ciblé et la préservation des autres acquis. Garder les retours non identifiables séparés des contradictions.
