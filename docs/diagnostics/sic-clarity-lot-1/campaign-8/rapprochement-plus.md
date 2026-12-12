# Reconstituer le motif d’un déplacement à partir du panneau ordinaire

Expérience isolée de C8. La référence est le texte de revue **C7**, figé avant les réécritures. Les preuves supplémentaires ne valent aucune admission, même lorsque les deux textes coïncident mot pour mot. Les motifs de poursuite et les conditions de leur projection sont évalués sans ouvrir le retour du geste en cours.

## Périmètre et résultats

[Mesures par champ et exclusions](rapprochement-plus.json) · [Script](rapprochement-plus.mjs) · [Expérience précédente](../campaign-7/rapprochement.json)

Le fichier de résultats distingue les nouvelles égalités exactes, les cas déjà étudiés en C7, les égalités déjà accessibles au panneau et les formulations divergentes. Chaque différence demeure documentée.

Le diagnostic parcourt les 21 chronologies. Il retient les motifs de circuit avec une continuation liée au retour précédent. Il vérifie la grille et son empreinte, la séquence, la commande, l’accord entre la position projetée au pas précédent et la position de départ, la confirmation de la continuation, les preuves déjà disponibles, puis reconstruit la décision et la clause à partir des faits du moteur. Seuls les Why encore préécrits et pour lesquels une empreinte ordinaire est calculable passent au stade suivant.

Le producteur de déplacement doit reconnaître la géométrie du mouvement. Si le producteur des obligations reconnaît aussi la configuration des deux appuis, sa formulation plus précise prévaut. Cet ordre est fixé avant toute lecture des correctifs. Les formulations proviennent de fonctions grammaticales existantes, sans copie du texte validé. L’empreinte expérimentale lie le domaine propre à cet essai, le digest ordinaire, la commande, le tableau, la fonction et le texte. Aucune de ces empreintes ne remplace la signature ordinaire.

Chaque proposition subit neuf altérations indépendantes. Le test change la commande, retire la grille du registre des preuves, modifie un pixel, décale le compteur, contredit le raccord, change la commande projetée, remplace la clause, contredit la position héritée du pas précédent, puis annule le déplacement prévu. Une exception technique inattendue fait échouer le contrôle. Une différence de texte subsistante reste comptée, même lorsqu’un autre producteur aurait donné le résultat recherché.

## Effets sur les autres lots

Le contrôle retrouve les **217 revalidations** dans les jetons initiaux, chacune à une seule position. Une concerne un Why de DC22 et 216 concernent des Check d’ETAG. Ces deux jeux restent hors des différences de signatures relevées sur les lots 2 à 5. Lors de la future intégration, conserver aussi le fichier des revalidations et son contrôle de validité, propres au lot 1 à l’ouverture de C8. Les empreintes SHA-256 du catalogue, des revalidations et des fichiers communs servant au rendu figurent dans le registre de cet essai.

Comparaison ciblée des jetons non nuls de `src/sic/exact-field-reviews.json` à l’ouverture de C8. Une position désigne le jeu, le champ et l’indice dans le tableau du champ. Chaque différence est calculée par rapport à la tête de lot 1 de C7. Les différences entre branches préexistent à ce diagnostic.

| Branche | Commit observé | Jetons | Ajouts | Renouvellements | Retraits | Positions du lot 1 touchées |
|---|---|---:|---:|---:|---:|---:|
| Lot 1 | `ab4aa8a2a1630ea370fc04cb78ae191675b127b8` | 17012 | 0 | 0 | 0 | 0 |
| Lot 2 | `adb559af3c176092e2fef0861d8f1d1a743052b0` | 21434 | 4422 | 938 | 0 | 0 |
| Lot 3 | `9b6060268b9ea117e32245c7700f1fded4ff5bb7` | 19108 | 2096 | 11 | 0 | 0 |
| Lot 4 | `a7fec88ae03a27ea74b6a13836cdef5bf87e4247` | 17012 | 0 | 0 | 0 | 0 |
| Lot 5 | `caccb07d4505498138c8dd7233cc2585c4f9e871` | 18716 | 1704 | 490 | 0 | 0 |
| main | `1e48ce6c03513fe87ef14be3f751fe5031a7fd01` | 17012 | 0 | 0 | 0 | 0 |

Les lots 2 et 5 ont **219 positions de SS07** modifiées en commun. Leurs 219 paires de jetons diffèrent. Il faudra reprendre les clauses, les textes et les preuves des deux sources à l’intégration, car une divergence d’empreintes seule ne prouve aucune divergence de sens. Sur SS01, les modifications des lots 3 et 5 concernent des positions disjointes. Ces observations ne qualifient ni ces branches ni les nouvelles signatures.

Depuis la racine, exécuter `node docs/diagnostics/sic-clarity-lot-1/campaign-8/rapprochement-plus.mjs --check` pour vérifier les projections et les empreintes locales. Une fois les correctifs de C8 scellés, ajouter `--current` pour compter les égalités conservées, les réécritures et les nouvelles égalités sans adapter les brouillons à C8. L’option supplémentaire `--branches` reproduit la comparaison des catalogues dans un clone contenant les six commits Git indiqués. Elle n’est pas requise sur les runners ne disposant que du SHA de la campagne.
