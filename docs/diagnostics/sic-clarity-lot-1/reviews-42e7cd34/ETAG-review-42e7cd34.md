# ETAG — Pourquoi le marqueur disparaît et quand essayer le passage

La [session 48471840399](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48471840399) a exécuté les six niveaux depuis L1 sur `42e7cd34789dd5807f255b8952930dd635c1bd3d`. Les [six préfixes et la trace](../native-42e7cd34/ETAG-route-comparison.json) correspondent à F. Le [reçu](../native-42e7cd34/ETAG-receipt.json) contient 274 commandes, sans récupération. Les verdicts portent strictement sur ces textes.

Le [catalogue](ETAG-editorial-42e7cd34.json) contient les 822 comparaisons, avec les deux textes, le motif et les emplacements dans la [preuve native](../native-42e7cd34/ETAG-source-proof.json.gz). **231 champs admissibles, 591 orange, aucun triplet admis.** L’installation du catalogue dans une copie temporaire du viewer a vérifié l’identité des trois champs sur les 274 actions. Cette vérification porte sur les données, sans contrôle navigateur.

| Niveau | Actions | Why admis | Check admis | Observed admis | Décision à suivre |
| --- | --- | ---: | ---: | ---: | --- |
| 1 | A1–7 | 0 | 0 | 0 | A1 masque le marqueur. Après le refus de Right, Up contourne l’obstacle, puis A6 fait réapparaître le marqueur. |
| 2 | A8–42 | 1 | 30 | 0 | A13 révèle le marqueur sans chemin direct. A14 revient par le même passage pour en chercher un autre. A31 ouvre la projection vers A41. |
| 3 | A43–82 | 1 | 34 | 0 | Après A43, A49 et A55, le plan suppose des passages en sens opposé. A69, A75 et A81 les testent un à un. |
| 4 | A83–128 | 1 | 38 | 0 | A83 reprend le témoin A81. À A98 le marqueur est visible. A99 prépare un détour encore nécessaire pour le rejoindre. |
| 5 | A129–194 | 1 | 56 | 0 | Après l’essai A129, A130–134 préparent A135. A141, A147 et A153 prolongent la découverte. A193 retrouve enfin le marqueur avant Up. |
| 6 | A195–274 | 1 | 68 | 0 | A195 teste l’unique passage accessible. Après A226, quinze pas préparent A242. Le retour d’A273 rend possible le contact final. |

## Ce que le lecteur peut vérifier

**A1–A7.** Le modèle a cinq ouvertures, dont une seule à un pas de la pièce. Le pluriel de “The selection compares the adjacent openings” fait chercher un second choix. A2 change uniquement deux pixels de la barre inférieure et la pièce reste immobile. La preuve de A3 contient déjà le refus de Right dans `choice.facts.model.blocked`. Le candidat omet le détour et le lien entre l’ouverture et le dernier emplacement du marqueur. Les Check donnent un pixel en base 1 alors que les résultats conservés donnent une position du plateau en base 0. Ainsi, à A1, (13, 28) et (12, 27) désignent le même point. Sans conversion affichée, la comparaison suggère à tort un écart. À A7, le même problème affecte le Why et le Check du contact final.

**A8–A14.** Le choix du trajet le plus court omet que la carte ne relie pas encore la pièce au but. A13 a mesuré Up. À A14, `model.links` représente le trajet inverse déduit des deux ouvertures, alors que `model.steps` ne contient pas encore ce Down. Le Why déclare l’arrivée déjà confirmée. Le **Check est admis** car il montre la subtilité du test. La pièce doit changer de surface tout en restant ligne 9, colonne 7. Le retour confirme alors cette direction pour la première fois.

**A83 et A129.** Les commandes réutilisées viennent de A81 et A127. Le candidat omet cette correspondance. Les deux autres champs évitent correctement d’inventer des pièces comparables (`preview.peers=[]`, `nativeCheck.observationFacts.peers=0`). Leur mot « pixel » désigne toutefois un centre fractionnaire, comme dans [REGN](../reviews-475de557/REGN-review-475de557.md). À A129, le centre (13,5 / 18,5) couvre l’indication (13,5 / 18). Il faut conserver la distinction sans arrondir. La mention de pièces comparables dans l’hérité demeure elle-même défectueuse.

**A131.** Le Why situe bien l’ouverture ligne 4, colonne 5 et les quatre préparatifs, Right compris, avant le test A135. Mais `preferenceEvidence` retient un seul exemple positif avec du sol au-delà de l’ouverture, A8. A13 et A83 concernent le contexte inverse. Le pluriel “The earlier crossings with the same context” dépasse ce que les témoins cités justifient, et la préférence reste implicite. Le **Check est admis** car il distingue le geste immédiat du franchissement futur.

> Check whether the controlled piece at row 5, column 3 reaches row 5, column 4 on the current surface.

L’Observed réduit cette arrivée à huit pixels modifiés. Le champ hérité conserve la case et la surface. Sur les **39 tests d’ouverture**, le Check situe le départ mais laisse implicite l’arrivée exigée sur la case même de l’ouverture, en plus du changement de surface. Ces contrôles restent orange.

**A241–A242 et A274.** A241 a encore 34 gestes sur la projection, dont un seul avant l’essai A242. Les 178 Why de cette famille perdent la précision qui rend l’hypothèse compréhensible. L’ouverture correspondante est tournée en sens inverse aux mêmes coordonnées sur une autre surface. À A274, `remaining=1`, la cellule attendue coïncide avec le but cartographié et aucun passage inconnu ne reste à tester. **Why et Check sont admis**, comme aux quatre fins précédentes depuis L2. Le lecteur sait pourquoi Down teste maintenant le contact ligne 5, colonne 11, puis vérifie séparément la fin du niveau. “SIC completed level 6.” perd le contact physique visible dès la première image de l’animation.

## Portée de la note

**3,1/5** selon le [barème](../../sic-choice-rationale-109/explainability-rubric.md). Clarté **2,5**, les préparatifs sont localisés mais les passages restent ambigus. Fidélité **3**, les pas et les fins correspondent aux choix, avec des limites sur les témoins et l’inversion. Enchaînement **2**, le refus puis la réorientation et les liens acquis disparaissent. Preuves **3**, les faits sont retrouvables mais les résultats masquent l’essentiel. Couverture candidate **5**, soit 27/27 moments mécaniques pour 22 variantes de Why, les bornes de niveau et A2. La couverture reste entière en ajoutant chaque changement de surface cartographié et son geste suivant, A3 et A131, soit 91/91 moments distincts. La note F de 1,9 sur trois échantillons reste historique.

Les contrôles ont suivi la chronologie, les références avant commande et la continuité des 273 retours avec l’image suivante. Empreintes et matrices des 548 observations vérifiées, ainsi que les emplacements de la pièce et le contact sur les six premières images de fin. Ce contrôle de pixels ne vaut pas inspection visuelle exhaustive de l’animation. Les 272 décisions de surface disposent d’une recomposition indépendante. Pour A83 et A129, seules les clauses capturées sont rendues à l’identique.

**Suite exacte** — Reprendre A2→A3 avec le refus enregistré, A13→A14 avec la différence entre lien prévu et trajet mesuré, puis A131→A135 avec l’unique témoin positif et la case d’arrivée du test. Rapprocher les résultats physiques et les repères communs avant une nouvelle admission.
