# Série 3 · Du geste à son effet

Les [reçus de départ](../campaign-3/sources.json) donnent la chronologie des six jeux. La lecture ci-dessous distingue la composition proposée, l’[admission signée](review-index.json) et le [rendu vérifié](../PLAYGROUND.md). Une note estime ce qu’un nouveau lecteur comprend aux moments décisifs. Le pourcentage de champs blancs ne la détermine pas.

| Jeu | Avant | Avis sur 5 | Ce qui change pour le lecteur |
|---|---:|---:|---|
| DNOI | 4,1 | 4,2 | Les deux premières réparations à choix unique séparent la prédiction de couleur de l’effet du clic. Le nombre de motifs compatibles reste abstrait. |
| SNAR | 4,5 | 4,6 | Le lecteur peut suivre l’entrée, l’arrivée et la première case à vérifier. Les attentes successives demandent toujours de suivre la patrouille. |
| COMB | 4,1 | 4,2 | Le départage des essais et le passage de la dernière combinaison à la couverture complète sont lisibles. Les premières translations gardent une cause incertaine. |
| CWSE | 4,3 | 4,3 | La simultanéité des couleurs est plus facile à vérifier. Le choix de certains détours manque encore d’une comparaison convaincante. |
| CATL | 4,1 | 4,3 | La couleur du nouveau repère, le nombre rempli et la séquence suivante permettent de lire la progression. Les règles composées restent longues. |
| UPST | 3,8 | 4,0 | On peut distinguer accès aux ressources, temps de croissance et essai de rencontre. Les premiers clics répètent beaucoup de coordonnées. |

## DNOI · Un précédent de couleur différente

À A1, le jaune est devenu rouge. À A2, les cinq motifs retenus prédisent du bleu pour la cellule jaune en (48, 10) et le témoin inchangé en (12, 10) est bleu. L’hérité annonçait un essai de modification sur place. L’ancienne composition signalait une réécriture locale sans expliquer pourquoi sa couleur ne résolvait pas la question. La nouvelle enchaîne « An earlier click changed a yellow cell in place to red. Check whether this click changes the selected cell to blue. »

À A3, le choix a déjà été préparé avec quatre motifs et 26 témoins, dont les deux exemples affichés. Le retour immédiat autorise la poursuite du préfixe. La prédiction d’origine garde ses propres témoins. On ne lui attribue pas une seconde réécriture qui aurait été connue plus tard. A2 et A3 exigent un seul candidat, un témoin antérieur cité et une couleur précédente différente. Le texte ne revendique aucun classement entre options quand une seule était éligible.

## SNAR · Localiser le passage et le moment du contrôle

- A102, A111, A136, A141 et A160. L’entrée sur le marqueur doit précéder l’arrivée visible. À A102, la pièce entre ligne 8, colonne 3 et glisse jusqu’à la colonne 6. Il reste à vérifier la case juste au-dessus, ligne 7, colonne 6. La case suivante provient du calcul refait à l’arrivée. Elle reste une question.
- A110 et A142. L’hérité indiquait 32 ou 35 cases découvertes et une impulsion restante. À A110, la nouvelle lecture précise « The controlled piece stayed at row 6, column 9. The reserve changed from 2 pulses to 1 pulse. The passage at row 8, column 7 is closed. » La détection distingue l’état visible du passage et la cause de sa fermeture, qui reste inconnue.
- A144–146. La commande maintient la pièce ligne 8, colonne 9. Le contrôle porte séparément sur l’obstacle à droite et sur la réserve. Chaque commande du préfixe conserve son propre retour. La dernière position d’une patrouille ne peut pas être reportée sur les commandes précédentes.
- A16, A40, A63, A99, A134 et A163. La sortie mesurée et la trame où la silhouette y apparaît doivent concorder avec la destination. La validation officielle suffit seulement à conclure que le niveau a été franchi.

## COMB · Explorer puis vérifier la dernière carte

A1–4 comparent deux commandes sans essai enregistré dans la comparaison courante. Le départage vient de l’ordre de test. A2–4 disposent en outre d’un clic parmi les options voisines. Le Check demande de comparer la position et l’apparence des formes, l’animation et le plateau stabilisé, puis les commandes disponibles. Le même critère n’est pas documenté à A1. Le déplacement de la forme blanche de 10 pixels à A1 puis de 20 à A3 reste indispensable, tout comme l’incertitude sur sa cause. A8 exige la zone de 7 × 7 pixels et les deux couleurs observées avant le changement de niveau.

A15, A26, A41, A64 et A90 concluent des catalogues de 8, 12, 16, 24 et 27 cartes. A15 distingue le passage du premier contrôle au premier échantillon, la combinaison qui vient de devenir active et les sept autres visites. Il faut retrouver la combinaison prévue dans la trame de fin et une seule carte encore non visitée avant le clic.

## CWSE · Voir les couleurs ensemble

A4, A49, A80, A116 et A195 demandent une seule image où tous les récepteurs contiennent une pièce de la couleur attendue. À A195, les huit accords doivent être simultanés. Additionner les accords observés dans plusieurs trames raconterait une autre histoire. A9 passe par une vérification du contrôle de la pièce et conserve sa propre exigence de preuve. A10 demande de relier explicitement le clic à une arrivée antérieure. Pour A58, A73 et A132, une suite encore viable sans le geste interdit d’affirmer qu’il est nécessaire.

## CATL · Suivre le compteur de la première à la dernière marque

Le premier retour doit identifier une rangée ou colonne unique dont une seule marque vide prend la couleur soumise. Les retours suivants exigent la même zone de mesure et le compteur précédent lié à la décision. Le changement de séquence ne suffit pas. À A2, le libellé long sur le compteur cède la place à « The next mark became orange. 2 of 8 marks are filled. The board shows the next sequence. » La première marque violette d’A1 explique ce deuxième résultat.

Aux fins de niveau A8, A16, A24, A32, A40 et A48, le dernier remplissage impose une trame vérifiable, un gain d’une marque et la validation du niveau. L’image du niveau suivant ne sert jamais de témoin du remplissage précédent.

## UPST · Gagner du temps avant de connecter

A8–13, A15–16 et A18 opposent un changement près du clic à un changement ailleurs. La taille d’une zone et l’ordre du test ne démontrent aucun contrôle. La description des autres régions modifiées reste à préserver.

A20 compare quatre petites pièces et deux ressources vertes à deux pièces et une ressource. Une ouverture donne accès aux ressources. La consommation demande une mesure supplémentaire. À A21, le choix ne formule aucune préférence imaginaire lorsqu’il reste un seul passage admissible. A22 compare quatre pixels pour la plus grande pièce rouge à cinq pour la référence. Le passage éloigné laisse passer un tour. À A23, l’égalité de taille justifie l’essai de connexion. « The red piece and the purple piece shared a compartment in frame 5. » Cette cohabitation ne prouve aucun contact. Le même écart réapparaît à A48 avec 13 et 21 pixels. Une ouverture isolée ne suffit toujours pas à démontrer une croissance. A70 doit conserver le coût du tour et le doute sur la croissance.

## Contrôles transversaux

Les tests [interactions](../../../../tests/sic-clarity-interactions.test.ts) et [transitions](../../../../tests/sic-clarity-transitions.test.ts) opposent une preuve à des cas incomplets ou contradictoires. Ils varient les tailles, les positions, les trames, la couleur soumise, les références et l’occupation. Les producteurs enregistrent les mesures au retour de la commande, avant le changement de niveau. Les rôles, le choix de commande, les budgets et les conditions de victoire restent inchangés.
